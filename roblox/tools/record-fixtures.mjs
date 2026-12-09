#!/usr/bin/env node
// Plays the JavaScript rules and writes down what they did, so the Luau port can
// be held to the same numbers.
//
//   node roblox/tools/record-fixtures.mjs
//
// writes roblox/src/tests/fixtures/<fn>_<n>.luau, the modules Studio loads. They are
// generated and git-ignored: never edit them by hand. `studio.mjs push` rewrites
// them first, so what is tested in Studio always matches the JavaScript on disk.
//
// Every recorded call is made with arguments that have already been through the
// fixture encoding, so the JavaScript answered exactly the question the Luau is
// asked. This file only reads the game's code; it changes nothing under src/.
import { mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { courseSpeedForRider, riderOutsideCourse } from "../../src/game-loop/index.js";
import { createAirScoreTracker, stepAirScore } from "../../src/game-loop/scoring.js";
import * as course from "../../src/mountain/course.js";
import {
  createSnowTrail, drawnCellHeight, skidSpray, sweptHalfWidth,
} from "../../src/mountain/snow-effects.js";
import * as terrain from "../../src/mountain/terrain3d.js";
import { createRiderAnimator, getRiderPose } from "../../src/rider/animation.js";
import { createCameraState, stepCamera } from "../../src/rider/camera.js";
import { planPhysicsSteps, setRiderSpeed } from "../../src/rider/index.js";
import { landingVerdict } from "../../src/rider/landing.js";
import { createRiderModel } from "../../src/rider/model3d.js";
import { smoothHeight, stepLegs } from "../../src/rider/legs.js";
import {
  baseSlopeHeightAt, crashRiderOnHazard, createRiderState, riderSpeedRangeAt, sampleSnowTerrain,
  stepRider,
} from "../../src/rider/physics.js";
import { planeBoard } from "../../src/rider/planing.js";
import { armTargets, FLOURISHES, flourishAfter, flourishGap } from "../../src/rider/style.js";
import * as THREE from "../../src/vendor/three/three.module.js";
import { luauLongString } from "./place-map.mjs";
import { FIRST_RIDES, NO_INPUT, QUIET_RIDE, RIDES, SURFACES } from "./rides.mjs";

export const CHUNK_LIMIT = 150_000;
const TOLERANCE = 1e-9;
// The animator smooths over time, so a rounding difference carries a little way.
const CHAINED_TOLERANCE = 1e-7;
// A whole ride replayed start to finish: hundreds of steps of rounding carried along.
const DRIFT_TOLERANCE = 1e-9;
// Where the rider is: large numbers, digested apart so they cannot drown the small ones.
const FAR_FIELDS = new Set(["position.across", "position.downhill", "worldHeight", "elapsed",
  "boardRotation", "torsoRotation"]);

// A field's share of the digest depends on its name, so two fields trading values shows.
const fieldWeight = (name) => {
  let sum = 0;
  for (let index = 0; index < name.length; index += 1) sum += name.charCodeAt(index);
  return 1 + (sum % 97) / 97;
};

const NO_FAR_FIELDS = new Set();
// Where the camera is and what it looks at: metres down the hill, apart from its small numbers.
// The head's own turn in a skeleton, digested apart from the rest of it. The head
// remembers where it was looking; the game's rider holds a hand where the browser's
// does not (a backside grab, the hand nearer the snow), so for a moment afterwards
// its head is still turning back from somewhere else, and only that.
export const HEAD_TURN_FIELDS = new Set(["x.x", "x.y", "x.z", "y.x", "y.y", "y.z"]
  .map((axis) => `parts.head.${axis}`));
const CAMERA_FAR_FIELDS = new Set(["position.across", "position.downhill", "height", "lookHeight",
  "fov", "rig.position.x", "rig.position.y", "rig.position.z", "rig.target.x", "rig.target.y",
  "rig.target.z"]);

/**
 * Any recorded value boiled down to two numbers, [near, far]: every number in it times
 * a weight from its path ("arms.0.x"), added up. Booleans count 1 or 0, text its length,
 * null nothing. Paths in `farFields` are added up apart, so large numbers cannot drown
 * small ones. roblox/src/tests/fixtures.luau computes the same thing.
 */
export function digest(value, farFields = NO_FAR_FIELDS) {
  let near = 0;
  let far = 0;
  const walk = (path, item) => {
    if (item && typeof item === "object") {
      const keys = Array.isArray(item) ? item.map((_, index) => index) : Object.keys(item).sort();
      for (const key of keys) walk(path === "" ? `${key}` : `${path}.${key}`, item[key]);
      return;
    }
    const amount = typeof item === "number" ? item
      : typeof item === "boolean" ? Number(item)
        : typeof item === "string" ? item.length : 0;
    if (farFields.has(path)) far += amount * fieldWeight(path);
    else near += amount * fieldWeight(path);
  };
  walk("", value);
  return [near, far];
}

/** A rider state as [near, far]: where the rider is, apart from how they are riding. */
export const stateDigest = (state) => digest(state, FAR_FIELDS);
const FRAME = 1 / 60;
// Riding steps kept as single steps: one in this many, plus every step where
// something changes. Every other step is still checked, by the whole-ride digests.
const STEP_STRIDE = 61;
const SURFACE_NAMES = Object.freeze(["groomed", "ice", "powder", "slush", "chop", "rail"]);

/** Write a value the way fixtures carry it. `null` and `undefined` are left out. */
export function encodeValue(value) {
  if (value === null || value === undefined) return undefined;
  if (typeof value === "number") {
    if (Number.isNaN(value)) return { $nan: true };
    if (value === Infinity) return { $inf: 1 };
    if (value === -Infinity) return { $inf: -1 };
    const rounded = Number(value.toPrecision(12));
    return rounded === 0 ? 0 : rounded;
  }
  if (typeof value === "boolean" || typeof value === "string") return value;
  if (typeof value === "function") throw new TypeError("a function cannot be recorded");
  if (Array.isArray(value)) {
    return value.map(encodeValue).filter((item) => item !== undefined);
  }
  if (typeof value === "object") {
    const out = {};
    for (const [key, item] of Object.entries(value)) {
      const encoded = encodeValue(item);
      if (encoded !== undefined) out[key] = encoded;
    }
    return out;
  }
  throw new TypeError(`cannot record a ${typeof value}`);
}

/** Read a fixture value back into ordinary JavaScript. */
export function decodeValue(value) {
  if (Array.isArray(value)) return value.map(decodeValue);
  if (value && typeof value === "object") {
    if (value.$nan === true) return NaN;
    if (value.$inf === 1) return Infinity;
    if (value.$inf === -1) return -Infinity;
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, decodeValue(item)]));
  }
  return value;
}

/** Cut a fixture into Luau modules, each returning one piece of its JSON text. */
export function chunkFixture(fn, fixture) {
  const text = JSON.stringify(fixture);
  // Room for `return [==[` ... `]==]` around each piece.
  const room = CHUNK_LIMIT - 32;
  const chunks = [];
  for (let offset = 0; offset < text.length || chunks.length === 0; offset += room) {
    chunks.push({
      file: `${fn}_${chunks.length + 1}.luau`,
      source: `return ${luauLongString(text.slice(offset, offset + room))}\n`,
    });
  }
  return chunks;
}

// One recorded call: `invoke` gets the decoded arguments and returns the answer.
const entry = (label, args, invoke, extra = {}) => {
  const encoded = args.map((arg, index) => {
    const value = encodeValue(arg);
    if (value === undefined) throw new TypeError(`${label}: argument ${index} is empty`);
    return value;
  });
  const result = encodeValue(invoke(encoded.map(decodeValue)));
  return { label, ...extra, args: encoded, ...(result === undefined ? {} : { expect: result }) };
};

// The top-level fields of `value` that `use` reads; null when it reads them all.
const fieldsRead = (value, use) => {
  const seen = new Set();
  let all = false;
  use(new Proxy(value, {
    get(target, key, receiver) {
      if (typeof key === "string") seen.add(key);
      return Reflect.get(target, key, receiver);
    },
    ownKeys(target) {
      all = true;
      return Reflect.ownKeys(target);
    },
  }));
  return all ? null : seen;
};

// `value` cut down to what `use` reads, so fixtures carry only what matters.
const trimmed = (value, use) => {
  const fields = fieldsRead(value, use);
  return fields
    ? Object.fromEntries(Object.entries(value).filter(([key]) => fields.has(key)))
    : value;
};

const snow = (surface) => (across, downhill) => terrain.snowSurfaceHeight(across, downhill, surface);
// "wave" and "kicker" are the test surfaces; "snow:powder" is the mountain's own.
const surfaceNamed = (name) => SURFACES[name] ?? snow(name.slice("snow:".length));

/** Play a ride the way src/rider/index.js runs a frame: equal steps of at most 1/120 s. */
const rideSurface = (ride) => ride.surface ?? "powder";
const rideStart = (ride) => ({ surface: rideSurface(ride), speed: 16, ...ride.start });
// Knocked down as the course edge does it: a hazard beside the rider.
const knockDown = (state, knock) => crashRiderOnHazard(state,
  { kind: "course-edge", x: state.position.across + knock.x });

/**
 * The ground the scene gives the rider's model each frame (`render` in
 * src/mountain/world3d.js, where it calls `rider.update`), with no rut pressed into
 * the snow: the snow under the rider, its normal, and the line the board planes along.
 */
export function footing(state, pose) {
  const position = state.position ?? { across: 0, downhill: 0 };
  const distance = Number.isFinite(position.downhill) ? position.downhill : 0;
  const across = Number.isFinite(position.across) ? position.across : 0;
  const boardYaw = Number.isFinite(pose.boardYaw) ? pose.boardYaw : Number(state.boardYaw) || 0;
  return {
    ground: terrain.snowSurfaceHeight(across, distance, state.surface),
    normal: terrain.snowSurfaceNormal(across, distance, state.surface),
    plane: planeBoard((x, d) => terrain.snowSurfaceHeight(x, d, state.surface), across, distance, boardYaw),
  };
}

const JOINTS = Object.freeze(["hips", "knees", "ankles", "shoulders", "elbows", "hands"]);

/**
 * The skeleton a rider model is showing, measured from its group (which stands at
 * `origin` in the scene): each joint, lead side first, and for each part where it is
 * and how it is turned, as its own x and y axes. Read off three.js's world matrices,
 * so it holds whatever the scene graph does to them; a fallen rider's lift is in.
 */
export function skeletonOf(model) {
  model.group.updateMatrixWorld(true);
  const origin = model.group.position;
  const lift = model.rig.position.y;
  // The model keeps its pelvis and chest to itself: the hips' first child, the head's parent.
  const objects = { board: model.board, body: model.body, pelvis: model.body.children[0],
    chest: model.head.parent, head: model.head };
  const parts = {};
  for (const [name, object] of Object.entries(objects)) {
    const m = object.matrixWorld.elements;
    parts[name] = {
      position: { x: m[12] - origin.x, y: m[13] - origin.y, z: m[14] - origin.z },
      x: { x: m[0], y: m[1], z: m[2] },
      y: { x: m[4], y: m[5], z: m[6] },
    };
  }
  return {
    origin: { x: origin.x, y: origin.y, z: origin.z },
    joints: Object.fromEntries(JOINTS.map((name) => [name,
      model.joints[name].map((joint) => ({ x: joint.x, y: joint.y + lift, z: joint.z }))])),
    parts,
  };
}

export function simulate(ride) {
  let state = createRiderState(rideStart(ride));
  let pendingJump = 0;
  const frames = [];
  const total = Math.round(ride.seconds * 60);
  for (let index = 0; index < total; index += 1) {
    if (ride.knock && index === ride.knock.frame) state = knockDown(state, ride.knock);
    const input = { ...NO_INPUT, ...ride.input(index / 60, state) };
    pendingJump = Math.max(pendingJump, input.jump);
    const plan = planPhysicsSteps(FRAME);
    const previous = state;
    const steps = [];
    let launched = 0;
    for (let step = 0; step < plan.count; step += 1) {
      launched = Math.max(launched, pendingJump);
      const stepInput = { ...input, jump: pendingJump };
      const environment = {
        surface: rideSurface(ride),
        lipDistance: terrain.sideHitLipDistance(state.position.across, state.position.downhill),
      };
      const after = stepRider(state, stepInput, plan.step,
        { ...environment, surfaceHeight: terrain.snowSurfaceHeight });
      steps.push({ before: state, input: stepInput, delta: plan.step, environment, after });
      state = after;
      pendingJump = 0;
    }
    frames.push({ index, input: { ...input, jump: launched }, previous, state, steps });
  }
  return frames;
}

const changed = (before, after) =>
  before.grounded !== after.grounded || before.crashed !== after.crashed ||
  before.popped !== after.popped || before.switchRiding !== after.switchRiding ||
  (before.stumble > 0) !== (after.stumble > 0);

const range = (from, to, step) => {
  const values = [];
  for (let value = from; value <= to + 1e-9; value += step) values.push(value);
  return values;
};

/** Every fixture, by function name. Pure: writes nothing. */
export function recordAll() {
  const fixtures = new Map();
  const add = (fn, cases, tolerance = TOLERANCE) => {
    const existing = fixtures.get(fn);
    if (existing) existing.cases.push(...cases);
    else fixtures.set(fn, { fn, tolerance, cases: [...cases] });
  };
  const rides = new Map(RIDES.map((ride) => [ride.name, simulate(ride)]));
  const frameAt = (name, index) => {
    const frames = rides.get(name);
    return frames[Math.min(index, frames.length - 1)];
  };

  // ---- riding, one physics step at a time ----
  const ride = (state, input, delta, environment) => stepRider(state, input, delta,
    { ...environment, surfaceHeight: terrain.snowSurfaceHeight });
  for (const [name, frames] of rides) {
    let count = 0;
    const cases = [];
    for (const frame of frames) {
      for (const step of frame.steps) {
        if (count % STEP_STRIDE === 0 || changed(step.before, step.after)) {
          cases.push(entry(`${name}:${count}`,
            [step.before, step.input, step.delta, step.environment],
            ([state, input, delta, environment]) => ride(state, input, delta, environment)));
        }
        count += 1;
      }
    }
    add("stepRider", cases);
  }

  // ---- single steps no ride reaches: a ride's state with something changed ----
  const powder = { surface: "powder", lipDistance: Infinity };
  const riding = frameAt("carve-left", 100).state;
  const flying = frameAt("pop-clean", 100).state;
  // The last airborne step before pop-clean touches down.
  const touchdown = rides.get("pop-clean").flatMap((frame) => frame.steps)
    .find((step) => !step.before.grounded && step.after.grounded);
  const landing = (changes) => [{ ...touchdown.before, ...changes }, touchdown.input, touchdown.delta, powder];
  const travel = touchdown.before.heading;
  const crafted = {
    "no-time": [riding, { ...NO_INPUT, carve: -1 }, 0, powder],
    "no-time-flying": [flying, NO_INPUT, 0, powder],
    "long-step": [riding, { ...NO_INPUT, carve: -1 }, 0.2, powder],
    "no-input-given": [riding, {}, 1 / 120, { surface: "powder" }],
    "steep": [riding, NO_INPUT, 1 / 120, { ...powder, slopeGrade: 2 }],
    "flat": [riding, NO_INPUT, 1 / 120, { ...powder, slopeGrade: -1 }],
    "lip-by-time": [riding, { ...NO_INPUT, jump: 1 }, 1 / 120, { surface: "powder", timeToLip: 0.05 }],
    "lip-far-by-time": [riding, { ...NO_INPUT, jump: 1 }, 1 / 120, { surface: "powder", timeToLip: 0.5 }],
    "lip-behind": [riding, { ...NO_INPUT, jump: 1 }, 1 / 120, { surface: "powder", timeToLip: -1, lipDistance: -1 }],
    "unknown-snow": [riding, NO_INPUT, 1 / 120, { surface: "lava", lipDistance: Infinity }],
    "stopped": [createRiderState({ surface: "powder", speed: 0 }), NO_INPUT, 1 / 120, powder],
    "stopped-flying": [{ ...flying, speed: 0, velocity: { across: 0, downhill: 0 } }, NO_INPUT, 1 / 120, powder],
    "worn-out": [{ ...riding, impactMeter: 80 }, { ...NO_INPUT, carve: -1 }, 1 / 120, powder],
    "heaved": [{ ...riding, bodyHeave: riding.bodyHeave + 2 }, NO_INPUT, 1 / 120, powder],
    "over-spun-pop": [{ ...riding, turnRate: 40 }, { ...NO_INPUT, jump: 1, steer: 1 }, 1 / 120, powder],
    "hard-landing": landing({ worldVerticalVelocity: touchdown.before.worldVerticalVelocity - 12 }),
    "worn-out-landing": landing({ impactMeter: 99, worldVerticalVelocity: touchdown.before.worldVerticalVelocity - 9 }),
    "spinning-landing": landing({ spinVelocity: 4, angularMomentum: 4 }),
    "sideways-landing": landing({ boardYaw: travel + 1.5, worldVerticalVelocity: touchdown.before.worldVerticalVelocity - 4 }),
    "nearly-sideways-landing": landing({ boardYaw: travel + 1.1 }),
    "switch-landing": landing({ boardYaw: travel + 2.9 }),
    "tweaked-landing": landing({ tweak: 1 }),
    "held-crouch-landing": [{ ...touchdown.before, crouchHeld: true, crouchPressedAge: 0.5 },
      { ...touchdown.input, crouch: 1 }, touchdown.delta, powder],
    "slash-off-a-roller-landing": landing({ popped: false, airtime: 0.6, takeoffSlip: 0.5,
      boardYaw: travel + 0.7 }),
    // A float never popped, set down barely faster than the hill falls away.
    "skimmed": landing({ popped: false, airtime: 0.1,
      worldVerticalVelocity: touchdown.after.hillRate - 0.5,
      worldHeight: touchdown.before.worldHeight - touchdown.before.air }),
  };
  add("stepRider", Object.entries(crafted).map(([name, args]) =>
    entry(`crafted:${name}`, args, ([state, input, delta, environment]) => ride(state, input, delta, environment))));

  // ---- whole rides, start to finish: every frame of every ride, by digest ----
  // What the Luau needs to play a ride itself: the start, the keys held as runs of
  // frames with the same keys, and how the ride is set up.
  const replayArgs = (ride, frames) => {
    const runs = [];
    for (const frame of frames) {
      const key = JSON.stringify(frame.input);
      const last = runs.at(-1);
      if (last && last.key === key) last.frames += 1;
      else runs.push({ key, frames: 1, input: frame.input });
    }
    return [encodeValue(rideStart(ride)),
      runs.map((run) => ({ frames: run.frames, input: encodeValue(run.input) })),
      encodeValue({ surface: rideSurface(ride), knock: ride.knock, every: ride.every })];
  };
  add("wholeRide", RIDES.map((ride) => {
    const frames = rides.get(ride.name);
    return {
      label: ride.name,
      args: replayArgs(ride, frames),
      expect: encodeValue({
        trace: frames.map((frame) => stateDigest(frame.state)),
        final: frames.at(-1).state,
      }),
    };
  }), DRIFT_TOLERANCE);

  // ---- what the player sees of each ride: the animated pose, the camera, the score ----
  // Stepped as src/rider/index.js and src/game-loop/index.js step them, once a frame
  // (or once every `every` frames), each from what the frame before left.
  const first = new Set(FIRST_RIDES.map((ride) => ride.name));
  const skeletonRides = [];
  // Every frame shown of the rides the pose sheet's six poses are picked from.
  const sheetRides = new Map(["straight", "carve-right", "carve-left", "crouch-pump", "side-hit-grab",
    "pop-crash"].map((name) => [name, []]));
  // Every frame shown of every ride, for the snow its board throws and the trench it leaves.
  const snowFrames = [];
  add("shownRide", [...RIDES, QUIET_RIDE].map((ride) => {
    const frames = rides.get(ride.name) ?? simulate(ride);
    const every = ride.every ?? 1;
    const delta = FRAME * every;
    const hill = { height: snow(rideSurface(ride)) };
    const animator = createRiderAnimator();
    let camera = createCameraState();
    let tracker = createAirScoreTracker();
    let before;
    let pose;
    let flourish = "";
    const seen = { poses: [], cameras: [], awards: [], flourishes: [] };
    if (first.has(ride.name)) seen.checkpoints = [];
    const model = createRiderModel();
    const bones = { frames: [] };
    if (first.has(ride.name)) bones.checkpoints = [];
    for (const frame of frames) {
      if (frame.index % every !== every - 1) continue;
      pose = animator.step(frame.state, frame.input, delta);
      const stood = footing(frame.state, pose);
      sheetRides.get(ride.name)?.push({ index: frame.index, state: frame.state, pose, stood });
      if (every === 1) snowFrames.push({ name: ride.name, index: frame.index, state: frame.state, pose });
      model.update(frame.state, pose, stood.ground, stood.normal, stood.plane);
      bones.final = skeletonOf(model);
      bones.frames.push(digest(bones.final, HEAD_TURN_FIELDS));
      if (bones.checkpoints && frame.index % 60 === 59) {
        bones.checkpoints.push({ frame: frame.index, skeleton: bones.final });
      }
      camera = stepCamera(camera, frame.state, delta, hill);
      const scored = stepAirScore(tracker, before ?? frame.state, frame.state, pose);
      tracker = scored.tracker;
      before = frame.state;
      if (scored.award) seen.awards.push({ frame: frame.index, ...scored.award });
      if (pose.flourish !== flourish) {
        flourish = pose.flourish;
        if (flourish) seen.flourishes.push({ frame: frame.index, name: flourish });
      }
      seen.poses.push(digest(pose)[0]);
      seen.cameras.push(digest(camera, CAMERA_FAR_FIELDS));
      if (seen.checkpoints && frame.index % 30 === 29) {
        seen.checkpoints.push({ frame: frame.index, pose, camera });
      }
    }
    skeletonRides.push({ label: ride.name, args: replayArgs({ ...ride, every }, frames),
      expect: encodeValue(bones) });
    return {
      label: ride.name,
      args: replayArgs({ ...ride, every }, frames),
      expect: encodeValue({ ...seen, finalPose: pose, finalCamera: camera }),
    };
  }), CHAINED_TOLERANCE);

  // ---- the skeleton under each of those poses: where every joint and part is ----
  // The model remembers from frame to frame (where the head was looking, how the
  // board left the snow), so it is fed every frame shown, on the ground the scene gives it.
  add("skeletonRide", skeletonRides, CHAINED_TOLERANCE);

  // ---- the snow the board throws, and the trench it leaves ----
  // The spray of every ride: every tenth frame that throws any, every fiftieth that
  // throws none. And the whole trench of a few. (At every fifth frame of them all,
  // and ten whole trenches, these two were 1.4 MB of the 5 that had to be pushed.)
  const sprayCases = [];
  const trailSteps = new Map();
  for (const { name, index, state, pose } of snowFrames) {
    const shown = { boardYaw: pose.boardYaw, boardRoll: pose.boardRoll };
    const thrown = skidSpray(state, shown);
    if (index % (thrown.rate > 0 || thrown.tailRate > 0 ? 10 : 50) === 0) {
      sprayCases.push(entry(`${name}:${index}`, [trimmed(state, (rider) => skidSpray(rider, shown)), shown],
        ([rider, shownPose]) => skidSpray(rider, shownPose)));
    }
    if (!trailSteps.has(name)) trailSteps.set(name, []);
    trailSteps.get(name).push([
      trimmed(state, (rider) => createSnowTrail().update(rider, shown.boardYaw)), shown.boardYaw]);
  }
  add("skidSpray", sprayCases);
  const sliding = { speed: 14, heading: 0.2, boardYaw: 1.1, surface: "powder", skid: 0.6, air: 0 };
  add("skidSpray", Object.entries({
    "nothing known": [{}, {}],
    "sliding sideways": [sliding, { boardYaw: 1.1, boardRoll: 0.3 }],
    "sliding the other way": [{ ...sliding, boardYaw: -1.3 }, { boardYaw: -1.3, boardRoll: -0.4 }],
    "sliding flat": [sliding, { boardYaw: 1.1, boardRoll: 0 }],
    "no pose": [sliding, {}],
    "just off the snow": [{ ...sliding, air: 0.07 }, { boardYaw: 1.1, boardRoll: 0.3 }],
    "in the air": [{ ...sliding, air: 0.09 }, { boardYaw: 1.1, boardRoll: 0.3 }],
    "down": [{ ...sliding, crashed: true }, { boardYaw: 1.1, boardRoll: 0.3 }],
    "on a rail": [{ ...sliding, surface: "rail" }, { boardYaw: 1.1, boardRoll: 0.3 }],
    "on ice": [{ ...sliding, surface: "ice" }, { boardYaw: 1.1, boardRoll: 0.3 }],
    "on snow with no name": [{ ...sliding, surface: "corn" }, { boardYaw: 1.1, boardRoll: 0.3 }],
    "carving clean": [{ speed: 26, heading: 0.5, boardYaw: 0.5, surface: "groomed", skid: 0 },
      { boardYaw: 0.5, boardRoll: 0.7 }],
    "carving switch": [{ speed: 26, heading: 0.5, boardYaw: 0.5 + Math.PI, surface: "powder", skid: 0.2 },
      { boardYaw: 0.5 + Math.PI, boardRoll: -0.6 }],
    "its own velocity": [{ ...sliding, velocity: { across: -6, downhill: 11 } }, { boardYaw: 1.1, boardRoll: 0.2 }],
  }).map(([label, args]) => entry(`crafted:${label}`, args, ([rider, shownPose]) => skidSpray(rider, shownPose))));
  add("sweptHalfWidth", range(-3.2, 3.2, 0.4).flatMap((board) => [0, 0.7, -1.9].map((travel) =>
    entry(`misc:${board.toFixed(1)}:${travel}`, [board, travel], ([a, b]) => sweptHalfWidth(a, b)))));
  // A cell of the drawn snow: its corners, and places in it, on it and past it.
  const inCell = [-0.2, 0, 0.25, 0.5, 0.75, 1, 1.3];
  add("drawnCellHeight", [[1, 2, 4, 8], [0.3, -0.1, 0.25, 0.6], [5, 5, 5, 5]].flatMap((corners, cell) =>
    inCell.flatMap((u) => inCell.map((v) => entry(`misc:${cell}:${u}:${v}`, [...corners, u, v],
      (args) => drawnCellHeight(...args))))));
  // Wide (skid); lifted, down and up again (pop-crash); each depth of snow.
  add("snowTrail", ["skid", "pop-crash", "slush", "ice-edge-catch", "rail-edge"].map((name) =>
    entry(name, [trailSteps.get(name).slice(0, name === "skid" ? 120 : Infinity)], ([steps]) => {
      const trail = createSnowTrail();
      for (const [rider, boardYaw] of steps) trail.update(rider, boardYaw);
      return trail.points();
    })));
  // A wide spacing; a second run begun back at the top, which wipes the first; and
  // a reach so short that the second run outruns it and lets go of its own start.
  add("snowTrail", [entry("crafted:a new run, then past a short reach",
    [[...trailSteps.get("carve-right").slice(0, 60), ...trailSteps.get("straight").slice(0, 120)], { reach: 20, spacing: 1.5 }],
    ([steps, options]) => {
      const trail = createSnowTrail(options);
      for (const [rider, boardYaw] of steps) trail.update(rider, boardYaw);
      return trail.points();
    })]);

  // ---- what the rest of the game reads off a rider, sampled along the first rides ----
  for (const { name } of FIRST_RIDES) {
    const frames = rides.get(name);
    const sampled = frames.filter((frame, index) => index % 15 === 0 || index === frames.length - 1);
    // The animated pose is held at every frame by `shownRide`; these say which field is off.
    add("getRiderPose", frames.filter((frame) => frame.index % 40 === 0).map((frame) =>
      entry(`${name}:${frame.index}`, [frame.state, frame.input],
        ([state, input]) => getRiderPose(state, input))));
    add("courseSpeedForRider", sampled.map((frame) =>
      entry(`${name}:${frame.index}`, [trimmed(frame.state, courseSpeedForRider)],
        ([state]) => courseSpeedForRider(state))));
    add("riderOutsideCourse", sampled.map((frame) =>
      entry(`${name}:${frame.index}`, [trimmed(frame.state, riderOutsideCourse)],
        ([state]) => riderOutsideCourse(state))));
  }

  // A rider with little known about them: everything the pose can do without, left out.
  const known = { edge: 0.2, elapsed: 3, heading: 0.1, speed: 12 };
  add("getRiderPose", Object.entries({
    bare: [known, {}],
    "goofy-switch-rail": [{ ...known, edge: -0.4, stance: "goofy", switchRiding: true, surface: "rail" },
      { crouch: 0.6, carve: -1, steer: 2, stretch: 0.5 }],
    "just-down": [{ ...known, crashed: true, crashReason: "hazard", crashSpin: -1 }, {}],
    "sat-down": [{ ...known, speed: 8, crashed: true, crashReason: "impact-overload", crashTimer: 1.3 }, {}],
    "caught-fast": [{ ...known, speed: 30, crashed: true, crashReason: "edge-catch", crashTimer: 1.7,
      crashSpin: 1, boardYaw: 2.4, crashAngularVelocity: -2 }, {}],
    "getting-up": [{ ...known, crashed: true, crashReason: "landing-edge", crashTimer: 0.5,
      switchRiding: true, crashSpin: 1 }, {}],
    flying: [{ ...known, air: 0.6, airtime: 0.1, verticalVelocity: -3, tweak: 0.5, lean: -0.3 },
      { crouch: 1 }],
  }).map(([name, args]) => entry(`sparse:${name}`, args, ([state, input]) => getRiderPose(state, input))));

  // ---- the animator and the camera remember: a case marked `reset` starts afresh ----
  // Every frame of every ride is held by `shownRide`. These are the steps no ride takes.
  const animated = (label, steps) => {
    const animator = createRiderAnimator();
    add("animator", steps.map((args, order) => entry(`crafted:${label}:${order}`, args,
      ([state, input, delta]) => animator.step(state, input, delta),
      order === 0 ? { reset: true } : {})), CHAINED_TOLERANCE);
  };
  const carving = frameAt("carve-left", 100);
  const grabbing = rides.get("side-hit-grab").find((frame) => frame.state.air > 0.5 && frame.input.crouch > 0);
  animated("no-time", [[carving.state, carving.input, 0], [carving.state, carving.input, 0]]);
  animated("long-steps", [[carving.state, carving.input, 0.5], [frameAt("carve-left", 130).state, {}, 0.07],
    [frameAt("carve-left", 131).state, {}, NaN]]);
  animated("grab-let-go", [[grabbing.state, grabbing.input, 1 / 30],
    [grabbing.state, { ...grabbing.input, crouch: 0 }, 1 / 30],
    [grabbing.state, { ...grabbing.input, crouch: 0 }, 1 / 30]]);
  animated("sparse", [[known, {}, 1 / 60], [{ ...known, elapsed: 3.02, air: 0.4, verticalVelocity: 2 }, {}, 1 / 60]]);

  const filmed = (label, steps) => {
    let camera = createCameraState(steps[0].from);
    const cases = [];
    for (const [order, { rider, delta = FRAME, surface }] of steps.entries()) {
      const hill = surface ? { height: snow(surface) } : undefined;
      const recorded = entry(`crafted:${label}${order ? `:${order}` : ""}`,
        surface ? [camera, rider, delta, surface] : [camera, rider, delta],
        ([from, state, time]) => stepCamera(from, state, time, hill),
        order === 0 ? { reset: true } : {});
      cases.push(recorded);
      camera = decodeValue(recorded.expect);
    }
    add("stepCamera", cases, CHAINED_TOLERANCE);
  };
  const airborne = frameAt("pop-clean", 100).state;
  filmed("no-hill", [{ rider: carving.state }, { rider: frameAt("carve-left", 101).state }]);
  filmed("fresh", [{ rider: carving.state, surface: "powder" },
    { rider: frameAt("carve-left", 101).state, surface: "powder" }]);
  filmed("long-step", [{ rider: airborne, delta: 0.5, surface: "powder" },
    { rider: airborne, delta: 0, surface: "powder" }, { rider: airborne, delta: NaN, surface: "groomed" }]);
  filmed("nothing-known", [{ rider: {}, surface: "powder" }]);
  filmed("standing", [{ rider: { heading: 0.3, speed: 14, position: { across: 2, downhill: 50 }, lean: -0.6,
    steer: -1, slash: 0.8 }, surface: "powder" }]);
  filmed("placed", [{ from: { position: { across: 4, downhill: 120 }, roll: 0.2, zoom: 1.1, fov: 90,
    dip: 0.6, framing: -3, action: 2, travelHeading: -2.9 },
    rider: { ...airborne, tweak: -0.8, landingImpact: 14, gForce: 2, velocity: { across: -9, downhill: 0.1 } },
    surface: "powder" }]);

  add("createCameraState", [
    entry("misc:default", [{}], ([overrides]) => createCameraState(overrides)),
    entry("misc:placed", [{ position: { across: 4, downhill: 120 }, roll: 0.2, zoom: 1.1, fov: 90 }],
      ([overrides]) => createCameraState(overrides)),
    entry("misc:out-of-range", [{ position: { across: NaN }, fov: 10, framing: 4, action: -3, dip: 0.4,
      travelHeading: 1.2, zoom: NaN }], ([overrides]) => createCameraState(overrides)),
  ]);

  // ---- trick scoring, frame by frame through each air ----
  for (const name of ["pop-clean", "pop-spin-180", "pop-crash", "side-hit-grab"]) {
    let tracker = createAirScoreTracker();
    const cases = [];
    for (const frame of rides.get(name)) {
      const pose = getRiderPose(frame.state, frame.input);
      const use = (previous, current, shown) => stepAirScore(tracker, previous, current, shown);
      const previous = trimmed(frame.previous, (state) => use(state, frame.state, pose));
      const current = trimmed(frame.state, (state) => use(frame.previous, state, pose));
      const shown = trimmed(pose, (value) => use(frame.previous, frame.state, value));
      const flying = !frame.previous.grounded || !frame.state.grounded;
      if (cases.length > 0 && !flying && !tracker.active) continue;
      const recorded = entry(`${name}:${frame.index}`, [tracker, previous, current, shown],
        ([from, before, after, value]) => stepAirScore(from, before, after, value),
        cases.length === 0 ? { reset: true } : {});
      cases.push(recorded);
      tracker = decodeValue(recorded.expect).tracker ?? { active: null };
    }
    add("stepAirScore", cases);
  }

  // ---- the frame loop's helpers ----
  add("planPhysicsSteps", [0, -1, NaN, 1 / 120, 1 / 60, 0.0167, 1 / 30, 0.1, 1 / 119.9, 0.0084]
    .map((delta, index) => entry(`misc:${index}`, [delta], ([value]) => planPhysicsSteps(value))));
  const speedCases = [];
  for (const [name, index] of [["straight", 60], ["straight", 200], ["carve-left", 100],
    ["pop-clean", 100], ["pop-crash", 170], ["butter-switch", 200]]) {
    for (const target of [10, 20, 40, NaN, -1]) {
      speedCases.push(entry(`${name}:${index}:${speedCases.length}`, [frameAt(name, index).state, target],
        ([state, speed]) => setRiderSpeed(state, speed)));
    }
  }
  add("setRiderSpeed", speedCases);

  // ---- starting, and being knocked down ----
  add("createRiderState", [
    entry("misc:default", [{}], ([overrides]) => createRiderState(overrides)),
    entry("misc:ice", [{ speed: 20, surface: "ice" }], ([overrides]) => createRiderState(overrides)),
    entry("misc:placed", [{ position: { across: -20, downhill: 40 } }],
      ([overrides]) => createRiderState(overrides)),
    entry("misc:goofy", [{ stance: "goofy" }], ([overrides]) => createRiderState(overrides)),
    // Every number far too big, far too small, and not a number: each is held to its range.
    ...[9, -9, NaN].map((value) => entry(`misc:all:${value}`,
      [Object.fromEntries(Object.entries(frameAt("carve-left", 120).state).map(([key, item]) =>
        [key, typeof item === "number" ? value : item]))],
      ([overrides]) => createRiderState(overrides))),
    entry("misc:flying", [{ air: 1.5, verticalVelocity: 2, switchRiding: true, popCharge: 0.4, edge: 0.3 }],
      ([overrides]) => createRiderState(overrides)),
    entry("misc:velocity-only", [{ velocity: { across: 3 }, speed: 21, surface: "nonsense", grounded: false }],
      ([overrides]) => createRiderState(overrides)),
    entry("carve-left:120", [frameAt("carve-left", 120).state],
      ([overrides]) => createRiderState(overrides)),
    entry("pop-clean:100", [frameAt("pop-clean", 100).state],
      ([overrides]) => createRiderState(overrides)),
    entry("pop-crash:200", [frameAt("pop-crash", 200).state],
      ([overrides]) => createRiderState(overrides)),
  ]);
  const edge = rides.get("off-the-edge").find((frame) => riderOutsideCourse(frame.state));
  add("crashRiderOnHazard", [
    entry("off-the-edge:edge", [edge.state, { kind: "course-edge", x: edge.state.position.across }],
      ([state, hazard]) => crashRiderOnHazard(state, hazard)),
    entry("pop-clean:100", [frameAt("pop-clean", 100).state, { kind: "course-edge", x: 24.5 }],
      ([state, hazard]) => crashRiderOnHazard(state, hazard)),
    entry("straight:120", [frameAt("straight", 120).state, { kind: "course-edge", x: -24.2 }],
      ([state, hazard]) => crashRiderOnHazard(state, hazard)),
    entry("butter-switch:300", [frameAt("butter-switch", 300).state, { kind: "steer", x: 0 }],
      ([state, hazard]) => crashRiderOnHazard(state, hazard)),
  ]);

  // ---- the hill ----
  const distances = [0, 1, 50, 600, 1200, 2400, 5000, -5, NaN];
  add("riderSpeedRangeAt", distances.map((distance, index) =>
    entry(`misc:${index}`, [distance], ([value]) => riderSpeedRangeAt(value))));
  add("baseSlopeHeightAt", distances.map((distance, index) =>
    entry(`misc:${index}`, [distance], ([value]) => baseSlopeHeightAt(value))));
  const spots = [];
  for (const across of [-30, -24, -20, -12.5, -3, 0, 3.3, 12, 20, 24, 30]) {
    for (const downhill of [0, 10, 40, 62, 75, 89, 90, 91, 100, 120, 172, 500, 1234.5, 5000]) {
      spots.push([across, downhill]);
    }
  }
  // Either side of each line the first side hit draws: its width, its reach, its ramp and run-out.
  for (const across of [-22.41, -22.39, -17.61, -17.59, -23.61, -23.59, -20.9, -19.2]) {
    for (const downhill of [77.99, 78.01, 61.99, 62.01, 64.5, 65.5, 85, 90.01, 93, 95.99, 96.01, 107.99, 108.01, 114, 119.99, 120.01]) {
      spots.push([across, downhill]);
    }
  }
  const terrainCases = { sampleSnowTerrain: [], snowSurfaceHeight: [], snowSurfaceNormal: [] };
  spots.forEach(([across, downhill], index) => {
    // Powder everywhere (it is what the game rides); the other snows on a spread of spots.
    const surfaces = index % 7 === 0 ? SURFACE_NAMES : ["powder"];
    for (const surface of surfaces) {
      const label = `misc:${across}:${downhill}:${surface}`;
      terrainCases.sampleSnowTerrain.push(entry(label, [{ across, downhill }, surface],
        ([position, name]) => sampleSnowTerrain(position, name)));
      terrainCases.snowSurfaceHeight.push(entry(label, [across, downhill, surface],
        (args) => terrain.snowSurfaceHeight(...args)));
      terrainCases.snowSurfaceNormal.push(entry(label, [across, downhill, surface],
        (args) => terrain.snowSurfaceNormal(...args)));
    }
  });
  for (const [fn, cases] of Object.entries(terrainCases)) add(fn, cases);

  add("sideHitFeatureAt", [0, 1, 2, 3, 4, 5, 6, 40, -1, 2.7, NaN].map((index) =>
    entry(`misc:${index}`, [index], ([value]) => terrain.sideHitFeatureAt(value))));
  const hitSpots = spots.filter(([across]) => Math.abs(across) >= 12);
  add("sideHitFeatureNear", hitSpots.flatMap(([across, downhill]) => [0, 6, 12].map((reach) =>
    entry(`misc:${across}:${downhill}:${reach}`, [downhill, across, reach],
      (args) => terrain.sideHitFeatureNear(...args)))));
  add("sideHitLipDistance", spots.map(([across, downhill]) =>
    entry(`misc:${across}:${downhill}`, [across, downhill],
      (args) => terrain.sideHitLipDistance(...args))));
  add("sideHitReliefAt", spots.map(([across, downhill]) =>
    entry(`misc:${across}:${downhill}`, [across, downhill],
      (args) => terrain.sideHitReliefAt(...args))));

  const ruts = [];
  for (const [across, downhill] of [[0, 0], [0.2, 0], [0, 0.5], [0.4, -0.3], [0.7, 0.2], [2, 2], [-0.45, 0.9], [0.03, 0], [0.06, 0.02]]) {
    for (const [halfWidth, depth] of [[0.5, 0.12], [0.3, 0.05], [0, 0.1], [NaN, NaN], [0.5, -1], [NaN, 0.1], [0.04, 0.2]]) {
      ruts.push(entry(`misc:${across}:${downhill}:${halfWidth}:${depth}`,
        [across, downhill, halfWidth, depth], (args) => terrain.snowRutProfile(...args)));
    }
  }
  add("snowRutProfile", ruts);

  const along = [0, 1, 17.5, 36, 71, 72, 144, 300, 1000, 4321, -3, NaN];
  for (const fn of ["courseCenterAt", "courseReliefAt", "courseBendAt", "sceneryTier", "biomeAt"]) {
    add(fn, along.map((distance, index) =>
      entry(`misc:${index}`, [distance], ([value]) => course[fn](value))));
  }
  add("courseWidthFactor", along.flatMap((travel, index) => [0, 30, 120].map((ahead) =>
    entry(`misc:${index}:${ahead}`, [travel, ahead], (args) => course.courseWidthFactor(...args)))));
  // One section of each biome at least: summit, forest (4-7), rocky (8-11), glow (12-15).
  add("createSlopeChunk", [0, 1, 2, 5, 7, 9, 11, 13, 30].flatMap((index) => [
    entry(`misc:${index}`, [index, {}], (args) => course.createSlopeChunk(...args)),
    entry(`misc:${index}:seeded`, [index, { halfWidth: 20, seed: 7 }],
      (args) => course.createSlopeChunk(...args)),
  ]));
  add("visibleSlopeChunks", [[0, 100], [35, 100], [36, 100], [500, 246], [1234.5, 60]]
    .map(([distance, view]) => entry(`misc:${distance}:${view}`, [distance, view, {}],
      (args) => course.visibleSlopeChunks(...args))));

  // ---- rules that take the snow as a function: recorded by the surface's name ----
  const overSurface = (fn, names, cases) => cases.flatMap((rest) => names.map((name) =>
    entry(`misc:${name}:${rest.join(":")}`, [name, ...rest],
      ([surface, ...numbers]) => fn(surfaceNamed(surface), ...numbers))));
  const places = [[0, 0], [0, 26], [0, 30], [0, 34], [3.5, 12.25], [-11, 80], [20, 400.5]];
  add("smoothHeight", overSurface(smoothHeight, ["wave", "kicker"], places));
  add("smoothHeight_snow", overSurface(smoothHeight, ["snow:powder", "snow:groomed"],
    [...places, [-20, 88], [-20, 91]]));
  const headings = places.flatMap((place) => [0, 0.6, -1.2, Math.PI / 2].map((yaw) => [...place, yaw]));
  add("planeBoard", overSurface(planeBoard, ["wave", "kicker"], headings));
  add("planeBoard_snow", overSurface(planeBoard, ["snow:powder"],
    [...headings, [-20, 88, 0], [-20, 91, 0.3]]));

  // ---- the legs, carried over each test surface at speed ----
  for (const name of ["wave", "kicker"]) {
    const surface = SURFACES[name];
    const speed = 22;
    const delta = 1 / 120;
    let legs = { onSnow: true, ride: 0, height: 0, velocity: -0.34 * speed, leg: 0 };
    const cases = [];
    for (let step = 0; step < 360; step += 1) {
      const from = step * delta * speed;
      const to = (step + 1) * delta * speed;
      const time = step * delta;
      const ground = {
        snowFrom: surface(0, from),
        snowTo: surface(0, to),
        carryFrom: smoothHeight(surface, 0, from),
        carryTo: smoothHeight(surface, 0, to),
      };
      const controls = {
        soak: time > 0.9 && time < 1.2 ? 1 : 0,
        airTarget: time > 1.6 ? 0.2 : time > 1.45 ? -0.3 : -0.12,
      };
      const wasOnSnow = legs.onSnow;
      const recorded = entry(`${name}:${step}`, [legs, ground, controls, delta],
        (args) => stepLegs(...args));
      const next = decodeValue(recorded.expect);
      if (step % 4 === 0 || next.onSnow !== wasOnSnow) cases.push(recorded);
      legs = { onSnow: next.onSnow, ride: next.ride, height: next.height,
        velocity: next.velocity, leg: next.leg };
    }
    add("stepLegs", cases);
  }
  // Leg steps no surface ride reaches: other step lengths, full reach, soaked kicks, a throw.
  const flat = { snowFrom: 0, snowTo: 0, carryFrom: 0, carryTo: 0 };
  const dropping = { snowFrom: 0, snowTo: -1, carryFrom: 0, carryTo: -0.2 };
  const rising = { snowFrom: 0, snowTo: 0.3, carryFrom: 0, carryTo: 0.05 };
  const standing = { onSnow: true, ride: 0, height: 0, velocity: 0, leg: 0 };
  const falling = { onSnow: false, ride: 0, height: 0.8, velocity: -2, leg: 0.1 };
  const kicked = { ...standing, ride: 0.44, velocity: 6 };
  const legSteps = {
    "no-time": [standing, flat, {}, 0],
    "no-time-flying": [falling, flat, {}, 0],
    "two-substeps": [standing, rising, {}, 1 / 60],
    "four-substeps": [standing, rising, {}, 1 / 30],
    "just-over-one-substep": [standing, rising, {}, 0.008335],
    "long-fall": [falling, flat, { airTarget: -0.2 }, 0.05],
    "reaching": [{ ...falling, leg: 0.44 }, flat, { airTarget: 0.9 }, 1 / 30],
    "tucking": [{ ...falling, leg: -0.41 }, flat, { airTarget: -0.9 }, 1 / 30],
    "stretched": [{ ...standing, ride: 0.6 }, flat, {}, 1 / 120],
    "squashed": [{ ...standing, ride: -0.6 }, flat, {}, 1 / 120],
    "snow-drops-away": [standing, dropping, {}, 1 / 120],
    "kicked-off": [kicked, flat, {}, 1 / 120],
    "kicked-off-half-soaked": [kicked, flat, { soak: 0.5 }, 1 / 120],
    "kicked-off-over-soaked": [kicked, flat, { soak: 3 }, 1 / 120],
    // Either side of the line past which the body counts as thrown.
    "thrown": [{ ...standing, ride: 0.249115, velocity: 0.2 }, flat, {}, 1 / 120],
    "not-quite-thrown": [{ ...standing, ride: 0.2489, velocity: 0.2 }, flat, {}, 1 / 120],
    "lands-bottomed": [{ ...falling, height: -0.3, velocity: -8 }, flat, {}, 1 / 120],
    "brushes-a-crest": [{ ...falling, height: 0.05, velocity: 3 }, rising, {}, 1 / 120],
    "nothing-known": [{ onSnow: true }, flat, {}, 1 / 120],
    "nothing-known-flying": [{ onSnow: false }, flat, {}, 1 / 120],
  };
  add("stepLegs", Object.entries(legSteps).map(([name, args]) =>
    entry(`crafted:${name}`, args, (values) => stepLegs(...values))));

  // ---- small tables ----
  const verdicts = [];
  // Each line the verdict draws is sampled on it and a hair past it.
  for (const misalign of [0, 0.2, Math.PI / 9, Math.PI / 9 * 1.0005, 0.6, 1.0, Math.PI * 7 / 18,
    Math.PI * 7 / 18 * 1.0005, 1.4, 3]) {
    for (const impact of [0, 1.19, 1.2, 1.2005, 1.21, 3, 3.3, 3.3015, 6, 12]) {
      for (const meter of [0, 60, 99.9, 100]) {
        verdicts.push(entry(`misc:${verdicts.length}`, [{ misalign, impact, meter }],
          ([landing]) => landingVerdict(landing)));
      }
    }
  }
  add("landingVerdict", verdicts);
  add("armTargets", [
    {},
    { crouch: 0.8, tilt: 0.6, speed: 24, elapsed: 3.2 },
    { crouch: 0.8, tilt: -0.7, speed: 24, elapsed: 1.1, sway: 0.2, swing: -0.3, float: 0.05 },
    { airborne: 1, airOpen: 0.7, airStyle: 0.5, lift: 0.4, elapsed: 2 },
    { airborne: 1, crouch: 1, drift: 0.3, switchRiding: true },
    { collapse: 1, stumble: 0.4, speed: 6 },
    { lead: { x: 0.1, y: 0.2, out: 0.05 }, trail: { x: -0.1, y: 0.1, out: 0.2 } },
  ].map((options, index) => entry(`misc:${index}`, [options], ([value]) => armTargets(value))));

  // ---- the rider's own small moves ----
  add("flourish", Object.keys(FLOURISHES).flatMap((name) => range(0, 1, 0.05).map((progress) =>
    entry(`${name}:${progress.toFixed(2)}`, [name, Number(progress.toFixed(2))],
      ([move, share]) => ({ seconds: FLOURISHES[move].seconds, ...FLOURISHES[move].at(share) })))));
  const counts = [...Array(18).keys()];
  add("flourishAfter", counts.map((count) => entry(`misc:${count}`, [count], ([value]) => flourishAfter(value))));
  add("flourishGap", counts.map((count) => entry(`misc:${count}`, [count], ([value]) => flourishGap(value))));

  // ---- three.js's own vector and quaternion math, as the skeleton uses it ----
  // Numbers from a fixed sequence, so every recording is the same.
  let seed = 20261203;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const spread = (size = 1) => (random() * 2 - 1) * size;
  const vector = (size = 2) => ({ x: spread(size), y: spread(size), z: spread(size) });
  const unit = () => {
    const turned = new THREE.Quaternion(spread(), spread(), spread(), spread()).normalize();
    return { x: turned.x, y: turned.y, z: turned.z, w: turned.w };
  };
  const v3 = (value) => new THREE.Vector3(value.x, value.y, value.z);
  const q4 = (value) => new THREE.Quaternion(value.x, value.y, value.z, value.w);
  const xyz = (value) => ({ x: value.x, y: value.y, z: value.z });
  const xyzw = (value) => ({ x: value.x, y: value.y, z: value.z, w: value.w });
  const MATH = {
    setFromEuler: (x, y, z, order) => xyzw(new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, order))),
    setFromAxisAngle: (axis, angle) => xyzw(new THREE.Quaternion().setFromAxisAngle(v3(axis), angle)),
    multiply: (a, b) => xyzw(q4(a).multiply(q4(b))),
    premultiply: (a, b) => xyzw(q4(a).premultiply(q4(b))),
    invert: (a) => xyzw(q4(a).invert()),
    slerp: (a, b, share) => xyzw(q4(a).slerp(q4(b), share)),
    applyQuaternion: (point, turn) => xyz(v3(point).applyQuaternion(q4(turn))),
    normalize: (point) => xyz(v3(point).normalize()),
    divideScalar: (point, by) => xyz(v3(point).divideScalar(by)),
    lerp: (from, to, share) => xyz(v3(from).lerp(v3(to), share)),
    crossVectors: (a, b) => xyz(new THREE.Vector3().crossVectors(v3(a), v3(b))),
    addScaledVector: (point, step, by) => xyz(v3(point).addScaledVector(v3(step), by)),
    distanceTo: (a, b) => v3(a).distanceTo(v3(b)),
  };
  const math = (operation, cases) => add("threeMath", cases.map((args, index) =>
    entry(`${operation}:${index}`, [operation, ...args], ([name, ...rest]) => MATH[name](...rest))));
  const times = (count, make) => Array.from({ length: count }, make);
  // A quaternion a small turn from another, and the same one written the other way round.
  const beside = (turn, angle) => xyzw(q4(turn).multiply(
    new THREE.Quaternion().setFromAxisAngle(v3(MATH.normalize(vector())), angle)));
  const flipped = (turn) => ({ x: -turn.x, y: -turn.y, z: -turn.z, w: -turn.w });
  for (const order of ["XYZ", "YXZ", "XZY", "YZX"]) {
    math("setFromEuler", times(4, () => [spread(3), spread(3), spread(3), order]));
  }
  math("setFromAxisAngle", [...times(4, () => [MATH.normalize(vector()), spread(4)]),
    [{ x: 0, y: 1, z: 0 }, 0]]);
  math("multiply", times(5, () => [unit(), unit()]));
  math("premultiply", times(5, () => [unit(), unit()]));
  math("invert", times(3, () => [unit()]));
  const near = unit();
  math("slerp", [
    ...times(6, () => [unit(), unit(), random()]),
    [near, beside(near, 0.02), 0.3], [near, beside(near, 0.0005), 0.81], [near, near, 0.5],
    [near, flipped(beside(near, 0.9)), 0.4], [near, flipped(beside(near, 0.01)), 0.25],
    [near, beside(near, 1.3), 0], [near, beside(near, 1.3), 1],
  ]);
  math("applyQuaternion", times(6, () => [vector(), unit()]));
  math("normalize", [...times(3, () => [vector()]), [{ x: 0, y: 0, z: 0 }], [{ x: 0, y: -3, z: 0 }]]);
  math("divideScalar", times(3, () => [vector(), spread(3)]));
  math("lerp", times(3, () => [vector(), vector(), random()]));
  math("crossVectors", times(4, () => [vector(), vector()]));
  math("addScaledVector", times(3, () => [vector(), vector(), spread(2)]));
  math("distanceTo", times(3, () => [vector(), vector()]));

  // ---- the skeleton, one pose at a time: what no ride puts the rider through ----
  // Each case is a model that has just been made, shown one pose.
  const NORMAL = Object.freeze({ x: 0, y: 1, z: -0.35 });
  const single = (label, state, pose, ground = 0, normal = NORMAL, plane = undefined, kind = "crafted") => {
    const show = (shownState, shownPose) => {
      const model = createRiderModel();
      model.update(shownState, shownPose, ground, normal, plane);
      return skeletonOf(model);
    };
    // Only what the model reads of the state and the pose is kept.
    const args = [trimmed(state, (proxy) => show(proxy, pose)), trimmed(pose, (proxy) => show(state, proxy)),
      ground, normal, ...(plane ? [plane] : [])];
    add("skeleton", [entry(`${kind}:${label}`, args, ([shownState, shownPose]) => show(shownState, shownPose))],
      CHAINED_TOLERANCE);
  };
  // On the mountain's own snow under the rider, as the scene stands them.
  const stoodOn = (label, state, pose, planing = true) => {
    const stood = footing(state, pose);
    single(label, state, pose, stood.ground, stood.normal, planing ? stood.plane : undefined);
  };
  single("bare", {}, {});
  // No planing line: the board lies on the snow under the rider, however it tips.
  const turned = { ...carving.state, position: { across: -18.6, downhill: 86.5 } };
  stoodOn("no-plane", turned, { ...getRiderPose(turned, carving.input), boardYaw: 0.7 }, false);
  // Sat down under a landing too hard to stand, slow enough not to spill: the one way
  // of falling no ride ends in.
  const sat = { ...carving.state, crashed: true, crashReason: "impact-overload", crashTimer: 1.3,
    crashSpeed: 8 };
  const seated = getRiderPose(sat, {});
  stoodOn("sat-down", sat, { ...seated, fall: 1, fallBrace: 1, fallThrow: 1, fallSlide: 0.6 });
  stoodOn("sitting-down", { ...sat, crashTimer: 1.9 },
    { ...seated, fall: 0.45, fallBrace: 0.7, fallThrow: 0.5, fallSlide: 0, fallTumble: 0.3, fallBoardLift: 0.4 });
  stoodOn("sat-getting-up", { ...sat, crashTimer: 0.4 },
    { ...seated, fall: 0.8, fallBrace: 0.3, fallThrow: 1, fallSlide: 1, crashRecovery: 0.7 });
  // Only a state, only a lean, only a fall: what the model falls back on.
  const place = { position: { across: 4, downhill: 130 }, surface: "powder", elapsed: 5 };
  stoodOn("state-only", { ...place, heading: 0.4, boardYaw: 0.9, torsoYaw: 0.2, air: 0.1, speed: 20,
    slopeGrade: 0.5 }, {});
  stoodOn("lean-only", { ...place, heading: -0.3, speed: 9 }, { lean: 0.9 });
  stoodOn("fall-only", { ...place, heading: 0.2, speed: 21, crashed: true, crashTimer: 1.5 },
    { fall: 0.7, fallKind: "back" });
  // Snow nearly on end, with half its normal missing.
  single("steep-snow", { ...place, heading: 0.5, speed: 12 }, getRiderPose(carving.state, carving.input),
    -40, { y: 0.05 });
  // Numbers that are not numbers.
  stoodOn("not-numbers", { ...place, heading: NaN, air: NaN, speed: Infinity, elapsed: NaN },
    { crouch: NaN, bodyTilt: NaN, legOffset: NaN, grab: NaN, fall: NaN, boardYaw: NaN, handDrag: NaN });
  // Arms told to go further than they reach, and only half told.
  stoodOn("arms-too-far", carving.state, { ...getRiderPose(carving.state, carving.input),
    arms: [{ x: 0.5 }, { x: 3, y: -0.2, out: NaN }] });
  // Every style and spine term at once, each past where it is held.
  stoodOn("all-style", carving.state, { ...getRiderPose(carving.state, carving.input),
    styleYaw: 0.9, stylePitch: 0.5, styleRoll: -0.6, hipTwist: 0.6, spineTwist: 0.3, spineSide: 0.1,
    spineHinge: 0.2, upperBodyTwist: 0.5, headLook: -1.4, hipCountershift: 0.1, foreAft: 0.5,
    press: 0.6, boardPitch: 0.1, boardFlex: 0.7, stumble: 0.5, spray: 1, snowResponse: 1,
    jumpStretch: 0.4 });

  // ---- past its limits, one hold at a time: each field well beyond where the model holds it ----
  // (A pose that says nothing else, so no other hold hides the one it is for.)
  const upOnSnow = { ...place, heading: 0.2, boardYaw: 0.2, speed: 14 };
  const inTheAir = { ...upOnSnow, air: 0.6 };
  const wentDown = { ...upOnSnow, crashed: true, crashTimer: 1.2, crashSpeed: 14 };
  stoodOn("past:crouch", upOnSnow, { crouch: 2 });
  stoodOn("past:toe-lean", upOnSnow, { bodyTilt: 2, handDrag: 2, spray: 2, snowResponse: 2 });
  stoodOn("past:heel-lean", upOnSnow, { bodyTilt: -2 });
  stoodOn("past:style-roll", upOnSnow, { styleRoll: 1 });
  stoodOn("past:nose-up", upOnSnow, { boardPitch: 2 });
  stoodOn("past:nose-down", upOnSnow, { boardPitch: -2 });
  stoodOn("past:style-pitch-down", upOnSnow, { stylePitch: -1 });
  stoodOn("past:head-turn", upOnSnow, { headLook: 2 });
  stoodOn("past:spine-back", upOnSnow, { spineHinge: -2 });
  // The hips follow the board round as far as a spine twists, when nothing says how far.
  stoodOn("past:hips-swung-forward", { ...upOnSnow, torsoYaw: upOnSnow.boardYaw - 2 }, { spineTwist: 0.6 });
  stoodOn("past:hips-swung-back", { ...upOnSnow, torsoYaw: upOnSnow.boardYaw + 2 }, {});
  stoodOn("past:tweak-nose", inTheAir, { airborne: 1, boardTweak: 3 });
  stoodOn("past:tweak-tail", inTheAir, { airborne: 1, boardTweak: -3, styleYaw: -1 });
  stoodOn("past:stretch", inTheAir, { jumpStretch: 2 });
  stoodOn("past:grab", inTheAir, { grab: 2 });
  stoodOn("past:fall", wentDown, { fall: 2, fallKind: "back", fallHeading: 1.2 });
  stoodOn("past:fall-brace", wentDown, { fall: 0.8, fallBrace: 2, fallThrow: 2 });
  stoodOn("past:fall-carry", wentDown, { fall: 0.8, fallHeading: 1.4, fallYawCarry: 2 });
  stoodOn("past:fall-slide", wentDown, { fall: 0.9, fallKind: "back", fallSlide: 2 });
  stoodOn("past:fall-recovery", wentDown, { fall: 0.5, crashRecovery: 2 });
  stoodOn("past:fall-tumble-over", wentDown, { fall: 0.6, fallTumble: 2 });
  stoodOn("past:fall-tumble-under", wentDown, { fall: 0.6, fallKind: "back", fallTumble: -2 });
  stoodOn("past:fall-board-lift", wentDown, { fall: 0.6, fallBoardLift: 2 });
  stoodOn("past:fall-leg-reach", wentDown, { fall: 0.6, fallTumble: 0.7, fallBoardLift: 0.7 });
  stoodOn("past:crash-speed", { ...wentDown, crashSpeed: 40 }, { fall: 0.5 });
  // The board rolled further than it goes, with the fall rolling it back the other way.
  stoodOn("past:board-rolled-toes", wentDown, { fall: 1, fallSide: -1, fallSlide: 1, boardRoll: -5 });
  stoodOn("past:board-rolled-heels", wentDown, { fall: 1, fallSide: 1, fallSlide: 1, boardRoll: 5 });
  // Either side of a line the model draws, the pose says the same whether or not the
  // model reads it there: these keep everything they are told.
  const eitherSide = (label, state, pose) => {
    const stood = footing(state, pose);
    add("skeleton", [entry(`crafted:${label}`, [state, pose, stood.ground, stood.normal, stood.plane],
      ([shownState, shownPose, ground, normal, plane]) => {
        const model = createRiderModel();
        model.update(shownState, shownPose, ground, normal, plane);
        return skeletonOf(model);
      })], CHAINED_TOLERANCE);
  };
  // Just off the snow: counted as in the air only by the fallback, and only just.
  eitherSide("barely-off-the-snow", { ...upOnSnow, air: 0.0052 }, { boardTweak: 0.8 });
  eitherSide("not-quite-off-the-snow", { ...upOnSnow, air: 0.0048 }, { boardTweak: 0.8 });
  // A hand on the snow: as the board leaves it, and with no lean to say which side.
  eitherSide("drag-leaving-the-snow", { ...upOnSnow, air: 0.052 }, { bodyTilt: 0.5, handDrag: 0.9 });
  eitherSide("drag-on-the-snow-still", { ...upOnSnow, air: 0.048 }, { bodyTilt: 0.5, handDrag: 0.9 });
  stoodOn("drag-standing-straight", upOnSnow, { bodyTilt: 0, handDrag: 1 });
  // Sat down with the legs still: the fallen height and the throw are not stood over again.
  stoodOn("sat-legs-still", sat, { ...seated, legOffset: 0, fall: 1, fallBrace: 1, fallThrow: 1, fallSlide: 0.6 });
  // A normal that only says which way the snow tips sideways, standing and fallen.
  single("normal-of-x-only", upOnSnow, {}, 0, { x: 0.2 });
  single("normal-of-x-only-fallen", wentDown, { fall: 0.7, fallKind: "back" }, 0, { x: 0.2 });
  // Down head first.
  stoodOn("fallen-on-the-head", wentDown, { fall: 1, fallTumble: 0.75 });
  // Going over with the board dug in, each corner of it in turn.
  for (const [name, pitch, roll] of [["nose-toes", -0.7, -0.6], ["nose-heels", -0.7, 0.6],
    ["tail-toes", 0.7, -0.6], ["tail-heels", 0.7, 0.6]]) {
    stoodOn(`dug-in:${name}`, upOnSnow, { fall: 0.3, boardPitch: pitch, boardRoll: roll });
  }

  // ---- two poses, one after the other: the head catches up by how long passed between them ----
  const shownNext = (label, gap) => {
    const shown = [[{ ...upOnSnow, elapsed: 5 }, { headLook: -1 }, 0, NORMAL],
      [{ ...upOnSnow, elapsed: 5 + gap }, { headLook: 1 }, 0, NORMAL]];
    add("skeletonNext", [entry(`gap:${label}`, shown, (updates) => {
      const model = createRiderModel();
      for (const update of updates) model.update(...update);
      return skeletonOf(model);
    })], CHAINED_TOLERANCE);
  };
  shownNext("a-frame", 1 / 60);
  shownNext("a-stall", 0.105);
  shownNext("backwards", -0.1);
  shownNext("none", 0);

  // ---- six poses for the pose sheet: the avatar is judged against the browser rider in these ----
  // Each is the frame of a ride that shows the pose most, animated as the ride reached it.
  const sheetPose = (label, rideName, score) => {
    let best;
    for (const shownFrame of sheetRides.get(rideName)) {
      const value = score(shownFrame);
      if (value !== undefined && (!best || value > best.value)) best = { value, shownFrame };
    }
    if (!best) throw new Error(`no frame of ${rideName} shows the ${label} pose`);
    const { state, pose, stood } = best.shownFrame;
    single(label, state, pose, stood.ground, stood.normal, stood.plane, "pose");
  };
  const upright = ({ state }) => state.grounded && !state.crashed;
  // (Powder works the legs up and down all the time: flat and crouched are shown at mid travel.)
  sheetPose("flat", "straight", (shownFrame) => (upright(shownFrame) && shownFrame.index >= 120
    ? -Math.abs(shownFrame.pose.bodyTilt) - Math.abs(shownFrame.pose.legOffset) : undefined));
  sheetPose("toe-carve", "carve-right", (shownFrame) => (upright(shownFrame)
    ? Math.abs(shownFrame.pose.bodyTilt) : undefined));
  sheetPose("heel-carve", "carve-left", (shownFrame) => (upright(shownFrame)
    ? Math.abs(shownFrame.pose.bodyTilt) : undefined));
  sheetPose("crouch", "crouch-pump", (shownFrame) => (upright(shownFrame)
    ? shownFrame.pose.crouch - Math.abs(shownFrame.pose.legOffset) : undefined));
  sheetPose("grab", "side-hit-grab", ({ state, pose }) => (state.air > 0.3 ? pose.grab : undefined));
  sheetPose("fallen", "pop-crash", ({ state, pose }) => (state.crashed && pose.fall > 0.99 &&
    (pose.crashRecovery ?? 0) < 0.05 ? pose.fallSlide : undefined));

  return fixtures;
}

const LUAU_DIR = join(dirname(fileURLToPath(import.meta.url)), "..", "src", "tests", "fixtures");

/** Rewrite every fixture module. Returns what was written, for the summary. */
export function writeFixtures() {
  const fixtures = recordAll();
  mkdirSync(LUAU_DIR, { recursive: true });
  for (const file of readdirSync(LUAU_DIR)) rmSync(join(LUAU_DIR, file));
  const written = [];
  for (const [fn, fixture] of fixtures) {
    const chunks = chunkFixture(fn, fixture);
    for (const chunk of chunks) writeFileSync(join(LUAU_DIR, chunk.file), chunk.source);
    written.push({ fn, cases: fixture.cases.length, chunks: chunks.length,
      size: JSON.stringify(fixture).length });
  }
  return written;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const written = writeFixtures();
  let total = 0;
  for (const item of written) {
    total += item.size;
    console.log(`${item.fn.padEnd(22)} ${String(item.cases).padStart(5)} cases ` +
      `${String(Math.round(item.size / 1024)).padStart(5)} KB  ${item.chunks} chunk(s)`);
  }
  console.log(`${written.length} functions, ${Math.round(total / 1024)} KB`);
}

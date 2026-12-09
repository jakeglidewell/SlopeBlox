import assert from "node:assert/strict";
import test from "node:test";

import { FIRST_RIDES, QUIET_RIDE, RIDES } from "./rides.mjs";
import * as terrain from "../../src/mountain/terrain3d.js";
import { createRiderModel } from "../../src/rider/model3d.js";
import { planeBoard } from "../../src/rider/planing.js";
import {
  CHUNK_LIMIT, HEAD_TURN_FIELDS, chunkFixture, decodeValue, digest, encodeValue, footing, recordAll,
  simulate, skeletonOf, stateDigest,
} from "./record-fixtures.mjs";

const recorded = recordAll();
const casesFor = (fn, ride) => recorded.get(fn).cases
  .filter((entry) => entry.label.startsWith(`${ride}:`));

const EXPECTED_FUNCTIONS = [
  "stepRider", "createRiderState", "crashRiderOnHazard", "riderSpeedRangeAt", "baseSlopeHeightAt",
  "sampleSnowTerrain", "stepLegs", "smoothHeight", "planeBoard", "landingVerdict",
  "snowSurfaceHeight", "snowSurfaceNormal", "sideHitFeatureAt", "sideHitFeatureNear",
  "sideHitLipDistance", "sideHitReliefAt", "courseCenterAt", "courseReliefAt", "courseBendAt",
  "getRiderPose", "animator", "armTargets", "stepCamera", "stepAirScore", "planPhysicsSteps",
  "setRiderSpeed", "courseSpeedForRider", "riderOutsideCourse", "snowRutProfile", "wholeRide",
  "shownRide", "flourish", "flourishAfter", "flourishGap", "createCameraState",
  "threeMath", "skeleton", "skeletonNext", "skeletonRide",
];

test("the first rides are the twelve the plan names", () => {
  assert.deepEqual(FIRST_RIDES.map((ride) => ride.name), [
    "straight", "carve-left", "carve-right", "crouch-pump", "skid", "pop-clean", "pop-spin-180",
    "pop-sketchy", "pop-crash", "butter-switch", "side-hit-grab", "off-the-edge",
  ]);
});

test("every function the port needs is recorded, with at least one case", () => {
  for (const fn of EXPECTED_FUNCTIONS) {
    assert.ok(recorded.has(fn), `${fn} is not recorded`);
    assert.ok(recorded.get(fn).cases.length > 0, `${fn} has no cases`);
  }
});

test("recording twice gives identical fixtures", () => {
  const again = recordAll();
  for (const [fn, fixture] of recorded) {
    assert.equal(JSON.stringify(again.get(fn)), JSON.stringify(fixture), `${fn} differs between runs`);
  }
});

test("every ride contributes riding steps", () => {
  for (const ride of RIDES) {
    assert.ok(casesFor("stepRider", ride.name).length >= 4, `${ride.name} has too few steps`);
  }
});

// The rides added to reach what the first twelve do not. Each must do what its name says.
const whole = (name) => recorded.get("wholeRide").cases.find((entry) => entry.label === name);
// Every step of a ride, in the shape of a recorded case: args [before, input, delta, environment].
const steps = (name) => simulate(RIDES.find((ride) => ride.name === name)).flatMap((frame) =>
  frame.steps.map((step) => ({ args: [step.before, step.input, step.delta, step.environment], expect: step.after })));
const pops = (name) => steps(name).filter((entry) => !entry.args[0].popped && entry.expect.popped);
const landings = (name) => steps(name).filter((entry) => !entry.args[0].grounded && entry.expect.grounded);
const crashes = (name) => steps(name).filter((entry) => !entry.args[0].crashed && entry.expect.crashed);

test("the tap hop pops with nothing loaded, then half loaded with a carve thrown into a spin", () => {
  const [tap, loaded] = pops("tap-hop");
  assert.equal(tap.args[0].preload, 0);
  assert.ok(loaded.args[0].preload > 0.2 && loaded.args[0].preload < 0.8, `preload ${loaded.args[0].preload}`);
  assert.ok(loaded.expect.angularMomentum < -1, "the carve threw no spin");
  assert.equal(loaded.args[1].steer, 0);
});

test("the air flick adds spin from a key pressed in the air", () => {
  const flick = steps("air-flick").find((entry) => !entry.args[0].grounded && entry.args[1].steer === -1 &&
    entry.args[0].steer === 0);
  assert.ok(flick, "no step where the key goes down in the air");
  assert.ok(flick.expect.angularMomentum < flick.args[0].angularMomentum - 0.2);
});

test("the absorbed landing leaves the legs half loaded", () => {
  const [landing] = landings("absorb");
  assert.equal(landing.expect.preload, 0.5);
  assert.equal(landing.expect.stumble, 0);
});

test("the late pops leave from a float: one inside the window for extra lift, one after it", () => {
  const [late] = pops("late-pop");
  const [later] = pops("later-pop");
  assert.equal(late.args[0].grounded, false);
  assert.ok(late.args[0].airtime > 0 && late.args[0].airtime <= 0.08, `airtime ${late.args[0].airtime}`);
  assert.ok(later.args[0].airtime > 0.08 && later.args[0].airtime < 0.25, `airtime ${later.args[0].airtime}`);
});

test("the lip pop leaves from the snow within reach of the lip", () => {
  const [pop] = pops("lip-pop");
  assert.equal(pop.args[0].grounded, true);
  assert.ok(pop.args[3].lipDistance <= pop.args[0].speed * 0.1, `lip ${pop.args[3].lipDistance} m away`);
});

test("the stumble carve leans while stumbling", () => {
  assert.ok(steps("stumble-carve").some((entry) => entry.args[0].stumble > 0 && entry.args[1].carve === -1 &&
    entry.args[0].grounded));
});

test("the fast ride is held to the hill's top speed, lower in a tuck", () => {
  const [first] = steps("fast");
  assert.ok(first.args[0].speed > 40 && first.expect.speed < 35, `${first.args[0].speed} -> ${first.expect.speed}`);
  const tucked = steps("fast").find((entry) => entry.expect.crouchAmount > 0.9 && entry.args[0].grounded &&
    entry.expect.grounded);
  assert.ok(tucked.expect.speed < first.expect.speed * 0.95, "the tuck did not lower the cap");
});

test("the knocked-down rider is down by a hazard, slides, and gets up", () => {
  const down = steps("knocked-down").filter((entry) => entry.args[0].crashed);
  assert.ok(down.length >= 100, "the slide was not played out");
  assert.equal(down[0].args[0].crashReason, "hazard");
  assert.ok(Math.abs(down[0].args[0].edge) > 0.1, "knocked down with no edge set: nothing to bleed off");
  assert.ok(steps("knocked-down").some((entry) => entry.args[0].crashed && !entry.expect.crashed), "never got up");
  assert.deepEqual(whole("knocked-down").args[2], { surface: "powder", knock: { frame: 70, x: 1 } });
});

test("the edge catches and the rail crash each end the way they are named", () => {
  assert.equal(crashes("ice-edge-catch")[0].expect.crashReason, "edge-catch");
  assert.equal(crashes("groomed-edge-change")[0].expect.crashReason, "edge-catch");
  assert.equal(crashes("rail-edge")[0].expect.crashReason, "rail-edge");
  assert.equal(whole("rail-edge").args[2].surface, "rail");
});

test("single steps no ride reaches are recorded, each doing what it is named for", () => {
  const crafted = Object.fromEntries(casesFor("stepRider", "crafted").map((entry) =>
    [entry.label.slice("crafted:".length), entry]));
  assert.equal(crafted["no-time"].expect.elapsed, crafted["no-time"].args[0].elapsed);
  assert.ok(Math.abs(crafted["long-step"].expect.elapsed - crafted["long-step"].args[0].elapsed - 0.05) < 1e-9);
  assert.equal(crafted["hard-landing"].expect.grounded, true);
  assert.ok(crafted["hard-landing"].expect.impactMeter > 0, "the hard landing cost nothing");
  assert.equal(crafted["worn-out-landing"].expect.crashReason, "impact-overload");
  assert.equal(crafted["sideways-landing"].expect.crashReason, "landing-edge");
  assert.ok(crafted["nearly-sideways-landing"].expect.stumble > 0);
  assert.equal(crafted["switch-landing"].expect.switchRiding, true);
  assert.equal(crafted["spinning-landing"].expect.slideSpin, 1.5);
  // A skim is set down too softly to judge: no impact, and the judged landing beside it has one.
  assert.equal(crafted["skimmed"].expect.grounded, true);
  assert.ok(crafted["skimmed"].expect.landingImpact <= crafted["skimmed"].args[0].landingImpact);
  assert.ok(crafted["hard-landing"].expect.landingImpact > crafted["hard-landing"].args[0].landingImpact + 5);
  assert.equal(crafted["lip-by-time"].expect.popped, true);
  assert.equal(crafted["stopped"].expect.speed, 12);
  assert.equal(crafted["unknown-snow"].expect.surface, "powder");
});


test("the crash ride crashes", () => {
  assert.ok(casesFor("stepRider", "pop-crash").some((entry) => entry.expect.crashed === true));
});

test("the sketchy landing stumbles and rides away", () => {
  const steps = casesFor("stepRider", "pop-sketchy");
  assert.ok(steps.some((entry) => entry.expect.stumble > 0), "no stumble");
  assert.ok(steps.every((entry) => entry.expect.crashed !== true), "it crashed");
});

test("the clean pop leaves the snow and lands without a stumble or a crash", () => {
  const steps = casesFor("stepRider", "pop-clean");
  assert.ok(steps.some((entry) => entry.expect.grounded === false), "never left the snow");
  assert.ok(steps.every((entry) => entry.expect.crashed !== true && !(entry.expect.stumble > 0)));
});

test("the 180 turns the board at least half way round in the air", () => {
  const steps = casesFor("stepRider", "pop-spin-180");
  const start = steps[0].args[0].boardRotation;
  assert.ok(steps.some((entry) => Math.abs(entry.expect.boardRotation - start) > Math.PI * 0.9));
});

test("the butter ride ends up riding switch", () => {
  assert.ok(casesFor("stepRider", "butter-switch").some((entry) => entry.expect.switchRiding === true));
});

test("the edge ride leaves the course", () => {
  assert.ok(casesFor("riderOutsideCourse", "off-the-edge").some((entry) => entry.expect === true));
});

test("the side-hit ride scores a grab", () => {
  const awards = casesFor("stepAirScore", "side-hit-grab")
    .map((entry) => entry.expect.award).filter(Boolean);
  assert.ok(awards.some((award) => award.label.includes("GRAB")), JSON.stringify(awards));
});

test("every ride is recorded whole: the start, the keys as runs of frames, a digest of the rider at every frame, and the end", () => {
  const { cases } = recorded.get("wholeRide");
  assert.deepEqual(cases.map((entry) => entry.label), RIDES.map((ride) => ride.name));
  for (const entry of cases) {
    const [start, runs] = entry.args;
    const ride = RIDES.find((item) => item.name === entry.label);
    const frames = Math.round(ride.seconds * 60);
    assert.equal(start.surface, ride.surface ?? "powder");
    assert.equal(start.speed, ride.start?.speed ?? 16);
    assert.equal(entry.args[2].surface, ride.surface ?? "powder");
    assert.equal(runs.reduce((sum, run) => sum + run.frames, 0), frames);
    assert.equal(entry.expect.trace.length, frames, `${entry.label}: one digest per frame`);
    assert.ok(entry.expect.trace.every((digest) => digest.length === 2 && digest.every(Number.isFinite)));
    assert.ok(entry.expect.final.position.downhill > 10, `${entry.label} went nowhere`);
  }
  const carve = cases.find((entry) => entry.label === "carve-left");
  assert.deepEqual(carve.args[1].map((run) => [run.frames, run.input.carve]), [[31, 0], [149, -1]]);
  const pop = cases.find((entry) => entry.label === "pop-clean");
  assert.equal(pop.args[1].filter((run) => run.input.jump === 1).length, 1, "one jump press");
});

test("the digest weighs every field by its name, so two fields trading values changes it", () => {
  const state = { edge: 0.25, lean: 0.5, grounded: true, surface: "powder", crashReason: null,
    position: { across: 3, downhill: 40 }, velocity: { across: 1, downhill: 20 }, worldHeight: -14 };
  const [near, far] = stateDigest(state);
  const swapped = stateDigest({ ...state, edge: 0.5, lean: 0.25 });
  assert.notEqual(swapped[0], near);
  assert.equal(swapped[1], far);
  // Places and heights are kept apart from the small numbers, so they cannot drown them.
  assert.notEqual(stateDigest({ ...state, worldHeight: -15 })[1], far);
  assert.equal(stateDigest({ ...state, worldHeight: -15 })[0], near);
  // A field that is null counts for nothing, as a field that is absent does in Luau.
  const { crashReason, ...without } = state;
  assert.deepEqual(stateDigest(without), [near, far]);
  assert.notEqual(stateDigest({ ...state, grounded: false })[0], near);
  assert.notEqual(stateDigest({ ...state, surface: "ice" })[0], near);
});

test("stateful recordings mark where each sequence starts", () => {
  for (const fn of ["animator", "stepCamera", "stepAirScore"]) {
    const { cases } = recorded.get(fn);
    assert.equal(cases[0].reset, true, `${fn} does not start with a reset`);
    assert.ok(cases.filter((entry) => entry.reset).length >= 3, `${fn} has too few sequences`);
  }
});

test("any value digests to two numbers: lists by place, text by length, far fields apart", () => {
  const value = { a: 1, b: [true, "xy", { c: 2.5 }], d: { e: -3 } };
  // Pinned so roblox/src/tests/fixtures.spec.luau can hold the Luau digest to the same numbers.
  assert.deepEqual(digest(value, new Set(["d.e"])), [10.695876288659793, -4.639175257731958]);
  assert.deepEqual(digest(value), [10.695876288659793 - 4.639175257731958, 0]);
  assert.notDeepEqual(digest({ ...value, b: ["xy", true, { c: 2.5 }] }), digest(value));
  assert.deepEqual(digest({ ...value, gone: null, never: undefined }), digest(value));
  assert.deepEqual(stateDigest({ speed: 3, position: { across: 2 } }),
    digest({ speed: 3, position: { across: 2 } }, new Set(["position.across"])));
});

// What a player would see of each ride: the animated pose, the camera and the trick points.
const shown = (name) => recorded.get("shownRide").cases.find((entry) => entry.label === name);

test("every ride is shown whole: a pose digest and a camera digest at every frame, the awards, the end", () => {
  const { cases, tolerance } = recorded.get("shownRide");
  assert.equal(tolerance, 1e-7);
  assert.deepEqual(cases.map((entry) => entry.label), [...RIDES, QUIET_RIDE].map((ride) => ride.name));
  for (const entry of cases) {
    const ride = [...RIDES, QUIET_RIDE].find((item) => item.name === entry.label);
    const frames = Math.round(ride.seconds * 60) / (ride.every ?? 1);
    assert.equal(entry.expect.poses.length, frames, `${entry.label} poses`);
    assert.equal(entry.expect.cameras.length, frames, `${entry.label} cameras`);
    assert.ok(entry.expect.poses.every((value) => Number.isFinite(value)), `${entry.label} pose digests`);
    assert.ok(entry.expect.cameras.every((value) => value.length === 2 && value.every(Number.isFinite)));
    assert.equal(entry.expect.finalPose.arms.length, 2);
    assert.equal(typeof entry.expect.finalPose.renderBoardYaw, "number");
    assert.equal(typeof entry.expect.finalCamera.rig.target.y, "number");
    assert.equal(entry.args[2].every, ride.every ?? 1);
  }
});

test("the first rides also carry whole poses and cameras twice a second, to say which field is off", () => {
  for (const ride of FIRST_RIDES) {
    const { checkpoints } = shown(ride.name).expect;
    assert.equal(checkpoints.length, Math.floor(ride.seconds * 2), `${ride.name} checkpoints`);
    assert.deepEqual(checkpoints.map((point) => point.frame), checkpoints.map((_, index) => index * 30 + 29));
    assert.equal(typeof checkpoints[0].pose.crouch, "number");
    assert.equal(typeof checkpoints[0].camera.height, "number");
  }
  assert.equal(shown("tap-hop").expect.checkpoints, undefined);
});

test("the shown rides score what they should: the side hit with a grab, nothing for a straight line", () => {
  const [award] = shown("side-hit-grab").expect.awards;
  assert.equal(shown("side-hit-grab").expect.awards.length, 1);
  assert.match(award.label, /^SIDE HIT .*GRAB$/);
  assert.ok(award.points > 230, `${award.points} points`);
  assert.ok(award.frame > 60);
  assert.deepEqual(shown("straight").expect.awards, []);
  assert.deepEqual(shown("pop-clean").expect.awards, [], "a pop away from a side hit scores nothing");
});

test("the quiet ride is long enough for each of the rider's own moves: shimmy, pump, reach, press", () => {
  const { flourishes } = shown("quiet").expect;
  assert.deepEqual(flourishes.map((item) => item.name), ["shimmy", "pump", "reach", "press"]);
  assert.ok(flourishes[0].frame > 130, "the first move came before the first gap was over");
  assert.deepEqual(shown("carve-left").expect.flourishes, []);
});

test("the rider's own moves are recorded through each one, with their order and gaps", () => {
  const moves = recorded.get("flourish").cases;
  assert.deepEqual([...new Set(moves.map((entry) => entry.args[0]))], ["shimmy", "pump", "press", "reach"]);
  assert.ok(moves.some((entry) => entry.args[1] === 0) && moves.some((entry) => entry.args[1] === 1));
  assert.ok(moves.find((entry) => entry.args[0] === "reach" && entry.args[1] === 0.5).expect.trail.y < -0.1);
  assert.equal(moves.find((entry) => entry.args[0] === "shimmy").expect.seconds, 0.9);
  assert.equal(recorded.get("flourishAfter").cases[2].expect, "reach");
  const gaps = recorded.get("flourishGap").cases.map((entry) => entry.expect);
  assert.ok(gaps.length >= 12 && gaps.every((gap) => gap >= 2.2 && gap <= 4.3));
});

test("the pose is recorded for riders with little known about them, and the camera with no hill", () => {
  const sparse = recorded.get("getRiderPose").cases.filter((entry) => entry.label.startsWith("sparse:"));
  assert.ok(sparse.length >= 3);
  assert.ok(sparse.every((entry) => Object.keys(entry.args[0]).length <= 10));
  const flat = recorded.get("stepCamera").cases.find((entry) => entry.label === "crafted:no-hill");
  assert.equal(flat.args[3], undefined);
  assert.equal(flat.expect.rig, undefined);
  assert.equal(typeof recorded.get("stepCamera").cases
    .find((entry) => entry.label === "crafted:fresh").expect.rig.position.y, "number");
});

// ---- the skeleton ----
const SHOWN_RIDES = [...RIDES, QUIET_RIDE];
const skeletons = (name) => recorded.get("skeletonRide").cases.find((entry) => entry.label === name);
const JOINT_NAMES = ["ankles", "elbows", "hands", "hips", "knees", "shoulders"];
const PART_NAMES = ["board", "body", "chest", "head", "pelvis"];
const apart = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
const dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z;
const everySkeleton = () => [
  ...recorded.get("skeletonRide").cases.flatMap((entry) => [
    [`${entry.label} at the end`, entry.expect.final],
    ...(entry.expect.checkpoints ?? []).map((point) => [`${entry.label}:${point.frame}`, point.skeleton]),
  ]),
  ...recorded.get("skeleton").cases.map((entry) => [entry.label, entry.expect]),
];

test("the ground under the rider is the scene's: the snow there, its normal, the board's planing line", () => {
  const state = { position: { across: -18.5, downhill: 86 }, surface: "powder", boardYaw: 0.3 };
  const heightAt = (across, downhill) => terrain.snowSurfaceHeight(across, downhill, "powder");
  assert.deepEqual(footing(state, { boardYaw: 0.9 }), {
    ground: heightAt(-18.5, 86),
    normal: terrain.snowSurfaceNormal(-18.5, 86, "powder"),
    plane: planeBoard(heightAt, -18.5, 86, 0.9),
  });
  // With no yaw in the pose the board's own is used; with no place, the top of the run.
  assert.deepEqual(footing(state, {}).plane, planeBoard(heightAt, -18.5, 86, 0.3));
  assert.equal(footing({}, {}).ground, terrain.snowSurfaceHeight(0, 0, undefined));
});

test("a skeleton is read off the model in its group's space: joints, and each part's place and turn", () => {
  const model = createRiderModel();
  const state = { position: { across: 3, downhill: 400 }, heading: 0.2, speed: 14, elapsed: 2 };
  model.update(state, { crouch: 0.4, bodyTilt: 0.3 }, -136, { x: 0.02, y: 1, z: -0.3 });
  const read = skeletonOf(model);
  assert.deepEqual(read.origin, { x: 3, y: 0, z: -400 });
  assert.deepEqual(Object.keys(read.joints).sort(), JOINT_NAMES);
  assert.deepEqual(Object.keys(read.parts).sort(), PART_NAMES);
  // Not hundreds of metres down the hill: measured from the group.
  assert.ok(Math.abs(read.joints.hips[0].z) < 2 && Math.abs(read.parts.head.position.z) < 2);
  assert.ok(Math.abs(read.joints.hips[0].y - (-136 + 1.5)) < 0.5, "hips stand on the ground given");
  // A fallen rider is lifted to rest on the snow, and the joints go with the rest.
  model.update({ ...state, crashed: true, crashTimer: 1.2 }, { fall: 1, fallKind: "back" }, -136,
    { x: 0, y: 1, z: -0.3 });
  const fallen = skeletonOf(model);
  assert.notEqual(model.rig.position.y, 0);
  assert.ok(Math.abs(fallen.joints.hips[0].y - (model.joints.hips[0].y + model.rig.position.y)) < 1e-12);
  assert.ok(Math.abs(fallen.parts.body.position.y - (model.body.position.y + model.rig.position.y)) < 1e-12);
});

test("every ride's skeleton is recorded whole: a digest at every frame shown, the head's turn apart, and the end", () => {
  const { cases, tolerance } = recorded.get("skeletonRide");
  assert.equal(tolerance, 1e-7);
  assert.deepEqual(cases.map((entry) => entry.label), SHOWN_RIDES.map((ride) => ride.name));
  for (const entry of cases) {
    const ride = SHOWN_RIDES.find((item) => item.name === entry.label);
    assert.equal(entry.expect.frames.length, Math.round(ride.seconds * 60) / (ride.every ?? 1), entry.label);
    assert.ok(entry.expect.frames.every((pair) => pair.length === 2 && pair.every(Number.isFinite)),
      `${entry.label} digests`);
    // The last frame's pair is the end's: the head's own axes in the second, all else in the first.
    // (To within what writing the end down to twelve figures loses.)
    const [rest, turn] = digest(entry.expect.final, HEAD_TURN_FIELDS);
    assert.ok(Math.abs(entry.expect.frames.at(-1)[0] - rest) < 1e-6, `${entry.label}: all but the head's turn`);
    assert.ok(Math.abs(entry.expect.frames.at(-1)[1] - turn) < 1e-6, `${entry.label}: the head's turn`);
    const turned = structuredClone(entry.expect.final);
    turned.parts.head.x.y += 0.25;
    turned.parts.head.y.z -= 0.25;
    assert.equal(digest(turned, HEAD_TURN_FIELDS)[0], rest, "a head turned changes nothing of the rest");
    assert.notEqual(digest(turned, HEAD_TURN_FIELDS)[1], turn);
    const moved = structuredClone(entry.expect.final);
    moved.parts.head.position.y += 0.25;
    assert.notEqual(digest(moved, HEAD_TURN_FIELDS)[0], rest, "where the head is belongs to the rest");
    assert.deepEqual(Object.keys(entry.expect.final.joints).sort(), JOINT_NAMES);
    assert.deepEqual(Object.keys(entry.expect.final.parts).sort(), PART_NAMES);
    assert.deepEqual(entry.args, recorded.get("shownRide").cases
      .find((shownEntry) => shownEntry.label === entry.label).args, `${entry.label} is the ride shown`);
  }
});

test("the skeleton digest moves when the rider does", () => {
  const frames = skeletons("carve-left").expect.frames.map(([rest]) => rest);
  assert.ok(Math.abs(frames.at(-1) - frames[0]) > 0.01);
  assert.ok(new Set(frames).size > frames.length * 0.9, "nearly every frame differs from the others");
  // And the head's turn, apart, when the head does.
  const turns = skeletons("carve-left").expect.frames.map(([, turn]) => turn);
  assert.ok(new Set(turns).size > turns.length * 0.5, "the head turns through the carve");
});

test("the first rides also carry whole skeletons once a second, to say which joint is off", () => {
  for (const ride of FIRST_RIDES) {
    const { checkpoints } = skeletons(ride.name).expect;
    assert.equal(checkpoints.length, Math.floor(ride.seconds), `${ride.name} checkpoints`);
    assert.deepEqual(checkpoints.map((point) => point.frame), checkpoints.map((_, index) => index * 60 + 59));
    assert.equal(typeof checkpoints[0].skeleton.joints.knees[1].y, "number");
  }
  assert.equal(skeletons("tap-hop").expect.checkpoints, undefined);
});

test("every recorded skeleton is a rider's: feet in the bindings, arms their own length, parts turned square", () => {
  const all = everySkeleton();
  assert.ok(all.length >= 80, `${all.length} skeletons`);
  for (const [label, { joints, parts }] of all) {
    const near = (actual, expected, what) => assert.ok(Math.abs(actual - expected) < 1e-9,
      `${label}: ${what} is ${actual}, not ${expected}`);
    near(apart(joints.ankles[0], joints.ankles[1]), 0.84, "between the bindings");
    near(apart(joints.hips[0], joints.hips[1]), 0.24, "between the hip sockets");
    near(apart(joints.shoulders[0], joints.shoulders[1]), 0.516, "between the shoulders");
    near(apart(parts.head.position, parts.chest.position), Math.hypot(0.012, 0.63), "neck");
    near(apart(parts.chest.position, parts.body.position), 0.17, "waist");
    for (const side of [0, 1]) {
      near(apart(joints.ankles[side], parts.board.position), Math.hypot(0.2, 0.42), `ankle ${side} from the board`);
      near(apart(joints.shoulders[side], joints.elbows[side]), 0.4, `upper arm ${side}`);
      near(apart(joints.elbows[side], joints.hands[side]), 0.45, `forearm and palm ${side}`);
      assert.ok(apart(joints.hips[side], joints.knees[side]) > 0.705 - 1e-9, `${label}: thigh ${side}`);
      assert.ok(apart(joints.knees[side], joints.ankles[side]) > 0.685 - 1e-9, `${label}: shin ${side}`);
    }
    for (const [name, part] of Object.entries(parts)) {
      near(Math.hypot(part.x.x, part.x.y, part.x.z), 1, `${name}'s x axis`);
      near(Math.hypot(part.y.x, part.y.y, part.y.z), 1, `${name}'s y axis`);
      near(dot(part.x, part.y), 0, `${name}'s axes`);
    }
  }
});

test("the skeleton rides take the model through air, a grab, a fall of each kind and getting up", () => {
  const model = (name, pick) => {
    const ride = SHOWN_RIDES.find((item) => item.name === name);
    return simulate(ride).some(pick);
  };
  assert.ok(model("side-hit-grab", (frame) => frame.state.air > 0.3 && frame.input.crouch === 1));
  assert.ok(model("pop-crash", (frame) => frame.state.crashed));
  const fallen = skeletons("pop-crash").expect.checkpoints.map((point) => point.skeleton)
    .filter((skeleton) => skeleton.parts.chest.y.y < 0.5);
  assert.ok(fallen.length > 0, "the chest goes over");
});

test("single skeletons no ride reaches are recorded, each the pose it is named for", () => {
  const cases = Object.fromEntries(recorded.get("skeleton").cases
    .filter((entry) => entry.label.startsWith("crafted:"))
    .map((entry) => [entry.label.slice("crafted:".length), entry]));
  const [state, pose, ground, normal, plane] = [0, 1, 2, 3, 4];
  // Nothing known about the rider, and no line for the board to plane along.
  assert.deepEqual(cases.bare.args.slice(0, 2), [{}, {}]);
  assert.equal(cases.bare.args.length, 4);
  assert.equal(cases["no-plane"].args.length, 4);
  assert.ok(Math.abs(cases["no-plane"].args[normal].x) > 0.001, "on snow that tips sideways");
  assert.ok(Math.abs(cases["no-plane"].args[pose].boardYaw) > 0.1, "with the board turned");
  // Sat down: the one way of falling no ride ends in.
  for (const name of ["sat-down", "sitting-down", "sat-getting-up"]) {
    assert.equal(cases[name].args[pose].fallKind, "sit", name);
    assert.equal(cases[name].args[state].crashed, true, name);
  }
  assert.equal(cases["sat-down"].args[pose].fall, 1);
  assert.ok(cases["sitting-down"].args[pose].fall > 0 && cases["sitting-down"].args[pose].fall < 1);
  assert.ok(cases["sat-getting-up"].args[pose].crashRecovery > 0);
  // Only a state, only a lean, only a fall: what the model falls back on.
  assert.deepEqual(cases["state-only"].args[pose], {});
  assert.ok(cases["state-only"].args[state].air > 0 && cases["state-only"].args[state].torsoYaw !== undefined);
  assert.deepEqual(Object.keys(cases["lean-only"].args[pose]), ["lean"]);
  assert.deepEqual(Object.keys(cases["fall-only"].args[pose]).sort(), ["fall", "fallKind"]);
  assert.equal(cases["fall-only"].args[state].crashSpeed, undefined);
  // Snow nearly on end, with half its normal missing.
  assert.deepEqual(cases["steep-snow"].args[normal], { y: 0.05 });
  // Numbers that are not numbers.
  assert.ok(Object.values(cases["not-numbers"].args[pose]).some((value) => value?.$nan));
  assert.ok(Object.values(cases["not-numbers"].args[state]).some((value) => value?.$inf));
  // Arms told to go further than they reach, and only half told.
  assert.ok(cases["arms-too-far"].args[pose].arms[1].x > 1);
  assert.equal(cases["arms-too-far"].args[pose].arms[0].y, undefined);
  // Every style and spine term at once, past its limit.
  for (const field of ["styleYaw", "stylePitch", "styleRoll", "hipTwist", "spineTwist", "spineSide",
    "spineHinge", "upperBodyTwist", "headLook", "hipCountershift", "foreAft", "press", "boardPitch",
    "boardFlex", "stumble", "spray", "snowResponse", "jumpStretch"]) {
    assert.ok(Math.abs(cases["all-style"].args[pose][field]) > 0, `all-style sets ${field}`);
  }
  assert.ok(cases["all-style"].args.length === 5 && Number.isFinite(cases["all-style"].args[plane].height));
  for (const entry of Object.values(cases)) assert.equal(typeof entry.args[ground], "number");
});

test("every hold in the skeleton has a pose well past it, and every fallback a pose without the field", () => {
  const cases = Object.fromEntries(recorded.get("skeleton").cases
    .filter((entry) => entry.label.startsWith("crafted:"))
    .map((entry) => [entry.label.slice("crafted:".length), entry]));
  const [state, pose, , normal] = [0, 1, 2, 3];
  // The field, and where the model holds it.
  const PAST = {
    "past:crouch": { crouch: 1 },
    "past:toe-lean": { bodyTilt: 0.8, handDrag: 1, spray: 1, snowResponse: 1 },
    "past:heel-lean": { bodyTilt: -0.8 },
    "past:style-roll": { styleRoll: 0.3 },
    "past:nose-up": { boardPitch: 0.8 },
    "past:nose-down": { boardPitch: -0.8 },
    "past:style-pitch-down": { stylePitch: -0.25 },
    "past:head-turn": { headLook: 1 },
    "past:spine-back": { spineHinge: -0.3 },
    "past:tweak-nose": { boardTweak: 1.35 },
    "past:tweak-tail": { boardTweak: -1.35, styleYaw: -0.4 },
    "past:stretch": { jumpStretch: 1 },
    "past:grab": { grab: 1 },
    "past:fall": { fall: 1 },
    "past:fall-brace": { fallBrace: 1, fallThrow: 1 },
    "past:fall-carry": { fallYawCarry: 0.99 },
    "past:fall-slide": { fallSlide: 1 },
    "past:fall-recovery": { crashRecovery: 1 },
    "past:fall-tumble-over": { fallTumble: 0.75 },
    "past:fall-tumble-under": { fallTumble: -0.75 },
    "past:fall-board-lift": { fallBoardLift: 0.72 },
    "past:board-rolled-toes": { boardRoll: -1.1 },
    "past:board-rolled-heels": { boardRoll: 1.1 },
  };
  for (const [label, holds] of Object.entries(PAST)) {
    assert.ok(cases[label], `${label} is recorded`);
    for (const [field, hold] of Object.entries(holds)) {
      const value = cases[label].args[pose][field];
      assert.ok(hold < 0 ? value < hold * 1.2 : value > hold * 1.2, `${label}: ${field} ${value} is past ${hold}`);
    }
  }
  const of = (label) => {
    assert.ok(cases[label], `${label} is recorded`);
    return { state: cases[label].args[state], pose: cases[label].args[pose], normal: cases[label].args[normal],
      skeleton: cases[label].expect };
  };
  for (const label of ["past:tweak-nose", "past:tweak-tail", "past:stretch", "past:grab"]) {
    assert.ok(of(label).state.air > 0.3, `${label} is in the air`);
  }
  for (const label of Object.keys(PAST).filter((name) => name.startsWith("past:fall") ||
    name.startsWith("past:board-rolled"))) {
    assert.equal(of(label).state.crashed, true, `${label} is down`);
    assert.equal(of(label).pose.legOffset, undefined, `${label}: the legs are still`);
  }
  // A crash faster than the model counts, and a fall whose legs reach further than they may.
  assert.ok(of("past:crash-speed").state.crashSpeed > 28 * 1.2 && of("past:crash-speed").pose.fall > 0);
  const reach = of("past:fall-leg-reach").pose;
  assert.ok(Math.abs(reach.fallTumble) * 0.18 + reach.fallBoardLift * 0.16 > 0.22);
  assert.ok(Math.abs(reach.fallTumble) < 0.75 && reach.fallBoardLift < 0.72);
  // The hips told nothing, with the board far round from the shoulders, both ways.
  for (const [label, sign] of [["past:hips-swung-forward", 1], ["past:hips-swung-back", -1]]) {
    const swung = of(label);
    assert.equal(swung.pose.hipTwist, undefined);
    assert.ok((swung.state.boardYaw - swung.state.torsoYaw) * sign * 0.68 > 1.2, label);
  }
  // Just off the snow: counted as flying only by the fallback, and only just.
  // (Either side of each line the pose says the same, whether or not the model reads it there.)
  const barely = of("barely-off-the-snow");
  const notQuite = of("not-quite-off-the-snow");
  assert.ok(barely.state.air / 0.25 > 0.02 && barely.state.air / 0.25 < 0.022);
  assert.ok(notQuite.state.air / 0.25 < 0.02 && notQuite.state.air / 0.25 > 0.018);
  for (const { pose: told } of [barely, notQuite]) {
    assert.equal(told.airborne, undefined);
    assert.ok(Math.abs(told.boardTweak) > 0.1);
  }
  assert.ok(apart(barely.skeleton.parts.board.x, notQuite.skeleton.parts.board.x) > 0.1, "only one is tweaked");
  // A hand on the snow: as the board leaves it, and with no lean to say which side.
  const leaving = of("drag-leaving-the-snow");
  const stillOn = of("drag-on-the-snow-still");
  assert.ok(leaving.state.air > 0.05 && leaving.state.air < 0.055 && leaving.pose.handDrag > 0.7);
  assert.ok(stillOn.state.air <= 0.05 && stillOn.state.air > 0.045 && stillOn.pose.handDrag > 0.7);
  assert.ok(apart(leaving.skeleton.parts.chest.y, stillOn.skeleton.parts.chest.y) > 0.01, "only one reaches down");
  assert.deepEqual([of("drag-standing-straight").pose.bodyTilt, of("drag-standing-straight").pose.handDrag], [0, 1]);
  // Sat down with the legs still: the fallen height and the throw are not stood over again.
  const still = of("sat-legs-still").pose;
  assert.deepEqual([still.fallKind, still.fall, still.legOffset], ["sit", 1, 0]);
  // A normal that only says which way the snow tips sideways, standing and fallen.
  assert.deepEqual(of("normal-of-x-only").normal, { x: 0.2 });
  assert.equal(of("normal-of-x-only").state.slopeGrade, undefined);
  assert.deepEqual(of("normal-of-x-only-fallen").normal, { x: 0.2 });
  assert.ok(of("normal-of-x-only-fallen").pose.fall > 0 && of("normal-of-x-only-fallen").pose.fallKind === "back");
  // Down head first: the head is lower than both shoulders.
  const headFirst = of("fallen-on-the-head").skeleton;
  assert.ok(headFirst.parts.head.position.y < Math.min(...headFirst.joints.shoulders.map((joint) => joint.y)));
  // Going over with the board dug in, each corner of it in turn.
  const corners = ["nose-toes", "nose-heels", "tail-toes", "tail-heels"].map((name) => of(`dug-in:${name}`));
  assert.deepEqual(corners.map(({ pose: dug }) => [Math.sign(dug.boardPitch), Math.sign(dug.boardRoll)]),
    [[-1, -1], [-1, 1], [1, -1], [1, 1]]);
  for (const dug of corners) {
    assert.ok(dug.pose.fall > 0 && !dug.state.crashed);
    assert.ok(dug.skeleton.parts.board.y.y < 0.9, "the board is tipped well over");
  }
});

test("the head's catching up is recorded across a frame, a stall, a step back and no time at all", () => {
  const fixture = recorded.get("skeletonNext");
  assert.equal(fixture.tolerance, 1e-7);
  const cases = Object.fromEntries(fixture.cases.map((entry) => [entry.label, entry]));
  const gap = (label) => cases[label].args[1][0].elapsed - cases[label].args[0][0].elapsed;
  assert.ok(gap("gap:a-frame") > 0 && gap("gap:a-frame") < 0.05);
  assert.ok(gap("gap:a-stall") > 0.1 && gap("gap:a-stall") < 0.11);
  assert.ok(gap("gap:backwards") < 0);
  assert.equal(gap("gap:none"), 0);
  for (const entry of fixture.cases) {
    assert.notDeepEqual(entry.args[0][1], entry.args[1][1], "the head is told to turn between the two");
  }
  // After one frame the head is still on its way; after anything else it is there.
  const head = (label) => cases[label].expect.parts.head.x;
  assert.ok(apart(head("gap:a-frame"), head("gap:a-stall")) > 0.01);
  for (const label of ["gap:backwards", "gap:none"]) assert.ok(apart(head(label), head("gap:a-stall")) < 1e-9, label);
});

test("six poses are recorded for the pose sheet, each showing what it is named for", () => {
  const poses = Object.fromEntries(recorded.get("skeleton").cases
    .filter((entry) => entry.label.startsWith("pose:"))
    .map((entry) => [entry.label.slice("pose:".length), entry]));
  assert.deepEqual(Object.keys(poses), ["flat", "toe-carve", "heel-carve", "crouch", "grab", "fallen"]);
  const [state, pose] = [0, 1];
  const of = (name) => ({ state: poses[name].args[state], pose: poses[name].args[pose],
    skeleton: poses[name].expect });
  for (const name of Object.keys(poses)) assert.equal(poses[name].args.length, 5, `${name} has a planing line`);
  // (The state is cut down to what the model reads: on the snow is `air` 0.)
  const onSnow = (name) => !(of(name).state.air > 0) && !of(name).state.crashed;
  // Flat: on the snow, upright, standing tall.
  assert.ok(onSnow("flat") && Math.abs(of("flat").pose.bodyTilt) < 0.03);
  assert.ok(of("flat").pose.crouch < 0.4);
  // The chest faces the toes: on a toe-side carve the head is out over the toe edge
  // (the board's own x), on a heel-side carve over the heels.
  const overToes = (name) => {
    const { parts } = of(name).skeleton;
    const offset = { x: parts.head.position.x - parts.board.position.x, y: 0,
      z: parts.head.position.z - parts.board.position.z };
    return dot(offset, parts.board.x);
  };
  assert.ok(overToes("toe-carve") > 0.4, `toe carve: head ${overToes("toe-carve")} m toward the toes`);
  assert.ok(overToes("heel-carve") < -0.4, `heel carve: head ${overToes("heel-carve")} m toward the toes`);
  for (const name of ["toe-carve", "heel-carve"]) assert.ok(onSnow(name), name);
  // Crouched: hips well below where they stand in the flat pose.
  const hipsUp = (name) => of(name).skeleton.parts.body.position.y - of(name).skeleton.parts.board.position.y;
  assert.ok(hipsUp("crouch") < hipsUp("flat") - 0.25, `crouch ${hipsUp("crouch")} against ${hipsUp("flat")}`);
  for (const name of ["flat", "crouch"]) assert.ok(Math.abs(of(name).pose.legOffset) < 0.05, `${name} at mid travel`);
  assert.ok(onSnow("crouch"));
  // Grabbing: in the air with the trailing hand at the board.
  assert.ok(of("grab").state.air > 0.3 && of("grab").pose.grab > 0.9);
  const grabbing = of("grab").skeleton;
  assert.ok(apart(grabbing.joints.hands[1], grabbing.parts.board.position) < 0.35,
    `hand ${apart(grabbing.joints.hands[1], grabbing.parts.board.position)} m from the board's middle`);
  // Fallen: down flat, not yet getting up, chest no longer upright.
  assert.ok(of("fallen").state.crashed && of("fallen").pose.fall > 0.99);
  assert.ok((of("fallen").pose.crashRecovery ?? 0) < 0.05);
  assert.ok(of("fallen").skeleton.parts.chest.y.y < 0.6);
});

test("the vector and quaternion math is recorded from three.js: every operation the skeleton uses", () => {
  const { cases } = recorded.get("threeMath");
  const operations = new Set(cases.map((entry) => entry.args[0]));
  assert.deepEqual([...operations].sort(), ["addScaledVector", "applyQuaternion", "crossVectors",
    "distanceTo", "divideScalar", "invert", "lerp", "multiply", "normalize", "premultiply",
    "setFromAxisAngle", "setFromEuler", "slerp"]);
  const orders = new Set(cases.filter((entry) => entry.args[0] === "setFromEuler").map((entry) => entry.args[4]));
  assert.deepEqual([...orders].sort(), ["XYZ", "XZY", "YXZ", "YZX"]);
  // Slerp three ways: the long way round (flipped), nearly the same (straight line), and between.
  const slerps = cases.filter((entry) => entry.args[0] === "slerp");
  const dotOf = (entry) => entry.args[1].x * entry.args[2].x + entry.args[1].y * entry.args[2].y +
    entry.args[1].z * entry.args[2].z + entry.args[1].w * entry.args[2].w;
  assert.ok(slerps.some((entry) => dotOf(entry) < 0), "flipped");
  assert.ok(slerps.some((entry) => Math.abs(dotOf(entry)) >= 0.9995), "nearly the same");
  assert.ok(slerps.some((entry) => dotOf(entry) > 0 && dotOf(entry) < 0.9995), "between");
  // A vector of no length stays put when normalized.
  assert.ok(cases.some((entry) => entry.args[0] === "normalize" && apart(entry.args[1], { x: 0, y: 0, z: 0 }) === 0));
});

test("no fixture contains null: Luau has only nil, so absent values are left out", () => {
  for (const [fn, fixture] of recorded) {
    assert.ok(!JSON.stringify(fixture).includes("null"), `${fn} contains null`);
  }
});

test("the environment is recorded by name, never as a function", () => {
  const [first] = recorded.get("stepRider").cases;
  assert.deepEqual(Object.keys(first.args[3]).sort(), ["lipDistance", "surface"]);
});

test("values JSON cannot carry are written as tagged objects and read back", () => {
  assert.deepEqual(encodeValue({ a: NaN, b: Infinity, c: -Infinity, d: null, e: undefined, f: [1, null] }),
    { a: { $nan: true }, b: { $inf: 1 }, c: { $inf: -1 }, f: [1] });
  const back = decodeValue(encodeValue({ a: NaN, b: Infinity, c: -Infinity }));
  assert.ok(Number.isNaN(back.a));
  assert.equal(back.b, Infinity);
  assert.equal(back.c, -Infinity);
  assert.throws(() => encodeValue({ fn() {} }), /function/);
});

test("numbers are kept to twelve significant figures", () => {
  assert.equal(encodeValue(1 / 3), 0.333333333333);
  assert.equal(encodeValue(-0), 0);
});

test("fixtures are cut into Luau chunks no longer than the limit", () => {
  assert.equal(CHUNK_LIMIT, 150_000);
  for (const [fn, fixture] of recorded) {
    const chunks = chunkFixture(fn, fixture);
    assert.ok(chunks.length >= 1);
    chunks.forEach((chunk, index) => {
      assert.equal(chunk.file, `${fn}_${index + 1}.luau`);
      assert.ok(chunk.source.length <= CHUNK_LIMIT, `${chunk.file} is ${chunk.source.length} long`);
      assert.ok(chunk.source.startsWith("return "), chunk.file);
    });
  }
});

test("the whole set of fixtures stays small enough to push", () => {
  let total = 0;
  for (const [fn, fixture] of recorded) total += JSON.stringify(fixture).length;
  // (4.0 million until every frame of a ride's skeleton took a second digest, the head's turn.)
  assert.ok(total < 4_250_000, `fixtures are ${total} characters`);
});

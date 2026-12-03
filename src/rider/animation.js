import { STUMBLE_TIME } from "./landing.js";
import { LEG_COMPRESS, LEG_REACH } from "./legs.js";
import { armTargets, FLOURISHES, flourishAfter, flourishGap } from "./style.js";

const clamp = (value, minimum, maximum) =>
  Math.min(maximum, Math.max(minimum, value));

const finiteOr = (value, fallback = 0) =>
  Number.isFinite(value) ? value : fallback;

const normalizeAngle = (angle) =>
  Math.atan2(Math.sin(angle), Math.cos(angle));

export function getRiderPose(state, input = {}) {
  const edgeAmount = Math.abs(state.edge);
  const speedLean = clamp((finiteOr(state.speed, 8) - 8) / 22, 0, 1);
  const edgeDirection = Math.sign(state.edge || state.lean || 1);
  const elapsed = finiteOr(state.elapsed);
  const restingEdge = state.surface !== "rail" &&
    edgeAmount < 0.12 && (state.air ?? 0) <= 0
    ? (Math.sin(elapsed * 1.8 + 0.15) * 0.05 +
        Math.sin(elapsed * 0.77 + 0.8) * 0.02) *
      (1 - edgeAmount / 0.12)
    : 0;
  const idleSway = (Math.sin(elapsed * 1.3) + Math.sin(elapsed * 0.47 + 0.8) * 0.35) *
    0.022 * (1 - speedLean * 0.65) * (1 - edgeAmount);
  const airborne = clamp((state.air ?? 0) / 0.25, 0, 1);
  const verticalPhase = clamp((state.verticalVelocity ?? 0) / 7.8, -1, 1);
  const jumpStretch = airborne * Math.max(0, verticalPhase);
  const apexTuck = airborne * (1 - Math.abs(verticalPhase));
  const airOpen = verticalPhase < 0
    ? airborne * clamp((0.8 - finiteOr(state.air)) / 0.8, 0, 1)
    : 0;
  const compression = clamp(state.compression ?? 0, 0, 1);
  const gForce = clamp(state.gForce ?? 0, 0, 1.6);
  const skid = clamp(state.skid ?? 0, 0, 1);
  const slash = clamp(state.slash ?? 0, 0, 1);
  const bumpImpact = clamp(state.bumpImpact ?? 0, 0, 1);
  const chatter = clamp(state.chatter ?? 0, 0, 1);
  const impactWarning = clamp((finiteOr(state.impactMeter) - 70) / 30, 0, 1);
  const impactWobble = Math.sin(elapsed * 11.5) * impactWarning * 0.055;
  const requestedCrouch = clamp(
    Number.isFinite(input.crouch) ? input.crouch : 0,
    0,
    1,
  );
  const requestedStretch = clamp(
    Number.isFinite(input.stretch) ? input.stretch : 0,
    0,
    1,
  );
  const terrainHeight = Number.isFinite(state.terrainHeight)
    ? state.terrainHeight
    : 0;
  const chatterPhase = state.elapsed * state.speed * 1.7;
  const lightness = clamp(state.boardLightness ?? 0, 0, 1);
  const flickBite = slash * (1 - lightness);
  const loadedCrouch = clamp(state.crouchAmount ?? 0, 0, 1);
  const landingAbsorb = clamp((finiteOr(state.landingImpact) - 1.5) / 8, 0, 1) *
    (1 - airborne);
  const bodyTilt = clamp(
    finiteOr(state.lean, state.edge) * (0.18 + speedLean * 0.48) *
      (1 - airborne * 0.6) +
      edgeDirection * gForce * 0.08 + idleSway + impactWobble,
    -0.8,
    0.8,
  );
  const boardSwing = normalizeAngle(
    finiteOr(state.boardRotation, finiteOr(state.boardYaw, state.heading)) -
      finiteOr(state.torsoRotation, finiteOr(state.torsoYaw, state.heading)),
  ) + airborne * finiteOr(state.tweak) * 1.35;
  const flickVariation = 1 + Math.sin(elapsed * 17.3 + 0.4) * 0.08 * slash;
  const pop = state.air > 0
    ? clamp(1 - finiteOr(state.airtime) / 0.18, 0, 1)
    : 0;
  const toeSide = (state.edge ?? 0) * (state.stance === "goofy" ? -1 : 1) >= 0;
  const boardHeave = airborne
    ? 0
    : terrainHeight * 1.35 + Math.sin(chatterPhase) * chatter * 0.045 -
      lightness * 0.075;
  const bodyHeave = airborne
    ? 0
    : (Number.isFinite(state.bodyHeave) ? state.bodyHeave : terrainHeight) *
      1.35 - lightness * 0.035;
  const crashTimer = state.crashed && finiteOr(state.crashTimer) <= 0
    ? 2
    : finiteOr(state.crashTimer);
  const crashAge = state.crashed ? clamp(2 - crashTimer, 0, 2) : 0;
  const crashSpeed = Math.max(0, finiteOr(state.crashSpeed, finiteOr(state.speed)));
  // Every caught edge has enough energy for the rider to spill through the
  // bindings. Speed decides whether that spill grows into a proper tumble, not
  // whether the body moves at all.
  const crashEnergy = clamp((crashSpeed - 5) / 25, 0, 1);
  const crashCollapse = state.crashed
    ? clamp(crashAge / 0.12, 0, 1) *
      (1 - clamp((crashAge - 1.15) / 0.85, 0, 1))
    : 0;
  const crashSit = state.crashed
    ? clamp((crashAge - 0.55) / 0.4, 0, 1) *
      (1 - clamp((crashAge - 1.35) / 0.5, 0, 1))
    : 0;
  // Going down, sliding, and getting back up: 1 is flat on the snow.
  const ease = (share) => {
    const t = clamp(share, 0, 1);
    return t * t * (3 - 2 * t);
  };
  // Crash motion has four beats: an edge catches, hips pitch through it, hands
  // find the snow, then the rider settles into the slide. Reaching the final
  // lie-down in one quarter-second made every crash look like a pose swap.
  const fall = !state.crashed ? 0
    : crashAge < 0.32 ? ease(crashAge / 0.32)
      : crashAge < 1.28 ? 1
        : crashAge < 1.7 ? 1 - ease((crashAge - 1.28) / 0.42) * 0.5
          : (1 - ease((crashAge - 1.7) / 0.3)) * 0.5;
  const fallBrace = !state.crashed ? 0
    : ease((crashAge - 0.14) / 0.26) * (1 - clamp((crashAge - 1.05) / 0.35, 0, 1));
  // Recovery is its own action, not the fall played backward: first collect under
  // the torso, then stand back into the riding stance.
  const crashRecovery = state.crashed ? ease((crashAge - 1.28) / 0.72) : 0;
  // Which way the rider's chest faces across the hill: toward +across riding
  // regular, the other way riding switch.
  const chestSide = state.switchRiding ? -1 : 1;
  const thrown = Math.sign(finiteOr(state.crashSpin)) || 1;
  const carriedCrashAngular = Math.abs(finiteOr(state.crashAngularVelocity)) > 0.01
    ? finiteOr(state.crashAngularVelocity)
    : thrown * (0.65 + crashEnergy * 2.4);
  // A gentle overload sits the rider down. A hard landing has enough momentum to
  // spill through the bindings just like an edge catch; treating both as a sit
  // was why big crashes left the board perfectly pinned to the snow.
  const overloadSpill = state.crashReason === "impact-overload" && crashSpeed >= 11;
  // Hitting something throws them forward. Catching an edge or hard landing
  // throws them over it: onto the chest if that is the way the chest faces, onto
  // the back if not.
  const fallKind = !state.crashed ? ""
    : state.crashReason === "impact-overload" && !overloadSpill ? "sit"
      : state.crashReason === "hazard" || thrown === chestSide ? "front" : "back";
  const tumbleEnd = 0.56 + crashEnergy * 0.54;
  const tumbleWindow = state.crashed
    ? crashAge < 0.12 ? ease(crashAge / 0.12)
      : crashAge < tumbleEnd ? 1 - ease((crashAge - 0.12) / Math.max(0.01, tumbleEnd - 0.12))
        : 0
    : 0;
  // A slow catch makes one small roll through the shoulder. A fast one carries
  // farther through the roll before snow friction settles the rider into a slide.
  // This is an accumulated forward rotation, rather than an oscillation that
  // merely makes the torso shake above a planted board.
  const tumblePhase = clamp((crashAge - 0.1) / Math.max(0.01, tumbleEnd - 0.1), 0, 1);
  const fallTumble = Math.sin(Math.PI * tumblePhase) * Math.sign(carriedCrashAngular || thrown) *
    (fallKind === "sit" ? 0.08 + crashEnergy * 0.18 : 0.22 + crashEnergy * 0.82 +
      clamp(Math.abs(carriedCrashAngular) / 4.2, 0, 1) * 0.46) *
    tumbleWindow;
  const fallSlide = state.crashed
    ? fall * clamp((crashAge - 0.34) / 0.2, 0, 1) * (1 - tumbleWindow * 0.35)
    : 0;
  // How far the rider's mass has travelled beyond the bindings. This is distinct
  // from the roll angle: a believable fall has a real lunge before the slide.
  const fallThrow = state.crashed
    ? ease((crashAge - 0.06) / 0.3) * (1 - crashRecovery * 0.65)
    : 0;
  // The bindings pull the board into the spill. It clears the snow only during
  // the impact, then drops back onto its base for the slide.
  const fallBoardLift = (fallKind === "sit" ? 0.05 + crashEnergy * 0.14
    : 0.18 + crashEnergy * 0.45) * tumbleWindow * (1 - crashRecovery * 0.8);
  const travel = finiteOr(state.heading);
  // A fallen board stays with the rider. The regular board controller takes over
  // only after recovery, avoiding an impossible spine-and-binding unwind.
  const crashBoardYaw = finiteOr(state.boardYaw, travel);
  const caughtEdge = ["edge-catch", "landing-edge", "rail-edge"].includes(state.crashReason);
  const boardForward = Math.cos(normalizeAngle(travel - crashBoardYaw)) >= 0
    ? crashBoardYaw
    : normalizeAngle(crashBoardYaw + Math.PI);
  // An edge catch throws a rider across the board, over the toe or heel edge.
  // It does not first steer the board toward the fall line and then drop the
  // rider in front of it. Direct impacts go over the board's nose or tail too,
  // rather than silently re-aiming the board toward momentum first.
  const fallHeading = state.crashed && caughtEdge
    ? normalizeAngle(crashBoardYaw - thrown * Math.PI / 2)
    : state.crashed ? boardForward : travel;
  const crashFallAngle = crashAge < 0.4
    ? 1.1 + crashAge / 0.4 * 1.1
    : crashAge < 1.28
      ? 2.2
      : 2.2 * (1 - ease((crashAge - 1.28) / 0.72));
  // The physics and the animation both report the same held crouch. Take the
  // stronger signal instead of adding them together; stacking both drove the
  // hips to the board and made every carve look like a squat.
  const controlCrouch = Math.max(loadedCrouch, requestedCrouch * 0.9);
  const crouch = clamp(
    0.26 + speedLean * 0.015 +
      // Faster turns set a little more edge and bring the hips lower, while the
      // shoulders stay stacked instead of folding into a deep squat.
      edgeAmount * (0.11 + speedLean * 0.06) + controlCrouch * 0.56 +
      airborne * 0.18 + apexTuck * 0.16 - airOpen * 0.12 - jumpStretch * 0.1 +
      // The legs already soak a bump as leg travel; this is only the brace for it.
      bumpImpact * 0.1 + gForce * 0.05 + landingAbsorb * 0.12 + flickBite * 0.14 -
      skid * 0.04,
    0.2,
    0.86,
  );
  const handDrift = Math.sin(elapsed * 1.09) + Math.sin(elapsed * 0.73 + 0.8) * 0.4;
  // A hard carve always slides a little; that is riding, not losing it.
  const stumble = clamp(
    crashCollapse + finiteOr(state.washout) * 0.2 +
      clamp(finiteOr(state.stumble) / STUMBLE_TIME, 0, 1) * 0.6 +
      Math.max(0, finiteOr(state.landingImpact) - 3) * 0.1 +
      // Rough snow is soaked by the legs; it barely unsettles the rider.
      finiteOr(state.bumpImpact) * 0.05 + impactWarning * 0.28,
    0,
    1,
  );

  return Object.freeze({
    // Where the hands hang for this pose; the animator adds how they trail it.
    arms: armTargets({ airborne, airOpen, collapse: crashCollapse, crouch,
      drift: handDrift, elapsed, lift: jumpStretch, speed: speedLean, stumble,
      switchRiding: Boolean(state.switchRiding), tilt: bodyTilt * chestSide }),
    boardRoll: clamp(
      finiteOr(state.edge) * (0.26 + speedLean * 0.86) *
        (state.surface === "rail" ? 0.1 : 1 - airborne * 0.7) + restingEdge +
        finiteOr(state.terrainRoll) * 0.18 +
        Math.sin(chatterPhase * 3.1) * chatter * 0.012 +
        impactWobble * 0.5,
      -1.2,
      1.2,
    ),
    bodyTilt,
    boardSwing: boardSwing * flickVariation,
    boardFlex: clamp(
      Math.abs(finiteOr(state.pressAmount)) * 0.55 +
        gForce * 0.22 + finiteOr(state.popCharge) * 0.35 +
        compression * 0.45 + bumpImpact * 0.16,
      0,
      1,
    ),
    snowResponse: clamp(compression * 0.55 + bumpImpact * 0.5 + chatter * 0.12,
      0, 1),
    boardYaw: state.crashed ? crashBoardYaw : state.boardYaw ?? state.heading,
    hipCountershift: clamp(edgeAmount * (0.03 + speedLean * 0.14) *
      (1 - skid * 0.45) * (1 - airborne), 0, 0.2),
    bodyYaw: state.torsoYaw ?? state.heading,
    bodySpin:
      (state.torsoRotation ?? state.torsoYaw ?? state.heading) -
      (state.heading ?? 0) -
      (state.switchRiding ? Math.PI : 0),
    boardBodyRotation:
      (state.boardRotation ?? state.boardYaw ?? state.heading) -
      (state.torsoRotation ?? state.torsoYaw ?? state.heading),
    bob: bodyHeave,
    boardBob: boardHeave,
    airborne,
    airOpen,
    flickBite,
    boardPitch:
      airborne * verticalPhase * 0.18 + pop * 0.34 +
      // The board's lie on the snow comes from the snow itself; this is only a nudge.
      (state.terrainPitch ?? 0) * 0.1 +
      (state.noseFloat ?? 0) * 0.12 +
      (state.pressAmount ?? 0) * 0.15,
    boardSlip: clamp(state.slipAngle ?? 0, -0.75, 0.75),
    boardTweak: clamp(state.tweak ?? 0, -1, 1) * 1.35,
    butter: clamp(state.butter ?? 0, 0, 1),
    press: clamp(
      (state.pressAmount ?? 0) + (state.butter ?? 0) * 0.7,
      -1,
      1,
    ),
    crouch,
    fall,
    fallBrace,
    // Which way the body goes down: edge catches go across the board; impacts
    // continue in the direction the rider was travelling.
    fallHeading,
    // Momentum carries the shoulders through the fall. The rig uses this to
    // preserve the rider's entry orientation instead of instantly squaring the
    // chest with the direction of the slide.
    fallYawCarry: state.crashed
      ? clamp(0.96 + crashEnergy * 0.03 + Math.abs(finiteOr(state.boardOffset)) * 0.02, 0.96, 0.99)
      : 0,
    fallKind,
    // The edge that caught directs the board's controlled collapse in the rig.
    fallSide: thrown,
    fallSlide,
    fallThrow,
    fallTumble,
    fallAngularVelocity: carriedCrashAngular,
    fallBoardLift,
    fallRotation: state.crashed
      ? (Math.sign(state.crashSpin) || 1) * crashFallAngle
      : 0,
    crashCollapse,
    crashSit,
    crashRecovery,
    foreAft: clamp(
      ((state.frontFootPressure ?? 0.5) - 0.5) * 2 -
        (state.noseFloat ?? 0) * 0.24,
      -1,
      1,
    ),
    // A full carve brings the inside hand down; getting low in it lays it on the snow.
    handDrag: clamp(
      (Math.abs(state.lean ?? 0) - 0.62) * 1.4 +
        requestedCrouch * 0.5 + (state.washout ?? 0) * 0.15,
      0,
      1,
    ),
    grab: airborne * requestedCrouch,
    jumpStretch: clamp(
      jumpStretch + pop * 0.58 + airOpen * 0.33 +
        airborne * requestedStretch * 0.32 + lightness * 0.14 * (1 - airborne),
      0,
      1,
    ),
    lean: clamp(
      bodyTilt / 0.78,
      -1.04,
      1.04,
    ),
    // Real leg travel: the model moves the hips by it over a board that stays put.
    legOffset: clamp(finiteOr(state.legOffset), -LEG_COMPRESS, LEG_REACH),
    spray: airborne
      ? 0
      : clamp(
          (state.crashed ? 1 : 0) +
            slash * 0.92 +
            skid * 0.24 +
            edgeAmount * 0.025 +
            bumpImpact * (state.surface === "powder" ? 0.24 : 0.08) +
            clamp((state.landingImpact ?? 0) / 9, 0, 0.35),
          0,
          1,
        ),
    scarfFlutter:
      clamp((state.speed ?? 0) / 34, 0, 1) *
      Math.sin((Number(state.elapsed) || 0) * (5 + (state.speed ?? 0) * 0.18)),
    stance: state.stance ?? "regular",
    switchRiding: Boolean(state.switchRiding),
    toeSide,
    headLook: clamp(
      finiteOr(input.carve) * 0.7 + finiteOr(state.turnRate) * 0.08 +
        Math.sin(elapsed * 0.43 + Math.sin(elapsed * 0.19)) * 0.05 *
        (1 - edgeAmount),
      -1,
      1,
    ),
    handDrift,
    clothFlutter: clamp(finiteOr(state.speed) / 34, 0, 1) *
      (Math.sin(elapsed * finiteOr(state.speed) * 1.7) * 0.6 +
        Math.sin(elapsed * finiteOr(state.speed) * 2.63 + 0.5) * 0.25),
    breath: Math.sin(elapsed * 1.67) * 0.5,
    hipTwist: clamp(boardSwing * 0.68, -1, 1),
    shoulderTwist: clamp(-boardSwing * 0.16 - finiteOr(state.edge) * 0.045, -0.4, 0.4),
    armLag: 0,
    clothLag: 0,
    stumble,
    // The rider's own touches; only the animator, which keeps time, adds any.
    airStyle: 0,
    flourish: "",
    spineHinge: 0,
    spineSide: 0,
    spineTwist: 0,
    stylePitch: 0,
    styleRoll: 0,
    styleYaw: 0,
    upperBodyTwist:
      state.edge * -0.22 -
      Math.sign(state.edge) * skid * 0.08 +
      clamp(input.steer ?? 0, -1, 1) * 0.025,
  });
}

const createSpring = (value = 0) => ({ value, velocity: 0 });

const advanceSpring = (spring, target, frequency, delta, damping = 0.74) => {
  const steps = Math.max(1, Math.ceil(delta * 120));
  const step = delta / steps;
  const omega = frequency * Math.PI * 2;
  for (let index = 0; index < steps; index += 1) {
    const acceleration = (target - spring.value) * omega ** 2 -
      2 * damping * omega * spring.velocity;
    spring.velocity += acceleration * step;
    spring.value += spring.velocity * step;
  }
  return spring.value;
};

/**
 * Something loose hanging off the body: it rests at zero and is left behind
 * whenever the body accelerates by `push` (m/s², positive up or toward a turn).
 */
const advanceLoose = (spring, push, frequency, delta, damping) => {
  const steps = Math.max(1, Math.ceil(delta * 120));
  const step = delta / steps;
  const omega = frequency * Math.PI * 2;
  for (let index = 0; index < steps; index += 1) {
    const acceleration = -push - spring.value * omega ** 2 -
      2 * damping * omega * spring.velocity;
    spring.velocity += acceleration * step;
    spring.value += spring.velocity * step;
  }
  return spring.value;
};

// Visual rotations take the shortest route across the -pi/pi seam. Physics is
// intentionally immediate; this layer makes a 3D board look continuous instead
// of teleporting through a full turn when its wrapped heading changes sign.
const advanceAngle = (spring, target, response, delta) => {
  // The physics already carries angular momentum. This is only a light visual
  // filter, so the displayed feet stay locked to the board instead of lagging it.
  const difference = normalizeAngle(target - spring.value);
  spring.value = normalizeAngle(spring.value + difference * (1 - Math.exp(-response * delta)));
  return spring.value;
};

const LAYERS = ["airStyle", "airOpen", "arm", "boardTweak", "cloth", "crouch", "drag",
  "airborne", "boardPitch", "boardRoll", "crashCollapse", "crashSit", "fall", "fallBoard",
  "fallBrace", "fallHeading", "fallThrow", "fallTumble", "float", "foreAft", "grab", "head",
  "hinge", "hips", "jump", "lean", "recovery", "boardSwing", "boardYaw", "bodyYaw", "shoulders",
  "side", "stumble", "sway", "swing", "twist"];
const createLayers = () =>
  Object.fromEntries(LAYERS.map((name) => [name, createSpring()]));
// What the rider is doing off their own bat: idle life, small moves, air style.
const createStyle = () => ({
  active: "",
  age: 0,
  calm: 0,
  count: 0,
  ease: 0,
  gap: flourishGap(0),
  grabLock: 0,
  grabReleaseAge: 0,
  jumps: 0,
  armPose: null,
  rising: undefined,
  wasAirborne: false,
});

/**
 * Turns each frame's target pose into the rider's motion. The board is the
 * physics and moves at once; the hips chase it fast and loose, the shoulders
 * stay quiet and lead with the eyes, and the arms hang off all of it. On top
 * sits the rider's own style, which fades the moment the player takes over.
 */
export function createRiderAnimator() {
  let layers = createLayers();
  let style = createStyle();
  let initialized = false;

  return Object.freeze({
    reset() {
      layers = createLayers();
      style = createStyle();
      initialized = false;
    },
    step(state, input = {}, deltaSeconds = 0) {
      const target = getRiderPose(state, input);
      const delta = clamp(finiteOr(deltaSeconds), 0, 0.1);
      const steer = clamp(finiteOr(input.steer), -1, 1);
      const carve = clamp(finiteOr(input.carve), -1, 1);
      const holdingCrouch = clamp(finiteOr(input.crouch), 0, 1);
      const elapsed = finiteOr(state.elapsed);
      const speed = finiteOr(state.speed);
      const speedLean = clamp((speed - 8) / 22, 0, 1);
      const wantedBoardSwing = target.boardSwing;
      if (!initialized) {
        layers.airOpen.value = target.airOpen;
        layers.airborne.value = target.airborne;
        layers.boardPitch.value = target.boardPitch;
        layers.boardRoll.value = target.boardRoll;
        layers.boardTweak.value = target.boardTweak;
        layers.crouch.value = target.crouch;
        layers.drag.value = target.handDrag;
        layers.foreAft.value = target.foreAft;
        layers.fall.value = target.fall;
        layers.fallBoard.value = target.fallBoardLift;
        layers.fallBrace.value = target.fallBrace;
        layers.fallHeading.value = target.fallHeading;
        layers.fallThrow.value = target.fallThrow;
        layers.fallTumble.value = target.fallTumble;
        layers.boardSwing.value = target.boardSwing;
        layers.jump.value = target.jumpStretch;
        layers.lean.value = target.bodyTilt;
        layers.recovery.value = target.crashRecovery;
        layers.crashCollapse.value = target.crashCollapse;
        layers.crashSit.value = target.crashSit;
        layers.boardYaw.value = target.boardYaw;
        layers.bodyYaw.value = target.bodyYaw;
        layers.sway.value = target.bodyTilt;
        initialized = true;
      }
      const boardSwing = advanceSpring(layers.boardSwing, wantedBoardSwing,
        4.8, delta, 0.45);

      // Quiet riding: nothing held, no edge set, nothing to recover from, and no
      // more air than the float over a roller.
      const calm = finiteOr(state.air) < 0.3 && !state.crashed && speed > 6 &&
        Math.abs(steer) < 0.1 && Math.abs(carve) < 0.15 && holdingCrouch < 0.1 &&
        Math.abs(finiteOr(state.edge)) < 0.22 && finiteOr(state.slash) < 0.1 &&
        target.stumble < 0.25;
      style.ease += (Number(calm) - style.ease) * (1 - Math.exp(-delta * (calm ? 2.5 : 3.6)));
      // Smaller the faster the rider is going.
      const show = style.ease * (1 - speedLean * 0.45);
      style.calm = calm ? style.calm + delta : 0;
      if (!style.active && style.calm >= style.gap && target.airborne <= 0) {
        style.active = flourishAfter(style.count);
        style.age = 0;
      }
      let move = {};
      if (style.active) {
        style.age += delta;
        const progress = style.age / FLOURISHES[style.active].seconds;
        if (progress < 1) {
          move = FLOURISHES[style.active].at(progress);
        } else {
          style.active = "";
          style.calm = 0;
          style.count += 1;
          style.gap = flourishGap(style.count);
        }
      }
      const add = (name) => finiteOr(move[name]) * show;

      // In the air with nothing held the rider adds a touch of their own, the
      // other way each jump, and lets it go in time to land square.
      if (target.airborne > 0 && !style.wasAirborne) style.jumps += 1;
      style.wasAirborne = target.airborne > 0;
      const falling = finiteOr(state.verticalVelocity) < 0;
      const landingSoon = falling ? clamp(1 - (finiteOr(state.air) - 0.25) / 0.7, 0, 1) : 0;
      if (state.crashed || target.airborne < 0.05) {
        style.grabLock = 0;
        style.grabReleaseAge = 0;
      } else if (holdingCrouch > 0.25) {
        style.grabLock = 1;
        style.grabReleaseAge = 0;
      } else if (style.grabLock > 0) {
        style.grabReleaseAge += delta;
      }
      const timeToSnow = falling
        ? Math.max(0, finiteOr(state.air)) / Math.max(0.5, -finiteOr(state.verticalVelocity))
        : Infinity;
      const grabRelease = falling ? clamp(timeToSnow / 0.12, 0, 1) : 1;
      const releasedGrab = style.grabLock *
        (1 - clamp(style.grabReleaseAge / 0.18, 0, 1));
      const grabTarget = target.airborne * Math.max(holdingCrouch, releasedGrab) * grabRelease;
      const handsOff = (1 - clamp(Math.abs(finiteOr(state.tweak)) * 3, 0, 1)) *
        (1 - holdingCrouch) * (1 - Math.abs(steer)) *
        (1 - clamp(Math.abs(finiteOr(state.spinVelocity)) / 2.5, 0, 1)) *
        (1 - grabTarget);
      const airStyle = clamp(advanceSpring(layers.airStyle,
        state.crashed ? 0 : target.airborne * handsOff * (1 - landingSoon) *
          clamp((finiteOr(state.airtime) - 0.1) / 0.25, 0, 1),
        3.2, delta, 0.85), 0, 1);
      const styleSide = style.jumps % 2 === 0 ? -1 : 1;

      const styleYaw = add("styleYaw") + styleSide * airStyle * 0.24;
      const styleRoll = add("styleRoll") - styleSide * airStyle * 0.07;
      const stylePitch = add("stylePitch") - airStyle * 0.05;
      // Idle life: sink a little into each lazy edge change.
      const flow = Math.sin(elapsed * 1.8 + 0.15) ** 2 * 0.03 * style.ease;

      const headLookTarget = target.headLook * (1 - target.airborne * 0.88) +
        add("headLook") * (1 - target.airborne * 0.65);
      const headLook = advanceSpring(layers.head, headLookTarget,
        target.airborne > 0.1 ? 8 : 5.5, delta, 0.9);
      // The hips absorb the board's flick while the shoulders stay calm.
      const hipTwist = advanceSpring(layers.hips, (boardSwing + styleYaw) * 0.68,
        2.7, delta, 0.88);
      const shoulderTwist = advanceSpring(layers.shoulders,
        target.shoulderTwist + hipTwist * 0.12, 1.45, delta, 0.92);
      const armLag = advanceSpring(layers.arm,
        -boardSwing * 0.23 - shoulderTwist * 0.4, 1.7, delta, 0.92);
      const clothLag = advanceSpring(layers.cloth,
        -boardSwing * 0.9 - hipTwist * 0.22, 2.2, delta, 0.9);
      const bodyTilt = advanceSpring(layers.lean, target.bodyTilt, 3.4, delta, 0.92);
      const crouchTarget = clamp(target.crouch + flow + add("crouch") + airStyle * 0.07, 0, 1);
      const crouch = clamp(advanceSpring(layers.crouch, crouchTarget,
        crouchTarget > layers.crouch.value ? 6.5 : 1.9, delta, 0.7), 0, 1);
      const stumble = advanceSpring(layers.stumble, target.stumble, 2.4, delta);
      let grab = advanceSpring(layers.grab, grabTarget,
        grabTarget > layers.grab.value ? 6.4 : 9, delta, 0.9);
      if (holdingCrouch <= 0.25 && style.grabReleaseAge > 0) {
        // A damped spring can still be travelling toward the board for a frame
        // after the player lets go. Keep the visual hand moving out of the grab
        // at the release rate instead of letting momentum deepen it once more.
        grab = Math.min(grab, grabTarget);
        layers.grab.value = grab;
      }
      // These are presentation values. Contact still comes straight from the
      // board physics, but the rider reaches each new shape through their legs,
      // spine and arms instead of cutting to it on an input edge.
      const jumpStretch = clamp(advanceSpring(layers.jump, target.jumpStretch,
        target.jumpStretch > layers.jump.value ? 4.8 : 3.2, delta, 0.86), 0, 1);
      const airOpen = clamp(advanceSpring(layers.airOpen, target.airOpen,
        target.airOpen > layers.airOpen.value ? 3.4 : 4.5, delta, 0.84), 0, 1);
      const boardTweak = clamp(advanceSpring(layers.boardTweak, target.boardTweak,
        5.8, delta, 0.82), -1.35, 1.35);
      const renderAirborne = clamp(advanceSpring(layers.airborne, target.airborne,
        target.airborne > layers.airborne.value ? 10 : 8, delta, 0.92), 0, 1);
      const boardRoll = clamp(advanceSpring(layers.boardRoll, target.boardRoll,
        9.5, delta, 0.92), -1.08, 1.08);
      const boardPitch = clamp(advanceSpring(layers.boardPitch, target.boardPitch,
        8, delta, 0.92), -0.6, 0.6);
      const foreAft = clamp(advanceSpring(layers.foreAft,
        clamp(target.foreAft + add("foreAft"), -1, 1), 4.2, delta, 0.84), -1, 1);
      const handDrag = clamp(advanceSpring(layers.drag, target.handDrag,
        target.handDrag > layers.drag.value ? 3.8 : 4.6, delta, 0.86), 0, 1);
      // Physics owns the actual contact heading. The visual board and torso
      // chase it through a bounded, wrap-safe path so a landing or sign change
      // cannot cut the rider from one orientation to another.
      const renderBoardYaw = advanceAngle(layers.boardYaw, target.boardYaw,
        state.crashed ? 9 : target.airborne > 0 ? 22 : 18, delta);
      const renderBodyYaw = advanceAngle(layers.bodyYaw, target.bodyYaw,
        state.crashed ? 8 : 14, delta);
      const fall = state.crashed
        ? clamp(advanceSpring(layers.fall, target.fall, 7.8, delta, 0.9), 0, 1)
        : 0;
      if (!state.crashed) {
        layers.fall.value = 0;
        layers.fall.velocity = 0;
      }
      const fallThrow = clamp(advanceSpring(layers.fallThrow, target.fallThrow,
        4.5, delta, 0.9), 0, 1);
      const fallTumble = clamp(advanceSpring(layers.fallTumble, target.fallTumble,
        6.2, delta, 0.84), -0.75, 0.75);
      const fallBoardLift = clamp(advanceSpring(layers.fallBoard, target.fallBoardLift,
        6.8, delta, 0.88), 0, 0.72);
      const crashRecovery = clamp(advanceSpring(layers.recovery, target.crashRecovery,
        3.2, delta, 0.9), 0, 1);
      const fallBrace = clamp(advanceSpring(layers.fallBrace, target.fallBrace,
        5.2, delta, 0.9), 0, 1);
      const crashCollapse = clamp(advanceSpring(layers.crashCollapse, target.crashCollapse,
        5.8, delta, 0.9), 0, 1);
      const crashSit = clamp(advanceSpring(layers.crashSit, target.crashSit,
        4.2, delta, 0.9), 0, 1);
      const renderFallHeading = advanceAngle(layers.fallHeading, target.fallHeading,
        2.6, delta, 0.96);

      // Shoulders open into a turn ahead of the board and counter its flicks.
      const spineTwist = advanceSpring(layers.twist,
        clamp(carve * 0.2 - boardSwing * 0.18 - styleSide * airStyle * 0.2, -0.6, 0.6),
        2.4, delta, 0.8);
      const spineHinge = advanceSpring(layers.hinge,
        clamp(finiteOr(state.compression), 0, 1) * 0.2 +
          clamp(finiteOr(state.bumpImpact), 0, 1) * 0.12 + target.flickBite * 0.1 +
          speedLean * 0.05 + target.breath * 0.012 * style.ease + add("spineHinge"),
        3.4, delta, 0.7);
      const spineSide = advanceSpring(layers.side,
        Math.max(0, bodyTilt) * 0.12 + Math.min(0, bodyTilt) * 0.06 + target.press * 0.14 +
          styleSide * airStyle * 0.08 + add("spineSide"),
        2.6, delta, 0.8);

      // The arms are loose weight: left behind when the body is pushed up or
      // dropped, when it tips into a turn, and when the board flicks under it.
      const rising = finiteOr(state.worldVerticalVelocity, finiteOr(state.verticalVelocity)) -
        layers.crouch.velocity * 0.8;
      const push = delta > 0 && style.rising !== undefined
        ? clamp((rising - style.rising) / delta, -35, 35) : 0;
      if (delta > 0) style.rising = rising;
      const float = clamp(advanceLoose(layers.float, push, 2, delta, 0.45), -0.28, 0.28);
      const sway = bodyTilt - advanceSpring(layers.sway, bodyTilt, 1.9, delta, 0.5);
      const flickOpposition = clamp(-layers.boardSwing.velocity * 0.045, -0.4, 0.4);
      const swing = advanceSpring(layers.swing,
        -(boardSwing + styleYaw) * (0.5 - renderAirborne * 0.34) + flickOpposition,
        2.2, delta, 0.88);
      const wantedArms = [...armTargets({
        airborne: renderAirborne,
        airOpen,
        airStyle,
        collapse: crashCollapse,
        crouch,
        drift: target.handDrift * style.ease,
        elapsed,
        float,
        lead: move.lead && { x: move.lead.x * show, y: move.lead.y * show, out: move.lead.out * show },
        lift: jumpStretch,
        speed: speedLean,
        stumble: clamp(stumble, 0, 1),
        sway,
        swing,
        switchRiding: Boolean(state.switchRiding),
        tilt: bodyTilt * (state.switchRiding ? -1 : 1),
        trail: move.trail && { x: move.trail.x * show, y: move.trail.y * show, out: move.trail.out * show },
      })];
      if (grab > 0) {
        const free = wantedArms[0];
        wantedArms[0] = Object.freeze({
          x: free.x - grab * 0.12,
          y: free.y - grab * 0.16,
          out: free.out - grab * 0.03,
        });
      }
      if (!style.armPose) {
        style.armPose = wantedArms.map((arm) => ({
          x: createSpring(arm.x),
          y: createSpring(arm.y),
          out: createSpring(arm.out),
        }));
      }
      const arms = wantedArms.map((arm, index) => {
        const springs = style.armPose[index];
        const reaching = grab > 0.05 || target.handDrag > 0.45 || target.stumble > 0.35;
        const frequency = reaching ? 4.8 : 3.25;
        return Object.freeze({
          x: advanceSpring(springs.x, arm.x, frequency, delta, reaching ? 0.88 : 0.56),
          y: advanceSpring(springs.y, arm.y, reaching ? 4.3 : 3.1, delta, reaching ? 0.88 : 0.56),
          out: advanceSpring(springs.out, arm.out, frequency, delta, reaching ? 0.88 : 0.56),
        });
      });

      return Object.freeze({
        ...target,
        airStyle,
        armLag,
        arms,
        bodyTilt,
        boardTweak,
        boardPitch,
        boardRoll,
        crashRecovery,
        crashCollapse,
        crashSit,
        boardSwing,
        clothLag,
        crouch,
        fall,
        fallBoardLift,
        fallBrace,
        renderFallHeading,
        fallThrow,
        fallTumble,
        flourish: show > 0.5 ? style.active : "",
        foreAft,
        grab: clamp(grab, 0, 1),
        headLook,
        handDrag,
        hipTwist,
        lean: clamp(bodyTilt / 0.78, -1.04, 1.04),
        shoulderTwist,
        spineHinge,
        spineSide,
        spineTwist,
        stumble,
        jumpStretch,
        renderAirborne,
        renderBoardYaw,
        renderBodyYaw,
        stylePitch,
        styleRoll,
        styleYaw,
        upperBodyTwist: shoulderTwist,
      });
    },
  });
}

import { smoothHeight } from "./legs.js";

const MAX_STEP = 1 / 20;
const CAMERA_RESPONSE = 4.6;
const CAMERA_HEADING_RESPONSE = 3.4;
const LANDING_HEADING_DAMPING = 0.58;
// Prediction balances the intentional follow lag at steady speed. When the
// rider changes line or pace, the camera has real inertia to settle through.
const CHASE_DOWNHILL_PREDICTION = 0.22;
const CHASE_ACROSS_PREDICTION = 0.065;
const TRAVEL_ACROSS_LEAD = 0.8;
const DOWNHILL_LOOK_AHEAD = 8;
// The 3D chase rig, in metres: where the camera sits and what it looks at.
const RIG_BEHIND = 6.2;
const RIG_BEHIND_AIR = 2.3;
const RIG_LEFT = 1.3;
const RIG_UP = 2.55;
const RIG_UP_AIR = 3.8;
const RIG_CLEARANCE = 1;
const RIG_DIP = 0.25;
const LOOK_AHEAD = 15;
const LOOK_AHEAD_AIR = 20;
const LOOK_RIGHT = 3;
const LOOK_INTO_TURN = 5.8;
const LOOK_UP = 3.7;
// These are deliberately small. The camera should reveal the rider's pressure
// and line, not become another moving obstacle the player has to compensate for.
const TURN_SHOULDER_SHIFT = 0.96;
const TURN_LOOK_SHIFT = 2.5;
const SPEED_LOOK_AHEAD = 5.7;
const SPEED_BEHIND = 1.15;
const SPEED_FOV = 8.7;
const AIR_FOV = 2.8;
const ACTION_FOV = 3.1;
const ACTION_LOOK_AHEAD = 2.9;
const ACTION_BEHIND = 0.92;
const ACTION_LIFT = 0.42;
// Seconds the rig takes to settle onto a new height.
const RIG_SETTLE = 0.35;

const clamp = (value, minimum, maximum) =>
  Math.min(maximum, Math.max(minimum, value));

const finiteOr = (value, fallback = 0) =>
  Number.isFinite(value) ? value : fallback;
const normalizeAngle = (angle) => Math.atan2(Math.sin(angle), Math.cos(angle));

const freezeCamera = (position, roll = 0, zoom = 1, dip = 0, fov = 60,
  framing = 0, action = 0, travelHeading = undefined) =>
  Object.freeze({
    action,
    dip,
    fov,
    framing,
    position: Object.freeze(position),
    roll,
    travelHeading: Number.isFinite(travelHeading) ? travelHeading : undefined,
    zoom,
  });

export function createCameraState(overrides = {}) {
  const position = overrides.position ?? {};

  return freezeCamera(
    {
      across: finiteOr(position.across),
      downhill: finiteOr(position.downhill),
    },
    finiteOr(overrides.roll),
    finiteOr(overrides.zoom, 1),
    finiteOr(overrides.dip),
    clamp(finiteOr(overrides.fov, 60), 58, 74),
    clamp(finiteOr(overrides.framing), -1, 1),
    clamp(finiteOr(overrides.action), 0, 1),
    Number.isFinite(overrides.travelHeading) ? overrides.travelHeading : undefined,
  );
}

/**
 * Follow the rider. Given `terrain` ({ height(across, downhill) }) the camera also
 * carries `rig`: where the 3D chase camera sits and what it looks at, in the
 * scene's axes (z is minus downhill). Its heights hang off the hill's smooth line
 * under the rider and ease toward where they belong, so ripples under the camera
 * never reach the picture.
 */
export function stepCamera(camera, rider, deltaSeconds = 0, terrain = undefined) {
  const delta = clamp(finiteOr(deltaSeconds), 0, MAX_STEP);
  const blend = 1 - Math.exp(-CAMERA_RESPONSE * delta);
  const heading = finiteOr(rider.heading);
  const speed = Math.max(0, finiteOr(rider.speed));
  // Twenty metres per second is the settled cruising frame. Below it the view
  // stays composed; past it, the camera gradually opens for the shorter time
  // the player has to read a line.
  const speedResponse = clamp((speed - 20) / 14, 0, 1);
  const edge = clamp(finiteOr(rider.edge, rider.lean), -1, 1);
  const turnRate = clamp(finiteOr(rider.turnRate) / 1.8, -1, 1);
  const acrossVelocity = finiteOr(rider.velocity?.across);
  const downhillVelocity = finiteOr(rider.velocity?.downhill);
  const hasTravelVelocity = Number.isFinite(rider.velocity?.across) ||
    Number.isFinite(rider.velocity?.downhill);
  const lateralVelocity = acrossVelocity / Math.max(speed, 1);
  // The board can be flicked far away from the line. The camera follows the
  // travel vector, which is what a rider naturally looks down when judging snow.
  const travelHeading = Math.hypot(acrossVelocity, downhillVelocity) > 0.2
    ? Math.atan2(acrossVelocity, downhillVelocity)
    : heading;
  // The board can legitimately redirect a rider on touchdown. The camera watches
  // that new line arrive rather than inheriting its one-frame velocity change.
  const landing = clamp(Math.max(
    finiteOr(rider.landingImpact) / 12,
    finiteOr(rider.stumble) / 0.55,
  ), 0, 1);
  const previousTravelHeading = Number.isFinite(camera.travelHeading)
    ? camera.travelHeading : travelHeading;
  const headingBlend = 1 - Math.exp(-CAMERA_HEADING_RESPONSE *
    (1 - landing * LANDING_HEADING_DAMPING) * delta);
  const cameraTravelHeading = normalizeAngle(previousTravelHeading +
    normalizeAngle(travelHeading - previousTravelHeading) * headingBlend);
  // The edge is the clearest signal. Turn rate and cross-slope movement add a
  // little anticipation without letting a board flick drag the whole view away.
  const turn = clamp(edge * 0.72 + turnRate * 0.45 + lateralVelocity * 0.22, -1, 1);
  const airborne = clamp(finiteOr(rider.air) / 2, 0, 1);
  const slash = clamp(finiteOr(rider.slash), 0, 1);
  const tweak = clamp(finiteOr(rider.tweak), -1, 1);
  const steer = clamp(finiteOr(rider.steer), -1, 1);
  const verticalVelocity = clamp(finiteOr(rider.verticalVelocity) / 6, -1, 1);
  const gForce = clamp(finiteOr(rider.gForce) / 1.6, 0, 1);
  // A board slash and an air tweak are quick rider actions. Let them nudge the
  // composition, but filter the signal heavily enough that rapid arrow taps do
  // not jiggle the horizon. The turn itself remains the dominant camera cue.
  const actionDirection = Math.sign(steer || tweak || turn || 1);
  const wantedFraming = clamp(
    turn + actionDirection * slash * 0.28 + tweak * airborne * 0.22,
    -1,
    1,
  );
  const wantedAction = clamp(
    Math.abs(turn) * 0.52 + slash * 0.55 + Math.abs(tweak) * airborne * 0.3 +
      Math.max(0, verticalVelocity) * airborne * 0.54 + gForce * 0.17 +
      clamp(finiteOr(rider.landingImpact) / 12, 0, 1) * 0.32,
    0,
    1,
  );
  const targetAcross = finiteOr(rider.position?.across) +
    Math.sin(cameraTravelHeading) * TRAVEL_ACROSS_LEAD +
    acrossVelocity * CHASE_ACROSS_PREDICTION;
  const targetDownhill =
    finiteOr(rider.position?.downhill) + DOWNHILL_LOOK_AHEAD +
    downhillVelocity * CHASE_DOWNHILL_PREDICTION;

  const next = freezeCamera(
    {
      across:
        camera.position.across +
        (targetAcross - camera.position.across) * blend,
      downhill:
        camera.position.downhill +
        (targetDownhill + clamp(finiteOr(rider.air), 0, 2) * 1.5 -
          camera.position.downhill) * blend,
    },
    finiteOr(camera.roll) +
      (clamp(edge * (0.03 + speedResponse * 0.043) + turnRate * 0.011 +
        Math.sign(turn || edge || 1) * gForce * 0.008 + lateralVelocity * 0.012,
        -0.08, 0.08) - finiteOr(camera.roll)) *
        (1 - Math.exp(-2.9 * delta)),
    finiteOr(camera.zoom, 1) +
      (1 - clamp(finiteOr(rider.speed) / 34, 0, 1) * 0.14 -
        finiteOr(camera.zoom, 1)) * (1 - Math.exp(-2 * delta)),
    finiteOr(camera.dip) +
      (clamp(finiteOr(rider.landingImpact) / 9, 0, 1) - finiteOr(camera.dip)) *
        (1 - Math.exp(-8 * delta)),
    finiteOr(camera.fov, 60) +
      (60 + speedResponse * SPEED_FOV + airborne * AIR_FOV +
      finiteOr(camera.action) * ACTION_FOV - finiteOr(camera.fov, 60)) *
        (1 - Math.exp(-2.4 * delta)),
    finiteOr(camera.framing) +
      (wantedFraming - finiteOr(camera.framing)) * (1 - Math.exp(-3.35 * delta)),
    finiteOr(camera.action) +
      (wantedAction - finiteOr(camera.action)) * (1 - Math.exp(-3.3 * delta)),
    cameraTravelHeading,
  );
  if (typeof terrain?.height !== "function") return next;

  const across = finiteOr(rider.position?.across);
  const downhill = finiteOr(rider.position?.downhill);
  const heightAt = (x, d) => terrain.height(x, d);
  const line = smoothHeight(heightAt, across, downhill);
  // Sit just to the outside of a turn. This keeps the rider visible while it
  // opens the sightline through the arc rather than hiding the exit behind them.
  const framing = clamp(finiteOr(next.framing), -1, 1);
  const action = clamp(finiteOr(next.action), 0, 1);
  const cameraAcross = next.position.across - RIG_LEFT - framing * TURN_SHOULDER_SHIFT;
  // The anchor has been eased above. Taking the look lead back out here means
  // it normally sits at the rider, yet keeps a little honest momentum whenever
  // the rider speeds up, brakes, or crosses the fall line.
  const chaseDownhill = hasTravelVelocity
    ? next.position.downhill - DOWNHILL_LOOK_AHEAD
    : downhill;
  const cameraDownhill = chaseDownhill -
    RIG_BEHIND - airborne * RIG_BEHIND_AIR -
    speedResponse * SPEED_BEHIND - action * ACTION_BEHIND;
  const lookAcross = across + LOOK_RIGHT + Math.sin(cameraTravelHeading) * LOOK_INTO_TURN +
    framing * TURN_LOOK_SHIFT;
  const lookDownhill = downhill + LOOK_AHEAD + speedResponse * SPEED_LOOK_AHEAD +
    airborne * LOOK_AHEAD_AIR + action * ACTION_LOOK_AHEAD;
  const body = finiteOr(rider.worldHeight, line + finiteOr(rider.air));
  // Wanted heights above the hill's line under the rider.
  const wantRise = Math.max(
    smoothHeight(heightAt, cameraAcross, cameraDownhill) + RIG_UP,
    body + airborne * RIG_UP_AIR,
  ) - line + action * ACTION_LIFT;
  const wantLookRise = smoothHeight(heightAt, lookAcross, lookDownhill) + LOOK_UP - line;
  const settle = 1 - Math.exp(-delta / RIG_SETTLE);
  const rise = Number.isFinite(camera.rise)
    ? camera.rise + (wantRise - camera.rise) * settle
    : wantRise;
  const lookRise = Number.isFinite(camera.lookRise)
    ? camera.lookRise + (wantLookRise - camera.lookRise) * settle
    : wantLookRise;
  const height = Math.max(
    line + rise - clamp(next.dip, 0, 1) * RIG_DIP,
    terrain.height(cameraAcross, cameraDownhill) + RIG_CLEARANCE,
  );
  // Rise with a pop to keep the rider in frame, then lower the aim a touch on
  // descent so the landing is still visible below the board.
  const lookHeight = line + lookRise + verticalVelocity * airborne * 0.28 -
    clamp(next.dip, 0, 1) * 0.08;

  return Object.freeze({
    ...next,
    height,
    lookHeight,
    lookRise,
    rig: Object.freeze({
      position: Object.freeze({ x: cameraAcross, y: height, z: -cameraDownhill }),
      target: Object.freeze({ x: lookAcross, y: lookHeight, z: -lookDownhill }),
    }),
    rise,
  });
}

// Scripted rides: what the player holds, and when. The recorder plays each one
// through the JavaScript rules so the Luau port can be checked against the result.
//
// `input(t, state)` returns the keys held at `t` seconds; anything left out is 0.
// `start` overrides the rider's starting state. `surface` is the snow the ride is
// on (powder unless given). `knock` knocks the rider down before the given frame,
// as the course edge and the hazards do: { frame, x } with x the hazard's place
// relative to the rider.

const during = (t, from, to) => t >= from && t < to;

// Crouch to load the legs, then jump: the pop every air ride is built on.
const pop = (t) => ({
  crouch: during(t, 0.5, 1.2) ? 1 : 0,
  jump: during(t, 1.2, 1.22) ? 1 : 0,
});

export const RIDES = Object.freeze([
  { name: "straight", seconds: 4, input: () => ({}) },
  { name: "carve-left", seconds: 3, input: (t) => ({ carve: t > 0.5 ? -1 : 0 }) },
  { name: "carve-right", seconds: 3, input: (t) => ({ carve: during(t, 0.5, 1.6) ? 1 : 0 }) },
  { name: "crouch-pump", seconds: 4, input: (t) => ({ crouch: Math.floor(t / 0.5) % 2, press: during(t, 2, 3) ? -1 : during(t, 3, 4) ? 1 : 0 }) },
  { name: "skid", seconds: 4, input: (t) => ({ steer: during(t, 1, 1.6) ? -1 : during(t, 2.4, 2.9) ? 1 : 0 }) },
  { name: "pop-clean", seconds: 4, input: (t) => pop(t) },
  // Wind up with a carve, flick as the board leaves: a half turn, landed switch.
  { name: "pop-spin-180", seconds: 4.5, input: (t) => ({ ...pop(t), carve: during(t, 0.9, 1.25) ? 1 : 0, steer: during(t, 1.2, 1.6) ? 1 : 0, stretch: during(t, 1.9, 2.3) ? 1 : 0 }) },
  // A flick held through the pop: over-rotated, landed across the hill, ridden out.
  { name: "pop-sketchy", seconds: 4.5, input: (t) => ({ ...pop(t), steer: during(t, 1.0, 1.3) ? 1 : 0 }) },
  // The same, held all the way down: caught on landing.
  { name: "pop-crash", seconds: 5, input: (t) => ({ ...pop(t), steer: during(t, 1.0, 2.4) ? 1 : 0 }) },
  { name: "butter-switch", seconds: 6, input: (t) => ({ crouch: during(t, 0.5, 4) ? 1 : 0, steer: during(t, 0.8, 4) ? 1 : 0 }) },
  // Lined up with the first side hit (lip at 90 m, 20 m left of centre); grab in the air.
  { name: "side-hit-grab", seconds: 5, start: { position: { across: -20, downhill: 40 } },
    input: (t, state) => ({ crouch: state.grounded ? 0 : 1 }) },
  { name: "off-the-edge", seconds: 3.5, input: (t) => ({ carve: t > 0.3 ? 1 : 0 }) },

  // ---- paths the twelve above never take (found by nudging every number in the rules) ----
  // A hop with nothing loaded, then one half loaded with only a carve held into it.
  { name: "tap-hop", seconds: 3.4, input: (t) => ({
    crouch: during(t, 1.6, 1.8) ? 1 : 0,
    jump: during(t, 0.5, 0.51) || during(t, 1.8, 1.81) ? 1 : 0,
    carve: during(t, 1.5, 1.9) ? -1 : 0,
  }) },
  // A spin key pressed only once the board is in the air, and let go again.
  { name: "air-flick", seconds: 4, input: (t) => ({ ...pop(t), steer: during(t, 1.4, 1.55) ? -1 : 0 }) },
  // Crouch at the last moment before touchdown: the landing is soaked up.
  { name: "absorb", seconds: 3.6, input: (t, state) => ({ ...pop(t),
    crouch: during(t, 0.5, 1.2) || (!state.grounded && state.verticalVelocity < 0 && state.air < 0.3) ? 1 : 0 }) },
  // Float off the side hit without popping, then pop straight away.
  { name: "late-pop", seconds: 4.4, start: { position: { across: -20, downhill: 40 } },
    input: (t, state) => ({ jump: !state.grounded && !state.popped && state.airtime > 0 ? 1 : 0 }) },
  // The same, a moment too late for the extra lift.
  { name: "later-pop", seconds: 4.4, start: { position: { across: -20, downhill: 40 } },
    input: (t, state) => ({ jump: !state.grounded && !state.popped && state.airtime > 0.1 ? 1 : 0 }) },
  // Loaded and popped right at the lip of the side hit.
  { name: "lip-pop", seconds: 4.6, start: { position: { across: -20, downhill: 40 } },
    input: (t, state) => ({
      crouch: state.grounded && during(state.position.downhill, 72, 88.4) ? 1 : 0,
      jump: state.grounded && during(state.position.downhill, 88.4, 90) ? 1 : 0,
    }) },
  // A sketchy landing, then a carve while still stumbling.
  { name: "stumble-carve", seconds: 4.2, input: (t, state) => ({ ...pop(t),
    steer: during(t, 1.0, 1.3) ? 1 : 0, carve: state.stumble > 0 ? -1 : 0 }) },
  // Dropped in faster than the hill allows, then tucked.
  { name: "fast", seconds: 3, start: { speed: 48 }, input: (t) => ({ crouch: during(t, 1, 2) ? 1 : 0 }) },
  { name: "long-skid", seconds: 3.4, start: { speed: 30 }, input: (t) => ({ steer: during(t, 0.5, 2.3) ? 1 : 0 }) },
  // A pressed butter let go before it comes round: back to forwards, not switch.
  { name: "butter-press", seconds: 3.4, input: (t) => ({
    crouch: during(t, 0.5, 1.5) ? 1 : 0, steer: during(t, 0.6, 1.5) ? -1 : 0, press: during(t, 0.5, 2) ? 1 : 0 }) },
  // A thumbstick, not keys: values either side of each line the rules draw, then past the stops.
  { name: "analog", seconds: 4.2, input: (t) => ({
    steer: during(t, 0.3, 0.6) ? 0.04 : during(t, 0.6, 0.9) ? 0.06 : during(t, 0.9, 1.3) ? 0.29
      : during(t, 1.3, 2.0) ? 0.31 : during(t, 3.4, 3.8) ? -3 : 0,
    crouch: during(t, 0.9, 1.7) ? 0.63 : during(t, 1.7, 2.0) ? 0.61 : during(t, 2.3, 2.6) ? 0.49
      : during(t, 2.6, 2.9) ? 0.51 : during(t, 3.4, 3.8) ? 2 : 0,
    carve: during(t, 3.0, 3.4) ? 0.5 : during(t, 3.4, 3.8) ? 3 : 0,
    press: during(t, 3.4, 3.8) ? -4 : 0,
    stretch: during(t, 3.4, 3.8) ? 5 : 0,
  }) },
  { name: "goofy", seconds: 3.4, start: { stance: "goofy" }, input: (t) => ({
    carve: during(t, 0.4, 1.4) ? -1 : 0, steer: during(t, 1.8, 2.4) ? 1 : during(t, 2.6, 3.1) ? -1 : 0 }) },
  // Knocked down mid-carve, as at the course edge: slide, stop, get up, ride away.
  { name: "knocked-down", seconds: 4.4, knock: { frame: 70, x: 1 },
    input: (t) => ({ carve: during(t, 0.4, 1.4) ? -1 : 0 }) },

  // ---- the other kinds of snow: nothing in the browser game switches to them, a park will ----
  { name: "groomed", seconds: 2.6, surface: "groomed", input: (t) => ({
    carve: during(t, 0.4, 1.2) ? 1 : 0, steer: during(t, 1.6, 2.1) ? -1 : 0 }) },
  { name: "slush", seconds: 2.2, surface: "slush", input: (t) => ({
    carve: during(t, 0.4, 1.2) ? -1 : 0, steer: during(t, 1.5, 1.9) ? 1 : 0 }) },
  { name: "chop", seconds: 2.2, surface: "chop", input: (t) => ({
    carve: during(t, 0.4, 1.2) ? 1 : 0, steer: during(t, 1.5, 1.9) ? -1 : 0 }) },
  // Board across the hill on ice with the wrong edge set: the edge catches.
  { name: "ice-edge-catch", seconds: 3.4, surface: "ice",
    start: { speed: 22, boardYaw: -0.5, edge: -0.3, frontEdge: -0.3, rearEdge: -0.3, lean: -0.3 },
    input: (t) => ({ carve: t < 0.2 ? 1 : 0 }) },
  // The same slide on groomed snow, caught as the edge changes over.
  { name: "groomed-edge-change", seconds: 3.4, surface: "groomed",
    start: { speed: 22, boardYaw: 0.5, edge: 0.02, frontEdge: 0.02, rearEdge: 0.02, lean: -1 },
    input: (t) => ({ carve: t < 0.3 ? -1 : 0 }) },
  // Flat on a rail, then an edge set: off it goes.
  { name: "rail-edge", seconds: 3.4, surface: "rail", start: { speed: 18 },
    input: (t) => ({ carve: during(t, 0.6, 1) ? 1 : 0 }) },
]);

/** The twelve the plan names: the ones the pose, camera and scoring recordings sample. */
export const FIRST_RIDES = Object.freeze(RIDES.slice(0, 12));

/**
 * Twenty-four seconds of nothing held, shown at thirty frames a second: long enough
 * for the rider to make each of their own small moves once. Only its pose, camera and
 * score are recorded; the riding itself is held by the rides above.
 */
export const QUIET_RIDE = Object.freeze({ name: "quiet", seconds: 24.5, every: 2, input: () => ({}) });

export const NO_INPUT = Object.freeze({ steer: 0, carve: 0, crouch: 0, jump: 0, press: 0, stretch: 0 });

/**
 * Smooth test surfaces written the same way in JavaScript and in Luau
 * (roblox/src/tests/fixtures.luau), for rules that take the snow as a function.
 */
export const SURFACES = Object.freeze({
  wave: (across, downhill) =>
    0.3 * Math.sin(0.21 * across) + 0.2 * Math.cos(0.13 * downhill) - 0.34 * downhill,
  kicker: (across, downhill) =>
    -0.34 * downhill + 1.2 * Math.exp(-(((downhill - 30) / 4) ** 2)) + 0.05 * across,
});

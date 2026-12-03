import assert from "node:assert/strict";
import test from "node:test";

import {
  createCameraState,
  stepCamera,
} from "../src/rider/camera.js";

test("the chase camera follows without snapping to the rider", () => {
  const camera = createCameraState();
  const next = stepCamera(
    camera,
    { heading: 0.4, position: { across: 10, downhill: 20 } },
    1 / 60,
  );

  assert.ok(next.position.across > 0 && next.position.across < 10);
});

test("the chase camera maintains a downhill look-ahead", () => {
  let camera = createCameraState();
  const rider = { heading: 0, position: { across: 0, downhill: 20 } };

  for (let frame = 0; frame < 180; frame += 1) {
    camera = stepCamera(camera, rider, 1 / 60);
  }

  assert.ok(camera.position.downhill > rider.position.downhill);
});

test("the camera leans with the body while ignoring a board flick", () => {
  let camera = createCameraState();
  const flicking = {
    boardYaw: 1,
    heading: 0,
    lean: 0,
    position: { across: 0, downhill: 10 },
    speed: 24,
  };
  for (let frame = 0; frame < 30; frame += 1) {
    camera = stepCamera(camera, flicking, 1 / 60);
  }
  assert.equal(camera.roll, 0);
  assert.ok(camera.zoom < 1);

  for (let frame = 0; frame < 30; frame += 1) {
    camera = stepCamera(camera, { ...flicking, lean: 1 }, 1 / 60);
  }
  assert.ok(camera.roll > 0.02);
});

test("a carve reframes the line smoothly toward the turn exit", () => {
  const terrain = { height: () => 0 };
  let camera = createCameraState();
  const rider = {
    edge: 1,
    heading: 0,
    position: { across: 0, downhill: 40 },
    speed: 26,
    turnRate: 1.1,
    velocity: { across: 4, downhill: 25 },
  };
  const first = stepCamera(camera, rider, 1 / 60, terrain);
  for (let frame = 0; frame < 90; frame += 1) camera = stepCamera(camera, rider, 1 / 60, terrain);

  assert.ok(first.roll > 0 && first.roll < 0.01, "the camera snapped into the turn");
  assert.ok(camera.rig.position.x < camera.position.across - 0.7,
    "camera did not move to the outside shoulder");
  assert.ok(camera.rig.target.x > 3, "camera did not show the turn exit");
});

test("speed and airtime open the chase view without an abrupt lens change", () => {
  const terrain = { height: () => 0 };
  let camera = createCameraState();
  const rider = riding({ air: 1.4, speed: 32, worldHeight: 1.4 });
  const first = stepCamera(camera, rider, 1 / 60, terrain);
  for (let frame = 0; frame < 120; frame += 1) camera = stepCamera(camera, rider, 1 / 60, terrain);

  assert.ok(first.fov > 60 && first.fov < 62, "lens changed in one frame");
  assert.ok(camera.fov > 67 && camera.fov <= 74);
  assert.ok(camera.rig.target.z < -(40 + 28), "airtime did not extend the landing view");
});

test("a slash and pop give the chase camera a brief, filtered response", () => {
  const terrain = { height: () => 0 };
  const calm = riding({ air: 0.45, speed: 25, worldHeight: 0.45 });
  let camera = createCameraState();
  for (let frame = 0; frame < 90; frame += 1) camera = stepCamera(camera, calm, 1 / 60, terrain);
  const settledFov = camera.fov;
  const action = {
    ...calm,
    air: 0.65,
    landingImpact: 4,
    slash: 1,
    steer: -1,
    tweak: -1,
    verticalVelocity: 5.5,
    worldHeight: 0.65,
  };
  const first = stepCamera(camera, action, 1 / 60, terrain);
  for (let frame = 0; frame < 45; frame += 1) camera = stepCamera(camera, action, 1 / 60, terrain);

  assert.ok(first.action > 0 && first.action < 0.1, "camera action snapped in one frame");
  assert.ok(camera.framing < -0.1, "camera did not respond to the rider's action side");
  assert.ok(camera.action > 0.5, "camera did not react to the pop and slash");
  assert.ok(camera.fov > settledFov + 1, "camera did not open for the action");
});

test("a sustained high-speed carve carries a wide, weighted chase view", () => {
  const terrain = { height: () => 0 };
  let camera = createCameraState();
  const rider = riding({
    edge: 1,
    gForce: 1.35,
    position: { across: 0, downhill: 40 },
    speed: 33,
    turnRate: 1.3,
    velocity: { across: 5, downhill: 30 },
  });
  for (let frame = 0; frame < 150; frame += 1) camera = stepCamera(camera, rider, 1 / 60, terrain);

  assert.ok(camera.action > 0.65, "committed turn did not build camera weight");
  assert.ok(camera.rig.position.x < camera.position.across - 0.7,
    "outside shoulder shift stayed too small");
  assert.ok(camera.rig.target.x > 4.5, "turn exit was not opened enough");
  assert.ok(camera.fov > 69 && camera.fov <= 74, "high-speed carve did not widen the view");
});

test("the chase anchor flows through a changing line instead of snapping to it", () => {
  const terrain = { height: () => 0 };
  let camera = createCameraState();
  let across = 0;
  let downhill = 0;
  for (let frame = 0; frame < 150; frame += 1) {
    across += 5 / 60;
    downhill += 24 / 60;
    camera = stepCamera(camera, riding({
      position: { across, downhill }, speed: 24,
      velocity: { across: 5, downhill: 24 },
    }), 1 / 60, terrain);
  }
  const flowingAcross = camera.rig.position.x;
  const riderAcross = across;
  const firstBack = stepCamera(camera, riding({
    position: { across: riderAcross, downhill }, speed: 24,
    velocity: { across: -5, downhill: 24 },
  }), 1 / 60, terrain);

  assert.ok(flowingAcross > riderAcross - 2, "camera did not carry the rider's cross-slope line");
  assert.ok(firstBack.rig.position.x > riderAcross - 2,
    "camera snapped across when the rider changed edge");
  assert.ok(Math.abs(firstBack.rig.position.x - flowingAcross) < 0.35,
    "camera jumped sideways when the rider changed edge");
});

test("a crooked landing settles the camera into the new line instead of jerking", () => {
  const terrain = { height: () => 0 };
  let camera = createCameraState();
  for (let frame = 0; frame < 120; frame += 1) {
    camera = stepCamera(camera, riding({
      position: { across: frame * 0.08, downhill: 40 + frame * 0.35 },
      speed: 24, velocity: { across: 5, downhill: 23.5 },
    }), 1 / 60, terrain);
  }
  const before = camera.rig.target.x;
  const landed = stepCamera(camera, riding({
    landingImpact: 7,
    position: { across: 9.6, downhill: 82 },
    speed: 22,
    stumble: 0.4,
    velocity: { across: -9, downhill: 20 },
  }), 1 / 60, terrain);

  assert.ok(Math.abs(landed.rig.target.x - before) < 0.45,
    "the camera target jumped when the landing redirected momentum");
  assert.ok(Math.abs(landed.travelHeading - camera.travelHeading) < 0.08,
    "the chase heading accepted the redirected line in one frame");
});

const riding = (overrides = {}) => ({
  air: 0,
  heading: 0,
  lean: 0,
  position: { across: 2, downhill: 40 },
  speed: 20,
  worldHeight: 0,
  ...overrides,
});

test("without terrain the camera carries no rig", () => {
  const next = stepCamera(createCameraState(), riding(), 1 / 60);

  assert.equal(next.rig, undefined);
});

test("on a steady slope the rig sits where the chase camera always sat", () => {
  const terrain = { height: (_across, downhill) => -0.4 * downhill };
  let camera = createCameraState();
  let downhill = 40;
  for (let frame = 0; frame < 120; frame += 1) {
    downhill += 20 / 60;
    camera = stepCamera(camera, riding({ position: { across: 2, downhill },
      worldHeight: -0.4 * downhill }), 1 / 60, terrain);
  }
  const { position, target } = camera.rig;

  assert.ok(Math.abs(position.x - (camera.position.across - 1.3)) < 1e-9);
  assert.ok(Math.abs(position.z - -(downhill - 6.2)) < 1e-9);
  assert.ok(Math.abs(position.y - (-0.4 * (downhill - 6.2) + 2.55)) < 0.05,
    `camera ${position.y.toFixed(2)} m, expected ${(-0.4 * (downhill - 6.2) + 2.55).toFixed(2)} m`);
  assert.ok(Math.abs(target.x - (2 + 3)) < 1e-9);
  assert.ok(Math.abs(target.z - -(downhill + 15)) < 1e-9);
  assert.ok(Math.abs(target.y - (-0.4 * (downhill + 15) + 3.7)) < 0.05);
  assert.equal(camera.height, position.y);
  assert.equal(camera.lookHeight, target.y);
});

test("the rig rises with a rider in the air and looks further ahead", () => {
  const terrain = { height: () => 0 };
  let camera = createCameraState();
  for (let frame = 0; frame < 180; frame += 1) {
    camera = stepCamera(camera, riding({ air: 2, worldHeight: 2 }), 1 / 60, terrain);
  }

  assert.ok(Math.abs(camera.rig.position.y - (2 + 3.8)) < 0.05);
  assert.ok(Math.abs(camera.rig.position.z - -(40 - 8.5)) < 1e-9);
  assert.ok(Math.abs(camera.rig.target.z - -(40 + 35)) < 1e-9);
});

test("the rig eases to a new height instead of jumping", () => {
  const terrain = { height: () => 0 };
  let camera = createCameraState();
  for (let frame = 0; frame < 60; frame += 1) {
    camera = stepCamera(camera, riding(), 1 / 60, terrain);
  }
  const settled = camera.rig.position.y;
  camera = stepCamera(camera, riding({ air: 2, worldHeight: 2 }), 1 / 60, terrain);

  assert.ok(camera.rig.position.y > settled);
  assert.ok(camera.rig.position.y < settled + 0.4);
});

test("the rig never sinks into a bank beside the piste", () => {
  // The hill's line under the camera is near 0 m, but a wall of snow stands right there.
  const terrain = { height: (_across, downhill) => Math.abs(downhill - (40 - 6.2)) < 0.5 ? 3 : 0 };
  let camera = createCameraState({ position: { across: 2, downhill: 48 } });
  for (let frame = 0; frame < 60; frame += 1) {
    camera = stepCamera(camera, riding(), 1 / 60, terrain);
  }

  assert.ok(camera.rig.position.y >= 3 + 1);
});

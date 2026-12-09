import assert from "node:assert/strict";
import { test } from "node:test";

import { SHEET_POSES, sheetPage, sheetPoses, viewOf } from "./pose-sheet.mjs";

const minus = (a, b) => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z });
const dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z;
const length = (a) => Math.sqrt(dot(a, a));

// The snow's height under a place, both measured as the views are: from the snow
// under the rider across, and from the board up.
const snowAt = (pose, place) => {
  const [, , ground, normal] = pose.args;
  const board = pose.skeleton.parts.board.position;
  return ground - pose.skeleton.origin.y - board.y - (normal.x * place.x + normal.z * place.z) / normal.y;
};

test("the sheet is the six recorded poses, in the order the plan names them", () => {
  assert.deepEqual(SHEET_POSES.map(([name]) => name),
    ["flat", "toe-carve", "heel-carve", "crouch", "grab", "fallen"]);
  const poses = sheetPoses();
  assert.deepEqual(poses.map((pose) => pose.name), SHEET_POSES.map(([name]) => name));
  for (const pose of poses) {
    assert.ok(pose.title.length > 0, `${pose.name} has a name to print`);
    assert.equal(typeof pose.args[0], "object", `${pose.name} has the state it was shown`);
    assert.ok(Number.isFinite(pose.skeleton.parts.head.position.y), `${pose.name} has the bones it made`);
  }
});

test("each pose is looked at from above the snow, near enough to fill the picture, at the rider's middle", () => {
  for (const pose of sheetPoses()) {
    const { camera, lookAt } = pose.view;
    const board = pose.skeleton.parts.board.position;
    const head = pose.skeleton.parts.head.position;
    // Between the board and the head, measured from the board's height.
    assert.ok(Math.abs(lookAt.y - (head.y - board.y) / 2) < 1e-9, `${pose.name}: looks at the rider's middle`);
    const away = length(minus(camera, lookAt));
    assert.ok(away > 2.5 && away < 5, `${pose.name}: ${away} m away`);
    assert.ok(camera.y > snowAt(pose, camera) + 0.45, `${pose.name}: the camera is over the snow`);
  }
});

test("a rider standing up is seen from the front and a little from the nose", () => {
  // Both read as a compass would: along the ground.
  const level = (v) => {
    const size = Math.hypot(v.x, v.z);
    return { x: v.x / size, y: 0, z: v.z / size };
  };
  for (const pose of sheetPoses().filter((shown) => shown.name !== "fallen")) {
    const board = pose.skeleton.parts.board;
    const toward = level(minus(pose.view.camera, pose.view.lookAt));
    const toes = level(board.x);
    const nose = level({
      x: -(board.x.y * board.y.z - board.x.z * board.y.y),
      y: 0,
      z: -(board.x.x * board.y.y - board.x.y * board.y.x),
    });
    assert.ok(dot(toward, toes) > Math.cos(50 * Math.PI / 180), `${pose.name}: from the front`);
    assert.ok(dot(toward, nose) > 0.3, `${pose.name}: and round toward the nose`);
    assert.ok(dot(toward, toes) > dot(toward, nose), `${pose.name}: more from the front than the nose`);
  }
});

test("a board lying any way up still gives a view: straight across the hill when it has no toe side", () => {
  const onEdge = {
    origin: { x: 0, y: 0, z: 0 },
    parts: {
      board: { position: { x: 0, y: 0.3, z: 0 }, x: { x: 0, y: 1, z: 0 }, y: { x: -1, y: 0, z: 0 } },
      head: { position: { x: 0.2, y: 2.1, z: 0.4 } },
    },
  };
  const { camera, lookAt } = viewOf(onEdge, 0, { x: 0, y: 1, z: -0.35 });
  for (const value of [camera.x, camera.y, camera.z, lookAt.x, lookAt.y, lookAt.z]) assert.ok(Number.isFinite(value));
  assert.ok(camera.x - lookAt.x > 1, "from across the hill");
});

test("a rider lying on the snow is looked down on, from beside the way they lie", () => {
  const fallen = sheetPoses().find((pose) => pose.name === "fallen");
  const { camera, lookAt } = fallen.view;
  assert.ok(camera.y - lookAt.y > 1.5, "from well above");
  const lie = minus(fallen.skeleton.parts.head.position, fallen.skeleton.parts.body.position);
  const toward = minus(camera, lookAt);
  const along = (toward.x * lie.x + toward.z * lie.z) / (Math.hypot(toward.x, toward.z) * Math.hypot(lie.x, lie.z));
  assert.ok(Math.abs(along) < 0.2, `across the way they lie, not along it (${along})`);
});

test("the page puts the browser rider over the avatar, six across, and says only the poses' names", () => {
  const poses = sheetPoses();
  const shots = poses.map((pose) => `data:image/jpeg;base64,${Buffer.from(pose.name).toString("base64")}`);
  const page = sheetPage({ bundle: "window.drawn = true;", poses, shots });
  assert.equal(page.match(/<canvas/g).length, 1, "one canvas for the browser rider's row");
  assert.equal(page.match(/<img /g).length, 6, "six pictures of the avatar");
  for (const shot of shots) assert.ok(page.includes(shot));
  assert.ok(page.indexOf("<canvas") < page.indexOf("<img "), "the browser rider is the upper row");
  const words = page.replace(/<script>[\s\S]*?<\/script>|<style>[\s\S]*?<\/style>|<[^>]+>/g, " ")
    .split(/\s{2,}|\n/).map((word) => word.trim()).filter(Boolean);
  assert.deepEqual(words, [...poses.map((pose) => pose.title)]);
});

#!/usr/bin/env node
// One picture to judge the avatar by: the browser game's rider above, the Roblox
// avatar below, in the six poses the fixtures record for it.
//
//   node roblox/tools/pose-sheet.mjs [out.png] [default]
//
// The upper row is the real JavaScript rider, drawn by headless Chrome. The lower
// row is built in the open Studio place from its pushed scripts (run
// `studio.mjs push` first) and photographed there: the signed-in person's own
// avatar, or the plain one when `default` is given. Both rows are seen from the
// same place. Studio's Workspace is left as it was found.
import { execFile } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { promisify } from "node:util";

import { studioSession } from "./mcp-client.mjs";
import { decodeValue, recordAll } from "./record-fixtures.mjs";

const REPO = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

/** The poses, as the recorder names them and as the sheet prints them. */
export const SHEET_POSES = Object.freeze([
  ["flat", "flat"],
  ["toe-carve", "toe-side carve"],
  ["heel-carve", "heel-side carve"],
  ["crouch", "crouch"],
  ["grab", "grab"],
  ["fallen", "fallen"],
]);

const TILE = 380;        // each picture's side, in pixels
const FIELD_OF_VIEW = 70; // Studio's own, top to bottom
const AWAY = 3;          // how far off the camera stands, metres
const RAISED = 0.8;      // and how far above the rider's middle
const CLEAR = 0.5;       // the least it keeps over the snow
const LYING = 0.5;       // a head this little over the board is a rider lying down,
const LYING_AWAY = 2.4;  // who is looked down on instead: from this far off
const LYING_RAISED = 2;  // and this far up

const cross = (a, b) => ({ x: a.y * b.z - a.z * b.y, y: a.z * b.x - a.x * b.z, z: a.x * b.y - a.y * b.x });
// A direction along the ground, or `otherwise` when it points mostly up or down.
const level = (v, otherwise) => {
  const size = Math.hypot(v.x, v.z);
  return size > 0.3 ? { x: v.x / size, y: 0, z: v.z / size } : otherwise;
};

/**
 * Where to look at a skeleton from: in front of the rider (the board's toe side)
 * and round toward the nose, level with a little above their middle, and never
 * under the snow. A rider lying down is looked down on from beside the way they
 * lie. Metres, measured across from the skeleton's origin and up from the board.
 */
export function viewOf(skeleton, ground, normal) {
  const board = skeleton.parts.board;
  const head = skeleton.parts.head.position;
  const lookAt = {
    x: (board.position.x + head.x) / 2,
    y: (head.y - board.position.y) / 2,
    z: (board.position.z + head.z) / 2,
  };
  const toes = level(board.x, { x: 1, y: 0, z: 0 });
  const nose = level(cross(board.y, board.x), { x: 0, y: 0, z: -1 });
  let toward = level({ x: toes.x * 0.8 + nose.x * 0.6, y: 0, z: toes.z * 0.8 + nose.z * 0.6 }, toes);
  let away = AWAY;
  let raised = RAISED;
  if (head.y - board.position.y < LYING) {
    const hips = skeleton.parts.body.position;
    const lie = level({ x: head.x - hips.x, y: 0, z: head.z - hips.z }, nose);
    // Of the two sides, the one the board's toes are on.
    const side = lie.z * toes.x - lie.x * toes.z >= 0 ? 1 : -1;
    toward = { x: lie.z * side, y: 0, z: -lie.x * side };
    away = LYING_AWAY;
    raised = LYING_RAISED;
  }
  const camera = { x: lookAt.x + toward.x * away, y: lookAt.y + raised, z: lookAt.z + toward.z * away };
  const snow = ground - skeleton.origin.y - board.position.y - (normal.x * camera.x + normal.z * camera.z) / normal.y;
  camera.y = Math.max(camera.y, snow + CLEAR);
  return { camera, lookAt };
}

/** The six poses: what each was shown, the bones the JavaScript made of it, and its view. */
export function sheetPoses() {
  const recorded = new Map(recordAll().get("skeleton").cases.map((entry) => [entry.label, entry]));
  return SHEET_POSES.map(([name, title]) => {
    const entry = recorded.get(`pose:${name}`);
    if (!entry) throw new Error(`the fixtures record no pose:${name}`);
    const args = decodeValue(entry.args);
    const skeleton = decodeValue(entry.expect);
    return { name, title, args, skeleton, view: viewOf(skeleton, args[2], args[3]) };
  });
}

// ---- the browser rider's row ----

// Drawn in the page: the game's own model, lights and colours, on a stand-in slab of snow.
const PAGE_SOURCE = `
import * as THREE from "./src/vendor/three/three.module.js";
import { createRiderModel } from "./src/rider/model3d.js";

const decodeValue = __DECODE__;
const POSES = decodeValue(__POSES__);
const TILE = __TILE__;

const canvas = document.querySelector("canvas");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(TILE * POSES.length, TILE, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.03;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.setScissorTest(true);

POSES.forEach(({ args, boardHeight, view }, index) => {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xaacbd9);
  scene.add(new THREE.HemisphereLight(0xe9f7ff, 0x829cab, 1.25));

  const model = createRiderModel();
  const [state, pose, ground, normal, plane] = args;
  model.update(state, pose, ground, normal, plane);
  scene.add(model.group);
  // The views are measured from here: the snow under the rider, at the board's height.
  const from = model.group.position.clone();
  from.y += boardHeight;

  const sun = new THREE.DirectionalLight(0xfff5e5, 2.15);
  sun.position.copy(from).add(new THREE.Vector3(-40, 90, 35).normalize().multiplyScalar(30));
  sun.target.position.copy(from);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 60 });
  sun.shadow.bias = -0.0003;
  scene.add(sun, sun.target);

  const snow = new THREE.Mesh(new THREE.PlaneGeometry(600, 600),
    new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x5a6268, roughness: 0.98, metalness: 0 }));
  snow.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1),
    new THREE.Vector3(normal.x, normal.y, normal.z).normalize());
  snow.position.set(model.group.position.x, ground, model.group.position.z);
  snow.receiveShadow = true;
  scene.add(snow);

  const camera = new THREE.PerspectiveCamera(__FIELD_OF_VIEW__, 1, 0.1, 800);
  camera.position.set(from.x + view.camera.x, from.y + view.camera.y, from.z + view.camera.z);
  camera.lookAt(from.x + view.lookAt.x, from.y + view.lookAt.y, from.z + view.lookAt.z);
  renderer.setViewport(index * TILE, 0, TILE, TILE);
  renderer.setScissor(index * TILE, 0, TILE, TILE);
  renderer.render(scene, camera);
});
`;

// What the page is told of each pose, in the fixtures' own encoding (it carries
// the numbers JSON cannot).
const encodeForPage = (value) => JSON.stringify(value, (key, item) => {
  if (typeof item !== "number" || Number.isFinite(item)) return item;
  return Number.isNaN(item) ? { $nan: true } : { $inf: Math.sign(item) };
});

async function bundleBrowserRow(poses) {
  const { build } = await import("esbuild");
  const told = poses.map((pose) => ({
    args: pose.args, boardHeight: pose.skeleton.parts.board.position.y, view: pose.view,
  }));
  const contents = PAGE_SOURCE
    .replace("__DECODE__", () => decodeValue.toString())
    .replace("__POSES__", () => encodeForPage(told))
    .replace("__TILE__", String(TILE))
    .replace("__FIELD_OF_VIEW__", String(FIELD_OF_VIEW));
  const result = await build({
    stdin: { contents, resolveDir: REPO, loader: "js" },
    bundle: true, format: "iife", legalComments: "none", minify: true, platform: "browser",
    target: "es2020", write: false,
  });
  return result.outputFiles[0].text;
}

/** The sheet as a page: the browser rider's row, the avatar's, and the poses' names. */
export function sheetPage({ bundle, poses, shots }) {
  const width = TILE * poses.length;
  return `<!doctype html>
<html><head><meta charset="utf-8">
<style>
  body { margin: 0; width: ${width}px; background: #fff; color: #1d2428; font: 15px/1 -apple-system, "Helvetica Neue", sans-serif; }
  canvas, img { display: block; }
  canvas { width: ${width}px; height: ${TILE}px; }
  .row { display: grid; grid-template-columns: repeat(${poses.length}, ${TILE}px); }
  img { width: ${TILE}px; height: ${TILE}px; object-fit: cover; }
  .names div { padding: 12px 0; text-align: center; }
</style></head>
<body>
<canvas width="${width}" height="${TILE}"></canvas>
<div class="row">
${shots.map((shot) => `<img src="${shot}">`).join("\n")}
</div>
<div class="row names">
${poses.map((pose) => `<div>${pose.title}</div>`).join("\n")}
</div>
<script>${bundle.replaceAll("</script", "<\\/script")}</script>
</body></html>
`;
}

export const SHEET_SIZE = Object.freeze({ width: TILE * SHEET_POSES.length, height: TILE * 2 + 39 });

// ---- the avatar's row ----

const luauPlace = (place) => `{ x = ${place.x}, y = ${place.y}, z = ${place.z} }`;

/**
 * Luau that stands an avatar on a board in the Workspace in one pose, high over
 * the place's own floor on a slab of stand-in snow, and answers with where the
 * camera goes, in studs.
 */
export function sceneProgram(pose, { ownAvatar = true } = {}) {
  return `
local HttpService = game:GetService("HttpService")
local Workspace = game:GetService("Workspace")
local POSE = "pose:${pose.name}"
local LIFT = 40 -- metres over the place's own floor
local CAMERA, LOOK_AT = ${luauPlace(pose.view.camera)}, ${luauPlace(pose.view.lookAt)}

-- Fresh copies of the place's scripts, stood side by side as the test runner stands them.
local stage = Instance.new("Folder")
local rules = game.ReplicatedStorage.SlopeBlox:Clone()
rules.Parent = stage
local client = game.StarterPlayer.StarterPlayerScripts.SlopeBlox:Clone()
client.Name = "SlopeBloxClient"
client.Parent = stage
local tests = game.ServerStorage.SlopeBloxTests:Clone()
tests.Parent = stage
local THREE = require(rules.three)
local skeleton = require(rules.rider.skeleton)
local rig = require(client.rig)
local board = require(client.board)
local K = rig.STUDS_PER_METRE

local args
for _, case in require(tests.fixtures).load("skeleton").cases do
	if case.label == POSE then
		args = case.args
	end
end
assert(args, "the place's fixtures record no " .. POSE)
local frame = skeleton.create().update(args[1], args[2], args[3], args[4], args[5])

local old = Workspace:FindFirstChild("SlopeBloxPoseSheet")
if old then
	old:Destroy()
end
local folder = Instance.new("Folder")
folder.Name = "SlopeBloxPoseSheet"
folder.Parent = Workspace

local description
local own = ${ownAvatar ? "true" : "false"} and pcall(function()
	local userId = game:GetService("StudioService"):GetUserId()
	description = game:GetService("Players"):GetHumanoidDescriptionFromUserIdAsync(userId)
end)
if not own then
	description = Instance.new("HumanoidDescription")
end
local rider = rig.build(description)
rider.model.Parent = folder
local deck = board.build(rider.foot)
deck.Parent = folder

-- Drawn from the snow under the rider at the board's height, LIFT metres up.
local boardHeight = frame.origin.y + frame.parts.board.position.y
local from = THREE.Vector3.new(frame.origin.x, boardHeight - LIFT, frame.origin.z)
rig.apply(rider, frame, from)
board.apply(deck, frame, args[2], from)

local normal = Vector3.new(args[4].x or 0, args[4].y or 1, args[4].z or 0).Unit
local snow = Instance.new("Part")
snow.Name = "StandInSnow"
snow.Anchored = true
snow.Size = Vector3.new(1200, 0.2, 1200)
snow.Color = Color3.fromRGB(242, 246, 250)
snow.Material = Enum.Material.Snow
local top = Vector3.new(0, (args[3] - boardHeight + LIFT) * K, 0)
snow.CFrame = CFrame.fromMatrix(top, normal:Cross(Vector3.zAxis).Unit, normal) * CFrame.new(0, -0.1, 0)
snow.Parent = folder

pcall(function()
	game:GetService("ContentProvider"):PreloadAsync({ rider.model })
end)
Workspace.CurrentCamera.FieldOfView = ${FIELD_OF_VIEW}
stage:Destroy()
local function studs(place)
	return { place.x * K, (place.y + LIFT) * K, place.z * K }
end
return HttpService:JSONEncode({ camera = studs(CAMERA), lookAt = studs(LOOK_AT), own = own })
`;
}

const CLEAR_PROGRAM = `
local left = game:GetService("Workspace"):FindFirstChild("SlopeBloxPoseSheet")
if left then
	left:Destroy()
end
return "cleared"
`;

const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

async function photographAvatar(poses, options) {
  const studio = await studioSession();
  const shots = [];
  let own = true;
  try {
    for (const pose of poses) {
      const scene = JSON.parse(await studio.luau(sceneProgram(pose, options)));
      own = own && scene.own;
      await sleep(shots.length === 0 ? 4000 : 1500); // let Studio draw what was just built
      const result = await studio.call("screen_capture", {
        capture_id: `pose-${pose.name}-${Date.now()}`,
        camera_position: scene.camera,
        look_at_position: scene.lookAt,
      }, 120_000);
      const image = result.content.find((part) => part.type === "image");
      if (!image) throw new Error(`Studio returned no picture of ${pose.name}:\n${result.text}`);
      shots.push(`data:${image.mimeType};base64,${image.data}`);
    }
  } finally {
    await studio.luau(CLEAR_PROGRAM).catch(() => {});
    studio.close();
  }
  return { shots, own };
}

// ---- the sheet ----

async function photographPage(page, out) {
  const scratch = mkdtempSync(join(tmpdir(), "slopeblox-pose-sheet-"));
  try {
    const file = join(scratch, "sheet.html");
    const shot = join(scratch, "sheet.png");
    writeFileSync(file, page);
    await promisify(execFile)(CHROME, [
      "--headless=new", "--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist",
      `--user-data-dir=${join(scratch, "profile")}`, "--no-first-run", "--no-default-browser-check",
      "--disable-extensions", "--disable-sync", "--disable-background-networking", "--disable-component-update",
      "--hide-scrollbars", "--force-device-scale-factor=1",
      `--window-size=${SHEET_SIZE.width},${SHEET_SIZE.height}`, "--virtual-time-budget=10000",
      `--screenshot=${shot}`, pathToFileURL(file).href,
    ], { timeout: 120_000 });
    writeFileSync(out, readFileSync(shot));
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
}

async function main(out = join(REPO, "roblox", "pose-sheet.png"), avatar = "own") {
  const poses = sheetPoses();
  const bundle = await bundleBrowserRow(poses);
  const { shots, own } = await photographAvatar(poses, { ownAvatar: avatar !== "default" });
  await photographPage(sheetPage({ bundle, poses, shots }), resolve(out));
  console.log(`${resolve(out)} (${own ? "the signed-in avatar" : "the plain avatar"})`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    await main(...process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}

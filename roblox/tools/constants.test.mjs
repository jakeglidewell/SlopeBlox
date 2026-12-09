// The recordings hold the Luau to what the JavaScript does on the paths the rides
// reach. This holds it to the numbers themselves: every number written in a ported
// JavaScript file is written in its Luau port, the same number of times.

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const ROOT = new URL("../../", import.meta.url);
const read = (path) => readFileSync(new URL(path, ROOT), "utf8");

// 0, 1 and 2 are counts, signs and defaults: each language spells those its own way.
const STRUCTURAL = new Set([0, 1, 2]);

const withoutComments = {
  js: (source) => source.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/\/\/[^\n]*/g, " ")
    .replace(/"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`/g, '""'),
  luau: (source) => source.replace(/--\[\[[\s\S]*?\]\]/g, " ").replace(/--[^\n]*/g, " ")
    .replace(/"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'/g, '""'),
};

/** How many times each number is written in a source file: Map<number, count>. */
export function numbersWritten(source, language) {
  const counts = new Map();
  const pattern = /(?<![\w$.])(?:0x[0-9a-fA-F_]+|\d[\d_]*\.?\d*(?:[eE][+-]?\d+)?)(?![\w$])/g;
  for (const [text] of withoutComments[language](source).matchAll(pattern)) {
    const value = Number(text.replaceAll("_", ""));
    if (!STRUCTURAL.has(value)) counts.set(value, (counts.get(value) ?? 0) + 1);
  }
  return counts;
}

const take = (counts, values) => {
  for (const value of values) {
    assert.ok(counts.get(value) > 0, `${value} was expected and is not there`);
    counts.set(value, counts.get(value) - 1);
  }
};

const PORTS = [
  { js: "src/rider/physics.js", luau: "roblox/src/shared/rider/physics.luau" },
  { js: "src/rider/legs.js", luau: "roblox/src/shared/rider/legs.luau" },
  { js: "src/rider/landing.js", luau: "roblox/src/shared/rider/landing.luau" },
  { js: "src/rider/planing.js", luau: "roblox/src/shared/rider/planing.luau" },
  { js: "src/mountain/terrain3d.js", luau: "roblox/src/shared/mountain/terrain3d.luau" },
  { js: "src/rider/rig.js", luau: "roblox/src/shared/rider/rig.luau" },
  { js: "src/rider/style.js", luau: "roblox/src/shared/rider/style.luau" },
  { js: "src/rider/animation.js", luau: "roblox/src/shared/rider/animation.luau",
    // A fifth argument advanceAngle does not take, passed for the fall heading.
    jsOnly: [0.96] },
  { js: "src/rider/camera.js", luau: "roblox/src/shared/rider/camera.luau",
    // freezeCamera's default field of view; every call passes one.
    jsOnly: [60] },
  { js: "src/game-loop/scoring.js", luau: "roblox/src/shared/game/scoring.luau",
    // The degrees in a trick's label: inside a template string in the JavaScript.
    luauOnly: [180] },
  { js: "src/mountain/course.js", luau: "roblox/src/shared/mountain/course.luau",
    // The canvas projection is not ported: Roblox draws the hill in 3D.
    jsUntil: "export function slopeHalfAtY", jsOnly: [0.36, 0.78],
    // Math.imul by halves: 16-bit shifts and masks JavaScript does not need.
    luauOnly: [16, 16, 65535, 65535, 65536, 65536] },
  { js: "src/mountain/snow-effects.js", luau: "roblox/src/shared/mountain/snoweffects.luau",
    // The browser's own puffs and the trench's cross-section: Roblox's emitters and parts do those.
    jsSkip: [["export function sprayParticle", "export function sweptHalfWidth"],
      ["export function trailSection", "export function drawnCellHeight"]] },
];

for (const port of PORTS) {
  test(`${port.js}: every number is in the Luau port, as many times`, () => {
    let source = read(port.js);
    if (port.jsUntil) {
      const cut = source.indexOf(port.jsUntil);
      assert.ok(cut > 0, `${port.js} no longer has "${port.jsUntil}"`);
      source = source.slice(0, cut);
    }
    // Stretches of the JavaScript that are not ported: from one marker up to the next (or the end).
    for (const [from, until] of port.jsSkip ?? []) {
      const start = source.indexOf(from);
      const end = until ? source.indexOf(until, start) : source.length;
      assert.ok(start > 0 && end > start, `${port.js} no longer has "${from}" before "${until ?? "its end"}"`);
      source = source.slice(0, start) + source.slice(end);
    }
    const js = numbersWritten(source, "js");
    const luau = numbersWritten(read(port.luau), "luau");
    take(js, port.jsOnly ?? []);
    take(luau, port.luauOnly ?? []);
    const differing = [...new Set([...js.keys(), ...luau.keys()])]
      .filter((value) => (js.get(value) ?? 0) !== (luau.get(value) ?? 0))
      .map((value) => `${value}: ${js.get(value) ?? 0} in JavaScript, ${luau.get(value) ?? 0} in Luau`);
    assert.deepEqual(differing, []);
  });
}

// The skeleton is lifted out of a file that also draws the cloth and the meshes, so
// the JavaScript has numbers the Luau does not. The other way round still holds:
// no number in the Luau that the JavaScript does not have, at least as many times.
// Except where a hand is held, which is the game's own (a backside grab, and the hand
// nearer the snow in a carve, both brought on in stages, the hand skimming the snow
// as it really lies; roblox/src/tests/hands.spec.luau holds what those do), and where
// the game says how far the chest is ducked (the 0.56 a second time). Of its numbers,
// these are the ones the JavaScript does not happen to have as often.
const HELD_HANDS = [0.4, 0.4, 0.4, 0.4, 0.0001, 0.45, 0.35, 0.56];
test("src/rider/model3d.js: every number in the skeleton is one of its own", () => {
  const js = numbersWritten(read("src/rider/model3d.js"), "js");
  const luau = numbersWritten(read("roblox/src/shared/rider/skeleton.luau"), "luau");
  take(luau, HELD_HANDS);
  const strays = [...luau].filter(([value, count]) => count > (js.get(value) ?? 0))
    .map(([value, count]) => `${value}: ${count} in Luau, ${js.get(value) ?? 0} in JavaScript`);
  assert.deepEqual(strays, []);
  assert.ok(luau.size > 80, `${luau.size} different numbers`);
});

test("numbers are read as numbers, and not out of comments, names or text", () => {
  const counts = numbersWritten(`const a1 = 0.50 + 5e-1 + .5; // 7 here
    const text = "9 lives"; /* 8 */ x.y2 = 0x10 + 1_000 + 3;`, "js");
  assert.deepEqual([...counts].sort(([a], [b]) => a - b), [[0.5, 2], [3, 1], [16, 1], [1000, 1]]);
  assert.deepEqual([...numbersWritten(`local a1 = 4.25 -- 7 here\nlocal s = "9" --[[ 8 ]] + 0x10`, "luau")]
    .sort(([a], [b]) => a - b), [[4.25, 1], [16, 1]]);
});

// The client is new code, not a port, but it carries a few of the browser game's
// numbers by name. Each is read out of the JavaScript and out of the Luau.
// (Not the browser's STAY_DOWN, how long a rider whose run is over is kept on the
// snow: here a fallen rider is a body, and one whose run is over stays where they
// stopped. See roblox/src/shared/rider/fall.luau.)
const CARRIED = [
  ["src/rider/index.js", /\/ 1_000, 0, ([\d.]+)\)/, "roblox/src/client/ride.luau", /local MAX_FRAME = ([\d.]+)\n/],
  ["src/game-loop/index.js", /const START_SPEED = ([\d.]+);/, "roblox/src/client/ride.luau", /local START_SPEED = ([\d.]+)\n/],
  ["src/mountain/world3d.js", /const TERRAIN_AHEAD = ([\d.]+);/, "roblox/src/client/world.luau", /world\.AHEAD = ([\d.]+)\n/],
  ["src/mountain/world3d.js", /const TERRAIN_BEHIND = ([\d.]+);/, "roblox/src/client/world.luau", /world\.BEHIND = ([\d.]+)\n/],
  ["src/mountain/world3d.js", /const TERRAIN_ROWS = ([\d.]+);/, "roblox/src/client/snow.luau", /snow\.FINE = table\.freeze\(\{ rows = ([\d.]+),/],
  ["src/mountain/world3d.js", /const SHOULDER_WIDTH = ([\d.]+);/, "roblox/src/client/snow.luau", /snow\.SHOULDER = ([\d.]+)\n/],
  ["src/mountain/world3d.js", /x \+= ([\d.]+)\) acrossSamples\.push\(x\);\n\s+for/, "roblox/src/client/snow.luau", /snow\.FINE = table\.freeze\(\{ rows = [\d.]+, run = ([\d.]+),/],
  ["src/mountain/world3d.js", /for \(let x = fine \+ ([\d.]+); x < outer;/, "roblox/src/client/snow.luau", /snow\.FINE = table\.freeze\(\{[^}]*shoulder = ([\d.]+) \}/],
  ["src/mountain/world3d.js", /\[feature\.lip - ([\d.]+), flagMaterial, [\d.]+\]/, "roblox/src/client/world.luau", /name = "JumpFlag", from = -([\d.]+),/],
  ["src/mountain/world3d.js", /\[feature\.lip - [\d.]+, flagMaterial, ([\d.]+)\]/, "roblox/src/client/world.luau", /name = "JumpFlag", from = -[\d.]+, height = ([\d.]+),/],
  ["src/mountain/world3d.js", /\[feature\.lip \+ ([\d.]+), landingFlagMaterial, [\d.]+\]/, "roblox/src/client/world.luau", /name = "LandingFlag", from = ([\d.]+),/],
  ["src/mountain/world3d.js", /\[feature\.lip \+ [\d.]+, landingFlagMaterial, ([\d.]+)\]/, "roblox/src/client/world.luau", /name = "LandingFlag", from = [\d.]+, height = ([\d.]+),/],
  ["src/mountain/world3d.js", /feature\.side \* \(HALF_WIDTH \+ ([\d.]+)\)/, "roblox/src/client/world.luau", /local FLAG_OUTSIDE = ([\d.]+)\n/],
  // The snow thrown and the trench: what the browser's own puffs and drawing use.
  ["src/mountain/snow-effects.js", /const GRAVITY = ([\d.]+);/, "roblox/src/client/effects.luau", /local GRAVITY = ([\d.]+)\n/],
  ["src/mountain/snow-effects.js", /fine: Object\.freeze\(\{ drag: ([\d.]+),/, "roblox/src/client/effects.luau", /local FINE_DRAG = ([\d.]+)\n/],
  ["src/mountain/snow-effects.js", /fine: Object\.freeze\(\{ drag: [\d.]+, weight: ([\d.]+) \}/, "roblox/src/client/effects.luau", /local FINE_WEIGHT = ([\d.]+)\n/],
  ["src/mountain/world3d.js", /floor: \[([\d.]+), [\d.]+, [\d.]+\]/, "roblox/src/client/effects.luau", /local FLOOR = Color3\.new\(([\d.]+),/],
  ["src/mountain/world3d.js", /floor: \[[\d.]+, ([\d.]+), [\d.]+\]/, "roblox/src/client/effects.luau", /local FLOOR = Color3\.new\([\d.]+, ([\d.]+),/],
  ["src/mountain/world3d.js", /floor: \[[\d.]+, [\d.]+, ([\d.]+)\]/, "roblox/src/client/effects.luau", /local FLOOR = Color3\.new\([\d.]+, [\d.]+, ([\d.]+)\)/],
  ["src/mountain/snow-effects.js", /tone: "floor", alpha: ([\d.]+) \}/, "roblox/src/client/effects.luau", /local FLOOR_ALPHA = ([\d.]+)\n/],
  ...[0, 1, 2].map((channel) => ["src/mountain/world3d.js",
    new RegExp(`mix\\(vec3\\(${"[\\d.]+, ".repeat(channel)}([\\d.]+)`), "roblox/src/client/effects.luau",
    new RegExp(`local PUFF_COLOUR = Color3\\.new\\(${"[\\d.]+, ".repeat(channel)}([\\d.]+)`)]),
  ["src/mountain/world3d.js", /\(([\d.]+) \+ point\.deep \* [\d.]+\)/, "roblox/src/client/effects.luau", /local SHALLOWEST = ([\d.]+)\n/],
  ["src/mountain/world3d.js", /\/ 150, 0, 1\) \*\* ([\d.]+)\)/, "roblox/src/client/effects.luau", /local SOFTENING = ([\d.]+)\n/],
  ["src/mountain/world3d.js", /const burst = ([\d.]+) \* hard/, "roblox/src/client/effects.luau", /local LANDING_PUFFS = ([\d.]+)\n/],
  ["src/mountain/world3d.js", /landingImpact\) \|\| 0\) \/ ([\d.]+), [\d.]+, 1\)/, "roblox/src/client/effects.luau", /landingImpact\) or 0\) \/ ([\d.]+), [\d.]+, 1\)/],
  ["src/mountain/world3d.js", /landingImpact\) \|\| 0\) \/ [\d.]+, ([\d.]+), 1\)/, "roblox/src/client/effects.luau", /landingImpact\) or 0\) \/ [\d.]+, ([\d.]+), 1\)/],
  ["src/mountain/world3d.js", /landing\.size \/ ([\d.]+) : 0/, "roblox/src/client/effects.luau", /spray\.size \/ ([\d.]+)\n/],
  ["src/mountain/world3d.js", /throwSpeed: ([\d.]+) \+ hard \* [\d.]+,/, "roblox/src/client/effects.luau", /\(\(([\d.]+) \+ hard \* [\d.]+\) \* /],
  ["src/mountain/world3d.js", /throwSpeed: [\d.]+ \+ hard \* ([\d.]+),/, "roblox/src/client/effects.luau", /\(\([\d.]+ \+ hard \* ([\d.]+)\) \* /],
  ["src/mountain/world3d.js", /lift: ([\d.]+) \+ hard \* [\d.]+ \}/, "roblox/src/client/effects.luau", /\(([\d.]+) \+ hard \* [\d.]+ \+ [\d.]+\) \^ 2/],
  ["src/mountain/world3d.js", /lift: [\d.]+ \+ hard \* ([\d.]+) \}/, "roblox/src/client/effects.luau", /\([\d.]+ \+ hard \* ([\d.]+) \+ [\d.]+\) \^ 2/],
  // What a run sounds like: how loud and how high the browser plays each noise.
  ["src/game-loop/index.js", /const MAX_SPEED = ([\d.]+);/, "roblox/src/client/sounds.luau", /local MAX_SPEED = ([\d.]+)\n/],
  ...["groomed", "powder", "ice", "slush", "chop", "rail"].map((surface) => ["src/game-loop/index.js",
    new RegExp(`${surface}: ([\\d.]+),\\n[^}]*\\}\\[rider\\.surface\\]`), "roblox/src/client/sounds.luau",
    new RegExp(`SURFACE_VOLUME = table\\.freeze\\(\\{[^}]*${surface} = ([\\d.]+)`)]),
  ["src/game-loop/index.js", /\[rider\.surface\] \?\? ([\d.]+);/, "roblox/src/client/sounds.luau", /SURFACE_VOLUME\[state\.surface\] or ([\d.]+)\n/],
  ["src/game-loop/index.js", /"ice" \? ([\d.]+) :/, "roblox/src/client/sounds.luau", /"ice" then ([\d.]+) /],
  ["src/game-loop/index.js", /"powder" \? ([\d.]+) : [\d.]+;/, "roblox/src/client/sounds.luau", /"powder" then ([\d.]+) /],
  ["src/game-loop/index.js", /"powder" \? [\d.]+ : ([\d.]+);/, "roblox/src/client/sounds.luau", /"powder" then [\d.]+ else ([\d.]+)\n/],
  ["src/game-loop/index.js", /snowPitch \+ speed \* ([\d.]+),/, "roblox/src/client/sounds.luau", /snowPitch \+ speed \* ([\d.]+),/],
  ["src/game-loop/index.js", /surfaceVolume \* \(([\d.]+) \+ speed \* [\d.]+\)/, "roblox/src/client/sounds.luau", /surfaceVolume \* \(([\d.]+) \+ speed \* [\d.]+\)/],
  ["src/game-loop/index.js", /surfaceVolume \* \([\d.]+ \+ speed \* ([\d.]+)\)/, "roblox/src/client/sounds.luau", /surfaceVolume \* \([\d.]+ \+ speed \* ([\d.]+)\)/],
  ["src/game-loop/index.js", /rider\.skid \* ([\d.]+) \+/, "roblox/src/client/sounds.luau", /state\.skid\) \* ([\d.]+) \+/],
  ["src/game-loop/index.js", /rider\.slash \* ([\d.]+)\)/, "roblox/src/client/sounds.luau", /state\.slash\) \* ([\d.]+)\)/],
  ["src/game-loop/index.js", /\(([\d.]+) \+ speed \* speed \* [\d.]+\)/, "roblox/src/client/sounds.luau", /\(([\d.]+) \+ speed \* speed \* [\d.]+\)/],
  ["src/game-loop/index.js", /\([\d.]+ \+ speed \* speed \* ([\d.]+)\)/, "roblox/src/client/sounds.luau", /\([\d.]+ \+ speed \* speed \* ([\d.]+)\)/],
  ["src/game-loop/index.js", /crouchAmount \?\? 0\) \* ([\d.]+)\)/, "roblox/src/client/sounds.luau", /crouchAmount\) \* ([\d.]+)\)/],
  ["src/game-loop/index.js", /"lowpass", ([\d.]+)\)/, "roblox/src/client/sounds.luau", /local WIND_PITCH = ([\d.]+)\n/],
  ["src/game-loop/index.js", /skid: makeLayer\("bandpass", ([\d.]+)\)/, "roblox/src/client/sounds.luau", /local SKID_PITCH = ([\d.]+)\n/],
  ["src/game-loop/index.js", /landingImpact > ([\d.]+) &&/, "roblox/src/client/sounds.luau", /local HARD_LANDING = ([\d.]+)\n/],
  ["src/game-loop/index.js", /lastLandingImpact <= [\d.]+\) \{\n\s+snowBurst\([\d.]+, ([\d.]+), [\d.]+\)/, "roblox/src/client/sounds.luau", /Landing = \{ pitch = ([\d.]+),/],
  ["src/game-loop/index.js", /lastLandingImpact <= [\d.]+\) \{\n\s+snowBurst\([\d.]+, [\d.]+, ([\d.]+)\)/, "roblox/src/client/sounds.luau", /Landing = \{ pitch = [\d.]+, volume = ([\d.]+) \}/],
  ...[["jump", "Jump"], ["fall", "Fall"], ["crash", "Crash"]].flatMap(([js, luau]) => [
    ["src/game-loop/index.js", new RegExp(`${js}\\(\\) \\{\\n\\s+snowBurst\\([\\d.]+, ([\\d.]+), [\\d.]+\\)`),
      "roblox/src/client/sounds.luau", new RegExp(`${luau} = \\{ pitch = ([\\d.]+),`)],
    ["src/game-loop/index.js", new RegExp(`${js}\\(\\) \\{\\n\\s+snowBurst\\([\\d.]+, [\\d.]+, ([\\d.]+)\\)`),
      "roblox/src/client/sounds.luau", new RegExp(`${luau} = \\{ pitch = [\\d.]+, volume = ([\\d.]+) \\}`)],
  ]),
];

test("the numbers the client carries over from the browser game are the browser game's", () => {
  for (const [jsPath, jsPattern, luauPath, luauPattern] of CARRIED) {
    const inJs = read(jsPath).match(jsPattern);
    const inLuau = read(luauPath).match(luauPattern);
    assert.ok(inJs, `${jsPath} no longer writes ${jsPattern}`);
    assert.ok(inLuau, `${luauPath} no longer writes ${luauPattern}`);
    assert.equal(Number(inLuau[1]), Number(inJs[1]), `${luauPath} ${luauPattern} against ${jsPath}`);
  }
});

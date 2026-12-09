import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

import { instanceFor, listSources, luauLongString } from "./place-map.mjs";

test("a shared rule file becomes a ModuleScript under ReplicatedStorage.SlopeBlox", () => {
  assert.deepEqual(instanceFor("shared/rider/physics.luau"), {
    service: "ReplicatedStorage",
    path: ["SlopeBlox", "rider", "physics"],
    className: "ModuleScript",
  });
});

test("a .client.luau file becomes a LocalScript under StarterPlayerScripts", () => {
  assert.deepEqual(instanceFor("client/main.client.luau"), {
    service: "StarterPlayer",
    path: ["StarterPlayerScripts", "SlopeBlox", "main"],
    className: "LocalScript",
  });
});

test("a .server.luau file becomes a Script under ServerScriptService", () => {
  assert.deepEqual(instanceFor("server/main.server.luau"), {
    service: "ServerScriptService",
    path: ["SlopeBlox", "main"],
    className: "Script",
  });
});

test("the tests and their recordings go where no player's device is sent them: ServerStorage.SlopeBloxTests", () => {
  assert.deepEqual(instanceFor("tests/fixtures/stepRider_1.luau"), {
    service: "ServerStorage",
    path: ["SlopeBloxTests", "fixtures", "stepRider_1"],
    className: "ModuleScript",
  });
  // What a device is sent on joining is ReplicatedStorage and the starter scripts: the game, and no more.
  for (const file of ["shared/js.luau", "client/main.client.luau"]) {
    assert.notEqual(instanceFor(file).service, "ServerStorage", file);
  }
});

test("a dotted spec name keeps its dot: smoke.spec.luau is the ModuleScript smoke.spec", () => {
  assert.deepEqual(instanceFor("tests/smoke.spec.luau").path, ["SlopeBloxTests", "smoke.spec"]);
});

test("a file that is not Luau is refused", () => {
  assert.throws(() => instanceFor("shared/notes.txt"), /not a \.luau file/);
});

test("a file outside the four roots is refused", () => {
  assert.throws(() => instanceFor("elsewhere/thing.luau"), /unknown root/);
});

test("a long string picks a bracket level the text does not contain", () => {
  const quoted = luauLongString("a]]b]=]c");
  assert.ok(quoted.startsWith("[==["), quoted);
  assert.ok(quoted.endsWith("]==]"), quoted);
});

test("text that ends in a bracket is not run together with the closing one", () => {
  // `[[a[b]]]` would end at the first `]]` and leave a stray bracket behind.
  assert.equal(luauLongString("a[b]"), "[=[a[b]]=]");
  // (Nor, a level up, text that ends in `]=`.)
  assert.equal(luauLongString("a]]b]="), "[==[a]]b]=]==]");
  assert.equal(luauLongString("plain"), "[[plain]]");
});

test("a long string keeps a leading newline, which Luau would otherwise swallow", () => {
  assert.equal(luauLongString("\nfirst"), "[[\n\nfirst]]");
});

test("listSources reads every Luau file under the source root, sorted, with its mapping", () => {
  const root = mkdtempSync(join(tmpdir(), "slopeblox-map-"));
  mkdirSync(join(root, "shared", "rider"), { recursive: true });
  mkdirSync(join(root, "server"), { recursive: true });
  writeFileSync(join(root, "shared", "rider", "legs.luau"), "return {}\n");
  writeFileSync(join(root, "server", "main.server.luau"), "print('hi')\n");
  writeFileSync(join(root, "shared", ".DS_Store"), "junk");
  const sources = listSources(root);
  assert.deepEqual(sources.map((entry) => entry.file), [
    "server/main.server.luau",
    "shared/rider/legs.luau",
  ]);
  assert.equal(sources[1].source, "return {}\n");
  assert.equal(sources[1].className, "ModuleScript");
  assert.deepEqual(sources[0].path, ["SlopeBlox", "main"]);
});

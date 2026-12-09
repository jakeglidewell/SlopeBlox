import assert from "node:assert/strict";
import test from "node:test";

import {
  askAgain,
  batchSources, formatTestReport, mergeTestResults, parseResult, pruneProgram, pushProgram,
  specListProgram, testProgram,
} from "./push.mjs";

const entry = (file, source, extra = {}) => ({
  file,
  service: "ReplicatedStorage",
  path: ["SlopeBlox", ...file.replace(/\.luau$/, "").split("/")],
  className: "ModuleScript",
  source,
  ...extra,
});

test("batches keep file order and stay under the size limit", () => {
  const entries = [entry("a.luau", "x".repeat(60)), entry("b.luau", "y".repeat(60)),
    entry("c.luau", "z".repeat(30))];
  const batches = batchSources(entries, 100);
  assert.deepEqual(batches.map((batch) => batch.map((item) => item.file)),
    [["a.luau"], ["b.luau", "c.luau"]]);
});

test("a file bigger than the limit still goes, in a batch of its own", () => {
  const batches = batchSources([entry("big.luau", "x".repeat(500)), entry("s.luau", "y")], 100);
  assert.deepEqual(batches.map((batch) => batch.length), [1, 1]);
});

test("the push program names each script's service, path and class, and carries its source", () => {
  const program = pushProgram([entry("rider/legs.luau", "return { LEG = 1 }\n")]);
  assert.match(program, /service = "ReplicatedStorage"/);
  assert.match(program, /path = \{ "SlopeBlox", "rider", "legs" \}/);
  assert.match(program, /className = "ModuleScript"/);
  assert.ok(program.includes("[[return { LEG = 1 }\n]]"), program);
});

test("every program returns JSON it encoded itself: Studio reports only the return value, and writes a Luau list as an object", () => {
  for (const program of [pushProgram([entry("a.luau", "return 1\n")]),
    pruneProgram([entry("a.luau", "")]), testProgram()]) {
    assert.match(program.trimEnd().split("\n").at(-1),
      /^return game:GetService\("HttpService"\):JSONEncode\(/, program);
    assert.ok(!program.includes("print("), "print output never reaches the caller");
  }
});

test("a source that contains ]] is carried whole", () => {
  const source = "local s = [[text]]\nreturn s\n";
  const program = pushProgram([entry("odd.luau", source)]);
  assert.ok(program.includes(`[=[${source}]=]`), program);
});

test("the prune program lists every script that has a file, and the folders push owns", () => {
  const program = pruneProgram([entry("rider/legs.luau", ""), entry("js.luau", "")]);
  assert.ok(program.includes('["ReplicatedStorage/SlopeBlox/rider/legs"] = true'), program);
  assert.ok(program.includes('["ReplicatedStorage/SlopeBlox/js"] = true'), program);
  for (const owned of ["SlopeBlox", "SlopeBloxTests", "StarterPlayerScripts", "ServerScriptService"]) {
    assert.ok(program.includes(`"${owned}"`), `${owned} is not in the prune program`);
  }
});

test("the prune program takes away the folder the tests used to be pushed to, which every player was sent", () => {
  const program = pruneProgram([entry("js.luau", "")]);
  assert.match(program, /retired = \{\s*\{ service = "ReplicatedStorage", path = \{ "SlopeBloxTests" \} \},/);
});

test("the programs that run the specs look for them in ServerStorage", () => {
  for (const program of [testProgram("physics"), specListProgram()]) {
    assert.ok(program.includes('game:GetService("ServerStorage"):FindFirstChild("SlopeBloxTests")'), program);
  }
});

test("the test program passes the filter through as a Luau string", () => {
  assert.ok(testProgram("physics").includes('"physics"'));
  assert.ok(testProgram().includes("nil"));
});

test("one spec can be run by its whole name, so `js.spec` does not also run a spec whose name ends in it", () => {
  const program = testProgram("js.spec", { exact: true });
  assert.ok(program.includes('run("js.spec", true)'), program);
  assert.ok(testProgram("physics").includes('run("physics", false)'));
  assert.ok(testProgram().includes("run(nil, false)"));
});

test("the spec list program names every spec in the place, in order", () => {
  const program = specListProgram();
  assert.ok(program.includes("SlopeBloxTests"));
  assert.ok(program.includes('".spec"'));
  assert.ok(program.includes("table.sort"));
  assert.ok(program.includes("specs = "), program);
});

test("a call Studio dropped is asked again; one that Studio answered with an error is not", async () => {
  let asked = 0;
  const dropped = new Error("Studio could not run the Luau:\nNetwork action ExecuteLuau.runCode sent to DMN_ID_EDIT failed - Target is not reachable");
  assert.equal(await askAgain(async () => { asked += 1; if (asked < 3) throw dropped; return "said"; }, { pause: 0 }), "said");
  assert.equal(asked, 3);
  asked = 0;
  await assert.rejects(askAgain(async () => { asked += 1; throw dropped; }, { pause: 0 }), /Target is not reachable/);
  assert.equal(asked, 3, "three times and no more");
  asked = 0;
  await assert.rejects(askAgain(async () => { asked += 1; throw new Error("attempt to index nil"); }, { pause: 0 }), /index nil/);
  assert.equal(asked, 1, "an error of the Luau's own is not asked again");
});

test("results of several runs add up, failures in the order they came", () => {
  assert.deepEqual(mergeTestResults([
    { passed: 2, failed: 0, failures: [] },
    { passed: 1, failed: 1, failures: [{ spec: "a.spec", test: "x", message: "no" }] },
    // Studio writes an empty list as an empty object.
    { passed: 3, failed: 0, failures: {} },
    { passed: 0, failed: 1, failures: [{ spec: "b.spec", test: "y", message: "nope" }] },
  ]), { passed: 6, failed: 2, failures: [{ spec: "a.spec", test: "x", message: "no" },
    { spec: "b.spec", test: "y", message: "nope" }] });
  assert.deepEqual(mergeTestResults([]), { passed: 0, failed: 0, failures: [] });
});

test("a result is read from the JSON Studio sends back", () => {
  assert.deepEqual(parseResult('{"passed":1,"failed":0}'), { passed: 1, failed: 0 });
});

test("an empty table comes back as [] and still reads as a result", () => {
  assert.deepEqual(parseResult('{"removed":[]}'), { removed: [] });
});

test("output that is not a result is an error that shows what Studio said", () => {
  assert.throws(() => parseResult("attempt to index nil"), /attempt to index nil/);
});

test("the report counts passes and failures and names each failing test", () => {
  const report = formatTestReport({ passed: 1, failed: 1,
    failures: [{ spec: "legs.spec", test: "absorbs a bump", message: "expected 1, got 2" }] });
  assert.match(report, /1 passed, 1 failed/);
  assert.match(report, /legs\.spec > absorbs a bump/);
  assert.match(report, /expected 1, got 2/);
});

test("a run with nothing failing reports only the count", () => {
  assert.equal(formatTestReport({ passed: 3, failed: 0, failures: [] }), "3 passed, 0 failed");
});

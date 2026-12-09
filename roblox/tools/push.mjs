// The Luau programs that mirror roblox/src into a place and run its tests there.
// Each is sent to Studio as text. Studio hands back only what a program returns:
// nothing it prints reaches the caller, and a returned Luau list arrives as an
// object keyed "1", "2", ... So each program encodes its own JSON and returns the text.
import { OWNED_ROOTS, RETIRED_ROOTS, luauLongString } from "./place-map.mjs";

const quote = (text) => JSON.stringify(text);
const REPORT = (expression) => `return game:GetService("HttpService"):JSONEncode(${expression})`;

/** Split sources into batches whose combined length stays under `limit` characters. */
export function batchSources(entries, limit = 150_000) {
  const batches = [];
  let current = [];
  let size = 0;
  for (const entry of entries) {
    if (current.length && size + entry.source.length > limit) {
      batches.push(current);
      current = [];
      size = 0;
    }
    current.push(entry);
    size += entry.source.length;
  }
  if (current.length) batches.push(current);
  return batches;
}

/** Create or update the scripts in one batch; reports how many were created and changed. */
export function pushProgram(batch) {
  const rows = batch.map((entry) => `  { service = ${quote(entry.service)}, ` +
    `path = { ${entry.path.map(quote).join(", ")} }, className = ${quote(entry.className)}, ` +
    `source = ${luauLongString(entry.source)} },`);
  return `local entries = {
${rows.join("\n")}
}
local created, changed = 0, 0
for _, entry in entries do
  local parent = game:GetService(entry.service)
  for index = 1, #entry.path - 1 do
    local child = parent:FindFirstChild(entry.path[index])
    if not child then
      child = Instance.new("Folder")
      child.Name = entry.path[index]
      child.Parent = parent
    end
    parent = child
  end
  local name = entry.path[#entry.path]
  local script = parent:FindFirstChild(name)
  if script and script.ClassName ~= entry.className then
    script:Destroy()
    script = nil
  end
  if not script then
    script = Instance.new(entry.className)
    script.Name = name
    script.Parent = parent
    created += 1
  end
  if script.Source ~= entry.source then
    script.Source = entry.source
    changed += 1
  end
end
${REPORT("{ created = created, changed = changed, count = #entries }")}
`;
}

/** Remove scripts with no file behind them, then folders left empty, inside the owned roots. */
export function pruneProgram(entries) {
  const keep = entries.map((entry) =>
    `  [${quote(`${entry.service}/${entry.path.join("/")}`)}] = true,`);
  const roots = OWNED_ROOTS.map((root) =>
    `  { service = ${quote(root.service)}, path = { ${root.path.map(quote).join(", ")} } },`);
  const retired = RETIRED_ROOTS.map((root) =>
    `  { service = ${quote(root.service)}, path = { ${root.path.map(quote).join(", ")} } },`);
  return `local keep = {
${keep.join("\n")}
}
local roots = {
${roots.join("\n")}
}
local retired = {
${retired.join("\n")}
}
local removed = {}
local function sweep(instance, key)
  for _, child in instance:GetChildren() do
    sweep(child, key .. "/" .. child.Name)
  end
  if instance:IsA("LuaSourceContainer") then
    if not keep[key] then
      table.insert(removed, key)
      instance:Destroy()
    end
  elseif instance:IsA("Folder") and #instance:GetChildren() == 0 then
    instance:Destroy()
  end
end
for _, root in roots do
  local instance = game:GetService(root.service)
  local key = root.service
  for _, name in root.path do
    instance = instance and instance:FindFirstChild(name)
    key ..= "/" .. name
  end
  -- Only a folder push made is swept: StarterPlayerScripts itself is Roblox's.
  if instance and instance:IsA("Folder") then
    sweep(instance, key)
  end
end
for _, root in retired do
  local instance = game:GetService(root.service)
  for _, name in root.path do
    instance = instance and instance:FindFirstChild(name)
  end
  if instance and instance:IsA("Folder") then
    table.insert(removed, root.service .. "/" .. table.concat(root.path, "/"))
    instance:Destroy()
  end
end
${REPORT("{ removed = removed }")}
`;
}

/**
 * Run the specs whose names contain `filter` (all of them with none), or with
 * `exact` the one spec of that name. The runner is cloned first so an edited
 * runner is never served stale.
 */
export function testProgram(filter, { exact = false } = {}) {
  return `local tests = game:GetService("ServerStorage"):FindFirstChild("SlopeBloxTests")
assert(tests and tests:FindFirstChild("run"), "SlopeBloxTests.run is not in the place: push first")
local run = require(tests.run:Clone())
local result = run(${filter ? quote(filter) : "nil"}, ${exact ? "true" : "false"})
${REPORT("result")}
`;
}

/** Name every spec in the place, so each can be run in a call of its own. */
export function specListProgram() {
  return `local tests = game:GetService("ServerStorage"):FindFirstChild("SlopeBloxTests")
assert(tests, "SlopeBloxTests is not in the place: push first")
local names = {}
for _, descendant in tests:GetDescendants() do
  if descendant:IsA("ModuleScript") and string.sub(descendant.Name, -5) == ".spec" then
    table.insert(names, descendant.Name)
  end
end
table.sort(names)
${REPORT("{ specs = names }")}
`;
}

/** Several runs' results as one. */
/**
 * Studio's bridge sometimes drops a call it was too busy to take ("Target is not
 * reachable"): nothing ran, so it is asked again, up to three times. Any other
 * error is the program's own answer and is passed on as it is.
 */
export async function askAgain(ask, { tries = 3, pause = 1500 } = {}) {
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await ask();
    } catch (error) {
      if (attempt >= tries || !/Target is not reachable/.test(String(error?.message))) throw error;
      await new Promise((resolve) => setTimeout(resolve, pause));
    }
  }
}

export function mergeTestResults(results) {
  const merged = { passed: 0, failed: 0, failures: [] };
  for (const result of results) {
    merged.passed += result.passed ?? 0;
    merged.failed += result.failed ?? 0;
    // Studio writes an empty list as an empty object.
    if (Array.isArray(result.failures)) merged.failures.push(...result.failures);
  }
  return merged;
}

/** Read the value a program returned. Anything that is not JSON is Studio complaining. */
export function parseResult(text) {
  try {
    const value = JSON.parse(text);
    if (value && typeof value === "object") return value;
  } catch {
    // fall through to the error below
  }
  throw new Error(`Studio reported no result. It said:\n${text}`);
}

export function formatTestReport(result) {
  const lines = [`${result.passed} passed, ${result.failed} failed`];
  for (const failure of result.failures ?? []) {
    lines.push(`  ✖ ${failure.spec} > ${failure.test}`, `      ${String(failure.message).replace(/\n/g, "\n      ")}`);
  }
  return lines.join("\n");
}

// Where each Luau file under roblox/src lives inside the Roblox place.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const ROOTS = Object.freeze({
  shared: { service: "ReplicatedStorage", path: ["SlopeBlox"] },
  // Not ReplicatedStorage: every player's device is sent that, and the recordings are 4 MB.
  tests: { service: "ServerStorage", path: ["SlopeBloxTests"] },
  client: { service: "StarterPlayer", path: ["StarterPlayerScripts", "SlopeBlox"] },
  server: { service: "ServerScriptService", path: ["SlopeBlox"] },
});

const KINDS = Object.freeze([
  [".client.luau", "LocalScript"],
  [".server.luau", "Script"],
  [".luau", "ModuleScript"],
]);

/** The folders push owns: anything inside them with no file behind it is removed. */
export const OWNED_ROOTS = Object.freeze(Object.values(ROOTS).map(
  (root) => Object.freeze({ service: root.service, path: Object.freeze([...root.path]) }),
));

/** Folders push once filled and no longer does: taken out of the place whole. */
export const RETIRED_ROOTS = Object.freeze([
  Object.freeze({ service: "ReplicatedStorage", path: Object.freeze(["SlopeBloxTests"]) }),
]);

/** `shared/rider/physics.luau` -> the service, instance path and class it becomes. */
export function instanceFor(relPath) {
  const parts = relPath.split("/");
  const file = parts.pop();
  const kind = KINDS.find(([suffix]) => file.endsWith(suffix));
  if (!kind) throw new Error(`${relPath}: not a .luau file`);
  const root = ROOTS[parts[0]];
  if (!root) throw new Error(`${relPath}: unknown root "${parts[0]}"`);
  const name = file.slice(0, -kind[0].length);
  return {
    service: root.service,
    path: [...root.path, ...parts.slice(1), name],
    className: kind[1],
  };
}

/** Every Luau file under `rootDir`, sorted by path, with its mapping and source. */
export function listSources(rootDir) {
  const found = [];
  const walk = (dir, prefix) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
      if (entry.isDirectory()) walk(join(dir, entry.name), rel);
      else if (entry.name.endsWith(".luau")) found.push(rel);
    }
  };
  walk(rootDir, "");
  return found.sort().map((file) => ({
    file,
    ...instanceFor(file),
    source: readFileSync(join(rootDir, file), "utf8"),
  }));
}

/** Quote any text as a Luau long string, at a bracket level the text does not use. */
export function luauLongString(text) {
  // (With the closing bracket's first `]` after it: text that ends in `]` or `]=`
  // must not make a closing bracket of its own a character early.)
  let level = 0;
  while (`${text}]`.includes(`]${"=".repeat(level)}]`)) level += 1;
  const bar = "=".repeat(level);
  // Luau drops a newline that directly follows the opening bracket.
  return `[${bar}[${text.startsWith("\n") ? "\n" : ""}${text}]${bar}]`;
}

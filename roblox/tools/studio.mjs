#!/usr/bin/env node
// Drive Roblox Studio from the repo.
//
//   node roblox/tools/studio.mjs tools             what Studio's connector offers, with argument names
//   node roblox/tools/studio.mjs studios           which Studio windows are connected
//   node roblox/tools/studio.mjs state             edit or play, and which data models exist
//   node roblox/tools/studio.mjs call <tool> '<json>'
//   node roblox/tools/studio.mjs luau '<code>' [Edit|Client|Server]
//   node roblox/tools/studio.mjs push              make the place's scripts match roblox/src
//                                                  (re-records the JavaScript fixtures first)
//   node roblox/tools/studio.mjs test [filter]     run the Luau specs inside Studio
//   node roblox/tools/studio.mjs play | stop       start or stop a play test
//   node roblox/tools/studio.mjs log               Studio's output window
//   node roblox/tools/studio.mjs shot <file.png> [x,y,z x,y,z]   a picture of the viewport (from, looking at)
//
// Studio must be open on a place, signed in, with Assistant > ... > Manage MCP
// Servers > "Enable Studio as MCP server" switched on.
//
// The connector's tools, as Studio 0.749 lists them (checked 2026-12-03):
//   list_roblox_studios()                      -> {"studios":[{ id, mode, name, persistedToCloud, state }]}
//   execute_luau(code, datamodel_type: Edit|Client|Server, studio_id)
//   get_studio_state(studio_id)   get_console_output(studio_id)   start_stop_play(is_start, studio_id)
//   screen_capture(capture_id, camera_position?, look_at_position?, studio_id)
//   user_keyboard_input(actions, datamodel_type: Client, studio_id)
//   user_mouse_input(actions, datamodel_type: Client, studio_id)
//   multi_edit, script_read, script_grep, script_search, search_game_tree, inspect_instance, save_place
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { connectStudio, NOT_CONNECTED, studioSession } from "./mcp-client.mjs";
import { listSources } from "./place-map.mjs";
import { writeFixtures } from "./record-fixtures.mjs";
import {
  askAgain, batchSources, formatTestReport, mergeTestResults, parseResult, pruneProgram, pushProgram,
  specListProgram, testProgram,
} from "./push.mjs";

const SOURCE_ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "src");

const fail = (message) => {
  console.error(message);
  process.exit(1);
};
const session = () => studioSession().catch((error) => fail(error.message));

const commands = {
  async tools() {
    const studio = await connectStudio();
    const tools = await studio.listTools();
    studio.close();
    if (!tools.length) fail(NOT_CONNECTED);
    for (const tool of tools) {
      const required = new Set(tool.inputSchema?.required ?? []);
      const args = Object.entries(tool.inputSchema?.properties ?? {}).map(([name, schema]) =>
        `${name}${required.has(name) ? "" : "?"}: ${schema.enum ? schema.enum.join("|") : schema.type ?? "any"}`);
      console.log(`${tool.name}(${args.join(", ")})`);
    }
  },

  async studios() {
    const studio = await session();
    console.log(JSON.stringify(studio.window, null, 2));
    studio.close();
  },

  async state() {
    const studio = await session();
    console.log((await studio.call("get_studio_state")).text);
    studio.close();
  },

  async call(name, json = "{}") {
    if (!name) fail("usage: studio.mjs call <tool> '<json arguments>'");
    const studio = await session();
    const result = await studio.call(name, JSON.parse(json));
    console.log(result.text || JSON.stringify(result.content.map((part) => part.type)));
    studio.close();
    if (result.isError) process.exit(1);
  },

  async luau(code, datamodel = "Edit") {
    if (!code) fail("usage: studio.mjs luau '<code>' [Edit|Client|Server]");
    const studio = await session();
    console.log(await studio.luau(code, datamodel));
    studio.close();
  },

  async push() {
    // Re-record the JavaScript first, so Studio is never tested against stale numbers.
    writeFixtures();
    const sources = listSources(SOURCE_ROOT);
    const studio = await session();
    let created = 0;
    let changed = 0;
    for (const batch of batchSources(sources)) {
      const result = parseResult(await studio.luau(pushProgram(batch)));
      created += result.created;
      changed += result.changed;
    }
    const pruned = parseResult(await studio.luau(pruneProgram(sources)));
    studio.close();
    const removed = pruned.removed ?? [];
    console.log(`${sources.length} scripts: ${created} created, ${changed} changed, ${removed.length} removed`);
    for (const key of removed) console.log(`  removed ${key}`);
  },

  // Studio gives one call a limited time, and replaying every recorded ride three
  // ways no longer fits in it: with no filter each spec runs in a call of its own.
  async test(filter) {
    const studio = await session();
    let result;
    if (filter) {
      result = parseResult(await askAgain(() => studio.luau(testProgram(filter))));
    } else {
      const { specs } = parseResult(await studio.luau(specListProgram()));
      const results = [];
      for (const spec of Array.isArray(specs) ? specs : []) {
        try {
          results.push(parseResult(await askAgain(() => studio.luau(testProgram(spec, { exact: true })))));
        } catch (error) {
          error.message = `${spec}: ${error.message}`;
          throw error;
        }
      }
      result = mergeTestResults(results);
    }
    studio.close();
    console.log(formatTestReport(result));
    if (result.failed > 0 || result.passed === 0) process.exit(1);
  },

  async play() {
    const studio = await session();
    console.log((await studio.call("start_stop_play", { is_start: true }, 120_000)).text);
    studio.close();
  },

  async stop() {
    const studio = await session();
    console.log((await studio.call("start_stop_play", { is_start: false }, 120_000)).text);
    studio.close();
  },

  async log() {
    const studio = await session();
    console.log((await studio.call("get_console_output")).text);
    studio.close();
  },

  async shot(file, camera, lookAt) {
    if (!file || (camera && !lookAt)) fail("usage: studio.mjs shot <file.png> [x,y,z x,y,z]   (camera, what it looks at)");
    const place = (text) => text.split(",").map(Number);
    const view = camera ? { camera_position: place(camera), look_at_position: place(lookAt) } : {};
    const studio = await session();
    const result = await studio.call("screen_capture", { capture_id: `shot-${Date.now()}`, ...view }, 120_000);
    studio.close();
    const image = result.content.find((part) => part.type === "image");
    if (!image) fail(`Studio returned no picture:\n${result.text}`);
    writeFileSync(file, Buffer.from(image.data, "base64"));
    console.log(`${file} (${image.mimeType})`);
  },
};

const [command, ...rest] = process.argv.slice(2);
if (!commands[command]) fail(`usage: studio.mjs ${Object.keys(commands).join(" | ")}`);
try {
  await commands[command](...rest);
} catch (error) {
  fail(error.message);
}

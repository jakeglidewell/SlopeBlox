// A minimal Model Context Protocol client for Roblox Studio's built-in connector.
// The connector is a stdio program that ships inside Studio; it speaks
// newline-delimited JSON-RPC 2.0 and relays to whichever Studio windows are open.
import { spawn } from "node:child_process";

export const STUDIO_MCP = "/Applications/RobloxStudio.app/Contents/MacOS/StudioMCP";

export async function connectStudio({ bin = STUDIO_MCP, timeoutMs = 60_000, verbose = false } = {}) {
  const child = spawn(bin, [], { stdio: ["pipe", "pipe", "pipe"] });
  const pending = new Map();
  let nextId = 1;
  let buffered = "";
  let closed = false;
  let spawnError;

  child.on("error", (error) => {
    spawnError = error;
    for (const { reject } of pending.values()) reject(error);
    pending.clear();
  });
  child.on("exit", () => {
    closed = true;
    for (const { reject } of pending.values()) reject(new Error("Studio connector exited"));
    pending.clear();
  });
  child.stderr.on("data", (chunk) => { if (verbose) process.stderr.write(chunk); });
  child.stdout.on("data", (chunk) => {
    buffered += chunk;
    let newline;
    while ((newline = buffered.indexOf("\n")) >= 0) {
      const line = buffered.slice(0, newline).trim();
      buffered = buffered.slice(newline + 1);
      if (!line) continue;
      let message;
      try { message = JSON.parse(line); } catch { continue; }
      const waiter = pending.get(message.id);
      if (!waiter) continue;
      pending.delete(message.id);
      clearTimeout(waiter.timer);
      if (message.error) waiter.reject(new Error(message.error.message ?? JSON.stringify(message.error)));
      else waiter.resolve(message.result);
    }
  });

  const request = (method, params, wait = timeoutMs) => new Promise((resolve, reject) => {
    if (spawnError) return reject(spawnError);
    if (closed) return reject(new Error("Studio connector is closed"));
    const id = nextId++;
    const timer = setTimeout(() => {
      pending.delete(id);
      reject(new Error(`${method} timed out after ${wait} ms`));
    }, wait);
    pending.set(id, { resolve, reject, timer });
    child.stdin.write(`${JSON.stringify({ jsonrpc: "2.0", id, method, params })}\n`);
  });

  await request("initialize", {
    protocolVersion: "2025-06-18",
    capabilities: {},
    clientInfo: { name: "slopeblox-tools", version: "1" },
  });
  child.stdin.write(`${JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" })}\n`);

  return {
    /** The tools Studio offers right now. Empty when no Studio window is connected. */
    async listTools() {
      const result = await request("tools/list", {});
      return result.tools ?? [];
    },
    /** Call one tool. `text` joins its text parts; `content` keeps every part (images too). */
    async call(name, args = {}, wait = timeoutMs) {
      const result = await request("tools/call", { name, arguments: args }, wait);
      const content = result.content ?? [];
      return {
        content,
        isError: Boolean(result.isError),
        text: content.filter((part) => part.type === "text").map((part) => part.text).join("\n"),
      };
    },
    close() {
      if (!closed) child.kill();
    },
  };
}

export const NOT_CONNECTED = "No Studio window is connected. Open a place in Roblox Studio and switch on " +
  "Assistant > ... > Manage MCP Servers > Enable Studio as MCP server.";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Connect, and wait for a Studio window to register (it takes a few seconds after
 * the connector starts). Throws when there is none.
 */
export async function studioSession() {
  const studio = await connectStudio();
  const tools = await studio.listTools();
  let window;
  for (let attempt = 0; tools.length && attempt < 12 && !window; attempt += 1) {
    if (attempt > 0) await sleep(1500);
    [window] = JSON.parse((await studio.call("list_roblox_studios", {})).text).studios ?? [];
  }
  if (!window) {
    studio.close();
    throw new Error(NOT_CONNECTED);
  }
  const call = (name, args = {}, wait) => studio.call(name, { ...args, studio_id: window.id }, wait);
  /** Run Luau in one of the place's data models and return what it returned. */
  const luau = async (code, datamodel = "Edit") => {
    const result = await call("execute_luau", { code, datamodel_type: datamodel }, 300_000);
    if (result.isError) throw new Error(`Studio could not run the Luau:\n${result.text}`);
    return result.text;
  };
  return { tools, window, call, luau, close: () => studio.close() };
}

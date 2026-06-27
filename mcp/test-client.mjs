#!/usr/bin/env node
// Minimal MCP client harness — spawns the Ground-Truth server, performs a
// real handshake (initialize → initialized → tools/list → tools/call), and
// asserts the cited records come back correctly. Requires the Next app
// reachable at ATLAS_BASE_URL (default http://localhost:3000).
//
// Run: node mcp/test-client.mjs   (with `npm run dev` running)

import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const server = spawn("node", [join(__dirname, "ground-truth-server.mjs")], {
  env: {
    ...process.env,
    ATLAS_BASE_URL: process.env.ATLAS_BASE_URL || "http://localhost:3000",
  },
  stdio: ["pipe", "pipe", "inherit"],
});

let buf = "";
const waiters = new Map();
server.stdout.setEncoding("utf8");
server.stdout.on("data", (chunk) => {
  buf += chunk;
  let nl;
  while ((nl = buf.indexOf("\n")) !== -1) {
    const line = buf.slice(0, nl).trim();
    buf = buf.slice(nl + 1);
    if (!line) continue;
    const msg = JSON.parse(line);
    if (msg.id !== undefined && waiters.has(msg.id)) {
      waiters.get(msg.id)(msg);
      waiters.delete(msg.id);
    }
  }
});

let idc = 0;
function rpc(method, params) {
  const id = ++idc;
  return new Promise((resolve) => {
    waiters.set(id, resolve);
    server.stdin.write(
      JSON.stringify({ jsonrpc: "2.0", id, method, params }) + "\n"
    );
  });
}
function notify(method, params) {
  server.stdin.write(JSON.stringify({ jsonrpc: "2.0", method, params }) + "\n");
}

const assert = (cond, label) => {
  console.log(`${cond ? "PASS" : "FAIL"}  ${label}`);
  if (!cond) process.exitCode = 1;
};

const run = async () => {
  const init = await rpc("initialize", {
    protocolVersion: "2025-06-18",
    capabilities: {},
    clientInfo: { name: "harness", version: "0" },
  });
  assert(
    init.result?.serverInfo?.name === "storyteller-atlas-ground-truth",
    "initialize → serverInfo"
  );
  assert(
    !!init.result?.capabilities?.tools,
    "initialize → advertises tools capability"
  );
  notify("notifications/initialized");

  const list = await rpc("tools/list", {});
  const toolNames = (list.result?.tools || []).map((t) => t.name);
  assert(
    toolNames.includes("lookup_ground_truth") &&
      toolNames.includes("heritage_service_info"),
    `tools/list → ${toolNames.join(", ")}`
  );

  const info = await rpc("tools/call", {
    name: "heritage_service_info",
    arguments: {},
  });
  assert(
    /epistemic_model/.test(info.result?.content?.[0]?.text || ""),
    "service_info → describes epistemic model"
  );

  const doc = await rpc("tools/call", {
    name: "lookup_ground_truth",
    arguments: { story: "gangtok-namgyal-chogyal-monasteries" },
  });
  const docText = doc.result?.content?.[0]?.text || "";
  assert(
    /"type":\s*"documented"/.test(docText),
    "documented lookup → type documented"
  );
  assert(
    /"grounding_note"/.test(docText) && /citations/.test(docText),
    "documented lookup → grounding_note + citations"
  );
  assert(
    /"reason"/.test(docText),
    "documented lookup → cross-town connections present"
  );

  const leg = await rpc("tools/call", {
    name: "lookup_ground_truth",
    arguments: { story: "lepakshi-hanging-pillar-jatayu-legend" },
  });
  const legText = leg.result?.content?.[0]?.text || "";
  assert(/"type":\s*"legend"/.test(legText), "legend lookup → type legend");
  assert(
    /"confidence":\s*null/.test(legText),
    "legend lookup → confidence null (epistemic firewall holds over MCP)"
  );
  assert(
    /ORAL TRADITION/.test(legText),
    "legend lookup → 'cite as oral tradition' grounding note"
  );

  const bad = await rpc("tools/call", {
    name: "lookup_ground_truth",
    arguments: {},
  });
  assert(bad.result?.isError === true, "missing args → tool error surfaced");

  console.log("\nDONE");
  server.stdin.end();
  server.kill();
  process.exit(process.exitCode || 0);
};

run();

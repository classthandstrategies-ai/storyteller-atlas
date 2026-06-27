#!/usr/bin/env node
// ── Storyteller Atlas — Ground Truth MCP Server ───────────────────
// A Model Context Protocol server that lets any AI client (Claude
// Desktop, IDEs, agents) ground place-and-memory answers on the Atlas's
// cited, provenance-scored heritage graph.
//
// It is a THIN adapter over the HTTP Ground-Truth API (/api/ground-truth):
// the API owns all logic (computeProvenance + getConnectedStories), so the
// MCP server can never drift from the product's epistemics — a legend stays
// confidence:null here exactly as it does in the UI.
//
// Transport: newline-delimited JSON-RPC 2.0 over stdio (the MCP stdio spec).
// Zero dependencies — uses Node 18+ global fetch.
//
// Config: ATLAS_BASE_URL (default http://localhost:3000)
// Run:    node mcp/ground-truth-server.mjs

const BASE = (process.env.ATLAS_BASE_URL || "http://localhost:3000").replace(
  /\/+$/,
  ""
);
const SERVER_INFO = {
  name: "storyteller-atlas-ground-truth",
  version: "0.1.0",
};
const DEFAULT_PROTOCOL = "2025-06-18";

// Anything that is NOT a JSON-RPC message must go to stderr, never stdout.
const logErr = (...a) => process.stderr.write(a.join(" ") + "\n");

// ── Tool definitions ─────────────────────────────────────────────
const TOOLS = [
  {
    name: "lookup_ground_truth",
    description:
      "Look up cited, provenance-scored heritage ground truth for an Indian place or story. " +
      "Returns the claim, its epistemic class (documented vs legend), a calibrated confidence (null for legends), " +
      "citations, cross-town connections, and a grounding_note telling you HOW you may use the claim. " +
      "Provide either `story` (a story slug) for a deep record, or `town` (a town slug) for all of a place's records.",
    inputSchema: {
      type: "object",
      properties: {
        story: {
          type: "string",
          description: "Story slug, e.g. 'gangtok-namgyal-chogyal-monasteries'",
        },
        town: { type: "string", description: "Town slug, e.g. 'gangtok'" },
      },
    },
  },
  {
    name: "heritage_service_info",
    description:
      "Describe the Storyteller Atlas Ground-Truth service: its epistemic model (documented vs legend), " +
      "license, and available lookups. Call this first to understand how to ground on the Atlas.",
    inputSchema: { type: "object", properties: {} },
  },
];

// ── Tool execution (proxies the HTTP API) ────────────────────────
async function callApi(path) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { accept: "application/json" },
  });
  const text = await res.text();
  let body;
  try {
    body = JSON.parse(text);
  } catch {
    body = { raw: text };
  }
  return { ok: res.ok, status: res.status, body };
}

async function runTool(name, args = {}) {
  if (name === "heritage_service_info") {
    const r = await callApi("/api/ground-truth");
    return r.body;
  }
  if (name === "lookup_ground_truth") {
    if (args.story)
      return (
        await callApi(
          `/api/ground-truth?story=${encodeURIComponent(args.story)}`
        )
      ).body;
    if (args.town)
      return (
        await callApi(`/api/ground-truth?town=${encodeURIComponent(args.town)}`)
      ).body;
    throw new Error("Provide either `story` or `town`.");
  }
  throw new Error(`Unknown tool: ${name}`);
}

// ── JSON-RPC plumbing ────────────────────────────────────────────
function send(msg) {
  process.stdout.write(JSON.stringify(msg) + "\n");
}
function reply(id, result) {
  send({ jsonrpc: "2.0", id, result });
}
function fail(id, code, message) {
  send({ jsonrpc: "2.0", id, error: { code, message } });
}

async function handle(msg) {
  const { id, method, params } = msg;
  const isNotification = id === undefined || id === null;

  switch (method) {
    case "initialize":
      return reply(id, {
        protocolVersion: (params && params.protocolVersion) || DEFAULT_PROTOCOL,
        capabilities: { tools: {} },
        serverInfo: SERVER_INFO,
      });

    case "notifications/initialized":
    case "initialized":
      return; // notification — no response

    case "ping":
      return reply(id, {});

    case "tools/list":
      return reply(id, { tools: TOOLS });

    case "tools/call": {
      const toolName = params && params.name;
      const args = (params && params.arguments) || {};
      try {
        const result = await runTool(toolName, args);
        return reply(id, {
          content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
        });
      } catch (e) {
        // Tool-level error: report inside the result so the model can react.
        return reply(id, {
          content: [
            {
              type: "text",
              text: `Error: ${e && e.message ? e.message : String(e)}`,
            },
          ],
          isError: true,
        });
      }
    }

    default:
      if (!isNotification) fail(id, -32601, `Method not found: ${method}`);
      return;
  }
}

// ── stdio read loop (newline-delimited JSON-RPC) ─────────────────
let buf = "";
process.stdin.setEncoding("utf8");
process.stdin.on("data", (chunk) => {
  buf += chunk;
  let nl;
  while ((nl = buf.indexOf("\n")) !== -1) {
    const line = buf.slice(0, nl).trim();
    buf = buf.slice(nl + 1);
    if (!line) continue;
    let msg;
    try {
      msg = JSON.parse(line);
    } catch {
      logErr("[mcp] bad JSON:", line);
      continue;
    }
    Promise.resolve(handle(msg)).catch((e) =>
      logErr("[mcp] handler error:", e && e.message)
    );
  }
});
process.stdin.on("end", () => process.exit(0));

logErr(`[mcp] Storyteller Atlas Ground-Truth MCP server ready (base=${BASE})`);

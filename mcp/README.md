# Storyteller Atlas — Ground Truth MCP Server

Lets any MCP-capable AI client (Claude Desktop, IDEs, agents) **ground place-and-memory answers** on the Atlas's cited, provenance-scored heritage graph. This is the "distribution as infrastructure" layer from `MASTER_BLUEPRINT.md` (§6, the Black Swan): the Atlas stops being a destination and becomes the substrate an AI's answer is *made of*.

It is a thin, **dependency-free** adapter over the HTTP Ground-Truth API (`/api/ground-truth`). All logic (`computeProvenance` + `getConnectedStories`) lives in the app, so the MCP server can never drift from the product's epistemics — a legend stays `confidence: null` here exactly as it does in the UI.

## Tools

| Tool | Args | Returns |
|------|------|---------|
| `lookup_ground_truth` | `story` (slug) **or** `town` (slug) | Cited record(s): epistemic class, calibrated confidence (null for legends), citations, cross-town connections, and a `grounding_note` telling the model *how it may use the claim* |
| `heritage_service_info` | — | The service's epistemic model, license, and endpoints |

## Run

```bash
# 1. Have the app reachable (locally: npm run dev) or point at a deploy:
export ATLAS_BASE_URL="http://localhost:3000"   # or https://your-deploy

# 2. Start the server (stdio transport):
node mcp/ground-truth-server.mjs
# or: npm run mcp
```

## Register with an MCP client

Add to your client's MCP config (e.g. Claude Desktop `claude_desktop_config.json`, or a project `.mcp.json`):

```json
{
  "mcpServers": {
    "storyteller-atlas": {
      "command": "node",
      "args": ["<ABS_PATH>/Storyteller Atlas/mcp/ground-truth-server.mjs"],
      "env": { "ATLAS_BASE_URL": "http://localhost:3000" }
    }
  }
}
```

## Verify

With the app running, run the included handshake harness:

```bash
npm run mcp:test
```

It performs a real `initialize → tools/list → tools/call` cycle and asserts that documented stories return citations + confidence, and that legends return `confidence: null` with an "oral tradition" grounding note.

## Protocol

Newline-delimited JSON-RPC 2.0 over stdio (the MCP stdio transport). Handles `initialize`, `notifications/initialized`, `ping`, `tools/list`, `tools/call`. Protocol version is negotiated (echoes the client's requested version). Productionizing could swap the hand-rolled transport for `@modelcontextprotocol/sdk` with no change to the tool surface.

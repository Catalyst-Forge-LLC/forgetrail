# ForgeTrail MCP Server

A local MCP server that gives your coding agent ForgeTrail phase guidance, templates, and lessons for taking a project from idea to release. The agent follows that development method and keeps the project record in AppLedger. The server supplies methodology tools; your host runs the agent.

## Setup

**No MCP yet?** Prove ForgeTrail with Genesis + Lite first: see repo-root **[TRY_FORGETRAIL.md](../TRY_FORGETRAIL.md)**.

From npm (no clone required for the bin):

```bash
npx -y forgetrail-mcp
```

That command starts the **stdio** server. Cursor and Claude keep using this default. TrueForge cannot attach a stdio process; start HTTP mode instead (see [HTTP mode for TrueForge](#http-mode-for-trueforge)).

From 0.4.2, this package depends on `forgetrail` and reads `WORKFLOW.md` and `content/` from it. `FORGETRAIL_ROOT` is optional; set it only to use a clone or another copy. If no methodology is found, `ping` reports `content missing` and every other tool returns an error instead of an answer.

From the **ForgeTrail repo root** (local clone):

```bash
pnpm run mcp:build              # install deps + compile dist/ + print Cursor MCP config
pnpm run mcp:status             # dist/, content/, Cursor mcp.json
pnpm run mcp:ping               # live JSON-RPC ping tool call
forgetrail mcp cursor-config      # reprint .cursor/mcp.json template
```

Or manually:

```bash
cd mcp-server
pnpm install
pnpm run build
```

If the app already has **`docs/GENESIS.md`**, after MCP is connected call **`ingestPlanArtifact`** (or tell the agent to) before locking Phase 1. To draft a Genesis file, call **`getGenesisSpecPrompt`** or follow TRY_FORGETRAIL.md.

## Tools exposed

| Tool | Description |
|---|---|
| `ping` | **Connectivity check:** returns `ok`, package version, `FORGETRAIL_ROOT`, and whether `WORKFLOW.md` is readable — use to verify the client reaches ForgeTrail |
| `getNewProjectKickoff` | **One-call greenfield setup:** bootstrap + `appledger init` steps + post-bootstrap user-message guidance + optional Cursor rule (`includeCursorRule: false` if not using Cursor). |
| `kickoffGreenfield` | Same as `getNewProjectKickoff` with Cursor rule included; **no parameters** (use if the client mishandles optional args) |
| `kickoffGreenfieldNoCursor` | Same bundle **without** the Cursor `.mdc` section; **no parameters** |
| `getProgressiveDocSchedule` | WORKFLOW §1a: Phase 1 = PHASE_1_BRIEF + tracking; Phase 2 = merge brief → CONTEXT_PROMPT + README + TODO + IDEAS + spine; rest later |
| `getNewProjectBootstrap` | **MCP-first onboarding:** same as kickoff bundle’s methodology section alone; maps phases to MCP tools |
| `getForgeTrailLite` | **Portable Lite protocol:** full `FORGETRAIL_LITE.md` for drop-in / paste bootstrap (no MCP required in the app repo) |
| `getForgeTrailLiteUpdates` | Starter `.forgetrail/FORGETRAIL_LITE_UPDATES.md` for local Lite protocol feedback (§1.6) |
| `getGenesisSpecPrompt` | **Pre-Phase-1:** copy-paste prompt for an external LLM chat; save as **`docs/GENESIS.md`**. Humans: **TRY_FORGETRAIL.md**. Feed into `ingestPlanArtifact` |
| `getGreenfieldIntakePrompt` | **Phase 1:** exports (PDF/DOCX/PPTX, etc.), tenancy, hybrid vs full spec, compliance, hero flow, registrar/DNS/git/hosting — complements `getChecklist(before-session-1)` |
| `getForgeTrailCursorPhaseRule` | **Cursor:** optional `.cursor/rules/forgetrail-phase-status.mdc` — agents show phase / next actions from `appledger/profiles/forgetrail.yaml` |
| `getForgeTrailCursorLessonsRules` | **Cursor:** `.cursor/rules/forgetrail-lessons-gate.mdc` + `forgetrail-lessons-mcp.mdc` — when to call `getAntiPatterns` / `searchLessons` before large work (also bundled in `getNewProjectKickoff`) |
| `getScaffoldInstallParams` | **Phase 2:** PocketBase (**latest** unless pinned), one-click launchers, **isolated** `test:pocketbase` / `setup:ollama` / `test:ollama` — **SYSTEM_HEALTH_CHECKS.md**, `scripts/*.mjs` |
| `getInitialWorkflowTracking` | Ledger init steps (`appledger init`, then `appledger check`). Kept under its old name. |
| `getPostBootstrapUserMessage` | **After the ledger exists:** how the first reply to the user should read—short; no tool/JSON dump |
| `getUserReplyFormat` | **Lists and choices:** numbers vs bullets vs letters when presenting options (matches Cursor `forgetrail-phase-status.mdc`) |
| `getResumeSessionInstructions` | **MCP-first resume:** session-start steps when ForgeTrail is only on MCP |
| `getPhaseGuidance` | Phase-specific guidance (1-7): entry/exit criteria, playbook, prompt patterns, optional companions footer |
| `getCompanionSuggestions` | Optional sibling tools for a phase or situation (FilePress, LocalSlip, skills, xFacts). Never required |
| `searchLessons` | Keyword search across the full lesson database (71+ lessons, anti-patterns, insights) |
| `getTemplate` | Doc template from `docs/*.md` (includes **`SPEC_FEATURE_TEMPLATE`**, `PHASE_1_BRIEF`, …). `mode: "shell"` strips 💡/📝/🔧 blockquote callouts. Default: `FORGETRAIL_TEMPLATE_DEFAULT_MODE` or `shell` |
| `runAudit` | Get a structured audit prompt (security, pre-launch, marketing, competitor, docs, copy) |
| `getChecklist` | Project checklist by milestone or in full |
| `getTrackingSchema` | Older record schema. The live record is `appledger/` |
| `getAntiPatterns` | All documented failure modes and how to avoid them |

## Environment

| Variable | Purpose |
|----------|---------|
| `FORGETRAIL_ROOT` | Path to ForgeTrail repo root if not next to `mcp-server/` |
| `FORGETRAIL_TEMPLATE_DEFAULT_MODE` | `full` or `shell`. Default when `getTemplate` omits `mode` (unset = `shell`) |
| `FORGETRAIL_QUIET` | Set to `1` or `true` to hide the stderr startup banner (hints for Cursor / first prompts) |
| `FORGETRAIL_MCP_TRANSPORT` | Set to `http` to start HTTP mode without `--http`. Unset or any other value keeps stdio |
| `FORGETRAIL_MCP_HOST` | HTTP bind address. Default `127.0.0.1` |
| `FORGETRAIL_MCP_PORT` | HTTP bind port. Default `8787` |

On stdio startup, the server prints a short **stderr** banner with agent prompt hints (client setup JSON is printed by **`pnpm run mcp:build`**). **Do not** log to stdout in stdio mode: MCP uses stdout only for JSON-RPC.

## Configure in Cursor

Add to your Cursor MCP settings (`.cursor/mcp.json` in the project root, or globally).

From npm:

```json
{
  "mcpServers": {
    "forgetrail": {
      "command": "npx",
      "args": ["-y", "forgetrail-mcp"]
    }
  }
}
```

Add `"env": { "FORGETRAIL_ROOT": "/absolute/path/to/forgetrail" }` only to use a clone or another copy. That folder must contain `WORKFLOW.md` and `content/`.

From a local clone:

```json
{
  "mcpServers": {
    "forgetrail": {
      "command": "node",
      "args": ["Z:/workspace/forgetrail/mcp-server/dist/index.js"],
      "env": {
        "FORGETRAIL_ROOT": "Z:/workspace/forgetrail"
      }
    }
  }
}
```

Run `forgetrail mcp cursor-config` from your clone for paths filled in automatically.

## Configure in Claude Desktop

Add to `claude_desktop_config.json` (on Windows: `%APPDATA%\Claude\claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "forgetrail": {
      "command": "node",
      "args": ["Z:/workspace/forgetrail/mcp-server/dist/index.js"]
    }
  }
}
```

## Configure in Claude Code

```bash
claude mcp add forgetrail node Z:/workspace/forgetrail/mcp-server/dist/index.js
```

## HTTP mode for TrueForge

[TrueForge](https://trueforge.dev/mcp-servers) registers remote MCP servers by URL. It speaks Streamable HTTP first, then falls back to legacy SSE. Start ForgeTrail in HTTP mode on the same machine as TrueForge:

```bash
npx -y forgetrail-mcp --http
```

From a local clone, after `pnpm run build` in `mcp-server/`:

```bash
node dist/index.js --http
# or: pnpm start:http
```

Defaults: bind **`127.0.0.1`**, port **`8787`**. Override with `--host` / `--port`, or `FORGETRAIL_MCP_HOST` / `FORGETRAIL_MCP_PORT`.

In TrueForge, open **Settings → Connectors → Add MCP Server** and register:

```text
http://127.0.0.1:8787/mcp
```

Use that `/mcp` URL. TrueForge probes Streamable HTTP against the URL you enter. If you need the legacy SSE endpoint, register `http://127.0.0.1:8787/sse`.

`npx -y forgetrail-mcp` and `pnpm dlx forgetrail-mcp` with no flags still start stdio, so existing Cursor and Claude configs stay valid.

The HTTP listener binds to localhost by default. Local TrueForge has no login by default, and this server has no auth. Do not bind `0.0.0.0` unless you intend to expose the methodology tools on that network. A TrueForge instance that is not on this machine cannot reach `http://127.0.0.1:8787/mcp`. If TrueForge runs in Docker, `127.0.0.1` inside the container is not the host process.

## Custom ForgeTrail location

If your ForgeTrail repo lives somewhere other than the parent of `mcp-server/`, set `FORGETRAIL_ROOT`:

```json
{
  "mcpServers": {
    "forgetrail": {
      "command": "node",
      "args": ["/path/to/forgetrail/mcp-server/dist/index.js"],
      "env": {
        "FORGETRAIL_ROOT": "/path/to/forgetrail"
      }
    }
  }
}
```

## gstack compatibility

ForgeTrail works alongside [gstack](https://github.com/garrytan/gstack) (Garry Tan's Claude Code slash-command skills). ForgeTrail provides the lifecycle methodology and project memory; gstack provides sprint execution, browser testing, and deploy automation. The bootstrap and resume tools include gstack integration guidance when applicable. See WORKFLOW.md §1b for the full integration guide.

Optional Catalyst Forge companions (FilePress, LocalSlip, LocalHelm, practice skills, xFacts) are suggested at the moment of need via `getCompanionSuggestions`. See WORKFLOW.md §1f. None are required.

## Development

```bash
pnpm run dev        # runs via tsx on stdio (no build step)
pnpm run build      # compiles to dist/
pnpm start          # runs compiled stdio version
pnpm start:http     # Streamable HTTP on 127.0.0.1:8787
pnpm test           # stdio + HTTP transport checks
```

## Testing

1. **Rebuild after changes:** `pnpm run mcp:build` (repo root) or `pnpm run build` in `mcp-server/` — Cursor loads `dist/index.js` from `mcp.json`.
2. **CLI ping (no Cursor):** `pnpm run mcp:ping` or `forgetrail mcp ping` — spawns the server and calls the **`ping`** tool; expect JSON with `ok: true`, version, and `FORGETRAIL_ROOT`.
3. **Full status:** `pnpm run mcp:status -- --ping` — static file checks, Cursor config review, and live ping.
4. **In Cursor:** Open **MCP** settings, confirm **forgetrail** is green; use **agent/chat** with *“Call the ForgeTrail `ping` tool”*. If `ping` returns version + `FORGETRAIL_ROOT` + `WORKFLOW.md: readable`, the server and content paths are good.
5. **MCP Inspector:** `pnpm run mcp:inspector` or `forgetrail mcp inspector`: browser UI to invoke **`ping`** without Cursor.
6. **Transport tests:** `pnpm test` in `mcp-server/`. Covers stdio JSON-RPC, HTTP Streamable HTTP, SSE fallback, localhost bind, and missing-content errors.

## Troubleshooting

| Symptom | What to check |
|--------|----------------|
| **Cursor shows ForgeTrail connected (green) but the coding agent cannot invoke ForgeTrail tools** | Cursor may expose only **some** MCP servers to the **agent/composer** tool bridge; the full server list in MCP settings can still differ. Try the same request in a chat mode that uses MCP tools directly, update Cursor, or use the **template-in-repo** path (`_forgetrail/` + `INITIAL_PROMPT.md`) so methodology is on disk. You can also paste outputs from running the server tools via another MCP client (e.g. Claude Desktop) or copy `content/NEW_PROJECT_BOOTSTRAP.md` from this repo. |
| **Agent says it will “replicate” kickoff from the repo** | That is normal when MCP tools are not visible in **that** session. See **`content/KICKOFF_WITHOUT_MCP.md`** for the same file order as `getNewProjectKickoff`, or call **`ping`** where tools work to confirm **`forgetrail-mcp` ≥ 0.2.1** (version/path check; `ping` does not replace **`tools/list`**). |
| **`getNewProjectKickoff` / `kickoffGreenfield` not found; agent falls back to reading files** | Call **`ping`**. If **`forgetrail-mcp version`** is **below 0.2.1**, rebuild `mcp-server` (`pnpm run build`) and restart MCP / Cursor — older builds omitted the `server.tool("name", …)` name for kickoff/bootstrap. **`ping` text lists expected tool names but does not enumerate the live tool list**; if the version is new but the client still hides tools, it is a client/session bridge issue—see **`KICKOFF_WITHOUT_MCP.md`**. |
| **`ping` says `content missing`, or a tool says ForgeTrail content was not found** | Use `forgetrail-mcp` 0.4.2 or later, which installs `forgetrail` with it, or set **`FORGETRAIL_ROOT`** to a folder with `WORKFLOW.md` and `content/` (see [Custom ForgeTrail location](#custom-forgetrail-location)). Restart MCP afterward. |
| **Server fails to start** | Run `pnpm install` and `pnpm run build` in `mcp-server/`; ensure **`args`** points at **`mcp-server/dist/index.js`** (not `src/`). |
| **Strange JSON-RPC errors** | Anything that writes to **stdout** besides MCP JSON-RPC breaks the protocol. The server logs hints to **stderr** only; do not wrap `node` in a script that prints to stdout. |
| **TrueForge cannot connect** | Start HTTP mode (`forgetrail-mcp --http`) and register `http://127.0.0.1:8787/mcp`. TrueForge on another machine, or in Docker, cannot reach a localhost-bound process on this host. |

**Note:** Another MCP server showing **Errored** (e.g. `browsermcp`) does not mean ForgeTrail failed; fix or disable the broken server separately.

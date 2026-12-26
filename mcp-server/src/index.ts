#!/usr/bin/env node

import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CONTENT_FOUND,
  FORGETRAIL_ROOT,
  MISSING_CONTENT_HELP,
  createForgetrailServer,
} from "./createServer.js";
import { startHttpServer } from "./http.js";
import { helpText, parseServerOptions } from "./options.js";

/** Hints for humans (stderr only — stdout is reserved for MCP JSON-RPC). */
function printStdioStartupHintsToStderr(): void {
  const quiet = process.env.FORGETRAIL_QUIET;
  if (quiet === "1" || quiet === "true") return;

  const lines = [
    "",
    "[ForgeTrail MCP] Server listening on stdio (JSON-RPC on stdout). Content root:",
    `  FORGETRAIL_ROOT=${FORGETRAIL_ROOT}`,
    ...(CONTENT_FOUND ? [] : ["", `  WARNING: no ForgeTrail content at that path. ${MISSING_CONTENT_HELP}`]),
    "",
    "Cursor starts this process when MCP is configured — you do not run a separate server.",
    "Client setup JSON: forgetrail mcp build  or  forgetrail mcp cursor-config",
    "",
    "Tell your agent — new project (easiest):",
    '  "Call ForgeTrail getNewProjectKickoff or kickoffGreenfield, then set up the project per that bundle."',
    "  (Granular: getNewProjectBootstrap + getPostBootstrapUserMessage + getForgeTrailCursorPhaseRule + getForgeTrailCursorLessonsRules. The ledger starts with appledger init.)",
    "",
    "Tell your agent — resume a session:",
    '  "Call ForgeTrail getResumeSessionInstructions and continue from appledger/."',
    "",
    "Other useful tool calls:",
    "  getForgeTrailCursorPhaseRule (Cursor: phase status rule for new projects)",
    "  getForgeTrailCursorLessonsRules (Cursor: lessons gate + MCP reminder rules)",
    "  getScaffoldInstallParams (Phase 2: PocketBase scripted install defaults)",
    "  getGenesisSpecPrompt (pre-Phase-1: copy-paste prompt for an external LLM chat to draft a GENESIS.md build spec)",
    "  getGreenfieldIntakePrompt (Phase 1: exports, tenancy, hybrid spec, hero flow, hosting)",
    '  getPhaseGuidance (phase "1"–"7" or e.g. "scaffolding")',
    "  getCompanionSuggestions (phase or situation: optional sibling tools)",
    '  getTemplate with name "list", then a template name (e.g. PHASE_1_BRIEF)',
    '  searchLessons with a keyword',
    "  validateTracking (the live record is appledger/)",
    "  suggestSubagentDecomposition (parallel audits/research for spawn_subagent hosts)",
    "  ingestPlanArtifact (approved plan → PHASE_1_BRIEF draft + appledger decision records)",
    "  getPlanModePatterns (native plan mode as Phase 1)",
    "  getAgentIntegrationGuide (grok | cursor | claude | generic)",
    "  getForgeTrailSkill (installable skill definition)",
    "",
    "HTTP mode for TrueForge: forgetrail-mcp --http",
    "Suppress this banner: FORGETRAIL_QUIET=1",
    "",
  ];
  console.error(lines.join("\n"));
}

async function main(): Promise<void> {
  let options;
  try {
    options = parseServerOptions();
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  }

  if (options.help) {
    console.error(helpText());
    return;
  }

  if (options.transport === "http") {
    await startHttpServer({ host: options.host, port: options.port });
    return;
  }

  printStdioStartupHintsToStderr();
  const server = createForgetrailServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

await main();

#!/usr/bin/env node

/**
 * Stdio and HTTP transport checks for forgetrail-mcp.
 * Run from mcp-server/: pnpm test
 */

import { spawn } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { networkInterfaces, tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import assert from "node:assert/strict";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { SSEClientTransport } from "@modelcontextprotocol/sdk/client/sse.js";
import { parseServerOptions, DEFAULT_HTTP_HOST, DEFAULT_HTTP_PORT } from "../dist/options.js";

const MCP_SERVER_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const ENTRY = join(MCP_SERVER_ROOT, "dist", "index.js");
const FORGETRAIL_ROOT = resolve(MCP_SERVER_ROOT, "..");

function spawnServer(args, env = {}) {
  return spawn(process.execPath, [ENTRY, ...args], {
    cwd: MCP_SERVER_ROOT,
    env: {
      ...process.env,
      FORGETRAIL_ROOT,
      ...env,
    },
    stdio: ["pipe", "pipe", "pipe"],
  });
}

function collect(stream) {
  let text = "";
  stream.setEncoding("utf8");
  stream.on("data", (chunk) => {
    text += chunk;
  });
  return () => text;
}

async function waitFor(predicate, timeoutMs, label) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const value = await predicate();
    if (value) return value;
    await new Promise((r) => setTimeout(r, 50));
  }
  throw new Error(`Timed out waiting for ${label}`);
}

async function waitForHttpUrl(child, stderrText) {
  return waitFor(() => {
    const match = stderrText().match(/TrueForge \/ remote MCP URL: (http:\/\/\S+)/);
    return match?.[1] ?? "";
  }, 5000, "HTTP startup URL").catch((err) => {
    child.kill("SIGTERM");
    throw err;
  });
}

async function withHttpServer(args, env, fn) {
  const child = spawnServer(["--http", ...args], env);
  const stderrText = collect(child.stderr);
  const stdoutText = collect(child.stdout);
  try {
    const mcpUrl = await waitForHttpUrl(child, stderrText);
    return await fn({ child, mcpUrl, stderrText, stdoutText });
  } finally {
    child.kill("SIGTERM");
    await new Promise((resolveExit) => {
      if (child.exitCode !== null) {
        resolveExit();
        return;
      }
      child.once("exit", resolveExit);
      setTimeout(resolveExit, 1000);
    });
  }
}

async function pingWithClient(transport) {
  const client = new Client({ name: "forgetrail-transport-test", version: "1.0.0" }, { capabilities: {} });
  await client.connect(transport);
  try {
    const ping = await client.callTool({ name: "ping", arguments: { format: "json" } });
    const pingText = ping.content.filter((c) => c.type === "text").map((c) => c.text).join("\n");
    const payload = JSON.parse(pingText);
    const phase = await client.callTool({ name: "getPhaseGuidance", arguments: { phase: "1" } });
    const phaseText = phase.content.filter((c) => c.type === "text").map((c) => c.text).join("\n");
    return { ping, payload, phase, phaseText };
  } finally {
    await client.close();
  }
}

test("parseServerOptions keeps stdio as the default", () => {
  const options = parseServerOptions([], {});
  assert.equal(options.transport, "stdio");
  assert.equal(options.host, DEFAULT_HTTP_HOST);
  assert.equal(options.port, DEFAULT_HTTP_PORT);
});

test("parseServerOptions enables HTTP from flags and env", () => {
  assert.equal(parseServerOptions(["--http"], {}).transport, "http");
  assert.equal(parseServerOptions([], { FORGETRAIL_MCP_TRANSPORT: "http" }).transport, "http");
  const custom = parseServerOptions(["--http", "--host", "127.0.0.1", "--port", "9001"], {});
  assert.equal(custom.host, "127.0.0.1");
  assert.equal(custom.port, 9001);
  const fromEnv = parseServerOptions(["--http"], {
    FORGETRAIL_MCP_HOST: "localhost",
    FORGETRAIL_MCP_PORT: "9002",
  });
  assert.equal(fromEnv.host, "localhost");
  assert.equal(fromEnv.port, 9002);
});

test("stdio ping returns methodology content and keeps stdout as JSON-RPC", async () => {
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [ENTRY],
    env: {
      ...process.env,
      FORGETRAIL_ROOT,
    },
    stderr: "pipe",
  });
  let stderr = "";
  transport.stderr?.on("data", (chunk) => {
    stderr += chunk.toString();
  });

  const { payload, phase, phaseText } = await pingWithClient(transport);
  assert.equal(payload.ok, true);
  assert.equal(payload.contentFound, true);
  assert.equal(payload.forgetrailRoot, FORGETRAIL_ROOT);
  assert.equal(phase.isError, undefined);
  assert.match(phaseText, /Phase 1/);
  assert.match(stderr, /listening on stdio/);
});

test("stdio missing content keeps ping honest and errors other tools", async () => {
  const emptyRoot = mkdtempSync(join(tmpdir(), "ft-missing-"));
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [ENTRY],
    env: {
      ...process.env,
      FORGETRAIL_ROOT: emptyRoot,
      FORGETRAIL_QUIET: "1",
    },
    stderr: "pipe",
  });
  const client = new Client({ name: "forgetrail-transport-test", version: "1.0.0" }, { capabilities: {} });
  await client.connect(transport);
  try {
    const ping = await client.callTool({ name: "ping", arguments: { format: "json" } });
    const payload = JSON.parse(ping.content.filter((c) => c.type === "text").map((c) => c.text).join("\n"));
    assert.equal(payload.ok, false);
    assert.equal(payload.contentFound, false);

    const phase = await client.callTool({ name: "getPhaseGuidance", arguments: { phase: "1" } });
    assert.equal(phase.isError, true);
    const text = phase.content.filter((c) => c.type === "text").map((c) => c.text).join("\n");
    assert.match(text, /content was not found/);
  } finally {
    await client.close();
  }
});

test("stdio process does not write the startup banner to stdout", async () => {
  const child = spawnServer([]);
  const stdoutText = collect(child.stdout);
  const stderrText = collect(child.stderr);
  try {
    await waitFor(() => stderrText().includes("listening on stdio"), 5000, "stdio banner");
    child.stdin.write(
      JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "initialize",
        params: {
          protocolVersion: "2025-03-26",
          capabilities: {},
          clientInfo: { name: "stdout-check", version: "1.0.0" },
        },
      }) + "\n"
    );
    await waitFor(() => stdoutText().includes('"jsonrpc"'), 5000, "stdio initialize response");
    for (const line of stdoutText().split("\n").filter(Boolean)) {
      JSON.parse(line);
    }
    assert.doesNotMatch(stdoutText(), /ForgeTrail MCP/);
  } finally {
    child.kill("SIGTERM");
  }
});

test("HTTP Streamable HTTP ping and phase guidance work on localhost", async () => {
  await withHttpServer(["--port", "0"], {}, async ({ mcpUrl, stdoutText }) => {
    assert.match(mcpUrl, /^http:\/\/127\.0\.0\.1:\d+\/mcp$/);
    const { payload, phaseText } = await pingWithClient(
      new StreamableHTTPClientTransport(new URL(mcpUrl))
    );
    assert.equal(payload.ok, true);
    assert.equal(payload.contentFound, true);
    assert.match(phaseText, /Phase 1/);
    assert.equal(stdoutText(), "");
  });
});

test("HTTP SSE fallback ping works on /sse", async () => {
  await withHttpServer(["--port", "0"], {}, async ({ mcpUrl }) => {
    const sseUrl = mcpUrl.replace(/\/mcp$/, "/sse");
    const { payload, phaseText } = await pingWithClient(new SSEClientTransport(new URL(sseUrl)));
    assert.equal(payload.ok, true);
    assert.match(phaseText, /Phase 1/);
  });
});

function nonLoopbackIpv4() {
  for (const addrs of Object.values(networkInterfaces())) {
    for (const addr of addrs ?? []) {
      if (addr.family === "IPv4" && !addr.internal) return addr.address;
    }
  }
  return undefined;
}

test("HTTP listener binds to localhost by default and honors host and port", async () => {
  await withHttpServer(["--port", "0"], {}, async ({ mcpUrl }) => {
    const url = new URL(mcpUrl);
    assert.equal(url.hostname, "127.0.0.1");
    const health = await fetch(`http://127.0.0.1:${url.port}/health`);
    assert.equal(health.status, 200);
    const body = await health.json();
    assert.equal(body.ok, true);

    const remoteIp = nonLoopbackIpv4();
    if (remoteIp) {
      await assert.rejects(
        () => fetch(`http://${remoteIp}:${url.port}/health`, { signal: AbortSignal.timeout(1000) }),
        /fetch failed|ECONNREFUSED|network|abort/i
      );
    }
  });
});

test("HTTP custom port is reachable and missing content still errors tools", async () => {
  const emptyRoot = mkdtempSync(join(tmpdir(), "ft-missing-http-"));
  const child = spawnServer(["--http", "--host", "127.0.0.1", "--port", "18792"], {
    FORGETRAIL_ROOT: emptyRoot,
  });
  const stderrText = collect(child.stderr);
  try {
    const mcpUrl = await waitForHttpUrl(child, stderrText);
    assert.equal(mcpUrl, "http://127.0.0.1:18792/mcp");
    assert.match(stderrText(), /content missing|no ForgeTrail content/);

    const client = new Client({ name: "forgetrail-transport-test", version: "1.0.0" }, { capabilities: {} });
    await client.connect(new StreamableHTTPClientTransport(new URL(mcpUrl)));
    try {
      const ping = await client.callTool({ name: "ping", arguments: { format: "json" } });
      const payload = JSON.parse(ping.content.filter((c) => c.type === "text").map((c) => c.text).join("\n"));
      assert.equal(payload.ok, false);
      assert.equal(payload.contentFound, false);

      const phase = await client.callTool({ name: "getPhaseGuidance", arguments: { phase: "1" } });
      assert.equal(phase.isError, true);
    } finally {
      await client.close();
    }
  } finally {
    child.kill("SIGTERM");
  }
});

test("default process stays on stdio and does not open the HTTP port", async () => {
  const child = spawnServer([], { FORGETRAIL_QUIET: "1" });
  try {
    await new Promise((r) => setTimeout(r, 300));
    await assert.rejects(
      () => fetch(`http://127.0.0.1:${DEFAULT_HTTP_PORT}/health`, { signal: AbortSignal.timeout(500) }),
      /fetch failed|ECONNREFUSED|network|abort/i
    );
    assert.equal(child.exitCode, null);
  } finally {
    child.kill("SIGTERM");
  }
});

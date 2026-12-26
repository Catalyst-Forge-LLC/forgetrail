import { randomUUID } from "node:crypto";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { SSEServerTransport } from "@modelcontextprotocol/sdk/server/sse.js";
import { isInitializeRequest } from "@modelcontextprotocol/sdk/types.js";
import {
  CONTENT_FOUND,
  FORGETRAIL_ROOT,
  MISSING_CONTENT_HELP,
  createForgetrailServer,
  pkgVersion,
} from "./createServer.js";

const LOOPBACK_HOSTS = new Set(["127.0.0.1", "localhost", "::1", "[::1]"]);

type SessionTransport = StreamableHTTPServerTransport | SSEServerTransport;

export interface HttpListenOptions {
  host: string;
  port: number;
}

function isLoopbackHost(host: string): boolean {
  return LOOPBACK_HOSTS.has(host);
}

function hostnameFromHostHeader(header: string | undefined): string | undefined {
  if (!header) return undefined;
  if (header.startsWith("[")) {
    const end = header.indexOf("]");
    return end === -1 ? header : header.slice(0, end + 1);
  }
  const colon = header.lastIndexOf(":");
  if (colon === -1) return header;
  // IPv6 without brackets is uncommon in Host; treat a single colon as host:port.
  if (header.includes(":") && header.indexOf(":") !== colon) return header;
  return header.slice(0, colon);
}

function requestPath(req: IncomingMessage): string {
  const url = new URL(req.url ?? "/", "http://127.0.0.1");
  return url.pathname;
}

async function readJsonBody(req: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  if (chunks.length === 0) return undefined;
  const raw = Buffer.concat(chunks).toString("utf8").trim();
  if (!raw) return undefined;
  return JSON.parse(raw) as unknown;
}

function sendJson(res: ServerResponse, status: number, body: unknown): void {
  if (res.headersSent) return;
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    "content-type": "application/json",
    "content-length": Buffer.byteLength(payload),
  });
  res.end(payload);
}

function sendJsonRpcError(res: ServerResponse, status: number, message: string): void {
  sendJson(res, status, {
    jsonrpc: "2.0",
    error: { code: -32000, message },
    id: null,
  });
}

function hostAllowed(req: IncomingMessage, bindHost: string): boolean {
  if (!isLoopbackHost(bindHost)) return true;
  const hostname = hostnameFromHostHeader(req.headers.host);
  if (!hostname) return false;
  return LOOPBACK_HOSTS.has(hostname);
}

function printHttpBanner(host: string, port: number): void {
  const quiet = process.env.FORGETRAIL_QUIET;
  if (quiet === "1" || quiet === "true") return;

  const displayHost = host === "::1" ? "[::1]" : host;
  const mcpUrl = `http://${displayHost}:${port}/mcp`;
  const sseUrl = `http://${displayHost}:${port}/sse`;
  const lines = [
    "",
    `[ForgeTrail MCP] Streamable HTTP listening on ${host}:${port}.`,
    `  TrueForge / remote MCP URL: ${mcpUrl}`,
    `  Legacy SSE URL: ${sseUrl}`,
    `  forgetrail-mcp version: ${pkgVersion}`,
    `  FORGETRAIL_ROOT=${FORGETRAIL_ROOT}`,
    ...(CONTENT_FOUND ? [] : ["", `  WARNING: no ForgeTrail content at that path. ${MISSING_CONTENT_HELP}`]),
    "",
    "The listener binds to localhost by default. A TrueForge instance on another machine cannot reach this URL.",
    "Keep this process off the public internet: local TrueForge has no login by default, and this server has no auth.",
    "Suppress this banner: FORGETRAIL_QUIET=1",
    "",
  ];
  console.error(lines.join("\n"));
}

export async function startHttpServer(options: HttpListenOptions): Promise<{
  host: string;
  port: number;
  close: () => Promise<void>;
}> {
  const transports = new Map<string, SessionTransport>();

  const httpServer = createServer(async (req, res) => {
    try {
      if (!hostAllowed(req, options.host)) {
        sendJsonRpcError(res, 403, "Forbidden: invalid Host header");
        return;
      }

      const path = requestPath(req);
      const method = (req.method ?? "GET").toUpperCase();

      if (path === "/health" && method === "GET") {
        sendJson(res, 200, {
          ok: true,
          transport: "http",
          version: pkgVersion,
          forgetrailRoot: FORGETRAIL_ROOT,
          contentFound: CONTENT_FOUND,
        });
        return;
      }

      if (path === "/mcp") {
        await handleStreamableHttp(req, res, transports);
        return;
      }

      if (path === "/sse" && method === "GET") {
        await handleSseConnect(req, res, transports);
        return;
      }

      if (path === "/messages" && method === "POST") {
        await handleSseMessage(req, res, transports);
        return;
      }

      sendJson(res, 404, { error: "Not found" });
    } catch (error) {
      console.error("[ForgeTrail MCP] HTTP handler error:", error);
      sendJsonRpcError(res, 500, "Internal server error");
    }
  });

  await new Promise<void>((resolve, reject) => {
    httpServer.once("error", reject);
    httpServer.listen(options.port, options.host, () => {
      httpServer.off("error", reject);
      resolve();
    });
  });

  const address = httpServer.address();
  const port = typeof address === "object" && address ? address.port : options.port;
  printHttpBanner(options.host, port);

  const close = async () => {
    for (const transport of transports.values()) {
      try {
        await transport.close();
      } catch {
        /* ignore */
      }
    }
    transports.clear();
    await new Promise<void>((resolve, reject) => {
      httpServer.close((err) => (err ? reject(err) : resolve()));
    });
  };

  const shutdown = () => {
    void close().finally(() => process.exit(0));
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);

  return { host: options.host, port, close };
}

async function handleStreamableHttp(
  req: IncomingMessage,
  res: ServerResponse,
  transports: Map<string, SessionTransport>
): Promise<void> {
  const method = (req.method ?? "GET").toUpperCase();
  if (method !== "GET" && method !== "POST" && method !== "DELETE") {
    sendJsonRpcError(res, 405, "Method not allowed");
    return;
  }

  const sessionHeader = req.headers["mcp-session-id"];
  const sessionId = Array.isArray(sessionHeader) ? sessionHeader[0] : sessionHeader;
  let parsedBody: unknown;
  if (method === "POST") {
    try {
      parsedBody = await readJsonBody(req);
    } catch {
      sendJsonRpcError(res, 400, "Parse error: invalid JSON");
      return;
    }
  }

  let transport: StreamableHTTPServerTransport | undefined;
  if (sessionId) {
    const existing = transports.get(sessionId);
    if (existing instanceof StreamableHTTPServerTransport) {
      transport = existing;
    } else if (existing) {
      sendJsonRpcError(res, 400, "Bad Request: session uses a different transport protocol");
      return;
    } else {
      sendJsonRpcError(res, 404, "Session not found");
      return;
    }
  } else if (method === "POST" && isInitializeRequest(parsedBody)) {
    transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: () => randomUUID(),
      onsessioninitialized: (sid) => {
        transports.set(sid, transport!);
      },
    });
    transport.onclose = () => {
      const sid = transport?.sessionId;
      if (sid) transports.delete(sid);
    };
    const server = createForgetrailServer();
    await server.connect(transport);
  } else {
    sendJsonRpcError(res, 400, "Bad Request: No valid session ID provided");
    return;
  }

  await transport.handleRequest(req, res, parsedBody);
}

async function handleSseConnect(
  _req: IncomingMessage,
  res: ServerResponse,
  transports: Map<string, SessionTransport>
): Promise<void> {
  const transport = new SSEServerTransport("/messages", res);
  transports.set(transport.sessionId, transport);
  transport.onclose = () => {
    transports.delete(transport.sessionId);
  };
  const server = createForgetrailServer();
  await server.connect(transport);
}

async function handleSseMessage(
  req: IncomingMessage,
  res: ServerResponse,
  transports: Map<string, SessionTransport>
): Promise<void> {
  const url = new URL(req.url ?? "/", "http://127.0.0.1");
  const sessionId = url.searchParams.get("sessionId") ?? undefined;
  const existing = sessionId ? transports.get(sessionId) : undefined;
  if (!(existing instanceof SSEServerTransport)) {
    sendJsonRpcError(res, 400, "No SSE transport found for sessionId");
    return;
  }

  let parsedBody: unknown;
  try {
    parsedBody = await readJsonBody(req);
  } catch {
    sendJsonRpcError(res, 400, "Parse error: invalid JSON");
    return;
  }
  await existing.handlePostMessage(req, res, parsedBody);
}

export type TransportMode = "stdio" | "http";

export interface ServerOptions {
  transport: TransportMode;
  host: string;
  port: number;
  help: boolean;
}

export const DEFAULT_HTTP_HOST = "127.0.0.1";
export const DEFAULT_HTTP_PORT = 8787;

function readFlagValue(argv: string[], index: number, flag: string): string {
  const value = argv[index + 1];
  if (!value || value.startsWith("-")) {
    throw new Error(`${flag} requires a value`);
  }
  return value;
}

function parsePort(raw: string): number {
  const port = Number(raw);
  if (!Number.isInteger(port) || port < 0 || port > 65535) {
    throw new Error(`Invalid port: ${raw}`);
  }
  return port;
}

/** Parse CLI flags and env. Stdio stays the default so existing Cursor and Claude configs keep working. */
export function parseServerOptions(
  argv: string[] = process.argv.slice(2),
  env: NodeJS.ProcessEnv = process.env
): ServerOptions {
  let transport: TransportMode = env.FORGETRAIL_MCP_TRANSPORT === "http" ? "http" : "stdio";
  let host = env.FORGETRAIL_MCP_HOST?.trim() || DEFAULT_HTTP_HOST;
  let port = env.FORGETRAIL_MCP_PORT ? parsePort(env.FORGETRAIL_MCP_PORT) : DEFAULT_HTTP_PORT;
  let help = false;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--help" || arg === "-h") {
      help = true;
    } else if (arg === "--http") {
      transport = "http";
    } else if (arg === "--stdio") {
      transport = "stdio";
    } else if (arg === "--host") {
      host = readFlagValue(argv, i, "--host");
      i += 1;
    } else if (arg.startsWith("--host=")) {
      host = arg.slice("--host=".length);
    } else if (arg === "--port") {
      port = parsePort(readFlagValue(argv, i, "--port"));
      i += 1;
    } else if (arg.startsWith("--port=")) {
      port = parsePort(arg.slice("--port=".length));
    }
  }

  if (!host) {
    throw new Error("HTTP host must not be empty");
  }

  return { transport, host, port, help };
}

export function helpText(): string {
  return [
    "ForgeTrail MCP server",
    "",
    "Default transport is stdio (JSON-RPC on stdout), which Cursor and Claude start themselves.",
    "",
    "Usage:",
    "  forgetrail-mcp                 Start on stdio",
    "  forgetrail-mcp --http          Start Streamable HTTP on 127.0.0.1:8787",
    "  forgetrail-mcp --http --host 127.0.0.1 --port 8787",
    "",
    "HTTP environment:",
    "  FORGETRAIL_MCP_TRANSPORT=http",
    "  FORGETRAIL_MCP_HOST=127.0.0.1",
    "  FORGETRAIL_MCP_PORT=8787",
    "",
    "TrueForge URL (same machine): http://127.0.0.1:8787/mcp",
  ].join("\n");
}

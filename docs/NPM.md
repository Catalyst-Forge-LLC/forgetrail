# Publishing ForgeTrail to npm

You run `pnpm publish`. The gate does not log in or publish.

**Name hold (any new unscoped package):** do not publish the app repo. Prepare `0.0.0` in a throwaway folder (`package.json` + one-line README, description `Name hold.`, no homepage). **You** run `npm publish`. Agents never publish. Rule: `content/cursor-rules/npm-name-hold.mdc`. First real release bumps.

---

Two public unscoped packages:

| Package | Working tree | Registry snapshot (2026-12-03) | Package root |
| --- | --- | --- | --- |
| `forgetrail` | 0.5.22, prepared locally | 0.5.21 | repo root |
| `forgetrail-mcp` | 0.4.4 | 0.4.4 | `mcp-server/` |

These are installer and MCP channels, not application runtime dependencies. Registry versions were read from each package's `/latest` metadata on the date above; recheck before releasing. The CLI update includes Lite v2.3.0 and the operations/catch-up guidance. It is not published by this work.

The published MCP 0.4.4 declares `forgetrail: ^0.5.2`; the local MCP manifest/lockfile uses `^0.5.21`. This is real package metadata drift, not a missing registry release. Compatible fresh installs may resolve newer content, while an existing lockfile can retain older guidance. Verify the resolved content package; a matching MCP version is not proof its methodology is current.

The MCP discovers `docs/*.md` dynamically, so the new OPERATIONS template requires no new tool implementation. Publish CLI 0.5.22 first. If releasing an MCP dependency-floor update, then run `pnpm add "forgetrail@^0.5.22"` from `mcp-server/`, increment its own version above 0.4.4, build and verify the packed server. Do not republish the existing MCP version or claim the unpublished CLI is available.

Use `pnpm run pack:check` to verify the CLI payload and build the MCP. It does not publish. Record installed content resolution separately from source, registry and deployed-site state.

---

## Once (this machine)

```bash
pnpm login
pnpm whoami
```

Use an npm account that can publish **unscoped** public packages.

---

## Publish the prepared content release

From the repo root, on `main`, **clean working tree** (pnpm refuses `publish` if git is dirty). Push first if you want the published tarball to match GitHub.

```bash
# 1. Gate (rebuilds mcp-server/dist)
pnpm run pack:check

# 2. CLI + methodology
pnpm publish --dry-run --access public
pnpm publish --access public

# Stop here for this content-only release. MCP 0.4.4 is already published.
```

For a later MCP release, first publish the required content version, update the dependency and lockfile, bump the MCP package version, and run its build/package checks. Only then publish from inside `mcp-server/`; never attempt to republish 0.4.4.

`prepublishOnly` on the root re-runs the pack check. It refuses `private: true` and a tarball that includes `site/` or `specs/`.

The `Debugger listening` line on MCP `prepack` is Cursor attaching to a one-line `node -e`. It is harmless. Do not let it rewrite the publish command.

---

## After publish (verify)

```bash
# Prefer pnpm dlx. npm 12 `npx forgetrail --help` on Windows failed to spawn the bin.
pnpm dlx forgetrail@<version> --help
pnpm dlx forgetrail@<version> install --lite --dry-run

# MCP starts and reads content from its forgetrail dependency. ping should not say "content missing".
pnpm dlx forgetrail-mcp@<version>
```

Optional Cursor MCP (content from a `forgetrail` install, or set the path):

```json
{
  "mcpServers": {
    "forgetrail": {
      "command": "npx",
      "args": ["-y", "forgetrail-mcp"],
      "env": {
        "FORGETRAIL_ROOT": "/path/to/node_modules/forgetrail"
      }
    }
  }
}
```

If `forgetrail` is installed in the same tree, `forgetrail-mcp` finds `WORKFLOW.md` without `FORGETRAIL_ROOT`.

Registry pages to confirm:

- https://www.npmjs.com/package/forgetrail
- https://www.npmjs.com/package/forgetrail-mcp

---

## Later releases

1. Bump `version` in `package.json` and/or `mcp-server/package.json` (independent versions are OK).
2. Repeat the three publish blocks above.
3. GitHub `main` stays canonical. npm versions are snapshots.

---

## Do not publish

- `site/` (FilePress marketing app)
- `specs/` (methodology-repo meta-specs)
- `.cursor/`

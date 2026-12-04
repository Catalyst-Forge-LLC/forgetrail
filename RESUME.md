# Resume ForgeTrail (this repo)

This repository is the methodology product, CLI, MCP and templates. Start with this file and root TODO.md. INITIAL_PROMPT.md, CONTINUATION_PROMPT.md and docs/[App Name] files are consumer templates, not instructions to bootstrap this repository.

## Current work (2026-12-04)

The EF catch-up covers 367 commits from 2026-07-01 through `a47ba2b6`. Its journal stops at 2026-05-19, so Git/specs/current code supply the later evidence. See [the audit and coverage record](specs/completed/ef-propagation-2026-12-03.md) for findings, propagation destinations and verification status.

CLI 0.5.22 and Lite v2.3.0 are prepared locally with operations, billing isolation, safe retry, durable-state and mobile recovery guidance. The new optional [OPERATIONS template](docs/OPERATIONS.md) is discoverable through getTemplate. 13 existing tests, the package gate and live MCP retrieval passed; evidence and limits are recorded in the audit.

Dashboard implementation lessons now extend the existing operations, dashboard and verification templates: independent sub-feed availability, cohort uncertainty, bounded pagination/cache age, temporal coverage and explicit AI/export projection. See the audit's [December 4 addendum](specs/completed/ef-propagation-2026-12-03.md#dashboard-implementation-follow-through-2026-12-04). The source is EF dashboard commit `ddeff10b`, verified locally on December 4. This follow-through is complete locally; production deployment and package publication remain separate operator steps.

Registry checked 2026-12-03: `forgetrail@0.5.21`, `forgetrail-mcp@0.4.4`. Local MCP is also 0.4.4 but has a newer content dependency floor than the published metadata. See [NPM.md](docs/NPM.md) for the release order and installed-content distinction. No publication or deployment is implied.

## Product and locations

Product: ForgeTrail, https://forgetrail.dev. Tagline: Forge the path. Keep the trail. GitHub: Catalyst-Forge-LLC/forgetrail. Copy guide: docs/FORGETRAIL_RENAME.md.

Canonical content is `content/`; the marketing site is `site/`. Preview: `pnpm site:dev`. Build: `pnpm site:build`. Ship is an external deployment and requires authorization. Application project records live in `appledger/`; this methodology repository uses root TODO.md, specs and update-log.md.

## Preserve

- Do not restart the ForgeKit rename or treat historical names as current API names.
- Do not create a sibling marketing-site folder or add ForgeTrail as an app runtime dependency.
- Keep the verified LocalHelm release-target contract and FilePress root-to-site Ship delegation.
- Preserve open companion/suite follow-ups in TODO.md; do not mark proposed work shipped.
- Commit completed batches; the operator handles pushes and publication unless explicitly requested.

# Exec Foundry catch-up and ForgeTrail freshness audit

**Date:** 2026-12-03  
**Status:** Completed locally; not published or deployed  
**Source checkpoint:** Exec Foundry `a47ba2b6`  
**ForgeTrail baseline:** `a4a9c6f` (2026-11-11)

## Scope and evidence

The requested order is to bring ForgeTrail current before building EF's consolidated admin dashboard. This pass reviews reusable practices and feature shapes, not a transplant of EF branding, account data, domain taxonomies or its application runtime.

Reviewed all 367 EF commit subjects from 2026-07-01 through the source checkpoint: July 118, August 29, September 131, October 66, November 7, December 16. Followed the substantive families into current specs and representative implementation. This is a family-level propagation audit, not a claim to have line-reviewed every diff or verified production behavior.

The EF product journal stops at 2026-05-19. A journal-only 'last 10–14 days' sweep would have missed this entire period. ForgeTrail already contained narrow July security and August positioning propagations, but those do not establish coverage of subsequent application changes. The old update log's latest entry was October 6; its date could not safely serve as an EF checkpoint.

Read the existing ForgeTrail templates before adding guidance. SSRF defenses, provider prompt guards, single-scroll panel structure, generic transactional mail, imports, exports and contextual assistants already had useful homes. The missing material was primarily operational evidence, recovery, durable state, accounting boundaries and shipping-state accuracy.

## Coverage and disposition

| EF change family / evidence | Previous coverage | This pass |
|---|---|---|
| Production status and integration diagnostics (`ed0f7288`, `systemStatus.ts`) | Local service checks; no cohesive production contract | New OPERATIONS template; TECHNICAL_REFERENCE feature home; Lite §7.3; health and deployment guidance |
| Send-only Resend key diagnostics (`1f554943`) | Generic email integration | Separate permission-limited checks, invalid credentials, send acceptance and delivery; prohibit side-effectful passive checks |
| PostHog proxy/CSP failure (`b031ad77`) | Analytics integration basics | DNS/TLS/script/ingestion/query chain, authoritative metric sources, outage gaps and stale/unknown states |
| Signup notifications and attribution (`04abcb8a`) | Transactional email | Signup feature home, bounded attribution, From/Reply-To, privacy and idempotency scenarios |
| Scheduled trial emails (`cronAuth.ts`, lifecycle route) | Scheduling fundamentals | Scheduler heartbeat versus configured secret; last attempt/success and multi-instance coordination |
| Stripe per-user sandbox (`87c90632`, `stripeConfig.ts`) | General billing | Full environment boundary, independent IDs/secrets/webhooks, verified event mode and test side effects |
| Missing customer and payment failure (`a47ba2b6`) | General errors | Preserve provider associations, explicit actionable errors and safe recovery; never silently overwrite history |
| Durable onboarding (`b471ac19`, `a4c93842`) | Basic onboarding and saved feedback | Acknowledged saves, resume across devices, stale callback guards, durable versus ephemeral state |
| Mobile first paint and onboarding footer (`3e2313f0`) | Single-scroll flex shell | First-frame breakpoints, reachable bottom content, short-height/mobile checks and gentle desktop guidance |
| Failed import card delete (`1b2169d4`) | Layered import and retry | Recovery at the point of failure; confirmation and clear partial-record lifecycle |
| Request lifetime and metered generation specs | Generic async/LLM patterns | Stable operation identity, uncertain outcomes, retries, reservations and terminal accounting |
| Background work and late-response protection | Generic progress UI | Persistent operation state and callbacks fenced to the entity/request that started them |
| Change Ledger and rebase (`f321cb2a`, `2dc91ef9`, `0f615ac0`) | Generic generated outputs | Reviewable edit provenance, source versions, conflict handling, undo and export continuity |
| Accepted Public Work (`2298b807`, `e1ec169a`) | Multi-lens content | Accepted evidence versus proposed/generated content; provenance and bounded source ingestion |
| Review Pack PDF and ZIP progress (`613b5a00`, `e3fba9f5`) | Export basics | Manifest, partial success, actual download accounting and progress; no unsupported parity claims |
| Interview time zones (`9d46e443`) | Calendar basics | Explicit zone conversion, DST ambiguity, round-trip editing and concurrent update checks |
| Preference learning and lifecycle closeout | Generic settings | Intentional feedback versus inferred outcomes; durable preference provenance and correction |
| Plan gates and Prospect Engine control (`1d58dc05`, `5465654e`) | Authorization and feature gates | Billing/usage state distinguished from UI permission; operator control and source contracts |
| SSRF, filtering and prompt injection | Strong July propagation | Retained existing guidance; reinforced helper plus call-site verification, not duplicate policy |
| Brand/theme and user-facing content | Strong August propagation | Retained positioning rules; added commercial truth and capability/allowance consistency |
| Launch/deployment and rolling slots | Existing deployment template | Build/runtime env boundaries, DNS inventory, serialized maintenance and verified runtime evidence |
| EF scoring rubrics, role taxonomies, bespoke document language | Domain-specific | Deliberately not copied; generalized evidence/review shapes only |
| Proposed calibration and future capabilities | Specs may precede implementation | Must remain proposals; no claim of shipped or production-verified behavior |

## ForgeTrail's own drift repaired

- RESUME and NPM guidance were anchored to August/September state. They now distinguish repository versions, registry metadata, installed content and publication status.
- Registry checked read-only on December 3: `forgetrail@0.5.21` and `forgetrail-mcp@0.4.4`. Published MCP metadata depends on `forgetrail ^0.5.2`; the local MCP manifest uses `^0.5.21`. Matching wrapper versions do not prove matching content in an existing lockfile.
- Prepared CLI content release 0.5.22 and Lite v2.3.0. No registry publication, push or site deployment performed.
- Lite now contains the minimum operations/recovery contract so Lite-only projects do not depend on opening full templates. All three Lite version markers and the existing cutover test are synchronized.
- Propagation now records source-specific revision bounds, detects journal staleness and classifies feature families. Root `content/` and AppLedger replace active instructions pointing at retired paths/tracking. Legacy records remain historical evidence, not a new writable contract.
- INITIAL_PROMPT no longer turns an authorized scripted setup into a mandatory manual terminal task.
- README, WORKFLOW, template discovery, spec index and backlog point at the new optional operations guidance. It is introduced when operating a live product, not imposed as greenfield boilerplate.
- EF's own propagation prompt and prompt index are refreshed in its repository so the next pass uses this contract.

## Verification

- `node --test scripts/tracking-cutover.test.mjs`: 13/13 pass. The existing Lite version assertion was updated to v2.3.0.
- `pnpm run pack:check`: pass for forgetrail 0.5.22; MCP TypeScript build passes. No publication.
- Real local MCP client: template list contains OPERATIONS; full and shell retrieval succeed; getForgeTrailLite returns v2.3.0; searchLessons returns permission-related guidance. An initial verification call used `keyword` instead of the declared `query` argument; the corrected call passed without changing server behavior.
- Diff review preserves existing per-line endings; new local documentation links are checked against their target files. The package gate emits an existing Node shell-option deprecation warning; it does not block packing.
- These checks establish local distribution and retrieval, not production service health or registry freshness after this pass.

## Limits and next checkpoint

This pass does not repair or claim to regenerate EF's historical product journal. Git and the revision above are the reliable checkpoint. Dashboard implementation lessons from EF commit `ddeff10b` are recorded below. Production verification remains a separate checkpoint.

Existing companion-tool and suite-cohesion P2 follow-ups remain open in their specs. This pass does not mark them complete. External API credentials, deployed cron execution, delivery, billing and analytics ingestion require evidence from the running product; templates cannot establish those facts. Publication and site deployment remain separate operator actions.

## Dashboard implementation follow-through (2026-12-04)

**Source:** EF dashboard commit `ddeff10b`, completed and verified locally on 2026-12-04; no production deployment is implied. **ForgeTrail prerequisite:** `6376641`. This addendum captures verified implementation findings without reopening or duplicating the 367-commit audit above.

| Finding observed during implementation | Propagation destination |
| --- | --- |
| A source summary can succeed while a detail feed fails; empty arrays otherwise imply zero | OPERATIONS partial-feed contract; TECHNICAL_REFERENCE dashboard home; TEST_PLAN independent-feed scenario |
| Missing internal exclusions can overcount traffic; provider caps may precede product filtering | OPERATIONS metric dictionary and partial empty-state guidance; TEST_PLAN cohort/cap fixtures |
| Changing the final page size shifts page-number offsets; duplicate/moving rows need partial coverage | OPERATIONS bounded-read rules; TEST_PLAN non-round cap and interrupted pagination |
| A fresh cache TTL could extend stale data beyond its promised maximum age | OPERATIONS observation-based expiry clamp and client/server deadline contract; TEST_PLAN boundary case |
| Top-event lists omit rare failures/freshest events; UTC, heartbeat and retained-state windows differ | OPERATIONS dedicated evidence reads and temporal/retention definitions; TEST_PLAN boundary checks |
| Removing known PII after object spreads leaks future nested fields into AI/export | OPERATIONS explicit aggregate projection; TECHNICAL_REFERENCE endpoint contract; TEST_PLAN unexpected-field fixture |
| Signed-in authorization must precede providers/cache; process-local limits do not span deployment slots | OPERATIONS agent access and process scope; TEST_PLAN unauthorized-read and multi-process checks |
| PostHog rejected the upstream two-argument toDate signature; explicit timezone conversion inside the supported one-argument call passed | OPERATIONS dialect verification; TEST_PLAN exact provider read scenario |

Source validation at this checkpoint: EF's ignored `temp/dashboard-sources-fixtures.mjs` passed 212 synthetic assertions covering UTC/cohorts, PB pagination, PostHog normalization/partial failures, Stripe mapping/currency/time isolation, cache age/scope and admin authorization. Focused ESLint passed for the six owned adapters/API files. These synthetic checks establish local contract behavior and do not establish production delivery. A separate parent-agent read-only check found the PostHog daily-query dialect mismatch; the corrected exact query returned HTTP 200. Stripe Charges and Subscriptions reads also succeeded. These observations do not establish browser event ingestion, payment execution or webhook delivery. The full EF `pnpm verify` passed, alongside 38 local HTTP checks, 17 aggregate/privacy boundary cases and desktop/mobile/keyboard browser inspection. The corrected full PostHog adapter and live Stripe reporting reads returned ready. Browser download confirmation was interrupted; export HTTP and cancellation checks passed. Exact evidence and limits are in EF's `specs/completed/admin-dashboard.md` at the source revision above.

ForgeTrail verification: 13/13 existing installation/tracking tests passed; `pnpm run pack:check` passed for CLI 0.5.22 and MCP 0.4.4 including the MCP TypeScript build. New local links and anchors resolve; unchanged lines retain their exact mixed endings. Whitespace verification uses `git -c core.whitespace=blank-at-eol,blank-at-eof,space-before-tab,cr-at-eol diff --check` because the repository already mixes CRLF and LF. The package gate retains its existing Node shell-option deprecation warning. Lite's existing minimum contract remains unchanged; this detail extends its optional full-method feature homes within the already prepared, unpublished CLI content version. No publication, deployment or new registry claim is made.

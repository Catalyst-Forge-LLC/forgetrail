# [App Name]: Operations and Measurement

[Adopt when a product has live users, scheduled work, billing, or external services. Keep operational facts here; DEPLOYMENT owns installation and rollout. Fill only the sections the app actually supports.]

## Operator questions

- Is the product working for users now? Which dependency or workflow needs attention?
- Are people arriving, signing up, reaching value, returning, and paying?
- Which operations fail, stall, cost too much, or consume allowances unexpectedly?
- What changed, what evidence supports that conclusion, and what is the next safe action?

## Service inventory

| Service / capability | Owner / environment | Config names, never values | Check / required permission | What success proves | Side effects / cost | Recovery |
| --- | --- | --- | --- | --- | --- | --- |
| [database] | [production] | [URL, credential names] | [bounded read] | [read availability, not backups] | [none] | [runbook] |
| [app mail / auth mail] | [separate send paths] | [sender, reply-to, key names] | [capability-compatible request] | [authorization / accepted send / delivery, separately] | [send only on explicit action] | [provider link] |
| [analytics] | [ingest + query project] | [public host, private query key] | [DNS/TLS, browser asset, event arrival, read API] | [each checked layer] | [synthetic events labeled and excluded] | [runbook] |
| [billing] | [live / test] | [keys, prices, webhook secrets] | [read-only price/account check] | [API works; webhook delivery separately] | [no purchase during health refresh] | [runbook] |
| [worker / scheduled job] | [host + schedule zone] | [endpoint, secret name] | [last completed execution] | [fresh successful work] | [probe separate from job execution] | [runbook] |

> 💡 **Lesson learned:** A credential can authorize the product's capability without authorizing an administrative listing endpoint. A sending-only mail key denied by a domain-list API is not proof that sending is broken. Distinguish invalid credentials, insufficient probe permission, missing configuration, provider failure, rate limiting, and an unverified capability. Keep least privilege; do not require a broader key just to make a badge green.

## Health contract

Every check returns a stable ID, state, plain-language summary, checked-at time, duration, evidence level, and a next action when needed. Recommended states: healthy, degraded, failing, unconfigured, unverified, stale. Unconfigured optional services need not make the whole product red. Unknown must never become healthy or numeric zero.

Track separately: configuration present; service reachable; credentials authorized for the intended action; a real operation accepted; downstream delivery completed. An HTTP 200 alone proves none of the later layers. A server probe does not exercise browser CSP, consent, blockers, or the deployed frontend configuration.

Set explicit timeouts, bounded concurrency, response limits, cache TTLs, and refresh throttles. Return partial results when one service fails. Retain the last successful sample with its age rather than replacing it with zero. Report a provider outage even when the analytics provider used for error reporting is unavailable; retain a local/server log path.

> 🔧 **Guidance:** Keep periodic checks read-only and inexpensive. Put email sends, model completions, queue retries, and other real operations behind labeled actions that disclose their effect. Tests belong to a named test identity/environment. Preserve response categories without returning keys, headers, private payloads, or raw provider errors.

## Metric dictionary and source authority

| Metric | Definition / unit | Authoritative source | Window / timezone | Exclusions | Freshness / completeness | Drilldown |
| --- | --- | --- | --- | --- | --- | --- |
| [visitors] | [distinct analytics identity, not verified humans] | [analytics project] | [start inclusive, end exclusive] | [internal, test, known bots] | [observed / missing interval] | [matching events] |
| [signups / paid accounts] | [account creation / qualifying subscription] | [app DB / billing provider] | [same window] | [admin, archived, test] | [snapshot time] | [filtered users / subscriptions] |
| [usage / costs] | [operations, tokens, currency; separate] | [usage ledger / provider billing] | [same window] | [failed/refunded accounting rule] | [exact / estimate / unavailable] | [feature and operation] |

Do not add different providers' visitor counts. Do not treat current board stages as historical conversion or summed referrer rows as globally distinct people. Define denominators, identity merging, attribution windows, currency, and partial periods before drawing trend arrows. Compare equal-length completed windows; say when today's interval is incomplete. When the earlier value is zero, show the absolute change rather than an infinite percentage.

Separate live customer activity from admin, demo, sandbox, and synthetic probes by explicit server-owned classifications. A billing sandbox may still incur real AI and email costs. Respect analytics opt-out and retention policy; a consolidated dashboard must not silently expand collection.

## Freshness and evidence gaps

Record source, observed-at time, retrieved-at time, window, and coverage with each dataset. Distinguish zero activity from no data, missing credentials, insufficient permission, timeout, and known collection outages. Never reconstruct missing historic product events from raw CDN requests. IP geography, edge data-center geography, browser user agent, and confirmed human activity are different evidence.

After DNS changes verify the full chain: hostname and CNAME target, provider-required proxy mode, TLS, SDK assets, browser CSP, event ingestion, query API, and a real browser visit. A valid existing certificate may coexist with a pending replacement certificate; retain the unresolved provisioning warning.

## Scheduled work

Document schedule, timezone, scheduler host, endpoint, shared-secret header, execution budget, overlap policy, and owner. Separate a no-side-effect authentication ping from the real job. Store last start, last success, processed / skipped / failed counts and duration; an empty successful run is still a heartbeat. Alert when completion is late relative to the declared schedule and grace period.

> 💡 **Lesson learned:** A configured shared secret and a reachable endpoint do not establish that a scheduler exists or has run. Report schedule verification separately. Deduplicate sends/work by recipient and lifecycle event; failed attempts must remain recoverable. Multi-instance jobs need shared coordination, not only a process-local flag.

## Email and signup attribution

Document auth emails separately from app-owned welcome, trial, billing, and operator notifications. Test From and Reply-To independently, then provider acceptance and inbox delivery separately. Record provider IDs, purpose and status without full message bodies. Keep bounce/complaint handling and retry/idempotency rules explicit.

Capture first-touch / signup-touch attribution only under the product's stated privacy rules. Allowlist campaign fields and sanitize referral URLs; strip query secrets and fragments, cap lengths, escape output, and label missing attribution unknown. A browser referrer can be absent or spoofed. Operator signup notifications should not block account creation or expose more personal data than needed.

## Billing and metered-work runbooks

- Define the live/test key, price, customer, subscription, webhook, cache and dashboard-link boundary together. A missing test value must not fall back to live.
- Verify webhook signature and environment before any write. Deduplicate successful processing; define recovery for failed claims and out-of-order delivery.
- A checkout return URL is not payment proof. Confirm the returned session/subscription belongs to the current account and reconcile pending fulfillment.
- Old customer IDs may belong to a different environment. Explain the mismatch and offer an audited repair path; do not overwrite links or infer identity from email alone.
- A timeout after metered work started is an uncertain result. Reconcile the operation before retrying; use durable idempotency and shared quota reservations where multiple processes can execute.

## Incident workflow and agent access

[Incident owner, severity, acknowledge/resolve actions, retention, escalation channel, and provider links.]

Group related symptoms without hiding individual evidence. Distinguish acknowledged from resolved. Show the condition, first/last occurrence, affected capability, evidence and recovery path. Preserve an audit trail for operator mutations.

Provide documented, authenticated structured read endpoints using the same metric definitions as the UI. Use stable IDs, typed states, bounded filters, timestamps and pagination so agents can inspect reliably. Never accept arbitrary SQL, URLs, or provider credentials from a dashboard request. Separate read access from action permissions; audit writes and retain normal confirmation requirements for destructive or chargeable actions.

## Optional AI briefing

[Provider/model configuration, input allowlist, invocation mode, budget, retention and opt-out.]

An AI summary explains a supplied snapshot; it is not the source of metric truth. Show the snapshot time, cite metric/check IDs, and distinguish observation from inference. Treat event names, referral text and provider messages as untrusted data. Keep secrets and personal records out by default. Provide deterministic fallback when AI is absent or fails. Do not silently execute remediation from a generated recommendation.

## Verification record

| Date | Environment / version | Scenario | Evidence | Result / limits |
| --- | --- | --- | --- | --- |
| [date] | [build] | [normal, missing, denied, stale, partial, outage] | [command / fixture / screenshot] | [observed result] |

A local fixture proves presentation and contract behavior, not live provider connectivity. Record production verification separately from code completion, deployment and publication.

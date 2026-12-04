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

### Partial feeds and bounded reads

A source can have working headline totals and failed detail queries. Track availability per feed (for example, payments versus subscriptions, or traffic totals versus failures). Carry that state through the UI, agent JSON and AI input: unavailable values are `null` or explicitly unavailable, while a successful empty result may be `0` or `[]`. Put partial/stale labels beside headline values. Under partial coverage, say "No matching records in the rows read; complete totals are unknown," not "No activity."

- Keep page size constant with page-number APIs. With a 600-row cap and 500-row pages, fetch page two at 500 and retain only 100; shrinking it to 100 changes the offset. Deduplicate repeated records and report concurrent record changes or deadline-truncated pages as incomplete.
- Record whether a cap applies before or after account/cohort filtering. An account-wide provider scan can hit its cap before reaching any of the product's records.
- Query latest evidence and matching failures independently of a top-events list. Rare failures and the newest event can fall outside the most frequent categories.
- Verify the exact bounded query against the provider's dialect when read access is available. A listed SQL function need not accept its upstream database's full signature; mocked responses cannot establish query compatibility. Record real read evidence separately from synthetic coverage.
- Key caches and in-flight sharing by source, dataset/tenant, window and cohort. Clamp stale expiry to `min(next cache expiry, last successful observation + maximum stale age)`; failed refreshes must not advance the observation time. Client timeouts must allow the server's complete read budget plus response overhead.
- State which caches, concurrency controls and rate limits are per process. Two deployment slots do not share these limits or history; use shared coordination when a global guarantee is required.

## Metric dictionary and source authority

| Metric | Definition / unit | Authoritative source | Window / timezone | Exclusions | Freshness / completeness | Drilldown |
| --- | --- | --- | --- | --- | --- | --- |
| [visitors] | [distinct analytics identity, not verified humans] | [analytics project] | [start inclusive, end exclusive] | [internal, test, known bots] | [observed / missing interval] | [matching events] |
| [signups / paid accounts] | [account creation / qualifying subscription] | [app DB / billing provider] | [same window] | [admin, archived, test] | [snapshot time] | [filtered users / subscriptions] |
| [usage / costs] | [operations, tokens, currency; separate] | [usage ledger / provider billing] | [same window] | [failed/refunded accounting rule] | [exact / estimate / unavailable] | [feature and operation] |

Do not add different providers' visitor counts. Do not treat current board stages as historical conversion or summed referrer rows as globally distinct people. Define denominators, identity merging, attribution windows, currency, and partial periods before drawing trend arrows. Compare equal-length half-open windows in the declared zone; label partial calendar buckets when using rolling windows. When the earlier value is zero, show the absolute change rather than an infinite percentage.

Separate live customer activity from admin, demo, sandbox, and synthetic probes by explicit server-owned classifications. A billing sandbox may still incur real AI and email costs. Respect analytics opt-out and retention policy; a consolidated dashboard must not silently expand collection.

Partial data does not always give a lower bound. Missing source rows can undercount; a failed or truncated internal-account exclusion can overcount customer traffic. Preserve explicit exclusions even when account lookup fails, label the remaining uncertainty, and apply the same caution to AI interpretations. Do not call a current-state adoption count a historical funnel, or refunds on period-created charges a refund-date ledger.

## Freshness and evidence gaps

Record source, observed-at time, retrieved-at time, window, and coverage with each dataset. Distinguish zero activity from no data, missing credentials, insufficient permission, timeout, and known collection outages. Never reconstruct missing historic product events from raw CDN requests. IP geography, edge data-center geography, browser user agent, and confirmed human activity are different evidence.

Normalize timestamps with an explicit source zone before comparing or displaying them; a zone-less UTC database timestamp must not become browser-local time. Match inclusive start/exclusive end boundaries to provider timestamp precision. Distinguish last event time, successful snapshot time and attempted refresh time. Record whether each value describes retained current state, a selected event window, or the latest retained heartbeat. Monitoring begins at instrumentation deployment; best-effort retention cleanup is not an exact deletion deadline or evidence that older activity never occurred.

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

Provide documented, authenticated structured read endpoints using the same metric definitions as the UI. Use stable IDs, typed states, bounded filters, timestamps and pagination so agents can inspect reliably. Never accept arbitrary SQL, URLs, or provider credentials from a dashboard request. Authorize the signed-in operator before starting database/provider reads or returning cached aggregates; delegation to an admin-owned record must not grant admin access. Keep successful and failed private responses non-cacheable. Separate read access from action permissions; audit writes and retain normal confirmation requirements for destructive or chargeable actions.

## Optional AI briefing

[Provider/model configuration, input allowlist, invocation mode, budget, retention and opt-out.]

An AI summary explains a supplied snapshot; it is not the source of metric truth. Show the snapshot time, cite metric/check IDs, and distinguish observation from inference. Treat event names, referral text and provider messages as untrusted data. Build the AI/export payload by explicitly projecting allowed fields, including nested rows; do not spread full source objects and then delete known personal fields. This prevents a future schema addition from silently exposing account details, URLs, payment IDs or raw provider messages. Preserve source and sub-feed availability in that projection and test with unexpected sensitive fields. Keep secrets and personal records out by default. Provide deterministic fallback when AI is absent or fails. Do not silently execute remediation from a generated recommendation.

## Verification record

| Date | Environment / version | Scenario | Evidence | Result / limits |
| --- | --- | --- | --- | --- |
| [date] | [build] | [normal, missing, denied, stale, partial, outage] | [command / fixture / screenshot] | [observed result] |

A local fixture proves presentation and contract behavior, not live provider connectivity. Record production verification separately from code completion, deployment and publication.

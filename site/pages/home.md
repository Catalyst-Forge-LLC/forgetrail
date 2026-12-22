---
title: "Build software with AI, from idea to release."
description: "ForgeTrail guides you and your coding agent from defining a project to building a working version, improving it, and preparing it to ship. Phase guidance and review checkpoints make the next step clear; AppLedger keeps the decisions, evidence, lessons, and handoffs with the project."
order: 0
---

<section class="stage" aria-label="ForgeTrail overview">
<div class="top">
<div class="copy">
<h1>Build software with AI, from idea to release.</h1>
<p class="lede">ForgeTrail guides you and your coding agent from defining a project to a working version, then improving it and getting it ready to ship. You review the work at every checkpoint.</p>
<a class="cta" href="/try">Try ForgeTrail Lite</a>
</div>
<img class="anvil" src="/art/anvil.webp" alt="" width="1139" height="910">
</div>
<div class="trail">
<div class="scroll">
<div class="way" role="group" aria-label="The seven phases" style="--heat: 233">
<svg viewBox="0 0 1440 190" aria-hidden="true">
<filter id="glow" x="-10%" y="-80%" width="120%" height="260%"><feGaussianBlur stdDeviation="9"/></filter>
<path d="M-30 92 C 90 20 190 22 290 78 S 480 168 590 112 S 770 12 890 66 S 1070 170 1180 112 S 1370 26 1480 62"/>
<path class="glow" pathLength="1000" d="M-30 92 C 90 20 190 22 290 78 S 480 168 590 112 S 770 12 890 66 S 1070 170 1180 112 S 1370 26 1480 62" filter="url(#glow)"/>
<path class="hot" pathLength="1000" d="M-30 92 C 90 20 190 22 290 78 S 480 168 590 112 S 770 12 890 66 S 1070 170 1180 112 S 1370 26 1480 62"/>
</svg>
<button type="button" style="left: 8.33%; top: 20.1%" data-heat="101" class="done" aria-pressed="false">Plan</button>
<button type="button" style="left: 22.22%; top: 49.6%" data-heat="233" class="done" aria-pressed="true">Build spine</button>
<button type="button" style="left: 36.11%; top: 71.9%" data-heat="364" aria-pressed="false">Stabilize</button>
<button type="button" style="left: 50.00%; top: 27.5%" data-heat="500" aria-pressed="false">Iterate</button>
<button type="button" style="left: 63.89%; top: 42.1%" data-heat="630" aria-pressed="false">Refine</button>
<button type="button" style="left: 77.78%; top: 70.8%" data-heat="763" aria-pressed="false">Align</button>
<button type="button" style="left: 91.67%; top: 28.4%" data-heat="898" aria-pressed="false">Harden</button>
</div>
</div>
<div class="phase" aria-live="polite">
<div hidden><h2>Plan</h2><p>Agree a short brief: what the first version does, where it keeps data, and what a successful run must do. You approve it before anything is built.</p></div>
<div><h2>Build spine</h2><p>Wire the main job end to end into a version you can run, with checks.</p></div>
<div hidden><h2>Stabilize</h2><p>Fix critical bugs and handle errors, so the main path is reliable.</p></div>
<div hidden><h2>Iterate</h2><p>Add features one at a time, each with tests or a manual test note.</p></div>
<div hidden><h2>Refine</h2><p>Make the code clearer, split it up, and remove what is dead.</p></div>
<div hidden><h2>Align</h2><p>Make the name, copy, and experience agree, and the README match reality.</p></div>
<div hidden><h2>Harden</h2><p>Review security and performance, set up deployment, and check the live version.</p></div>
</div>
</div>
</section>

Start with Lite. Manual use needs no Node or MCP. The agent must write the handoff and follow the approval gates.

## From idea to working software

Suppose you want **desk-stamp**, a small CLI that adds today's date to Markdown notes. ForgeTrail gives the work a sequence:

1. **Agree what to build.** The agent turns the idea into a brief: the first stamp command, files on disk, no database, and what a successful run must do. You review the choices before scaffolding.
2. **Build a complete first workflow.** The agent wires input, date stamping, file output, and checks into a runnable version. You can try the core task before adding more features.
3. **Improve and prepare it to ship.** Later phases cover stability, further features, refinement, product alignment, and release hardening. Exit criteria make unfinished work visible at each review.

The full method has seven phases: **Plan, Build spine, Stabilize, Iterate, Refine, Align, and Harden**. Lite concentrates on agreeing the project and building its first runnable workflow. Scale the process to the project; a weekend tool does not need every phase.

## Two sessions

A fictional example: **desk-stamp**, a weekend CLI that stamps today's date on markdown notes.

**Session one.** You write a short spec and paste the kickoff line. The agent drafts the Phase 1 brief, asks about the gaps, and waits. You approve it. The agent records the phase, the decision to keep everything on disk with no database, a Windows install gotcha, and a note for next time: agree the first stamp command, then scaffold.

**Session two, days later.** You open a fresh chat in the same folder and say "continue." The agent reads the ledger first. It does not reopen the database question. It asks only about the first stamp command, the last open Phase 1 item. Once you agree, it asks to move to Phase 2 and follows that phase's guidance: scaffold the app, wire the main flow end to end, and add a passing `verify` script.

## What the agent writes

The record is `appledger/` in your project: `profiles/forgetrail.yaml` for the phase, and records for decisions, lessons, and the session handoff. AppLedger holds the project record; ForgeTrail supplies the development method. A shortened excerpt from the end of session one:

```yaml
phase: plan
status: in_progress
choice: TypeScript CLI, files on disk only, no hosted store
left_off: Phase 1 brief approved. The first stamp command is not agreed.
next_steps:
  - Agree the first stamp command, then scaffold.
```

ForgeTrail instructs the agent to read that ledger, preserve approved decisions, and pause at approval gates. The agent must write the handoff. Those updates are not automatic. Optional hooks point a new session at `appledger/` and remind it to update the session record. The full example is on [Continuity](/docs/continuity).

## One system, three parts

ForgeTrail uses [AppLedger](https://appledger.dev) as its project record. ForgeTrail defines how the work proceeds; AppLedger keeps what the project is for, how it fits together, and the decisions and evidence behind it. AppLedger can also be used without ForgeTrail. Optional [xFacts](https://xfacts.dev) labels describe the resulting software for readers considering adoption.

## Start with Lite

The recommended first path is [Try](/try): write a what-not-how spec, drop in ForgeTrail Lite, and paste one kickoff line. No Node and no MCP required if you copy the Lite file by hand.

You do not have to run all seven phases. Lite is enough for a small tool. The shortest supported first task is: create `appledger/`, draft `docs/PHASE_1_BRIEF.md`, and wait for you to approve that brief before any application scaffold.

## Then the installer and MCP

| Path | Who uses it | What it is |
| --- | --- | --- |
| **Lite** | Anyone with a coding agent that reads files | One protocol file. The agent writes `appledger/`. |
| **CLI** (`forgetrail`) | People with Node.js 20+ who want files placed | Installer. Writes Lite and Cursor hooks, or the full template tree. Skips files that already exist. Does not run the agent. |
| **MCP** (`forgetrail-mcp`) | Cursor or Claude users who want tools in the IDE | Phase guidance, templates, and lessons search. The ledger still lives in the app repo. |

Do not add `forgetrail` to an app's `dependencies`. The trail is the files in your project.

Lessons shipped in Lite and in MCP search are first-party notes from Catalyst Forge production work. They are not independent adoption evidence.

Flags, the phase table, and install details live in the [docs](/docs).

Open source under [Apache License 2.0](https://github.com/Catalyst-Forge-LLC/forgetrail/blob/main/LICENSE). Built by [Catalyst Forge](https://catalystforge.com/tools/).

<script src="/trail.js" defer></script>

---
name: pr-qe
description: Tests a pull request before it merges, as the QE next to code review. Use when a change needs a risk-ranked plan run on its build through Run with AI, the Desktop Runner CLI or the repo's tests, with proof for every result. For existing cases use execute-test. For the automation tester and the test lead.
license: MIT
compatibility: Requires the Katalon True Platform MCP server for Run with AI, and git. The Desktop Runner CLI is optional.
metadata:
  version: "0.7.0"
  mcp-contract: "katalon-docs-2026-10"
---

# PR QE

Written for the automation tester and the test lead who want every pull request tested by risk, with evidence, before it merges.

Code review reads the change. This skill decides what to test, runs it on the build under review, and keeps proof. Two results matter: the bugs found, and a coverage map of which changed behaviors were proved.

Read `references/routing.md` first, then the playbook it picks, `references/scenario-selection.md` before planning, and `references/runner-handoff.md` before running anything.

## 1. Read the change

1. Find the base: the pull request's target branch, or the default branch. Read the changed files and the full diff, uncommitted changes included.
2. Record the snapshot: the head commit, plus "+ uncommitted changes" when the tree is dirty. Every result counts only for that snapshot.
3. If `.yolo-merge/runs/<short commit>/plan.json` already exists for this snapshot, read it, fill any missing behaviors or scenarios with steps 3 and 4, and show it for consent as usual. Its format is the one in `references/runner-handoff.md`.

## 2. Route the change

Collect every pull request in the change set, then classify each file with `references/routing.md`: path rules first, a decision model only for files the rules cannot settle, and the wider route when unsure. The route picks the playbook:

- Frontend: `references/playbook-frontend.md`. Render every reachable state with real components and mocked data, record it, and add a UI critique.
- Backend: `references/playbook-backend.md`. Find every caller, diff the contract, check migrations and old clients.
- Full flow: both playbooks, plus `references/playbook-full-flow.md` for the seam, version skew and journeys.
- Config only: the backend playbook for the services the config reaches, plus every default and flag state.
- Tests only: run the new tests and prove each one can fail. Docs only: no test run, with the reason in the panel.

The verdict still sets the depth inside the playbook. Before you call a difference a defect, read the history of those lines; behavior a past change chose on purpose is "needs confirmation" until the author answers.

Print the route and its reason per pull request in the plan.

## 3. Map changes to behaviors

List each changed hunk and the behaviors it can change for a user or a caller. Read past the hunk when the meaning lives elsewhere: a one-line import, template or config change can alter escaping, defaults or error types across a whole page. Tests that the diff adds are behaviors too: run them first. This list is the coverage map.

## 4. Rate risk and pick scenarios

Score each risk area from 0 to 1 and pick the depth, the hotspots and the scenarios with `references/scenario-selection.md`. Give every behavior at least one scenario from the route's playbook, or "not tested" with a reason. Write the plan file.

Show the plan and get an explicit yes before you write test files, create anything in the user's Katalon project, or start any run. The consent list is in `references/runner-handoff.md`. Writing the plan file itself needs no approval.

## 5. Run the plan

Pick where the build runs with `references/environment.md`: the team's preview, a cloud sandbox, this machine, or mocked data, and check it before the first scenario. Pick a runner per scenario with `references/runner-handoff.md`, and never block on a missing one:

1. Code scenarios: the repo's own test command.
2. Screen scenarios on a reachable build: the True Runner through the Katalon MCP (Run with AI).
3. Screen scenarios on this machine, or when the user prefers a local run: the Desktop Runner CLI, when it is installed.
4. Neither runner available: drive the app with the browser or computer use tools this session has, or mark the scenario "not tested".

Ask first, naming the target, before anything that changes shared state or sends the app outside this machine: a shared database, a staging service, a private-access tunnel, payments, emails or messages. The True Runner path runs through execute-test's Run with AI flow and its consent preview.

## 6. Grade from proof

A result without proof does not count. Every result also says what ran for real and what was mocked, and a check that could not run is "blocked" or "not tested", never a pass. Every scenario, pass or fail, needs a machine check and saved evidence, with the minimum per runner in the proof table of `references/runner-handoff.md`. Every expected result needs a source, and every check must be able to fail.

Before you call a failure a product defect, read the history of the code involved (blame, the pull request behind it, its review). Deliberate behavior is "needs confirmation", with that pull request named. Sort every failure into product defect, test defect, environment or needs confirmation. A bug is confirmed only with a full bug card and a second failing run, except a deterministic code failure, which needs one. If you wrote the change in this session, report the evidence and ask a fresh agent or a person to grade it.

## 7. Report

Print the QE panel from `references/runner-handoff.md`: bugs, scenario counts, each hotspot with its results and evidence paths, and coverage by area as proved behaviors over mapped behaviors. Print a bug card for each confirmed bug. Then give the merge call:

- Any product defect: do not merge until it is fixed and the failing scenario passes.
- Every scenario passed with proof: safe to merge on the tested snapshot.
- No product defect, but anything unstable, blocked, not tested, test defect or needs confirmation: merge with risk. Name each gap, the behavior it leaves unproved, and what would close it.

Ask before filing any defect. For a Run with AI failure, hand the bug card to analyze-failures. For a failure from the repo's tests or the Desktop Runner, file it in the repo's issue tracker when the user agrees.

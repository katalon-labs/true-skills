---
name: release-signoff
description: Builds the QE sign-off record for one Katalon True Platform release. It freezes scope, splits staging regression from production smoke, marks flag-gated items not run, maps each item to evidence, and sets GREEN, AMBER, or RED. Use when a release needs a signed record per environment. Not for the metrics ship call (release-analyze).
license: MIT
compatibility: Requires the Katalon True Platform MCP server and network access.
metadata:
  version: "0.7.0"
  mcp-contract: "katalon-docs-2026-10"
---

# Katalon Release Sign-off

This skill builds the record that QE signs for one release. `release-analyze` gives the verdict from metrics. This skill adds the frozen scope, the split per environment, the gated items, the evidence per item, and the known issues.

The skill runs nothing and writes nothing on the platform. It reads runs, results, cases, and defects, then writes the record in chat.

Clients add a prefix to tool names (Claude Code uses `mcp__<server>__<tool>`). This skill uses bare names.

## Boundary

Available through the Katalon MCP:

- Context: `list_projects`, `list_repositories`, `find_iterations`.
- Scope and cases: `find_requirements`, `find_test_cases_by_requirement`, `search`.
- Runs and results: `list_executions`, `read_execution`, `find_test_results`.
- Known issues: `fetch_defects`, `fetch_defect_metrics`.
- Gates from `release-analyze`: `fetch_requirement_metrics`, `fetch_test_stability_metrics`, `fetch_test_configuration_metrics`.
- Environments and schedules: `read_auts`, `list_schedule`, `read_schedule_detail`.

Not available:

- The state of a feature turned on per organization. Ask the user.
- The release scope from a tracker milestone. Ask for the key list.
- Posting to Confluence or Slack.
- Moving Jira or Azure DevOps tickets.
- The Release Health and Analytics pages. They live in the web UI.

Web hand check: since Release 2026-12-10, Releases opens on Requirements, grouped by Release and Sprint. Use it to eyeball the scope and the coverage gaps.

Read `references/capability-boundaries.md` when the scope is unclear.

## Inputs

- The release iteration, or a date window.
- The scope key list, pasted by the user.
- The staging and production AUT environments (`read_auts`).
- The state per environment of each gated item.
- The signer's name.

Ask for every missing value in one message. MCP is stateless: carry IDs from call to call.

## Workflow

1. Resolve the project, the repository, and the iteration (`list_projects`, `list_repositories`, `find_iterations`).
2. Freeze the scope. Write the key list into the record with a timestamp. A scope can change after sign-off: items move out of a release milestone minutes later. When the scope changes, write a new record version that lists the added and the removed keys.
3. Ask which items sit behind a feature turned on per organization, and its state per environment. Record those items as `not run - gated`. Never count them as failed.
4. Find the runs.
   - Call `list_executions` with explicit `start_time` and `end_time` set from the real current date. Since Release 2026-12-10, windows of 30 days and longer work.
   - Call `read_execution` on each candidate. Since Release 2026-12-03, a run is Agentic (Run with AI), Manual, or Automated.
   - Agree one staging regression run and one production smoke run with the user.
   - If no production smoke run exists, hand off to `execute-test`. It owns consent.
   - Agentic runs send no completion email or Slack notice yet. Read the run state. Never wait for a notice.
5. Count per environment. Call `find_test_results` with filter_type `EXECUTION` and page until the list ends. Count passed, failed, blocked, and not run. List the blocked reasons apart.
   - "No test steps" is a test-asset gap. Fix the case.
   - "Unsupported OTP" is a runner limit. The step needs a hand check.
   - Neither one is a product defect.
6. Map evidence to each scope item.
   - Find the cases with `find_test_cases_by_requirement`. Else call `search` with `include_documents: false`.
   - Take the latest result per case inside the release window.
   - Set the item status to `verified on <env>`, `partial (named gaps)`, or `no QE evidence`.
   - When the only evidence for an item is one Run with AI pass, say so in its row. `analyze-failures` audits AI verdicts.
   - A requirement synced from Jira or Azure DevOps can lag. Quote its `updatedAt` when it predates the release.
7. Read the known issues.
   - Call `fetch_defects` with filter_type `EXECUTION` for each run.
   - Call `fetch_defect_metrics` with filter_type `ITERATION` and `resolution_state` `UNRESOLVED`.
   - List each defect key, its severity, and the scope item it touches.
8. Set the status. Apply the gates in `release-analyze` by name, then map the result.
   - Ready gives GREEN. Ready with risk gives AMBER. Not ready gives RED.
   - A failed P0 case in the production smoke run gives RED.
   - A P0 or P1 item with `no QE evidence` caps the status at AMBER. Name the item.
   - A gated item never lowers the status by itself.
9. Write the record. Posting it to Confluence or Slack is a connector step outside the Katalon MCP. Preview the text and wait for a yes before any post.

## Record

Use this short form in chat. Read `references/signoff-record.md` for the full form with tables, the status mapping, and a worked example.

```text
Release: <name or iteration> (window <start> to <end>)
Scope frozen at: <timestamp>, <n> keys, version <v>
Signer: <name>

Environments:
- Staging regression: <run link> | passed <n>, failed <n>, blocked <n>, not run <n>
- Production smoke: <run link> | passed <n>, failed <n>, blocked <n>, not run <n>

Gated items: <key> (off on <env>), ...
Items without evidence: <key> (<priority>), ...
Known issues: <defect key> (<severity>) touches <scope key>, ...

Status: GREEN | AMBER | RED, <one-line reason>
Follow-ups: <owner skill or person>: <action>, ...
```

## Rules

- Never create, start, or rerun a run here. `execute-test` owns runs.
- Never count a gated item as failed.
- A pass on an unchanged rerun is flaky evidence. It never clears a failure on its own.
- Never claim production coverage from a staging run.
- State the window and the run IDs you used.
- Mask personal data in the record.
- Links follow the tenant host rule in `execute-test`. Build a link from the tenant host when a returned link fails.

## Hand-offs

- The metrics verdict alone -> `release-analyze`.
- A production smoke run that does not exist yet -> `execute-test`.
- Fixed items without evidence -> `verify-fix`.
- Red results and the audit of AI verdicts -> `analyze-failures`.
- Scope items with no case -> `create-test-cases`.
- The trend across releases -> `test-reporting`.

## Prompt recipes

- `Build the QE sign-off record for release 2026-12-10 with this scope list.`
- `Split last night's staging regression and the production smoke run into a sign-off record for the Payments project.`
- `Scope changed after sign-off: add these two keys and write version 2 of the record.`

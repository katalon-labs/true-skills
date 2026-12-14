---
name: verify-fix
description: Verifies a shipped fix on the environment that holds it. From a defect key, failed result, or customer report, it finds or writes a repro case, runs it with one neighbor case after consent, and writes a verification note. Use when a merged or deployed fix needs a retest with evidence. Not for triaging a red run (analyze-failures).
license: MIT
compatibility: Requires the Katalon True Platform MCP server and network access.
metadata:
  version: "0.7.0"
  mcp-contract: "katalon-docs-2026-10"
---

# Katalon Verify Fix

This skill proves a fix on the environment where the fix is deployed. It closes the loop that `analyze-failures` opens: that skill finds and files the bug, and this skill retests it after the fix. A merged change is not a deployed change, so the agent asks where the fix runs before it runs anything.

MCP clients can add a prefix to tool names (Claude Code uses `mcp__<server>__<tool>`). This skill uses bare names.

## Boundary

Available:

- Read the original evidence with `fetch_defects` and `find_test_results`.
- Find the repro case with `read_test_cases`, `find_test_cases`, `search`, `read_requirement`, and `find_test_cases_by_requirement`.
- Read a recorded customer session with `search_truetest_sessions` and `get_truetest_session`.
- Write or repair a case with `create_test_case` and `update_test_cases`. Link it with `manage_requirement_test_case_linkages`.
- Run the retest with `read_auts`, `create_test_run`, `update_test_run`, `read_manual_ai_session`, and `read_execution`. `rerun_execution` reruns an automated execution only.
- Read flaky history with `fetch_test_stability_metrics`.
- Attach evidence with `prepare_artifact_upload` and `confirm_artifact_upload`.

`read_run_with_ai_evidence` returns the agent's actions, locators, typed values, assertions, and the runner's reason for a finished Run with AI case. It takes `project_id` plus `manual_result_id` or the execution ids, with `response_format: "detailed"`. It is not in every tool list yet. Call it only when the session's tool list shows it. Otherwise use `read_manual_ai_session`, which returns step names and status.

Not available:

- Which environment holds a fix. No tool knows the deploy state. Ask the user.
- Jira or Azure DevOps ticket transitions. Moving the ticket is a UI follow-up.
- Support desk tools. The agent cannot read or answer a support ticket. The user pastes the report into chat.

Read `references/write-policy.md` before any write. Read `references/capability-boundaries.md` when the scope is unclear. Read `references/verification-note.md` when you write the note, pick the neighbor case, or take a customer report.

## Inputs

One of these:

- A defect key with its failed result ID or execution ID.
- A failed result ID.
- A customer report pasted into chat.

Also:

- The environment that holds the fix (QA, staging, or production) and the build, if known.
- The fix reference (pull request, commit, or release), if known.

Ask for a missing input. Never guess an environment or a build.

## Workflow

1. **Resolve context.** Call `list_projects` and `list_repositories`. Pick the repository from the user's words or the single one available. Ask only when several fit equally.
2. **Read the original evidence before any write.** Call `fetch_defects` with filter_type `TEST_RESULT`, `TEST_CASE`, or `EXECUTION`, whichever matches the input. Call `find_test_results` with filter_type `TEST_RESULT` and `include_details: true` for the failed result. For a Run with AI result, read the session as the Boundary paragraph above says. For a customer report, ask whether a TrueTest session exists. If one does, read it with `search_truetest_sessions` and `get_truetest_session`, and mask personal data before you quote it.
3. **Find the repro case.** Start with the failed result's case: `read_test_cases` with `content_type: "FLOW"`. Otherwise call `search` with `types: ["test_case"]`. If no case exists, design one atomic case. Its expected result states the correct behavior that the fix restores. Follow `references/ai-runner-case-rules.md` when Run with AI will execute it. An existing case that needs a repair goes through `update_test_cases`. Follow `references/write-policy.md`: one preview names every write (the new case or the repair, and the requirement link when the fix traces to a requirement), and one yes covers that set. Then call `create_test_case` or `update_test_cases` and read the case back with `read_test_cases`. Call `manage_requirement_test_case_linkages` and read the link back with `find_test_cases_by_requirement`.
4. **Pick one neighbor regression case.** It is linked to the same requirement or sits in the same folder, and it covers the flow around the fix. The selection rule is in `references/verification-note.md`.
5. **Ask which environment holds the fix.** A merged pull request or a closed issue does not prove which environment holds the fix. At best it reached QA, and it does not mean production. Take the environment and build from the user.
6. **Run the retest.** Follow the consent rule in `execute-test`. One preview names both cases, the AUT environment from `read_auts`, the mode (by hand or Run with AI), and `browser_profile_mode` for Run with AI. After one yes, call `create_test_run` with `mode: "manual"`, then `update_test_run` with `START`. Poll `read_manual_ai_session` until no case is TODO or IN_TESTING, or read a by-hand run with `read_execution`. Read the results with `find_test_results`.
   - Since Release 2026-12-03, Run with AI on any browser needs a Test Execution - Cloud license, and the platform records the run as Agentic.
   - If the platform refuses the run, quote the reason and stop.
   - For an automated repro case, the retest is a new automated run, or `rerun_execution` with `job_targets` on the original execution. Call `read_execution` first and get the same consent.
7. **Give the verdict.** A pass on the fix environment gives `verified on <env>`. A fail gives `not fixed on <env>`: hand the run link to `analyze-failures`. A blocked result gives `not verified` with the blocked reason, such as "No test steps" (since Release 2026-11-19) or "Unsupported OTP" (since Release 2026-12-10). When `fetch_test_stability_metrics` lists the case as FLAKY, one pass proves little. Ask how many passes the team wants and state the number used.
8. **Attach evidence only when asked.** Follow `references/write-policy.md`: preview each file, get one yes, then call `prepare_artifact_upload` and `confirm_artifact_upload`.
9. **Write the verification note.** It names the defect key, fix reference, environment and build, case IDs, run link, verdict, what the retest covered, and what it did not cover. Name a partial retest as partial. The template is in `references/verification-note.md`.

Never invent a defect key, a build number, or a run link. If an input is missing, report `not verified` and name the input.

## Rules

- Never file a new defect unless the user asks. When asked, build it with `references/defect-report.md` and follow the `create_defect` rules in `analyze-failures`.
- Never call `rerun_execution` on a manual or Agentic run. It reruns automated executions only.
- Since Release 2026-12-10, an Agentic rerun from the web UI creates a new run labelled "Rerun of #" and leaves the original run unchanged. Read the new run for the verdict.
- Never assume production. Ask for the environment every time.
- Moving the Jira or Azure DevOps ticket is a UI follow-up. Say so in the note.
- A pass on an unchanged build is flaky evidence. It does not verify a fix.

## Hand-offs

- A failed retest goes to `analyze-failures` with the run link.
- More runs, or a full suite on the fix environment, go to `execute-test`.
- More cases around the fix go to `create-test-cases`.
- The verification note feeds item evidence in `release-signoff`.
- A repro case that needs repair goes to `test-maintenance`.

## Prompt recipes

- `Verify that the fix for defect PAY-412 works on staging and write the verification note.`
- `Result 88213 failed last week. The fix is on QA build 2026.12.10. Retest it with one neighbor case.`
- `A customer says the export button does nothing on Safari. Find or write a repro case and check it on staging.`

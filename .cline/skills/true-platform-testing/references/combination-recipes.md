# Combination recipes

Each recipe chains several skills into one play. A recipe gives the trigger, the skill order, the key tools, the stop condition, and the boundary. Each skill runs its own workflow and its own confirmation. The router passes the resolved context between them.

## R1 - Requirement to ship call (stages 1 to 6)
- **Trigger:** "test CEL-6 end to end and tell me if we can ship."
- **Skills:** `test-plan`, `create-test-cases`, `execute-test`, `analyze-failures`, `release-analyze`.
- **Tools:** `fetch_requirement_metrics`, `find_test_cases_by_requirement`, `search`, `create_test_case`, `manage_requirement_test_case_linkages`, `manage_test_suite`, `read_auts`, `create_test_run`, `update_test_run` (START with `KATALON_AI`), `read_manual_ai_session`, `find_test_results`, then the metrics tools.
- **Stop when:** the release verdict is issued (Ready, Ready with risk, or Not ready).
- **Boundary:** the ship call reads gates. It does not set them. Each write and each run needs its own confirmation.

## R2 - Coverage rescue (stages 3, 4, 2)
- **Trigger:** "we have gaps, fix our coverage for project X."
- **Skills:** `test-management` (find orphan requirements and cases), `test-review` (verdict on what exists), `create-test-cases` (fill the gaps).
- **Tools:** `find_test_cases_by_requirement`, `fetch_requirement_metrics`, `find_test_cases`, `fetch_test_case_metrics`, `search`, then `create_test_case` and `manage_requirement_test_case_linkages`.
- **Stop when:** every in-scope requirement has at least one linked case and the review verdict is Approve or Approve with fixes.

## R3 - Flaky-suite cleanup (stages 6, 7, 4)
- **Trigger:** "our regression is flaky, clean it up."
- **Skills:** `analyze-failures` (classify automation defects), `test-maintenance` (repair or regenerate), `test-review` (approve again).
- **Tools:** `find_test_results`, `fetch_test_stability_metrics` (with `return_tests` set to `FLAKY` and a `from_date` and `to_date` window), `update_test_cases`, `move_test_case`, `rerun_execution`.
- **Stop when:** the flaky cases on the critical path are repaired or retired and the suite passes review again.
- **Boundary:** the stability tool has no minimum run count, so you set the window and judge the sample size yourself. A stability gain inside the noise floor does not confirm a fix. For example, a gain under about 15 points on a suite of around 40 results proves nothing.

## R4 - Manual to automation (stages 2 to 5)
- **Trigger:** "turn these manual cases into automation and run them into the platform."
- **Skills:** `create-test-cases`, `test-case-to-playwright`, `playwright-execute`, `upload-report`.
- **Tools:** `read_test_cases` (with `content_type` set to `FLOW`), `find_test_cases`, then Playwright and `@katalon/playwright-reporter`, verified with `list_executions` and `read_execution`.
- **Stop when:** the Playwright run is uploaded and the platform run is verified.

## R5 - Cross-lane trust check (stages 5, 6)
- **Trigger:** "do not trust the AI pass, verify it against real automation."
- **Skills:** `execute-test` (Run with AI) and `playwright-execute` (code lane), then `analyze-failures`.
- **Tools:** `update_test_run` (START with `KATALON_AI`), `read_manual_ai_session`, a Playwright run with `@katalon/playwright-reporter`, then `find_test_results` on both. The verdict audit in `analyze-failures` reads the step evidence of each AI case. `read_run_with_ai_evidence` returns actions, locators, and the runner reason, but it is not in every tool list yet. Without it, use `read_manual_ai_session`.
- **Stop when:** every critical case's AI verdict is checked against the code lane and each disagreement is recorded.
- **Boundary:** an AI pass that the code lane contradicts is not a pass.

## R6 - Traceability audit (stage 3)
- **Trigger:** "show me requirement-to-test coverage."
- **Skills:** `test-management`.
- **Tools:** `find_requirements`, `find_test_cases_by_requirement`, `fetch_requirement_metrics`, `find_test_cases`.
- **Stop when:** the requirement, case, and suite matrix, the orphan lists, and the coverage percentage are reported.

## R7 - Sessions to cases (stage 2)
- **Trigger:** "build cases from what real users did last week."
- **Skills:** `create-test-cases`, then `test-review`.
- **Tools:** `list_truetest_auts`, `list_truetest_tracking_environments`, `search_truetest_sessions`, `get_truetest_session`, `create_truetest_test_case_from_session`. For a journey-map flow, use `create_truetest_journey_map`, `get_truetest_journey_map`, then `create_truetest_test_case_from_flow`.
- **Stop when:** the approved cases exist and the review verdict is issued.
- **Boundary:** generation needs the user's approval and takes 1 to 25 sessions. Mask personal data before you quote a session.

## R8 - Release sign-off (stages 5, 6)
- **Trigger:** "sign off this week's release for QE."
- **Skills:** `release-analyze`, `execute-test` (production smoke, after consent), `release-signoff`, then `verify-fix` for scope items without evidence.
- **Tools:** `find_iterations`, `list_executions`, `read_execution`, `find_test_results`, `fetch_defects`, `fetch_defect_metrics`.
- **Stop when:** the record carries a status and every scope item has an evidence status.
- **Boundary:** flag states come from the user. Posting the record to Confluence or Slack is a connector step outside the MCP. `release-signoff` reads only. The production smoke run belongs to `execute-test`.

## R9 - Customer issue to verified fix (stages 2, 5, 6)
- **Trigger:** "support says this is fixed, prove it."
- **Skills:** `verify-fix`, then `analyze-failures` when the retest fails.
- **Tools:** `fetch_defects`, `find_test_results`, `create_test_case`, `create_test_run`, `update_test_run`, `read_manual_ai_session`.
- **Stop when:** the verification note names the environment, the run, and what the retest did not cover.
- **Boundary:** merged is not deployed, so ask which environment holds the fix. The MCP cannot move the Jira or Azure DevOps ticket. Mask personal data from the customer report.

## Composition rule

Resolve the project and repository once at the start. Reuse that scope across the recipe. State the boundary before you promise a step. Ask only when a value cannot be resolved safely.

# Failure triage reference

Read this before you classify failures.

## Classification signals

| Bucket | Typical signals | Action |
|---|---|---|
| Product defect | An assertion on real app behavior failed. The app shows an unexpected error or state. The failure repeats across runs and environments. | File a defect with the failed result ID. |
| Automation defect | Element not found or a locator error. A timing or wait failure. Stale test data. A step no longer matches the UI. The case passes on a rerun with no app change. | Route to `test-maintenance`. |
| Environment or data | Infrastructure or network error. Account or permission error. A missing fixture. Wrong AUT state. A Test Execution - Cloud agent or tunnel problem. | Fix the environment, then rerun. |
| Blocked, test-asset gap | A Run with AI result ends Blocked with "No test steps" (since Release 2026-11-19). | Fix the case. Do not file a product defect. |
| Blocked, runner limit | A step ends Blocked with "Unsupported OTP". It needs a code from SMS, a phone, or an authenticator app (since Release 2026-12-10). | Move the step to a manual case, or use a test bypass code from the test data. |
| Blocked, case-design gap | One step is over 12,000 characters. The case ends Blocked with a message that names the limit. | Split the step. Move long background into the description. |
| AI Failure Analysis chip | The web app shows an AI Failure Analysis on a Blocked case (since Release 2026-12-03). An Environment issue chip marks an environment-bucket candidate. A Blocked chip comes with a reason per blocked step. | Treat Environment issue as a candidate and confirm it from the result data. For Blocked, read the reason first. |

The Blocked rows stay in the "No verdict" block. They are not failures, so they never become product defects.

Reproducibility is the strongest signal. A failure that repeats across environments and runs leans product. A failure that vanishes on a rerun leans automation or environment.

## Flaky: history first

A flaky case gives different results for the same test on the same build. Decide this from run history. A read of the code cannot decide it.

1. Call `fetch_test_stability_metrics` for the execution or iteration in scope. Pass `return_tests` with `FLAKY`, `ALWAYS_FAIL`, `NEW_FAILURE`, `SLOW`, or `ALL`. Without `return_tests` the call returns metrics only. It lists three cases per category unless you raise `limit_tests`.
2. For a lookback window, pass `from_date` and `to_date` with `return_tests: ["FLAKY"]`. The tool has no minimum-run parameter. Count the runs per case with `find_test_results` (filter_type COMMON, `testCaseId`) and say the window and the run count in the report.
3. Treat a case as flaky only when history shows mixed results on the same build. A case that began failing after a build change is newly failing. Report it under that name.
4. Ask a model to explain the likely cause (timing, shared state, data, environment) only after history shows the pattern. Studies of general-purpose models that read test code once found inconsistent flaky labels.
5. A flaky label that will drive a quarantine needs two independent reads that agree. Use two evidence sources, for example run history and the failure artifacts. Hand the quarantine itself to `test-maintenance`.

One check on the data: a stability result with all zeros while results show failures was seen on one project in August 2026. Cross-check the counts against `find_test_results` before you report a case as stable.

## Read the evidence

| Source | How to read it |
|---|---|
| Test Execution - Cloud artifacts | Call `list_execution_outputs` with the cloud (string) execution ID. The numeric True Platform ID does not work here. Without an `execution_id` the tool lists the five most recent cloud executions of the last 24 hours. Enumerate every output. Do not alter a presigned URL. The tool presigns one artifact per call. |
| Playwright trace | Run `npx playwright trace` on the trace file (Playwright 1.59 or later, checked October 2026). Read the failing step, the network calls, and the page state before it. |
| Playwright error context | Playwright 1.60 added aria snapshots of the receiving element to `errorContext`. Read it to see what the page showed at the failing assertion. |
| Uploaded JUnit from Playwright | From Playwright 1.59 the JUnit reporter writes an error element for some failures that used to be failure elements. Compare the failed count in True Platform with the source report before you triage. |
| Run with AI result | Call `read_run_with_ai_evidence` first with `response_format: "detailed"`. It is not in every tool list yet. It returns the actions, locators, typed values, and the runner's reason for the failed step. A result ID from `find_test_results` can return empty content from this tool, so pass `manual_result_id` or the execution ids. Else call `read_manual_ai_session` with the `manual_execution_id` and `session_id`. Pass `test_case_id` for step detail (`stepDetails` can be null). Check whether the agent misread the step or clicked the wrong control. A misread step is a test-side defect. Polling does not launch a session. The session video has one chapter per step. Cite the chapter of the failed step. Since Release 2026-12-10 Katalon AI in the web app reads the stored AI Verdict per failed case. |
| Result error detail | Call `find_test_results` with filter_type `TEST_RESULT` and `include_details: true`. It adds the profile, browser, OS, device, error detail, and failed assertions. It returns no log content. |

If an artifact link does not open, report the link as unreadable. Do not guess its content.

## Run with AI verdict audit

The AI runner grades its own steps, and its verdict can be wrong. Reported runner bugs include a blocked precondition graded FAILED and a Save step marked FAILED although the save succeeded. Some verdict bugs are still open. A tester who trusts the verdict files false bugs or clears real ones.

Audit each FAILED or BLOCKED Run with AI result before you classify it:

1. Read the session per result. Use `read_run_with_ai_evidence` when the tool list shows it (it is not in every tool list yet). Else use `read_manual_ai_session` with `test_case_id`.
2. A precondition or setup step failed and no verification step ran. Reclassify the result as blocked.
3. A verification step failed, but an earlier step shows the target state. Mark the verdict `suspect`. Get a second source before you classify: the cross-lane trust check (recipe R5 in `true-platform-testing`) or a manual recheck.
4. The step text has a fixed wait. Record a case-design cause. Send the case to `test-maintenance` with `references/ai-runner-case-rules.md`.
5. The feature is turned off for the organization. Mark the result `gated`. It is not a failure.
6. Report the audited counts next to the runner's counts. Correct a result with `update_test_results` only on an active run that the user created. Preview the change and get a yes first.

## Clustering

Group by the tuple (failing step, error message, object or locator). One cluster is one candidate root cause and at most one defect. Report the cluster size so one bug is not filed N times.

## Rerun rules

- `rerun_execution` reruns an automated Studio, KRE, or Test Execution - Cloud execution. For a manual TestPak or a Run with AI run, a new START goes through `update_test_run` in `execute-test`.
- Call `read_execution` first to confirm the execution type. An execution ID alone does not authorize a rerun.
- It consumes Test Execution - Cloud minutes and can change AUT data. Ask for consent before each call.
- Since Release 2026-12-10 a finished Agentic run (the run type that Run with AI creates) reruns through a web action: the History row menu or the schedule's TEST RUNS tab. It creates a new run labelled "Rerun of #" and leaves the original unchanged. No MCP tool for it is known. The runner may run the latest case content even when a version was pinned. A pass on that rerun is still flaky evidence.
- Use a rerun to test a hypothesis (flaky or environment). State the hypothesis first.
- A pass on an unchanged rerun marks the case a flaky candidate. The failure stays on the record and the run does not turn green.
- Rerun one representative per cluster. To rerun only that case, `job_targets` maps a job ID to the test case path and name. See the tool schema. Do not rerun in a loop.

## Defect filing rules

- File only for product defects, and only when the user asked or pre-approved filing.
- A failed test result ID is required. Get it from `find_test_results` (filter_type `TEST_RESULT` or `EXECUTION`).
- Call `fetch_defects` before you file. A result whose `defects` list is empty has no linked defect. Group the failed results of one cluster in one call.
- Call `list_alm_integrations` when the ALM integration is unknown. It returns the integration ID and the connection ID. `create_defect` needs both. Jira integrations also return the saved defect field mappings.
- Ask the user for the summary when it is missing. Suggest the failed case name or "Defect for {test case name}". Build the description with `references/defect-report.md`. Without one, the platform falls back to the result error message, and a developer cannot reproduce from it.
- Preview the defect text, get one confirmation, then call `create_defect`, as the write policy in the skill body requires. It files a real Jira or Azure DevOps bug.
- Read the link back with `fetch_defects` and report the tracker URL the call returned.
- Never invent a stack trace, a defect key, or an ALM project. If the ID or the integration is missing, report blocked and name the missing input.

## Report template

```text
Cluster 1: <signature>   (N cases)
  Classification: product | automation | environment
  Likely cause:   <one line from result data>
  Evidence:       <history window, artifact link, trace step, session chapter>
  Verdict audit:  runner <n> failed | audited <n> failed, <n> blocked, <n> suspect, <n> gated
  Cases:          <ids>
  Action:         file defect | repair (test-maintenance) | rerun after <fix>
```

List results with no verdict in a separate block named "No verdict". Give the Blocked reason for each one.

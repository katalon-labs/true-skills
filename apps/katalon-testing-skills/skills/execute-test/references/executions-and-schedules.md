# Executions, schedules, rerun

Read this when you must find a run, read or edit a schedule, or rerun an execution. Parameters follow the live tool schemas captured 2026-10-20. Web UI facts follow the product as reviewed 2026-12-10.

## Two ID spaces

| Tool | ID it uses | What it returns |
|---|---|---|
| `list_executions` | numeric TestOps execution ID | Executions and scheduling data. The window defaults to the last 24 hours. Filter by `start_time`, `end_time` (ISO 8601) and `status` (`NOT_RUN`, `RUNNING`, `PASSED`, `FAILED`, `ERROR`). Compute the timestamps from the real current date and time. |
| `read_execution` | numeric TestOps `execution_id` | One execution. Pass `start_time` only for a NOT_RUN execution. |
| `list_execution_outputs` | TestCloud string `execution_id` | Without an ID: the last 5 executions in 24 hours. With an ID: artifact URLs. Use `download_offset` to page. |

No tool converts one ID into the other. Do not pass a numeric ID to `list_execution_outputs`. Do not pass a string ID to `read_execution`.

A manual run has more IDs. See "Four IDs" in `testpak-and-run-with-ai.md`.

## Find a run

1. To find a recent execution, call `list_executions` with a time window and status.
2. To read its outcome, call `read_execution`, then `find_test_results` with `filter: {filter_type: "EXECUTION", execution_id}`.
3. To get logs, screenshots or videos, call `list_execution_outputs`. Take the TestCloud ID from that tool's own listing.
   Start in discovery mode (no ID). Then enumerate every output the call returns, across all `sessions`. Never invent an artifact and never omit one. Never alter a presigned URL. The call presigns one artifact each time, videos first. Use `download_offset` only when the user asks for another item. Do not replace it with `list_executions`, which returns scheduling data only.
4. No tool finds a run by its UI order number. Call `list_executions` with a window and status, match by name and time, and take the numeric `execution_id`. Never pass the UI order number as `execution_id`.

## Schedules

| Tool | Use | Class |
|---|---|---|
| `list_schedule` | List saved schedules. Filter by name with a wildcard. | read |
| `read_schedule_detail` | Read one schedule by `schedule_id`. | read |
| `update_schedule_configuration` | Change one or more schedules. | write |

`update_schedule_configuration` takes `project_id` and an `updates` list of 1 to 50 items, each with a `schedule_id` and a `changes` object. Call it once, after the user confirms, with every target in the list. Send only the settings the user asked for. The `ksVersion` field takes a `selection` of `latest`, `latest_major` (with `major`) or `exact` (with `version`). Never infer `timeZone` from `startTime` or a `Z` suffix. If `read_schedule_detail` omits it and the user gave none, ask for the IANA time zone and do not call the update. `startTime` must be in the future. A status-only change sends only `activeStatus`. When a lookup matches several schedules, ask the user to choose. Each result is `updated`, `updated_unverified`, `not_applied` or `unknown`. Never change `configType`, `testType` or `repositoryId` alone. Send a complete `runConfigurationEntries` replacement with them.

To create a schedule, build it with `build_schedule` and pass it in `schedule` of `create_test_run` with `mode: "automated"`.

### Two schedule pages in the web UI

The word schedule names two different pages, and the web UI has two states. The Schedules page is turned on per organization and rolls out from Release 2026-12-10. Ask which one the user sees, then send the user to the right page.

Where the Schedules page is on:

- Executions, Schedules lists Agentic, Automated and Manual schedules. Filter by Type, Status and Next Run From.
- The History tabs read RUNS and SCHEDULED RUNS. SCHEDULED RUNS lists runs grouped by date. The schedules themselves are on the Schedules page.
- The Manage Automated Schedule button is gone from History.

Elsewhere:

- Manage Automated Schedule is a button at the top right of Executions History. It opens the schedule list: search by name, filter by Status (Active or Inactive), Repository and Next Run From, and a Create button. This is the page behind `list_schedule` and `update_schedule_configuration`.
- The SCHEDULE tab next to RUN is a calendar-style list of runs grouped by date. It shows runs, not schedules.

### A schedule that did not run

If the schedule owner is no longer a member of the project, the platform skips the run before it starts. No run, execution or job is created, so `list_executions` shows nothing. The owner gets a notification that the scheduled run failed to start and was disabled. The schedule turns inactive after the first failed trigger. It stays inactive when the owner is added back. When a user says an expected run never appeared, read the schedule with `read_schedule_detail`, check its status and owner, and say so. Ask the user before you change the owner or set the schedule active again.

Update steps:

1. Call `list_schedule`, then `read_schedule_detail` for each target.
2. Show a preview with the current value and the new value for each field.
3. After one yes, call `update_schedule_configuration` once.
4. Call `read_schedule_detail` again. Confirm each field changed.

### Agentic schedules

Since Release 2026-12-03 an Agentic run can repeat on a schedule.

- The Create Agentic Test Run form has a Schedule button.
- The schedule repeats by day, week or month. There is no hourly repeat.
- An end date is required. End Never is not offered.
- A per-organization run limit caps the occurrences of one schedule. The dialog shows the limit.
- When the user asks Katalon AI for an Agentic schedule, it asks for the end date.

`build_schedule` and `list_schedule` were captured before Agentic schedules existed. Check that `list_schedule` returns Agentic schedules before you claim MCP coverage. Otherwise send the user to the Schedules page. Do not build an Agentic schedule with `build_schedule` and `create_test_run`. That path creates an automated run.

### Schedule actions in the web UI

- On the Schedules page, Edit applies from the next run.
- Run Now starts the schedule at once, as the person who clicks it.
- Bulk activate and deactivate work on several selected schedules. For Automated schedules, `update_schedule_configuration` with `activeStatus` does the same through the MCP.
- Through the API, Run Now by schedule ID returns 404 for a schedule in another project. This applies to Automated schedules too. Check the project before you read a 404 as a missing schedule.
- Delete one upcoming occurrence from its run page. This works for Manual and Automated schedules. Agentic occurrence delete is not verified, so check it live before you promise it.

## Rerun

`rerun_execution` reruns an automated Studio, Katalon Test Execution - Local or Test Execution - Cloud execution. It takes `execution_id`. You can pass `job_targets` to rerun only chosen test cases in chosen jobs (`jobId` to a list of `"<test path>/<test case name>"`).

- Run it only when the user explicitly asks for a rerun. Call `read_execution` first to confirm the execution type. An ID alone is no authorization. No tool stops a running automated execution.
- For a TestPak or manual run, use `update_test_run` `START` to continue unfinished cases. START does not retest finished cases. For an Agentic run, see "Agentic rerun".
- A rerun uses Katalon Test Execution - Cloud minutes. Show a preview and get a yes first.
- Never rerun an unchanged failing test only to get a green result. A rerun that passes after a failure is a flaky result. Report it as flaky.
- After the call, find the new execution with `list_executions` and read its results.

### Agentic rerun

Since Release 2026-12-10 a finished Agentic run can be rerun in the web UI.

- Start it from the History row menu, or from a schedule's TEST RUNS tab. Choose All or Selected cases.
- It creates a new Agentic run labelled "Rerun of #" with the same configuration and AI settings. The original run does not change.
- No MCP tool is known for it. `rerun_execution` is for automated executions. Send the user to the web action, then find the new run with `list_executions` and read it.
- The runner may run the latest case content even when a version was pinned. Say so when the case changed after the first run.
- A pass on rerun after a failure is flaky evidence. Report it as flaky.

## Bulk Configure and collection Run mode

These are web UI follow-ups. No MCP tool edits them, and `build_run_configuration` with `create_test_run` configures one run.

- On the Create Automated Test Run page, tick suites in the Selected Tests table. A Configure button opens "Edit selected test(s)". It sets the Execution profile and the Configuration (desktop and mobile browser, mobile native app, web services) for every selected suite at once. Save stays disabled until something changes.
- When the selection holds collections, the collections tab adds Run mode: Keep existing (the default), Parallel or Sequential. The value applies to every selected collection only when the user changes it. Save stays disabled with only a configuration ticked and Run mode on Keep existing.
- Since Release 2026-12-10 Create Manual Test Run takes several configurations, and its rows have a Configure environments action. Check it live before you promise it.
- A suite with a Playwright profile shows fewer Advanced Settings. Only Private/Local Testing and Time-out remain.

## Retries in Additional KRE Arguments

Pass retries in `additional_kre_arguments` as `-retry=<n>` with `-retryStrategy=immediately`, `failedExecutions` or `allExecutions`. Standalone mode passes both to the Katalon Runtime Engine. True Parallel mode ignores a user `-retryStrategy`. The count then comes from the user's `-retry`, otherwise from the suite, and the strategy is `immediately` when retries exist. A suite that already sets a retry plus a user `-retry` can duplicate the argument and hang the run. Read the suite's retry setting first. A test that passes only on a retry is a flaky result. Report it as flaky.

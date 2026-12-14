# Planning workflow reference

Read this before you propose scope. It holds the scope order, the risk signals, the impact-based selection rule, the release scope check, the structure you build, and the plan template.

## Contents

- Scope resolution order
- Risk signals
- Impact-based selection and the recall check
- Release scope against test evidence
- Execution scope structure
- Schedules and collections
- AI features in scope
- Plan output template

## Scope resolution order

1. Project: `list_projects`. Use one match from context, otherwise ask.
2. Repository (Test Project): `list_repositories`. Treat repository and Test Project as the same target. Prefer the `Katalon Cloud` repository when the user says "cloud repo".
3. Iteration (sprint or release): `find_iterations`. Use it when the user names one. It returns a name and dates. It does not bind anything. Its `filter` takes a type (Sprint, Release, or All) with a `scope` (`CURRENT`, `PREVIOUS`, `NEXT`, `ACTIVE`, `LAST_N`, or `RECENT`) or a structured query. Set `detail_level` to `FULL` for dates and state.
4. Team conventions: `memory_list` once. Read matching records with `memory_read`. Use them for naming, folder layout, and suite rules. If `available` is false, say memory is unavailable and plan without it.

Carry `project_id` and `repository_id` into every later call. The MCP keeps no session state. `find_test_cases`, `find_test_folders`, and `find_test_suites` start at page 0. Copy `next_page_token` into `page_number` for the next page. A null `next_page_token` means the list ended. `page_size` is at most 100 on `find_test_cases` and `find_test_folders`.

## Risk signals

Use only what the MCP returns, plus numbers the user supplies.

| Signal | Tool | Use |
|---|---|---|
| Requirement coverage for the iteration | `fetch_requirement_metrics` | Uncovered and partly covered requirements rank first. Give `iteration_type` and `iteration_name`. |
| Requirement to case links | `find_test_cases_by_requirement` | A requirement with no case is the top gap. Pass exactly one identifier (`requirement_id`, `key`, or `requirement_external_id`). |
| Configuration coverage | `fetch_test_configuration_metrics` | Browsers and platforms with no coverage are plan risk. Set `configuration_type` to `OS` or `BROWSER`. |
| Flaky, always failing, newly failing, slow cases | `fetch_test_stability_metrics` | Unstable areas need repair before they join the scope. Set `return_tests` to get case names. |
| Flakiness over a lookback window | `fetch_test_stability_metrics` with `return_tests: ["FLAKY"]` | Set `from_date` and `to_date`. The tool has no minimum-run parameter, so count runs per case with `find_test_results`. About 10 runs is the floor. |
| Defect standing | `fetch_defect_metrics` | Areas with open critical defects need retest cases in scope. `UNRESOLVED` is the default `resolution_state`. |

Each metrics tool except `fetch_requirement_metrics` takes a `filter` with a mandatory `filter_type` (`ITERATION`, `DATE_RANGE`, or `DEFAULT`, which is the last 28 days). See the tool schema for exact fields. If a stability tool returns zero for an area that has recorded failures, cross-check with `find_test_results` before you trust it. An earlier version of this tool returned all zeros on one project (observed 2026-08-03).

Do not invent production traffic, change frequency, or defect rates. If the user supplies them from TrueTest, an analytics product, or Jira, use them and name the source.

## Impact-based selection and the recall check

Requirement links are the dependency map. Select by requirement-based impact analysis:

1. Take the requirements that changed in the iteration, or that the user names.
2. Run the cases linked to those requirements first.
3. Run the remaining cases next, as capacity allows.

This is a rule over links. It is not machine-learned test selection. Do not promise that.

Add a recall check. After the cycle, list the cases that the plan would have skipped but that failed. If that list is not empty, the links are incomplete or the ranking is wrong. Report the cases and hand the missing links to `test-management`.

## Release scope against test evidence

Requirement links show that a case exists. They do not show that the case ran in this release. This check compares the release change list with the results. Run it before you build the suite. `release-analyze` runs the same check before the ship call.

1. **Take the change list.** Call `find_requirements` with filter_type `ITERATION` or `RELATIVE` for the requirements in the iteration. Add the keys the user pastes.
2. **Find the cases per item.** Call `find_test_cases_by_requirement` with one identifier per item. If it returns no case, call `search` with `types` `["test_case"]` and `include_documents: false`. A search hit is a candidate. Read it before you count it as the item's case.
3. **Read the latest result per case in the window.** Call `find_test_results` for the release window. Take the latest result for each case.
4. **Sort each item into one bucket.**

| Bucket | Meaning | Action in planning |
|---|---|---|
| `tested and passed` | The latest result in the window passed. | None. List it in the coverage matrix. |
| `tested and failed` | The latest result in the window failed. | Keep the case in the suite for a retest. Triage the failure with `analyze-failures`. |
| `case exists, not run` | A case is linked, but no result falls in the window. | Add the case to the suite with `manage_test_suite`. |
| `no case` | No linked case and no confirmed search match. | Send the item to `create-test-cases`. |
| `no testable surface (state the reason)` | The item changes nothing a user or an API can observe, for example a build script. | Record the reason in the plan. |

Add the `not run` cases under the write policy: preview the suite change, get one confirmation, run it, read back. Show the count per bucket next to the coverage matrix. A `no case` or `not run` item with priority P0 or P1 is a gap to close before the run.

## Execution scope structure

The platform holds folders and suites. Use them as the runnable scope:

```text
Folder:  Test Cases/<Release or Feature>/
Suite:   <Feature> - <Sprint or Release name> - Manual        (manage_test_suite, testSuiteTestType MANUAL)
Suite:   <Feature> - <Sprint or Release name> - Automated     (manage_test_suite, testSuiteTestType AUTOMATED)
         + the selected cases added to the matching suite
```

Rules:

- Put the iteration name in the suite name. No suite field binds a suite to an iteration. If the tool schema in your session shows one, use it and say so. A run, not a suite, carries `sprint_id` and `release_id` on `create_test_run`.
- Keep MANUAL and AUTOMATED cases in separate suites. A suite that mixes them is rejected, and the first cases you add must match the suite type.
- Reuse a folder or suite that already matches. Search with `search` (`types` `["test_folder", "test_suite"]`, `include_documents` false), then confirm with `find_test_folders` and `find_test_suites`. Do not create a duplicate. A `search` hit carries a title and a reference only. Read the asset before you rely on it. Case folder paths start with `Test Cases`. Suite folder paths start with `Test Suites`. A suite `path` defaults to `Test Suites`.
- Resolve a folder ID with `find_test_folders` by its full `rawPath`. Same-named folders under different parents are different folders.
- Report the suite ID and folder path as the execution scope. List the requirement to case matrix and the open gaps next to it.

## Schedules and collections

- `list_schedule` finds saved schedules by name. `read_schedule_detail` reads one. Use them to learn whether the scope already runs on a timer.
- `update_schedule_configuration` edits existing schedules. It is a write. Preview the change, get one confirmation, and call it once with every target schedule in one `updates` array and only the settings the user asked for. Never infer `timeZone`. Ask for the IANA zone. `startTime` must be in the future.
- The web app shows schedules in one of two states. Where the Schedules page is turned on per organization (from Release 2026-12-10), Executions, Schedules lists Agentic, Automated, and Manual schedules, with Type, Status, and Next Run From filters. The History tabs there read RUNS and SCHEDULED RUNS. Elsewhere the Manage Automated Schedule button on History opens the automated schedule list, and the SCHEDULE tab is a calendar-style list of runs. Use either page when the user wants to browse or create schedules by hand.
- Agentic schedules need an end date and repeat by day, week, or month (since Release 2026-12-03). `execute-test` owns them.
- Bulk Configure is a web UI action. On the Create Automated Test Run page, tick suites in the Selected Tests table. It sets the execution profile and configuration for the chosen suites. On a collection it also sets the run mode. `build_run_configuration` and `create_test_run` configure one run. No MCP tool bulk-edits a suite. Name it as a UI follow-up in the plan.
- A new schedule is created with `create_test_run` in automated mode plus a schedule from `build_schedule`. That belongs to `execute-test` and needs execution consent.
- `find_test_suite_collections` reads collections. Fetch the details with the chosen `collection_id` before a collection run, because `execute-test` passes the returned `testSuiteEntries` to `create_test_run`. No tool creates or edits one. If the plan needs a new collection, tell the user to create it in the True Platform UI.

## AI features in scope

When the scope includes a feature that uses a model, plan for outputs that vary between runs. A single pass proves little. Add a repeat-run count to the plan, name the data set the cases use, and add an exploratory session for the feature. Ask the user which quality risks the team accepts for it. `test-review` holds the review checklist for suites that test AI features. `create-test-cases` holds the case design guide for AI features: rubric oracles, must-not cases, and candidate lines.

## Plan output template

```text
Objective:         <the quality outcome this plan targets>
In scope:          <features and requirements>
Out of scope:      <excluded items and the reason>
Coverage matrix:   requirement -> planned or existing cases (mark gaps)
Risk ranking:      1..n, each with the signal that drove the rank
Environments:      <AUT and configuration targets>
Conventions:       <team memory records followed, or "memory unavailable">
Execution scope:   folder and suite(s), IDs, named for <sprint or release>
Schedule:          <existing schedule found, or none>
Next:              gaps to fill (create-test-cases), cost (test-estimation), run (execute-test)
```

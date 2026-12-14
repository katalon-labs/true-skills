# Release Quality Gates

Use this reference to turn Katalon MCP quality data into a release readiness decision.

## Gate to tool map

| Gate | What to pull | Tool |
|---|---|---|
| Requirement coverage | Coverage for the iteration, plus the requirements and their linked cases | `fetch_requirement_metrics`, `find_requirements`, `find_test_cases_by_requirement` |
| Test case quality | Execution stats, automation split, stale and incomplete cases | `fetch_test_case_metrics`, `find_test_cases` |
| Defect risk | Defect priority and severity for the iteration or date range, and the defects linked to failed results | `fetch_defect_metrics`, `fetch_defects` |
| Stability | Flaky, always failing, newly failing, and slow tests | `fetch_test_stability_metrics` with `return_tests` |
| Configuration coverage | OS and browser coverage against the target matrix | `fetch_test_configuration_metrics` |
| Execution health | Latest executions and per-result outcomes | `list_executions`, `read_execution`, `find_test_results` |
| Release scope against test evidence | Change-list items, their cases, and the latest result per case in the window | `find_requirements`, `find_test_cases_by_requirement`, `search`, `find_test_results` |

The metrics tools take an iteration, a date range, or both, as follows. `fetch_requirement_metrics` takes `iteration_type` and `iteration_name` only. The defect, test case, and configuration tools take a `filter` object with a mandatory `filter_type` (`ITERATION`, `DATE_RANGE`, or `DEFAULT`, which is the last 28 days). `fetch_test_stability_metrics` takes an `EXECUTION` or an `ITERATION` plus an optional `from_date` and `to_date`. It has no minimum-run parameter. `fetch_defect_metrics` returns `UNRESOLVED` defects unless you ask for `RESOLVED`, so a question about all defects needs two calls. State the iteration, date range, or window in the report.

## Core metrics

- Requirement coverage: total in-scope requirements, linked requirements, unlinked requirements, requirements with no tests, and requirements with no recent passing result.
- Test coverage: total cases, automated and manual split when available, unexecuted tests, stale tests, and blocked tests.
- Execution health: latest execution status, pass, fail, blocked, skipped, and not-run counts, pass rate, failed critical tests, and rerun status. A P0 or P1 test that failed and then passed on an unmodified rerun counts as a stability risk pending investigation. It is never a cleared blocker on its own. Report Agentic (Run with AI) results apart from Automated and Manual results.
- Defect risk: unresolved defects, critical and high defects, defects linked to failed tests (`fetch_defects`), failed results with no linked defect, and unresolved release-blocking bugs. The metrics return distributions by priority and severity. Take reopened counts and blocking flags from the tracker.
- Stability: flaky tests, repeated failures, recent pass and fail trend, and unstable configurations.
- Configuration coverage: tested browsers, devices, environments, and OS combinations against the release target matrix.
- Data quality: missing execution data, missing requirement links, missing ownership, incomplete steps, and ambiguous release scope.

## Evidence freshness

Results are stale when they predate the latest build or the latest change to a linked requirement. If the team gave no rule, state this one as your assumption. `list_executions` defaults to the last 24 hours, so set both `start_time` and `end_time` from the real current date to cover the release before you conclude that no execution exists.

## Requirement-based impact check

Requirement links are the dependency map. For a release, run the cases linked to changed requirements first, then the rest of the regression set. After the cycle, record every case you would have skipped under that order that failed anyway. Report that count as the recall of the impact order. A recall below 100 percent means the links are incomplete, and the confidence drops.

## Release scope against test evidence

A coverage link shows that a case exists. It does not show that the case ran for this release. Compare the release change list with the results before the ship call.

1. Take the change list. Call `find_requirements` with filter_type `ITERATION` or `RELATIVE`, and add the keys the user pastes.
2. Find the cases per item with `find_test_cases_by_requirement`. If it returns none, call `search` with `types` `["test_case"]` and `include_documents: false`. Read a search hit before you count it.
3. Read the latest result per case in the release window with `find_test_results`.
4. Sort each item into one bucket: `tested and passed`, `tested and failed`, `case exists, not run`, `no case`, or `no testable surface (state the reason)`.

Count the buckets in the readiness call:

| Bucket | P0 or P1 item | Other item |
|---|---|---|
| `tested and passed` | Evidence | Evidence |
| `tested and failed` | Blocker | Risk |
| `case exists, not run` | Blocker | Risk |
| `no case` | Blocker | Risk |
| `no testable surface (state the reason)` | Name the reason | Name the reason |

List every blocker by item key in Blocking Issues. Hand `no case` items to `create-test-cases` and not-run cases to `execute-test`.

## Suggested readiness decision

Use `Ready` only when all of these hold:

- No open critical or high release-blocking defects remain.
- Critical requirements have test coverage and recent passing execution evidence.
- The latest execution pass rate fits the release context.
- No P0 or P1 tests are failed, blocked, or not run without accepted risk.
- Target configurations have enough coverage for the supported release matrix.

Use `Ready with risk` when:

- No known hard blocker remains, but moderate risks exist.
- Some lower-priority requirements, configurations, or tests are unexecuted.
- Flaky tests exist, are understood, and do not touch critical paths.
- Risk owners and mitigations are clear.

Use `Not ready` when:

- Critical or high release-blocking defects are open.
- Critical requirements lack tests or passing execution evidence.
- P0 or P1 tests are failed, blocked, or not run.
- Execution results are too stale or incomplete to support a decision.
- Required environments or configurations are untested.

## Output template

```text
Release Readiness: Ready | Ready with risk | Not ready
Confidence: High | Medium | Low

Key Metrics:
- Requirement coverage:
- Test execution:
- Defect risk:
- Stability:
- Configuration coverage:

Blocking Issues:
- ...

Risks / Gaps:
- ...

Recommendation:
- ...

Evidence:
- ...
```

## Practical rules

- Prefer specific counts and links over general statements.
- Separate actual risk from missing data.
- Do not return `Ready` when MCP data is unavailable. Mark confidence Low and say what must be verified.
- If thresholds are absent, use risk-based judgment and state the assumptions.
- If the release, sprint, or version scope is unclear, ask for it before the final call.
- A pass rate at or near 100 percent needs a spot check before it counts as readiness evidence. Confirm that the test count and the configuration coverage reflect what changed in this release.
- A stability result of all zeros needs a cross-check against the results when failures exist.
- The two execution ID spaces differ. Numeric True Platform IDs go to `list_executions` and `read_execution`. Cloud string IDs go to `list_execution_outputs`.

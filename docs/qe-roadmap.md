# QE roadmap

QE capabilities for the True Skills pack that are not built yet. Rank weighs how often QE does the work, the cost of a miss, and fit with the Katalon MCP contract. Reviewed 2026-12-14 against 0.7.0.

## Per-release process

Every Katalon True Platform release: run the per-release platform sync in [CONTRIBUTING.md](../CONTRIBUTING.md#per-release-platform-sync), then take the top open item below into the same release, or write down in the pull request why not. When an item is done, move it to [CHANGELOG.md](../CHANGELOG.md) and delete its row here. Recheck "Waiting on the platform" at the same time.

## Backlog

| Rank | Capability | Lands as | Who asks for it | Why | Blocked by |
|---|---|---|---|---|---|
| 1 | Test retrospective over the last N iterations: escaped defects, recall of the impact order, flaky trend, items released without evidence | new skill `test-retro` | test lead, test manager | The lifecycle map still says no retrospective skill exists. Recurring release gaps: scope that moves after sign-off, partial retests, and fixes with no QE check. | Nothing. Escaped defects come from the tracker, because the MCP has no escape flag. |
| 2 | Quality rubrics for the `release-signoff` record and the `verify-fix` note | `evals/quality/` scenarios | maintainers | Six artifact skills have rubrics; the two new artifact skills have none. | Nothing |
| 3 | API tests as Playwright specs: request fixture, schema fields, one negative per input class | reference in `test-case-to-playwright` | automation tester | Behavior with no UI surface has no test lane. | Nothing |
| 4 | Accessibility checks in the Playwright lane: an axe scan after the asserted state, fail on serious and critical rules | reference in `test-case-to-playwright`, rubric line in `test-review` | automation tester | WCAG checks exist only as mentions. A failed axe check is a failed result, so `create_defect` can file it. | Nothing |
| 5 | CI setup for the Playwright and upload lanes: pipeline file, secrets, reporter configuration | new skill or reference | automation tester | The lifecycle map says no CI setup skill exists. | Nothing |
| 6 | Dataset-driven runs end to end: bind rows, read per-row iterations, set a verdict per row | steps in `test-data`, `execute-test`, `analyze-failures` | manual tester | Data-bound Run with AI opens one session per row, and triage per row is manual today. | Dataset, vault, and run iteration tools are off in production tool lists. |
| 7 | Journey map gap analysis between two maps | step in `truetest-journeys` | test lead | Shows coverage drift between releases from real traffic. | The gap analysis tools have no QE pass. |
| 8 | Assertions on email, PDF, visual output, and database rows | reference | automation tester | The lifecycle map says no skill owns these checks. | The MCP has no tools for them. |
| 9 | Performance smoke beyond the slow-test watch: a timing budget per step | reference | test lead | The slow-test watch shows a case got slower, not which step or by how much against a budget. | Results carry no timing per step. |
| 10 | Risk view across projects | new skill | test manager | The lifecycle map says no portfolio skill exists. | Metrics tools work per project. |
| 11 | Security smoke | none yet | test manager | The coverage matrix marks it missing. | Outside MCP reach. |

## Waiting on the platform

Each item changes skill text when it reaches production. Check them at every per-release sync.

| Item | Skills to update when it ships |
|---|---|
| Run with AI on mobile browsers | `execute-test`, `test-environments` |
| Network logs tab for Run with AI | `analyze-failures` |
| Run with AI back on the manual run header, per organization | `execute-test` |
| Error status in the Execution list filter | `test-reporting` |
| Dataset override on Create Manual Test Run | `test-data`, `execute-test` |
| Completion notices and a timeout for Agentic runs | `execute-test`, `test-reporting`, `release-signoff` |
| Editing Agentic schedules from Katalon AI | `execute-test` |
| AI Test Runner cases from the command line, and a versioned JSON result schema | `execute-test`, `upload-report` |
| External MCP connections managed by an admin | `platform-setup` |
| A tools/list capture from a signed-in session: promotes announced tools and confirms the name of the TestPak start tool | `docs/mcp-tools.json`, every skill that names an announced tool |
| TrueTest tools hidden without a TrueTest licence | `platform-setup` (a missing tool is not a removed tool) |

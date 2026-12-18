# Runner hand-off

## The plan file

Write the plan to `.yolo-merge/runs/<short commit>/plan.json`. Before the first write in a repo, check whether `.yolo-merge/` is ignored in git, and ask the user once whether to ignore it or commit it. Every runner reads and updates this file, so no result is lost between them.

```json
{
  "snapshot": "a1b2c3d + uncommitted changes",
  "branch": "feature/admin-routes",
  "base": "main",
  "test_files": ["test/pr-qe-admin.spec.ts"],
  "behaviors": [
    { "id": "B1", "hunk": "src/admin.js:10-13", "behavior": "Admin users page refuses viewers", "area": "auth/permissions" }
  ],
  "scenarios": [
    {
      "id": "S3",
      "behavior": "B1",
      "hotspot": "missing authz check",
      "target": "src/admin.js:10-13",
      "technique": "rendered output",
      "level": "e2e",
      "preconditions": ["Signed in as the viewer test account"],
      "steps": ["Open the admin users page"],
      "check": "Response is 403 and the page shows no user rows",
      "source": "Admin pages are admin-only, per the roles doc",
      "executor": "true runner",
      "status": "planned",
      "class": null,
      "reason": null,
      "defect": null,
      "run": { "execution_id": null, "test_case_id": null, "run_dir": null, "link": null },
      "evidence": []
    }
  ]
}
```

- `level` is unit, integration, api or e2e. Unit, integration and api scenarios are code scenarios. E2e scenarios are screen scenarios.
- `executor` is repo tests, true runner, desktop runner or agent.
- `status` is planned, passed, failed, unstable, blocked or not tested. Blocked means the runner could not reach or start the target.
- `class` is product defect, test defect, environment or needs confirmation when the status is failed. A blocked scenario is always environment.
- `reason` says why a scenario failed, is blocked or was not tested.
- `source` says where the expected result comes from. `defect` groups scenarios that show the same bug (D1, D2).
- Name accounts, roles, data and flags in `preconditions`. Never put a password, token or other secret value in the plan.

## Consent

Show the plan, then get an explicit yes before any of these, including when you resume an existing plan file:

- writing test files in the repo
- creating test cases, folders or runs in the user's Katalon project
- any Run with AI or Test Execution - Cloud run, which uses cloud minutes and can change data in the app under test
- private access to a local build (a tunnel or an allow list), or a shared preview URL
- a second Katalon run to confirm a failure

One yes covers what the plan lists. Anything new needs its own yes.

## Code scenarios: the repo's tests

Find the test command and setup the repo already uses (README, contributing guide, CI config or package scripts). If a run fails on a missing build output, build that package once and rerun. Add no new test framework. Name new test files with a `pr-qe` prefix in the folder where the repo's runner finds tests, and list them in `test_files`. At the end, ask whether to keep them. Save each run's output to `.yolo-merge/runs/<short commit>/evidence/<id>.log`.

## Screen scenarios: the True Runner

Use this when the build under review is reachable from Katalon, such as a preview, staging or test environment URL.

1. Resolve the project and repository with `list_projects` and `list_repositories`, as execute-test does.
2. Find a `PR QE` folder with `find_test_folders`, and create it and a subfolder named for the branch with `manage_test_folder` if they do not exist.
3. Create one manual test case per screen scenario with `create_test_case` in that subfolder. Put the preconditions in the precondition field, one step per plan step, and the `check` as the expected result of the last step. Name test accounts by role. Use test data or vault placeholders only if `find_datasets` or `find_vault_params` shows them in this session's tool list.
4. Run those cases with execute-test's manual Run with AI flow, from its consent preview on: `read_auts` in the same turn, the user's `browser_profile_mode`, private access through `list_test_cloud_tunnels` and `build_private_local_testing_config` for a local build, `create_test_run` with `mode: "manual"`, then `update_test_run` `START` with `execution_mode: "KATALON_AI"`, and polling. Follow execute-test for every rule of that flow, including licenses and refusals.
5. For each case, read `read_run_with_ai_evidence`. It is not in every tool list yet. Record the run link, the check that decided the case, the runner's reason, and the session video chapter of each step as evidence.
6. If `read_run_with_ai_evidence` is not in your tool list, read `read_execution` and `find_test_results` for the status, and `read_manual_ai_session` with `test_case_id` for step results. Record the status with `reason: "no step evidence available"`. It counts as not proved in the coverage map.

## Screen scenarios: the Desktop Runner CLI

Use this when the Desktop Runner CLI (`flow-run`) is on the PATH and the user wants a local run, or when the build only runs on this machine.

1. Write one Flow file per scenario to `.yolo-merge/runs/<short commit>/flows/<id>.json`, version 1.0.0. A web run starts on a blank page, so the first step opens the build URL. Then add the preconditions, then one step per plan step. Put test data in `context.metadata.data` and the `check` in the last step's `context.metadata.expected_result`:

```json
{
  "version": "1.0.0",
  "steps": [
    { "id": "open", "name": "Open http://localhost:3000" },
    { "id": "sign-in", "name": "Sign in as the viewer test account" },
    {
      "id": "open-admin-users",
      "name": "Open the admin users page",
      "context": { "metadata": { "expected_result": "Response is 403 and the page shows no user rows" } }
    }
  ]
}
```

2. Write the execution request to `.yolo-merge/runs/<short commit>/flows/request.json`. A local web run on Chrome:

```json
{ "execution": { "type": "web", "platform": "linux", "browser": "chrome", "browserVersion": "145" } }
```

   Use the platform, browser and provider setup the user's runner already has. Pass account values with `--values-file` or `--env-file` from the user's own files. Never write credentials into the Flow or the plan.
3. Run `flow-run --flow <flow file> --execution-request <request file> --output .yolo-merge/runs/<short commit>/flow-runs/<id>` for each scenario, in the background with a timeout.
4. Read the last lines of its output: the outcome and the run directory. `needs-human-input` means not tested, with the reason. Read `run.json` in the run directory for step results, and add the run directory's screenshots and recordings to `evidence`.

## Screen scenarios: this agent

When neither runner is available, drive the app with the browser or computer use tools this session has. Assert on page text or the DOM, take a screenshot after every step, and record a video or trace when the tools allow. Save them under `.yolo-merge/runs/<short commit>/evidence/`. When no such tool exists, mark the scenario not tested and name the runner that would close the gap.

## Proof

Every result needs a machine check and evidence. The minimum depends on the scenario:

| Scenario | Machine check | Evidence |
|---|---|---|
| Code | An assertion in the test, on a return value, a response, a row or an error class | The full log |
| Screen, True Runner or Desktop Runner | The runner's step check against the scenario's `check` | Per-step screenshots and the session video or recording |
| Screen, this agent | An assertion on page text, the DOM or the response | A screenshot per step, plus a video or trace when the tools allow |
| Static | The scanner rule id and its clean or failing result | The scanner output |

- **The check can fail.** For code scenarios, run the check on the base snapshot or against a known-bad value, and see it fail, before you trust a pass. For screen scenarios, make the `check` specific enough that a wrong page would fail it: a status, a text, a count. A check like "the page works" is not a check.
- **The expectation has a source:** the spec or docs of the behavior, the base snapshot, a reference implementation, the pull request description, or an existing test. A failure against an expectation with no source is needs confirmation, never a product defect.
- **Real code.** The test runs the code under review. A test that copies that code proves nothing about it.
- **Reruns.** Rerun a failure once when it involves timing, a browser, a network or a service. If the rerun passes, mark it unstable. A deterministic code failure needs no rerun. A Katalon rerun needs its own yes.
- **Bug card:** title, `file:lines`, steps to reproduce, expected and its source, actual, snapshot, evidence, and a one-line fix direction. A bug is confirmed after a second failing run, or after one failing run when it is a deterministic code failure.
- **Secrets.** Replace any key, token or password in evidence with `[REDACTED]`.

## QE panel

Print it in a code block. Keep each line under 100 characters and shorten long paths from the left.

```
╭─ PR QE  <branch> @ <short commit> + uncommitted changes
│ ✗ 1 bug (2 scenarios) · 5 passed · 1 unstable · 0 test defect · 1 blocked · 1 not tested
│
│ D1 missing authz check  src/admin.js:10-13
│   ✗ viewer opens admin users, gets 200      true runner · run link
│   ✗ viewer calls admin API, gets 200        evidence/S4.log
│   ✓ anonymous user gets 401                 evidence/S2.log
│ race condition          src/cart.js:40-58
│   ~ double add passes on rerun              evidence/S5.log
│ unsafe migration        db/0042.sql:3-9
│   - not tested: no disposable database
│
│ Coverage           proved / behaviors
│ auth/permissions   ████████████░░░░  3/4
│ concurrency        ████████░░░░░░░░  1/2
│ data/migrations    ░░░░░░░░░░░░░░░░  0/1  not tested
╰─ do not merge: D1 open
```

Bugs count distinct defects, with scenario counts in brackets. Coverage counts mapped behaviors that have a proved scenario, pass or fail. A behavior with risk and no proof is a gap: name it in the summary.

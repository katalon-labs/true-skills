# Verification note reference

Read this when you write the verification note.

It also holds the neighbor-case rule, the customer-report intake checklist, and the verdict table.

## Note template

Fill every field. Write `unknown` for a value the user did not give. Never guess a build or a key.

```markdown
## Verification: <defect key or short title>

- Verdict: <verified on <env> | not fixed on <env> | not verified>
- Defect: <defect key, or "none filed">
- Fix reference: <pull request, commit, or release, or "unknown">
- Environment: <QA | staging | production>, build <build or "unknown">
- Mode: <by hand | Run with AI>, <browser and OS>
- Repro case: <case ID> <case name>
- Neighbor case: <case ID> <case name>
- Run: <run link>
- Passes required: <n> (state why when n > 1)

Covered: <what the retest exercised>
Not covered: <what the fix touches that the retest did not exercise>

Follow-up: <hand-off, or "move the ticket in Jira or Azure DevOps (UI)">
```

Build the run link from the tenant host `<your.sub.domain>` when the link from a read tool does not resolve.

## Neighbor case

Pick one case. Use the first rule that gives a match.

1. A case linked to the same requirement as the repro case (`find_test_cases_by_requirement`).
2. A case in the same folder that runs the step before or after the fixed step (`find_test_cases`).
3. A case that `search` returns for the feature name, with `types: ["test_case"]`.

Skip a case that `fetch_test_stability_metrics` lists as FLAKY or ALWAYS_FAIL. Skip a case with "No test steps". Say which rule picked the case. If no rule gives a match, say so in the note and run the repro case alone.

## Customer-report intake

Ask for these before you design a repro case:

- The page or screen, and the action that failed.
- What the customer expected and what happened instead.
- Browser, OS, or device, and the time the issue happened.
- Whether a TrueTest session exists for that time. If yes, read it with `search_truetest_sessions` and `get_truetest_session`. Leave `include_raw_events` off unless a step needs the raw values.
- Whether the issue repeats, and how often.

Mask personal data before it reaches a case, a note, or a defect:

- Replace names, email addresses, phone numbers, and account or order numbers with placeholders such as `<customer email>`.
- Never copy a password, token, cookie, or one-time code. Never ask the user to paste one.
- Replace real customer data in test steps with test data from the project.
- Name no customer company in the case or the note.

## Covered and not covered

The note states both lists. A retest that exercised only part of the fix is partial. Say "partial" in the verdict line and list the rest under "Not covered".

Full retest:

> Covered: password reset link opens the reset form and the new password signs in, on staging build 2026.12.10, Chrome on Linux, by hand. Neighbor case: sign-in with the old password fails.
> Not covered: none in scope.

Partial retest:

> Covered: CSV import under 5 MB on QA, Run with AI, Chrome on Linux.
> Not covered: files over 5 MB, the Excel import path that the same fix changed, and production. Verdict: verified on QA (partial).

## Verdict table

| Result on the fix environment | Verdict | Next step |
|---|---|---|
| Pass, case not flaky | `verified on <env>` | Write the note. Feed `release-signoff` if a release is in scope. |
| Pass, case listed as FLAKY | `not verified` until the agreed pass count is reached | Ask how many passes the team wants. Run again after consent. State the count in the note. |
| Fail | `not fixed on <env>` | Hand the run link to `analyze-failures`. File a defect only when asked. |
| Blocked, "No test steps" | `not verified` | The case has no steps. Repair it with `update_test_cases` or hand off to `test-maintenance`. |
| Blocked, "Unsupported OTP" | `not verified` | The step needs a code from a device. Run that step by hand or use a test bypass code. |
| Blocked, other reason | `not verified` | Quote the reason. Fix the environment or data, then retest. |
| Run refused by the platform | `not verified` | Quote the refusal, such as a missing Test Execution - Cloud license. Stop. |

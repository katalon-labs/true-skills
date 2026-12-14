# Sign-off Record

Read this when you write the sign-off record.

The record has one header, one table per section, and one status line. Fill every section. Write "none" in a section with no rows. Never drop a section.

## Record template

```markdown
# QE sign-off: <release name>

| Field | Value |
|---|---|
| Release | <name or iteration>, window <start> to <end> |
| Project and repository | <project>, <repository> |
| Scope frozen at | <timestamp with time zone> |
| Record version | <v> |
| Signer | <name> |
| Status | GREEN, AMBER, or RED |
| Reason | <one line> |

## Environments

| Environment | AUT | Run | Type | Passed | Failed | Blocked | Not run |
|---|---|---|---|---|---|---|---|
| Staging regression | <AUT name> | [<run ID>](<link>) | Agentic, Manual, or Automated | n | n | n | n |
| Production smoke | <AUT name> | [<run ID>](<link>) | Agentic, Manual, or Automated | n | n | n | n |

## Blocked reasons

| Environment | Case | Reason | Kind |
|---|---|---|---|
| <env> | <case key> | <reason text> | test-asset gap, runner limit, or product |

## Scope and evidence

| Key | Priority | Evidence status | Cases | Latest result | Note |
|---|---|---|---|---|---|
| <key> | P0 to P3 | verified on <env>, partial (named gaps), no QE evidence, or not run - gated | <case keys> | <status, date, run ID> | <gap, AI-only pass, or sync date> |

## Gated items

| Key | Feature state on staging | Feature state on production | Recorded as |
|---|---|---|---|
| <key> | on or off | on or off | not run - gated |

## Known issues

| Defect | Severity | Status | Scope item | Found in |
|---|---|---|---|---|
| <defect key> | <severity> | open | <key> | <run ID> |

## Follow-ups

| Action | Owner |
|---|---|
| <action> | <person or skill> |

## Data used

- Window: <start> to <end>.
- Runs: <run IDs>.
- Defect read: `fetch_defects` per run, `fetch_defect_metrics` UNRESOLVED for <iteration>.
```

## Evidence status

| Status | Meaning |
|---|---|
| `verified on <env>` | Every linked case has a passed result on that environment inside the release window. Name each environment that holds a pass. |
| `partial (named gaps)` | Some cases passed. Name the cases that failed, stayed blocked, or did not run. |
| `no QE evidence` | No linked case, or no result inside the release window. |
| `not run - gated` | The item sits behind a feature turned on per organization, and the feature is off on that environment. It is not a failure. |

Two notes go in the row's Note column when they apply:

- AI-only pass: the only evidence is one Run with AI pass. Send the result to `analyze-failures` for an audit of the AI verdict when the item is P0 or P1.
- Stale sync: the requirement synced from Jira or Azure DevOps carries an `updatedAt` older than the release start. Quote the date.

A staging pass never sets `verified on production`. A pass on an unchanged rerun after a failure counts as flaky evidence. It never clears the failure on its own.

## Status mapping

Apply the gates in `release-analyze` first. Then map the result and apply the overrides in this order.

| Step | Condition | Status |
|---|---|---|
| Map | `release-analyze` gates give Ready | GREEN |
| Map | `release-analyze` gates give Ready with risk | AMBER |
| Map | `release-analyze` gates give Not ready | RED |
| Override | A P0 case failed in the production smoke run | RED, whatever the map gave |
| Override | A P0 or P1 item has `no QE evidence` | AMBER at best. Name the item in the reason |
| Override | An item is `not run - gated` | No change from that item alone |

The reason line names the condition that set the status. Example: "AMBER, one open major defect on a P2 item, no P0 or P1 gaps."

## Worked example

This example is illustrative. The release, keys, and counts are made up.

```markdown
# QE sign-off: Weekly release 2026-12-17

| Field | Value |
|---|---|
| Release | Weekly release 2026-12-17, window 2026-12-10 to 2026-12-17 |
| Project and repository | Example Shop, Web regression |
| Scope frozen at | 2026-12-17 09:40 UTC |
| Record version | 1 |
| Signer | <signer name> |
| Status | AMBER |
| Reason | One open major defect on SHOP-212 (P2). No P0 or P1 gaps. |

## Environments

| Environment | AUT | Run | Type | Passed | Failed | Blocked | Not run |
|---|---|---|---|---|---|---|---|
| Staging regression | Shop staging | [4101](<link>) | Automated | 78 | 1 | 1 | 0 |
| Production smoke | Shop production | [4107](<link>) | Agentic | 27 | 0 | 0 | 2 |

## Blocked reasons

| Environment | Case | Reason | Kind |
|---|---|---|---|
| Staging | TC-880 | No test steps | test-asset gap |

## Scope and evidence

| Key | Priority | Evidence status | Cases | Latest result | Note |
|---|---|---|---|---|---|
| SHOP-201 | P1 | verified on staging, production | TC-801, TC-802 | passed, 2026-12-17, 4107 | none |
| SHOP-207 | P2 | verified on production | TC-840 | passed, 2026-12-17, 4107 | AI-only pass, one Run with AI result |
| SHOP-212 | P2 | partial (TC-861 failed) | TC-860, TC-861 | failed, 2026-12-16, 4101 | Defect SHOP-230 open |
| SHOP-215 | P2 | not run - gated | TC-870, TC-871 | none on production | Feature off on production |

## Gated items

| Key | Feature state on staging | Feature state on production | Recorded as |
|---|---|---|---|
| SHOP-215 | on | off | not run - gated |

## Known issues

| Defect | Severity | Status | Scope item | Found in |
|---|---|---|---|---|
| SHOP-230 | Major | open | SHOP-212 | 4101 |

## Follow-ups

| Action | Owner |
|---|---|
| Add steps to TC-880 | create-test-cases |
| Retest SHOP-230 after the fix | verify-fix |
| Run SHOP-215 cases on production when the feature turns on | execute-test |

## Data used

- Window: 2026-12-10 to 2026-12-17.
- Runs: 4101, 4107.
- Defect read: `fetch_defects` per run, `fetch_defect_metrics` UNRESOLVED for Weekly release 2026-12-17.
```

Why AMBER: the gates give Ready with risk because of one open major defect on a P2 item. No P0 case failed on production, so the RED override does not apply. SHOP-215 is gated and does not lower the status. The two production cases that did not run are the SHOP-215 cases.

## Scope-change version

The scope can change after sign-off. Never edit a signed record. Write a new version and put this block on top of it.

```markdown
## Scope change

| Field | Value |
|---|---|
| Record version | <v + 1> |
| Replaces | version <v>, frozen at <timestamp> |
| Scope frozen at | <new timestamp> |
| Changed by | <name> |

| Change | Key | Evidence status | Effect on status |
|---|---|---|---|
| Added | <key> | <status> | <none, or the new status and why> |
| Removed | <key> | <status at removal> | <none, or the new status and why> |
```

Recount the environment table only when an added item brings new results. Recompute the status after every change. A removed item with an open defect keeps the defect in Known issues, with the note "item moved out of scope".

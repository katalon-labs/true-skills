# Scenario selection

## Risk areas

Score each area from 0 to 1: how likely is it that the diff changes it in a way a senior reviewer must check? Note the top file for each.

| Area | Question |
|---|---|
| auth/permissions | Authentication, authorization, sessions, tokens, roles or access checks changed in a way that could open a hole or lock users out? |
| payments/billing | Payments, billing, prices, invoices or money amounts changed in a way that could charge the wrong amount? |
| data/migrations | Schema, migrations, queries or stored data changed in a way that could lose, corrupt or lock data? |
| API contract | A public API, endpoint, exported function, message format or config contract that callers depend on changed? |
| concurrency | Threads, async code, locks, queues, caches or shared state changed in a way that could race or leak state between calls? |
| infra/config/CI | Deploy, build, CI, environment config or feature flags changed in a way that could break a deploy or leak a setting? |
| dependencies | Dependencies or lockfiles changed in a way that could bring breaking or vulnerable code? |
| UI | Interface code that users will see changed? |

**Hotspots.** For each hunk, pick the most likely bug type from the table below, or none, and score from 0 to 1 how likely it is that the hunk has that bug. Keep hotspots at 0.5 or higher, with `file:start-end`.

## Depth

| Risk | When | Test job |
|---|---|---|
| Low | Every area under 0.3, no hotspot | Run the existing and new tests that cover the changed files |
| Medium | An area at 0.3 or higher, no hotspot | Same, plus one scenario per behavior in the map. For a library or backend change, call each changed public function or endpoint with typical input |
| High | A hotspot at 0.5 or higher | The scenario set for each hotspot below, plus one scenario per remaining behavior |
| Blocker | A hotspot at 0.8 or higher in auth, payments or data, or a likely data loss | First write a test that reproduces the top hotspot. It should fail on this snapshot. If it passes, treat the hotspot as disproved and move to the next. Then do the high set |

A diff that adds tests always runs them first. A new test that fails on this snapshot is a product defect until proved otherwise.

## Techniques

| Technique | Use it when | Proof |
|---|---|---|
| Differential run | A base snapshot or a reference implementation exists (the old version, a standard library, the upstream it mirrors) | Same inputs on both, every difference listed. A difference outside the behavior map is a finding |
| Property check | A changed function is pure | One invariant (round trip, idempotent, ordered, within bounds) over 100 or more generated inputs. A counterexample is a bug, shrunk to the smallest input |
| Shared state check | The change writes to an object, cache or module value that outlives one call | Call it with input A, then input B, on the same instance and in parallel. B must not see A's state |
| Rendered output | The change affects anything a user sees, including templates, escaping and encoding | A screen scenario that asserts on the rendered text or DOM, with a screenshot |
| Static absence check | The bug type is a code pattern (injection, secret, unsafe call) and the repo has a pattern scanner configured | The rule id and the clean result for the changed files |
| Mutation check | Time allows and the repo has a mutation tool configured | Mutate only changed lines. A mutant that survives marks a line no test guards |

## Scenarios by bug type

Make each scenario concrete: the input, the user or caller, and the expected result. Target the hotspot's `file:lines`.

| Bug type | Scenarios to test |
|---|---|
| missing authz check | Call the changed route or action as an anonymous user, with an expired or revoked token, as a user with the wrong role, and as the owner of a different record. Expect a refusal, no data in the response, and no change in stored state. Then call it as an allowed user and expect success |
| injection | Send hostile input to each changed parameter: SQL quotes and comment markers, HTML and script tags, template syntax, shell metacharacters, path traversal, very long strings. Expect no extra rows read or written, no command run, no file read outside the allowed folder, and output escaped where it is shown |
| race condition | Run the changed operation twice at the same time on the same record or instance. For a create, spend or dedupe: one success and a clean refusal or no-op. For two different updates: both kept, or one explicit conflict error. Never a silent lost update or state leaking from one call to the next |
| null handling | Send each changed field as missing, null, empty, whitespace, 0, false, an empty list and a nested null. Expect a clear error or a documented default |
| off by one | Test zero items, one item, the limit minus one, exactly the limit and one past it. Test the first and last page, a zero or negative page size, both ends of any range, and position or offset values in output |
| breaking API change | Send the request shape from before this branch. Expect it accepted, with every old field and type in the response or return value. For exported functions, config and message formats, call them the way old callers do. Expect the same error class as before for bad input. A versioned error is fine only when the caller sends a version |
| unsafe migration | Only on a disposable local database. First print the connection target and confirm it is local. Run up, check constraints and backfilled data, run down, then up again. Check row counts against what the migration intends. For a destructive change, check that the app code from before this branch still works on the new schema |
| swallowed error | Make the dependency fail (timeout, error response, empty result). Expect the caller to see a failure, or the documented fallback, and no partial state saved. A log line with a success result is a fail |
| performance regression | Run the changed path with 1x and 10x input. Expect time and query count to grow at most in proportion. Far more than ten times the queries for ten times the input is a fail |
| secret leak | Search the diff, logs, error responses, stack traces, URLs and query strings for keys, tokens, passwords and auth headers. Expect none |

For each changed area at 0.5 or higher with no hotspot, add one scenario:

| Area | Scenario |
|---|---|
| auth/permissions | The missing authz check set for the changed route |
| payments/billing | A zero, negative and foreign-currency amount, rounding on a split, a refund, and the same charge sent twice (expect one charge) |
| data/migrations | The unsafe migration set |
| API contract | The breaking API change set |
| concurrency | The race condition set and the shared state check |
| infra/config/CI | A dry run or config check of the changed file with the tool the repo uses. Ask first if it reaches cloud or CI state |
| dependencies | Check the lockfile for known vulnerabilities with the repo's package tool, then call each code path that uses the changed package |
| UI | The changed screen at phone width, the empty state, long text and keyboard-only use, each with a screenshot |


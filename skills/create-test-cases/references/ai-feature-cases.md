# Test cases for AI features

Read this when the feature under test uses a model.

A model can give a different answer to the same prompt on each run. A case that expects one exact string then passes or fails at random. Write the expected result as a rubric, and let the plan set how often the case runs.

## Write the case

1. Tag the case `ai-feature`. `create_test_case` and `update_test_cases` write tags since 2026-11-05, and a new tag name is created on the fly. Find the set later with the `tags` filter of `find_test_cases`.
2. Write the expected result as MUST and SHOULD lines. Cite each line to an acceptance line, for example "MUST list only open orders (acceptance line 2)". Mark a line you inferred as CANDIDATE.
3. Write one "must not" case per guardrail, for example "must not show another user's data".
4. Write one case per connector or session state, for example signed in, signed out, connector linked, and connector missing.
5. Take the repeat count from the plan. `test-plan` sets it. Name the count in the case description.

## Prompt variants

Put prompt variants in a dataset as rows only when the dataset tools are in your tool list. The tools are `find_datasets` and `manage_test_case_data`, and they are not in every tool list yet. Otherwise write one case per variant.

## Results

- A failed MUST line goes to normal failure triage.
- A failed CANDIDATE line needs oracle review. Ask the owner whether the line holds. Do not file it as a defect.
- A feature turned off for the organization makes the case end Blocked. Record it as Blocked. Do not record it as Failed.

## Case table

Keep these columns for each case in the plan or the description.

| sample user prompt | expected behavior | must not do | regression link |
|---|---|---|---|
| "Summarize the failed runs from last week" | MUST name each failed run with its date (acceptance line 1). MUST say so when no run failed (acceptance line 3). SHOULD group runs by suite (CANDIDATE). | Must not invent a run. Must not include runs from another project. | Requirement CEL-6, and the defect filed when an earlier build invented a run |

`test-review` holds the review checklist for suites that test AI features.

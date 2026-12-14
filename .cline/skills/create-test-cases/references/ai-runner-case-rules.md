<!-- GENERATED from shared/references/ai-runner-case-rules.md - edit the source -->
# Cases that Run with AI executes

Read this when a case will run as an Agentic run (Run with AI), or when you review or repair one.

The runner reads each step the way a new tester would. It does not know what the author assumed, and it does not read other cases. A case written for a human can fail on the runner for reasons that are not product defects. Each rule below names the release that set it.

## Rules

1. **Navigate first.** Step 1 navigates to the AUT URL, or the run has an AUT environment. Since Release 2026-12-10 a case with no application address can stop at step 1 and ask for a navigation step. Some cases with no address still run every step, so do not rely on either outcome.
2. **Name where the value appears.** Each expected result names the place, for example "the Staging row shows Healthy". Since Release 2026-11-19 the runner checks the value in that exact place. If the words appear elsewhere on the page and the Staging row says something else, the step fails.
3. **Keep each step under 12,000 characters.** Put long background in the description. An over-limit step ends Blocked with a message that names the limit. The case then gets no per-step result and no AI Failure Analysis. Shorten or split the step.
4. **Key the per-step Test Data.** Write it as `key: value`, `key=value`, or JSON. Since Release 2026-12-10, `{{key}}` in the step reads that value. For example, Test Data `email: qa.user@example.com` with the step "Enter {{email}} in the Email field". A bare value with no key still fails.
5. **Attach upload files.** Since Release 2026-12-03 the runner uploads a file that is attached to the test case. Attach the file to the case and name it in the step, for example "Upload invoice-sample.pdf in the Attachment field". Some upload pages still stop and ask for input. Treat that stop as a runner limit.
6. **Keep device codes out.** Since Release 2026-12-10 a step that needs a code from SMS, a phone, or an authenticator app ends Blocked with "Unsupported OTP". Keep such steps in a manual case, or use a test bypass code from Test Data. Six-box OTP fields that take a typed code work.
7. **Name the dialog and the answer.** Write "Accept the confirm dialog" or "Answer the location alert with While using the app". Since Release 2026-12-10 the runner answers alert, confirm, and prompt dialogs and Android permission alerts. iOS permission alerts and the notification alert at first launch are not covered yet. On iOS, pre-grant the permissions and leave those alert steps out.
8. **One user goal per step.** Name the object and the data, for example "Add 2 units of Blue Mug to the cart". Do not describe screen locations or click paths such as "click the third icon at the top right".
9. **No fixed waits.** Do not write "wait up to N minutes". Write a poll-and-proceed step, for example "Refresh the Orders page until order 1042 shows Shipped". Keep it apart from the check that follows.
10. **Make the case self-contained.** Use an absolute URL and concrete data. Do not write "as before" or refer to another case in prose. When an agent rule names a shared sign-in case, use a Call Test Case step for it. Read the rules with `memory_list` and `memory_read`. The call is a step `action` object with `type` `call` and the target `test_case_id`.
11. **Start after a call where the call ends.** Since Release 2026-12-10 a Call Test Case step reports every child step, for example "2 of 2 passed". The next step continues on the page where the called case ended. Write the next step from that page.
12. **Do not trust typed values across a reload.** Since Release 2026-12-10 the Shared browser profile keeps one browser session across the cases of a run, so a sign-in held in session storage survives. A page reload can still drop typed values. Enter the value again after a reload.

## Review check

| Rule | What to flag | Severity |
|---|---|---|
| 1 | Step 1 is not navigation and the run has no AUT environment | Fix item |
| 2 | An expected result names a value but not where it appears | Fix item |
| 3 | A step over 12,000 characters | Fix item |
| 4 | `{{key}}` with no matching key in Test Data, or a bare Test Data value | Fix item |
| 5 | An upload step whose file is not attached to the case | Fix item |
| 6 | A code from SMS, a phone, or an authenticator app | Fix item |
| 7 | A dialog step with no answer named, or an iOS permission alert step | Fix item |
| 8 | Screen locations, click paths, or several goals in one step | Fix item |
| 9 | A fixed wait | Fix item. In a smoke case, Reject for pipeline |
| 10 | "As before", a relative URL, placeholder data, or prose that points at another case | Fix item |
| 11 | A step after a call that assumes a page other than where the called case ends | Fix item |
| 12 | A check that needs a typed value to survive a page reload | Fix item |

## Repair

Fix a case with `update_test_cases` and the `UPDATE_CONTENT` action. The action replaces all steps, so send the full step list and keep every Call Test Case step. Preview the changes and get one confirmation for the set. Then read each case back with `read_test_cases` and `content_type` `FLOW`, and compare the steps with the preview.

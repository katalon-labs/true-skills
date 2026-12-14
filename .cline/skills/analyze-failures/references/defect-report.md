<!-- GENERATED from shared/references/defect-report.md - edit the source -->
# Defect report template

Read this before you call `create_defect` or write a tracker ticket by hand.

Without a description, `create_defect` puts the raw error message in the ticket. A developer cannot reproduce from it. Build the description from the case and the result instead.

## Fields

| Field | What to write |
|---|---|
| Summary | The wrong behavior in one line. Never the raw error. |
| Environment | AUT environment, host, browser, OS, and device. Take them from `find_test_results` with `include_details: true`. |
| Build or version | The application build or version, when known. |
| Preconditions | The account role and the data the steps need. |
| Steps to reproduce | Numbered steps from sign-in, taken from the case steps. |
| Expected | The expected result of the case. |
| Actual | The observed values, the error detail, and the failed assertion. |
| Evidence | The run link, the result ID, the session video chapter, and the artifact names. |
| Severity proposal | A proposed severity with one reason. The user decides. |
| Frequency | n of m runs, from the run history. |

The minimum is six fields: name (the summary line), summary, expected, actual, steps to reproduce, and severity. Add the others when the data exists.

## Example

```text
Summary:      Checkout total ignores the 10% coupon for a cart over 100 USD
Environment:  Staging, Chrome 131, Windows 11
Preconditions: Shopper role, cart with 2 items worth 120 USD, coupon SAVE10 active
Steps:        1. Sign in as the shopper. 2. Open the cart. 3. Apply SAVE10. 4. Open checkout.
Expected:     Total shows 108.00 USD.
Actual:       Total shows 120.00 USD. Assertion "total equals 108.00" failed.
Evidence:     Run 8842, result 551203, session chapter 4, checkout.png
Severity:     Major (proposed). Customers pay the full price.
Frequency:    3 of 3 runs since the last build
```

## Rules

- Write it so a person can read and verify each line.
- Leave out secrets and personal data. Mask account names and emails.
- Never invent a stack trace, a defect key, or a value you did not observe.
- File one defect per cluster. List the other affected cases in the description.
- Check for duplicates with `fetch_defects` first.
- Preview the summary and description, get one yes, call `create_defect`, then read back with `fetch_defects`.
- For a finding in an AI feature, quote the prompt and the rubric line that the answer broke.

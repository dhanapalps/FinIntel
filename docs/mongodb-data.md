# MongoDB data used by FinIntel

All saved application widgets and loan lists are read from MongoDB through Spring Boot GraphQL. No mock records are created automatically. New applications submitted through the forms are saved to the existing collections.

Connect MongoDB Compass to `mongodb://localhost:27017`.

| Database | Collection | Used by |
| --- | --- | --- |
| `mang_bank` | `loan_applications` | Personal Loan widget and submissions |
| `mang_bank` | `profiles` | Personal Loan account overview |
| `finintel_auto_loan` | `auto_loan_applications` | Auto Loan widget, submissions and saved applications |

Empty collections display an empty state. Refresh the shell widgets after changing data in Compass.

## Account overview

The Personal Loan API reads one profile with `_id: "primary"` from `mang_bank.profiles`. To use another existing profile, set `DASHBOARD_PROFILE_ID` to its string `_id` before starting the API. This is local portfolio configuration, not user authentication.

Add your account document in Compass using these fields and your own development data:

| Field | BSON type | Meaning |
| --- | --- | --- |
| `_id` | String | `primary`, or the configured profile ID |
| `name` | String | Display name |
| `balance` | Decimal128 | Saved available balance |
| `income` | Decimal128 | Saved income figure |
| `spending` | Decimal128 | Saved spending figure |
| `savings` | Decimal128 | Saved savings figure |
| `transactions` | Array | Saved activity; an empty array is valid |
| `accountLastFour` | String, optional | Account suffix displayed only when present |
| `savingsGoal` | Decimal128, optional | Positive savings target; no target is fabricated |

Each transaction contains string fields `merchant`, `category`, and `date` (ISO date), plus a Decimal128 `amount`. Omitted or null `transactions` are treated as an empty list. Core financial fields must be present; missing account data is never replaced with mock balances.

The API does not create an account profile on first read. If the configured profile does not exist, GraphQL returns `dashboard: null`, REST returns HTTP 204, and the overview displays saved loan applications without an account section. A missing account profile never prevents loan data from loading.

## Removed development fixtures

The known seeded account and eight setup/test loan records were backed up locally before removal. The unrelated saved `Test1` application was preserved. The backup is in the ignored `.runtime/mock-data-backup-*.jsonl` file; each line stores a database name, collection name, and the original document in MongoDB Extended JSON. It is not included in Git.

Automated tests use isolated repository fixtures. Live smoke scripts do not create demo applications by default; their explicit `-SaveDemoApplication` or `-SaveDemoApplications` switch enables write checks when needed.

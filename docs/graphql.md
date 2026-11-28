# GraphQL in FinIntel

Angular now sends GraphQL queries and mutations using its existing `HttpClient`. Spring for GraphQL resolves those operations through the same loan services and Spring Data MongoDB repositories used by REST. No additional server is needed. No mock profiles or applications are created on startup or read. See [MongoDB data setup](mongodb-data.md) for the account document fields.

Each micro app owns its schema and endpoint. Angular Module Federation remains responsible for loading the UI; it is separate from GraphQL schema federation. There is no GraphQL gateway in this setup.

| App | Direct GraphQL endpoint | Interactive GraphiQL |
| --- | --- | --- |
| Personal Loan | `http://127.0.0.1:8080/api/personal-loans/graphql` | `http://127.0.0.1:8080/graphiql` |
| Auto Loan | `http://127.0.0.1:8081/api/auto-loans/graphql` | `http://127.0.0.1:8081/graphiql` |

The shell proxies the personal endpoint to port 8080 and the auto endpoint to port 8081. Both standalone Angular apps use their existing `/api` proxies. Run all five servers and MongoDB as described in the root README. GraphiQL is enabled for this local portfolio project.

## Queries

Run this in the Personal Loan GraphiQL editor:

```graphql
query PersonalDashboard {
  dashboard {
    name
    balance
    transactions { merchant amount }
  }
  recentPersonalLoans {
    id applicantName amount termMonths purpose status createdAt
  }
}
```

Run this in the Auto Loan editor:

```graphql
query AutoDashboard {
  recentAutoLoans {
    id applicantName vehicleMake vehicleModel loanAmount status createdAt
  }
  autoLoans { id vehicleMake vehicleModel loanAmount }
}
```

Both widget queries return at most ten records, ordered newest first. `autoLoans` returns the latest twenty applications. `autoLoan(id: ID!)` reads a single saved auto application. Summary types omit email addresses.

## Mutations

Personal Loan:

```graphql
mutation ApplyPersonalLoan($input: PersonalLoanInput!) {
  applyPersonalLoan(input: $input) { id amount status createdAt }
}
```

Use these query variables (fictional demo details):

```json
{"input":{"applicantName":"GraphQL Demo","email":"graphql@example.com","amount":15000.25,"termMonths":36,"purpose":"Education"}}
```

Auto Loan:

```graphql
mutation ApplyAutoLoan($input: AutoLoanInput!) {
  applyAutoLoan(input: $input) { id loanAmount status createdAt }
}
```

```json
{"input":{"applicantName":"GraphQL Demo","email":"graphql@example.com","vehicleMake":"Toyota","vehicleModel":"Corolla","vehicleCondition":"New","vehiclePrice":30000.25,"downPayment":5000,"termMonths":60}}
```

The server validates fields before saving, restricts terms to twelve-month increments, and calculates auto financing as vehicle price minus down payment. MongoDB collections and existing documents remain the same: `mang_bank.loan_applications` and `finintel_auto_loan.auto_loan_applications`.

Amounts use GraphQL `Float` to match the existing Angular numeric models; Java validation and calculations use `BigDecimal` with a maximum of two fractional digits. This portfolio API is not a production money transport contract; an exact decimal scalar or integer minor units would be appropriate for that contract.

The `dashboard` query is nullable: a missing configured profile returns `dashboard: null` without an error. REST `GET /api/dashboard` returns HTTP 204 in the same case. The Personal Loan overview still displays saved loan applications; account details appear only when a profile exists. Optional `accountLastFour` and `savingsGoal` fields come from MongoDB; missing values do not get fabricated replacements.

## Errors and checks

GraphQL execution errors can arrive with HTTP 200. Each Angular app's `graphql-client.ts` checks the response `errors` array and sends failures to the existing UI error handlers. Failed mutations never display success. Mutations use variables instead of interpolated user input.

Resolvers report validation errors as `BAD_REQUEST`, missing auto applications as `NOT_FOUND`, and database failures with a safe message. Existing REST routes remain available.

Run API tests with `./gradlew.bat test` in each API folder and production builds with `npm.cmd run build` in each Angular folder. Run read-only and invalid-input live checks from the project root:

```powershell
./scripts/smoke-test-graphql.ps1
```

To also save one fictional application to each database and verify persistence through REST:

```powershell
./scripts/smoke-test-graphql.ps1 -SaveDemoApplications
```

Spring configuration follows the [Spring Boot GraphQL documentation](https://docs.spring.io/spring-boot/3.5/reference/web/spring-graphql.html).

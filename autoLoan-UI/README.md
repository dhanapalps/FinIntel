# FinIntel Auto Loan UI

Independent Angular 21 / TypeScript application for FinIntel bank's Auto Loan product.

```powershell
npm ci
npm start
```

Open **http://127.0.0.1:4202**. Saved applications: **http://127.0.0.1:4202/applications**.

The dev proxy forwards `/api` and `/actuator` to the Auto Loan API on **8081**. Start MongoDB and `autoLoan-api` first. Node 22.12+ within the Node 22 line is supported; the workspace uses Node 22.22.1.

Features: vehicle details, new/used selection, price and down payment inputs, terms from 12–84 months, form validation, illustrative amortization calculator, saved application confirmation, latest 20 applications, empty/loading/error states and responsive FinIntel styling.

The calculator uses a fixed illustrative annual rate of **8.5%** without fees. The financed amount is vehicle price minus down payment. Estimated total loan repayment excludes down payment, taxes, insurance and registration. Use fictional applicant data; no real financing or credit check is performed.

```powershell
npm run build
```

Output: `dist/autoLoan-UI`. A production host must serve SPA routes and forward API traffic to the independently deployed API; `proxy.conf.json` is for the development server.

## Module Federation

This is MFE2, exposing ./Routes from http://127.0.0.1:4202/remoteEntry.js. The shell on port 4200 loads it under /auto-loan. See [shell documentation](../shell/README.md) for architecture and startup.

<!-- BEGIN FILE FLOW -->
## File connections: submitting an Auto Loan application

Follow one action: submitting an Auto Loan application. Read the flow from **1 at the top to 8 at the bottom**. Each arrow shows the next call. The response returns through the same layers in reverse order; response arrows are kept out of the flowchart so the start remains at the top.

```mermaid
flowchart TD
    A["1. Angular form<br/>auto-loan.component.ts"]
    B["2. Angular API service<br/>auto-loan-api.service.ts"]
    C["3. HTTP POST<br/>graphql-client.ts"]
    D["4. Spring GraphQL validates operation<br/>schema.graphqls"]
    E["5. Resolver validates fields<br/>LoanGraphQlController.java"]
    F["6. Business logic<br/>AutoLoanService.java"]
    G["7. Database repository<br/>AutoLoanRepository.java"]
    H[("8. MongoDB<br/>finintel_auto_loan.auto_loan_applications")]
    A -->|"submit calls api.apply"| B
    B -->|"mutation + input variables"| C
    C -->|"/api/auto-loans/graphql"| D
    D -->|"applyAutoLoan"| E
    E -->|"service.apply input"| F
    F -->|"save application"| G
    G -->|"insert document"| H
```

| Step / supporting file | Connection |
| --- | --- |
| 1. [auto-loan.component.ts](src/app/auto-loan.component.ts) | The form's submit event calls `submit()`, checks form validity, and calls `this.api.apply(this.form.getRawValue())`. |
| 2. [auto-loan-api.service.ts](src/app/auto-loan-api.service.ts) | `AutoLoanApiService.apply()` builds the `applyAutoLoan` mutation and passes form values in `input` variables. |
| 3. [graphql-client.ts](src/app/graphql-client.ts) | `HttpClient.post()` sends `{ query, variables }` to `/api/auto-loans/graphql`. The helper also checks GraphQL response errors. |
| 4. [schema.graphqls](../autoLoan-api/src/main/resources/graphql/schema.graphqls) | Defines `applyAutoLoan(input: AutoLoanInput!): AutoLoan!`. Spring validates the operation and GraphQL types before resolving it. |
| 5. [LoanGraphQlController.java](../autoLoan-api/src/main/java/com/finintel/autoloan/LoanGraphQlController.java) | `@MutationMapping` connects the operation name to `applyAutoLoan()`. `@Argument` binds the input to `AutoLoanRequest`; Jakarta Validator checks fields before calling `service.apply(input)`. |
| 6. [AutoLoanService.java](../autoLoan-api/src/main/java/com/finintel/autoloan/AutoLoanService.java) | Checks the term, calculates vehicle price minus down payment, requires at least $1,000 financed, and assigns SUBMITTED and a timestamp. Calls the repository's `save()`. |
| 7. [AutoLoanRepository.java](../autoLoan-api/src/main/java/com/finintel/autoloan/AutoLoanRepository.java) | Extends `MongoRepository<AutoLoanRecord, String>`; Spring Data implements `save()`. |
| 8. [AutoLoanRecord.java](../autoLoan-api/src/main/java/com/finintel/autoloan/AutoLoanRecord.java) | `@Document("auto_loan_applications")` maps the saved object to its collection; `@Id` maps its document ID. |
| Input: [AutoLoanRequest.java](../autoLoan-api/src/main/java/com/finintel/autoloan/AutoLoanRequest.java) | Defines input fields and field validation constraints. It is the data passed to the resolver, not an additional calling layer. |
| Configuration: [application.properties](../autoLoan-api/src/main/resources/application.properties) | Configures port 8081, the GraphQL HTTP path, and the MongoDB connection to `finintel_auto_loan`. |
| Error handling: [GraphQlExceptionResolver.java](../autoLoan-api/src/main/java/com/finintel/autoloan/GraphQlExceptionResolver.java) | Maps validation, business-rule, missing-record, and database exceptions into GraphQL errors. |

When running standalone on **4202**, [the UI proxy](proxy.conf.json) forwards requests to **8081**. When opened in the shell at `/auto-loan`, [the shell proxy](../shell/proxy.conf.json) forwards the same relative endpoint to the API. The remote UI executes in the shell's browser page.

### Submission sequence

This sequence shows the successful path, including the response back to the form.

```mermaid
sequenceDiagram
    actor User
    participant Form as auto-loan.component.ts
    participant API as auto-loan-api.service.ts
    participant HTTP as graphql-client.ts
    participant GQL as Spring GraphQL + schema.graphqls
    participant Resolver as LoanGraphQlController.java
    participant Service as AutoLoanService.java
    participant Repo as AutoLoanRepository.java
    participant DB as MongoDB
    User->>Form: Submit Auto Loan application
    Form->>Form: Check Angular form validity
    Form->>API: apply(form values)
    API->>HTTP: graphql(mutation, input variables)
    HTTP->>GQL: POST /api/auto-loans/graphql via development proxy
    GQL->>GQL: Validate operation against schema
    GQL->>Resolver: applyAutoLoan(input)
    Resolver->>Resolver: Validate AutoLoanRequest
    Resolver->>Service: apply(input)
    Service->>Service: Check loan rules
    Service->>Repo: save(AutoLoanRecord)
    Repo->>DB: Insert into auto_loan_applications
    DB-->>Repo: Saved record with ID
    Repo-->>Service: AutoLoanRecord
    Service-->>Resolver: Saved record
    Resolver-->>GQL: Mutation result
    GQL-->>HTTP: JSON data with requested fields
    HTTP-->>API: GraphQL data
    API-->>Form: Saved application
    Form-->>User: Confirmation and reference ID
```

Invalid Angular forms stop before HTTP. Invalid GraphQL operations stop before the resolver. Invalid fields or loan rules stop before the repository write. Database failures return errors; the form displays success only after the save returns successfully. Opening or refreshing a saved list issues a new query; there is no automatic database push.

See [all-project diagrams](../docs/data-flow.md), [GraphQL examples](../docs/graphql.md), and [MongoDB setup](../docs/mongodb-data.md).
<!-- END FILE FLOW -->

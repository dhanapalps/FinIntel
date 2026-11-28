# FinIntel Personal Loan API

Spring Boot 3.5.7, Java 17-compatible source, Gradle 8.14.3, and Spring Data MongoDB. Default port: **8080**.

Run from this folder with MongoDB available:

```powershell
./gradlew.bat test bootJar
./gradlew.bat bootRun
```

GraphQL endpoint: `POST /api/personal-loans/graphql`. GraphiQL: `http://127.0.0.1:8080/graphiql`.
MongoDB URI defaults to `mongodb://localhost:27017/mang_bank`. Override it with `MONGODB_URI`; override the API port with `PORT`.
The account profile ID defaults to `primary` and can be configured using `DASHBOARD_PROFILE_ID`. No profile or application data is seeded automatically.

Existing REST routes remain available: `GET /api/dashboard`, `GET /api/loans/recent`, `POST /api/loans`, and `GET /actuator/health`.

<!-- BEGIN FILE FLOW -->
## File connections: submitting a Personal Loan application

Follow one action: submitting a Personal Loan application. Read the flow from **1 at the top to 8 at the bottom**. Each arrow shows the next call. The response returns through the same layers in reverse order; response arrows are kept out of the flowchart so the start remains at the top.

```mermaid
flowchart TD
    A["1. Angular form<br/>loan.component.ts"]
    B["2. Angular API service<br/>bank-api.service.ts"]
    C["3. HTTP POST<br/>graphql-client.ts"]
    D["4. Spring GraphQL validates operation<br/>schema.graphqls"]
    E["5. Resolver validates fields<br/>LoanGraphQlController.java"]
    F["6. Business logic<br/>BankService.java"]
    G["7. Database repository<br/>LoanRepository.java"]
    H[("8. MongoDB<br/>mang_bank.loan_applications")]
    A -->|"submit calls api.apply"| B
    B -->|"mutation + input variables"| C
    C -->|"/api/personal-loans/graphql"| D
    D -->|"applyPersonalLoan"| E
    E -->|"service.apply input"| F
    F -->|"save application"| G
    G -->|"insert document"| H
```

| Step / supporting file | Connection |
| --- | --- |
| 1. [loan.component.ts](../personalLoan-UI/src/app/loan.component.ts) | The form's submit event calls `submit()`, checks form validity, and calls `this.api.apply(this.form.getRawValue())`. |
| 2. [bank-api.service.ts](../personalLoan-UI/src/app/bank-api.service.ts) | `BankApiService.apply()` builds the `applyPersonalLoan` mutation and passes form values in `input` variables. |
| 3. [graphql-client.ts](../personalLoan-UI/src/app/graphql-client.ts) | `HttpClient.post()` sends `{ query, variables }` to `/api/personal-loans/graphql`. The helper also checks GraphQL response errors. |
| 4. [schema.graphqls](src/main/resources/graphql/schema.graphqls) | Defines `applyPersonalLoan(input: PersonalLoanInput!): PersonalLoan!`. Spring validates the operation and GraphQL types before resolving it. |
| 5. [LoanGraphQlController.java](src/main/java/com/finintel/LoanGraphQlController.java) | `@MutationMapping` connects the operation name to `applyPersonalLoan()`. `@Argument` binds the input to `LoanRequest`; Jakarta Validator checks fields before calling `service.apply(input)`. |
| 6. [BankService.java](src/main/java/com/finintel/BankService.java) | Checks that the term is a twelve-month increment; assigns SUBMITTED and the current timestamp. Calls the repository's `save()`. |
| 7. [LoanRepository.java](src/main/java/com/finintel/LoanRepository.java) | Extends `MongoRepository<LoanApplication, String>`; Spring Data implements `save()`. |
| 8. [LoanApplication.java](src/main/java/com/finintel/LoanApplication.java) | `@Document("loan_applications")` maps the saved object to its collection; `@Id` maps its document ID. |
| Input: [LoanRequest.java](src/main/java/com/finintel/LoanRequest.java) | Defines input fields and field validation constraints. It is the data passed to the resolver, not an additional calling layer. |
| Configuration: [application.properties](src/main/resources/application.properties) | Configures port 8080, the GraphQL HTTP path, and the MongoDB connection to `mang_bank`. |
| Error handling: [GraphQlExceptionResolver.java](src/main/java/com/finintel/GraphQlExceptionResolver.java) | Maps validation, business-rule, missing-record, and database exceptions into GraphQL errors. |

When running standalone on **4201**, [the UI proxy](../personalLoan-UI/proxy.conf.json) forwards requests to **8080**. When opened in the shell at `/personal-loan/apply`, [the shell proxy](../shell/proxy.conf.json) forwards the same relative endpoint to the API. The remote UI executes in the shell's browser page.

### Submission sequence

This sequence shows the successful path, including the response back to the form.

```mermaid
sequenceDiagram
    actor User
    participant Form as loan.component.ts
    participant API as bank-api.service.ts
    participant HTTP as graphql-client.ts
    participant GQL as Spring GraphQL + schema.graphqls
    participant Resolver as LoanGraphQlController.java
    participant Service as BankService.java
    participant Repo as LoanRepository.java
    participant DB as MongoDB
    User->>Form: Submit Personal Loan application
    Form->>Form: Check Angular form validity
    Form->>API: apply(form values)
    API->>HTTP: graphql(mutation, input variables)
    HTTP->>GQL: POST /api/personal-loans/graphql via development proxy
    GQL->>GQL: Validate operation against schema
    GQL->>Resolver: applyPersonalLoan(input)
    Resolver->>Resolver: Validate LoanRequest
    Resolver->>Service: apply(input)
    Service->>Service: Check loan rules
    Service->>Repo: save(LoanApplication)
    Repo->>DB: Insert into loan_applications
    DB-->>Repo: Saved record with ID
    Repo-->>Service: LoanApplication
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

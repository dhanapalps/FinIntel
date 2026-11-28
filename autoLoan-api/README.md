# FinIntel Auto Loan API

Independent Java / Spring Boot 3.5.7 project. Uses Java 17-compatible source and the Gradle 8.14.3 wrapper.

```powershell
$env:JAVA_HOME='C:/Program Files/Java/jdk-23'
.\gradlew.bat test bootJar
.\gradlew.bat bootRun
```

Default port: **8081**. MongoDB: `mongodb://localhost:27017/finintel_auto_loan`. Override with `PORT` and `MONGODB_URI`. Collection: **auto_loan_applications**. Uses the existing local MongoDB server on port 27017; no additional database server is needed. The database and collection appear after the first successful save.

| Method | Endpoint | Result |
| --- | --- | --- |
| GET | `/actuator/health` | API and MongoDB health |
| GET | `/api/auto-loans` | Latest 20 applications, newest first |
| GET | `/api/auto-loans/{id}` | Saved application or 404 |
| POST | `/api/auto-loans` | Validate and save; returns 201 |

```json
{
  "applicantName": "Portfolio Demo",
  "email": "demo@example.com",
  "vehicleMake": "Toyota",
  "vehicleModel": "Corolla",
  "vehicleCondition": "New",
  "vehiclePrice": 30000,
  "downPayment": 5000,
  "termMonths": 60
}
```

Vehicle price: $1,000–$150,000. Down payment: $0–$149,000. Both accept at most two decimal places. The financed amount must be at least $1,000. Terms: 12–84 months in 12-month increments. Condition: `New` or `Used`. The server computes `loanAmount` and sets status and creation time. Invalid requests return 400; database connection failures return 503.

This local portfolio app has a shared demo workspace and no authentication. Use fictional details. It does not make lending decisions or issue real loans.

The shell dashboard uses `GET /api/auto-loans/recent` for up to 10 newest application summaries, sorted by creation time and ID descending. This endpoint omits email and is separate from the existing 20-record application list.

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
| 1. [auto-loan.component.ts](../autoLoan-UI/src/app/auto-loan.component.ts) | The form's submit event calls `submit()`, checks form validity, and calls `this.api.apply(this.form.getRawValue())`. |
| 2. [auto-loan-api.service.ts](../autoLoan-UI/src/app/auto-loan-api.service.ts) | `AutoLoanApiService.apply()` builds the `applyAutoLoan` mutation and passes form values in `input` variables. |
| 3. [graphql-client.ts](../autoLoan-UI/src/app/graphql-client.ts) | `HttpClient.post()` sends `{ query, variables }` to `/api/auto-loans/graphql`. The helper also checks GraphQL response errors. |
| 4. [schema.graphqls](src/main/resources/graphql/schema.graphqls) | Defines `applyAutoLoan(input: AutoLoanInput!): AutoLoan!`. Spring validates the operation and GraphQL types before resolving it. |
| 5. [LoanGraphQlController.java](src/main/java/com/finintel/autoloan/LoanGraphQlController.java) | `@MutationMapping` connects the operation name to `applyAutoLoan()`. `@Argument` binds the input to `AutoLoanRequest`; Jakarta Validator checks fields before calling `service.apply(input)`. |
| 6. [AutoLoanService.java](src/main/java/com/finintel/autoloan/AutoLoanService.java) | Checks the term, calculates vehicle price minus down payment, requires at least $1,000 financed, and assigns SUBMITTED and a timestamp. Calls the repository's `save()`. |
| 7. [AutoLoanRepository.java](src/main/java/com/finintel/autoloan/AutoLoanRepository.java) | Extends `MongoRepository<AutoLoanRecord, String>`; Spring Data implements `save()`. |
| 8. [AutoLoanRecord.java](src/main/java/com/finintel/autoloan/AutoLoanRecord.java) | `@Document("auto_loan_applications")` maps the saved object to its collection; `@Id` maps its document ID. |
| Input: [AutoLoanRequest.java](src/main/java/com/finintel/autoloan/AutoLoanRequest.java) | Defines input fields and field validation constraints. It is the data passed to the resolver, not an additional calling layer. |
| Configuration: [application.properties](src/main/resources/application.properties) | Configures port 8081, the GraphQL HTTP path, and the MongoDB connection to `finintel_auto_loan`. |
| Error handling: [GraphQlExceptionResolver.java](src/main/java/com/finintel/autoloan/GraphQlExceptionResolver.java) | Maps validation, business-rule, missing-record, and database exceptions into GraphQL errors. |

When running standalone on **4202**, [the UI proxy](../autoLoan-UI/proxy.conf.json) forwards requests to **8081**. When opened in the shell at `/auto-loan`, [the shell proxy](../shell/proxy.conf.json) forwards the same relative endpoint to the API. The remote UI executes in the shell's browser page.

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

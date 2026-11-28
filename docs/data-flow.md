# FinIntel data flow and sequence diagrams

These diagrams describe the current implementation. GitHub renders the Mermaid blocks as diagrams.

## Project-specific submission flows

Each project README contains a numbered file-by-file submission flow. Both loan UI and API guides also include a successful submission sequence diagram.

| Project | Guide |
| --- | --- |
| Shell | [Opening either app and forwarding submissions](../shell/README.md#file-connections-opening-an-app-and-submitting-an-application) |
| Personal Loan UI | [Submitting a Personal Loan application](../personalLoan-UI/README.md#file-connections-submitting-a-personal-loan-application) |
| Personal Loan API | [Processing a Personal Loan application](../personalLoan-api/README.md#file-connections-submitting-a-personal-loan-application) |
| Auto Loan UI | [Submitting an Auto Loan application](../autoLoan-UI/README.md#file-connections-submitting-an-auto-loan-application) |
| Auto Loan API | [Processing an Auto Loan application](../autoLoan-api/README.md#file-connections-submitting-an-auto-loan-application) |

## Application data flow

Arrows in the flowchart show requests or database operations. Responses return through the same layers in reverse order; see the sequence diagrams below. The Angular shell loads the two remote UIs through Module Federation; API calls use GraphQL over HTTP.

```mermaid
flowchart TD
    A["1. Open a loan form<br/>Shell or standalone Angular app"]
    B["2. Submit form<br/>loan.component.ts or auto-loan.component.ts"]
    C["3. API service<br/>bank-api.service.ts or auto-loan-api.service.ts"]
    D["4. Send mutation and variables<br/>graphql-client.ts"]
    E["5. Forward HTTP request<br/>Active Angular proxy.conf.json"]
    PG["6. Personal Loan Spring GraphQL :8080<br/>schema.graphqls"]
    AG["6. Auto Loan Spring GraphQL :8081<br/>schema.graphqls"]
    PR["7. Personal Loan resolver<br/>LoanGraphQlController.java"]
    AR["7. Auto Loan resolver<br/>LoanGraphQlController.java"]
    PS["8. Personal Loan rules<br/>BankService.java"]
    AS["8. Auto Loan rules and financing calculation<br/>AutoLoanService.java"]
    PM["9. LoanRepository.java"]
    AM["9. AutoLoanRepository.java"]
    PD[("10. MongoDB<br/>mang_bank.loan_applications")]
    AD[("10. MongoDB<br/>finintel_auto_loan.auto_loan_applications")]
    A --> B --> C --> D --> E
    E -->|"/api/personal-loans/graphql"| PG
    E -->|"/api/auto-loans/graphql"| AG
    PG --> PR --> PS --> PM --> PD
    AG --> AR --> AS --> AM --> AD
```

GraphQL is part of each Spring Boot process, not an additional server. Module Federation combines the UI apps; there is no GraphQL gateway or federated GraphQL schema in this setup. The proxy is development routing. A deployed setup needs equivalent routing to the two APIs.

## Read sequence: Personal Loan overview and Refresh

The overview requests saved loan summaries and an optional account profile in one GraphQL operation. The loan list does not require an account profile.

```mermaid
sequenceDiagram
    actor User
    participant UI as Angular overview
    participant Client as BankApiService + HttpClient
    participant GQL as Spring GraphQL :8080
    participant Resolver as LoanGraphQlController
    participant Service as BankService
    participant Repo as Mongo repositories
    participant DB as MongoDB mang_bank

    User->>UI: Open overview or click Refresh
    UI->>Client: overview()
    Client->>GQL: POST /api/personal-loans/graphql through UI proxy
    Note over Client,GQL: PersonalLoanOverview query selects dashboard and recentPersonalLoans
    GQL->>GQL: Validate query against schema
    GQL->>Resolver: Resolve dashboard and recentPersonalLoans
    Note over Resolver,DB: These two field resolutions have no required order
    Resolver->>Service: dashboard()
    Service->>Repo: profiles.findById(configured profile ID)
    Repo->>DB: Find profile document
    DB-->>Repo: Profile document or no match
    Repo-->>Service: Optional profile
    Service-->>Resolver: Profile or null; no seed data written
    Resolver->>Service: recentLoans()
    Service->>Repo: findTop10ByOrderByCreatedAtDescIdDesc()
    Repo->>DB: Find latest 10 loan applications
    DB-->>Repo: Saved application documents
    Repo-->>Service: Loan records
    Service-->>Resolver: Summary records without email
    Resolver-->>GQL: Resolved values
    GQL-->>Client: JSON data with only selected fields
    Client-->>UI: Observable result
    UI->>UI: Update table, recent amount and counts
```

The shell widgets use `recentPersonalLoans` and `recentAutoLoans` in separate requests to the respective APIs. Auto Loan's saved applications page uses `autoLoans`, which returns the latest twenty records.

## Write sequence: submitting a loan application

This sequence applies to both loan forms. The selected app determines the endpoint, service, repository, and MongoDB collection.

```mermaid
sequenceDiagram
    actor User
    participant UI as Angular loan form
    participant Client as Angular API service + HttpClient
    participant GQL as Spring GraphQL
    participant Resolver as LoanGraphQlController
    participant Service as BankService or AutoLoanService
    participant Repo as Spring Data MongoDB repository
    participant DB as MongoDB

    User->>UI: Enter application and submit
    UI->>UI: Validate Angular form
    UI->>Client: apply(request)
    Client->>GQL: HTTP POST mutation + input variables through UI proxy
    GQL->>GQL: Validate operation, input fields and GraphQL types
    GQL->>Resolver: applyPersonalLoan(input) or applyAutoLoan(input)
    Resolver->>Resolver: Validate request using Jakarta Validator
    alt Valid fields
        Resolver->>Service: apply(input)
        Service->>Service: Check term increments and loan rules
        Note over Service: Auto Loan also calculates vehiclePrice - downPayment
        alt Valid loan rules
            Service->>Repo: save(application)
            Repo->>DB: Insert application document
            DB-->>Repo: Persisted document with ID
            Repo-->>Service: Saved record
            Service-->>Resolver: Application with status and timestamp
            Resolver-->>GQL: Mutation result
            GQL-->>Client: JSON data containing selected fields
            Client-->>UI: Saved application
            UI->>UI: Show saved confirmation and reference ID
        else Invalid loan rules
            Service-->>GQL: Exception mapped to GraphQL error
            GQL-->>Client: JSON errors; no database write
            Client-->>UI: Error notification
        end
    else Invalid fields
        Resolver-->>GQL: Validation exception mapped to GraphQL error
        GQL-->>Client: JSON errors; no database write
        Client-->>UI: Error notification
    end
```

If the Angular form is invalid, it stops before the HTTP request. If GraphQL schema validation fails, it stops before the resolver. Database failures also return GraphQL errors. The Angular GraphQL helper checks `errors` even when the HTTP status is 200, so a failed save does not display a success confirmation. Confirmation happens only after the MongoDB save returns. Saved lists are reloaded when opened or refreshed; there are no GraphQL subscriptions or live database pushes.

## Endpoint and collection mapping

| Operation | API | MongoDB source |
| --- | --- | --- |
| `recentPersonalLoans` | `:8080/api/personal-loans/graphql` | `mang_bank.loan_applications` |
| `applyPersonalLoan` | `:8080/api/personal-loans/graphql` | `mang_bank.loan_applications` |
| `dashboard` | `:8080/api/personal-loans/graphql` | `mang_bank.profiles`, configured ID; defaults to `primary` |
| `recentAutoLoans`, `autoLoans`, `autoLoan` | `:8081/api/auto-loans/graphql` | `finintel_auto_loan.auto_loan_applications` |
| `applyAutoLoan` | `:8081/api/auto-loans/graphql` | `finintel_auto_loan.auto_loan_applications` |

See [GraphQL examples](graphql.md) and [MongoDB data setup](mongodb-data.md).

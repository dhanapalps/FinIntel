# FinIntel — Banking Portfolio Apps

Independent Personal Loan and Auto Loan applications for FinIntel bank, each with an Angular frontend and a Java / Spring Boot GraphQL and REST API backed by MongoDB.

## Projects

```text
shell/                  Angular shell (port 4200)
personalLoan-UI/         Angular Personal Loan MFE1 (port 4201)
personalLoan-api/    Spring Boot 3.5.7, Java 17-compatible source, Gradle wrapper
autoLoan-UI/         Angular Auto Loan MFE2 (port 4202)
autoLoan-api/        Spring Boot Auto Loan API (port 8081)
compose.yaml         Optional local MongoDB 8 container with persistent volume
scripts/             End-to-end smoke check
```

## Module Federation workspace

The Angular shell hosts both loan applications using webpack Module Federation. Start all three UIs to use the complete workspace. See [shell setup and architecture](shell/README.md) for startup commands, routes, API proxies and deployment notes.

- Shell: http://127.0.0.1:4200
- MFE1 / Personal Loan: http://127.0.0.1:4201
- MFE2 / Auto Loan: http://127.0.0.1:4202

## Auto Loan app

The Auto Loan app runs alongside Personal Loan. See [UI setup](autoLoan-UI/README.md) and [API setup](autoLoan-api/README.md). Start the existing MongoDB service, then run `.\gradlew.bat bootRun` from `autoLoan-api` and `npm ci` followed by `npm start` from `autoLoan-UI`.

| App | UI | API | MongoDB database |
| --- | --- | --- | --- |
| Personal Loan | http://127.0.0.1:4201 | http://127.0.0.1:8080 | `mang_bank` |
| Auto Loan | http://127.0.0.1:4202 | http://127.0.0.1:8081 | `finintel_auto_loan` |

Verify the Auto Loan app with `.\scripts\smoke-test-auto-loan.ps1` from this repository root. The script saves one fictional application, reads it back through the Angular proxy and checks rejection of an invalid down payment. In MongoDB Compass, connect to `mongodb://localhost:27017`, open `finintel_auto_loan`, then `auto_loan_applications`.

## Adding more projects

FinIntel is the bank name. Personal Loan and Auto Loan each have their own UI and API projects. Keep each additional application in its own sibling directories, for example `expenseTracker-UI` and `expenseTracker-api`. Each should own its build configuration, tests and README so it can be developed independently.

The current UI and backend remain separate applications. Add new banking API features within a dedicated Java package first; introduce an independently running service when a feature needs its own deployment or lifecycle. For any new service, assign a unique port, isolate its MongoDB collections or database, and document its API and configuration. A new frontend can be a separate Angular project; a page belonging to the existing banking dashboard can be another route in `personalLoan-UI`.

## Personal Loan features

- Responsive dashboard with account balance, income, spending, savings goal and recent transactions.
- Dashboards read saved MongoDB documents only. No account profile or application data is created automatically. See [MongoDB data setup](docs/mongodb-data.md).
- Personal loan page with reactive form validation and a live illustrative repayment calculator.
- Valid applications are saved in MongoDB and return a reference number and `SUBMITTED` status.
- Loading, connection failure, validation and success states.
- Local fonts and Angular dev proxy; no external font service or CORS configuration needed for local development.

## Requirements

- Node.js 22.12+ in the Node 22 line (tested with 22.22.1) and npm.
- JDK 17–24; tested with the installed JDK 23. Set `JAVA_HOME` to a JDK rather than a JRE. Wrapper uses Gradle 8.14.3.
- MongoDB 8 locally, or Docker Desktop with Linux containers running.
- Internet access for the first npm and Gradle dependency download.

## Run Personal Loan locally

Open three PowerShell terminals. Run these commands from this repository root.

### 1. MongoDB

If MongoDB is already running on port 27017, use it. Otherwise start Docker Desktop, then:

```powershell
docker compose up -d --wait
```

Alternatively, use the locally installed MongoDB executable without Docker:

```powershell
New-Item -ItemType Directory -Force .runtime/mongodb | Out-Null
& 'C:/Program Files/MongoDB/Server/8.0/bin/mongod.exe' --dbpath "$PWD/.runtime/mongodb" --bind_ip 127.0.0.1 --port 27017
```

Use only one MongoDB instance on this port. The local database is `mang_bank`, with collections `profiles` and `loan_applications`. Docker data is stored in the named `mang-bank-data` volume; the executable option uses `.runtime/mongodb`. These storage identifiers are retained from the original project name so existing demo data remains available after the FinIntel rename.

### 2. Backend

```powershell
cd personalLoan-api
# If needed, point this at your installed JDK:
$env:JAVA_HOME = 'C:/Program Files/Java/jdk-23'
.\gradlew.bat bootRun
```

The API listens at `http://127.0.0.1:8080`. To use another MongoDB instance, set `MONGODB_URI` in this terminal before starting the API. `PORT` overrides the API port; update `personalLoan-UI/proxy.conf.json` to match if you change it.

### 3. Frontend

```powershell
cd personalLoan-UI
npm ci
npm start
```

Open **http://127.0.0.1:4201** for the standalone dashboard or **http://127.0.0.1:4201/apply** for the loan page. The frontend forwards `/api` and `/actuator` requests to Spring Boot on port 8080.

## Verify and build

```powershell
# From the repository root, while all three services are running:
.\scripts\smoke-test.ps1

# API tests and executable jar:
cd personalLoan-api
.\gradlew.bat test bootJar

# In a separate terminal, from the UI directory:
cd personalLoan-UI
npm run build
```

The smoke check verifies health, reads saved data (including an empty dashboard), and checks that invalid input is rejected. It does not create records unless you pass `-SaveDemoApplication`. Backend tests cover stored profiles, empty states without seeding, saving, field validation and database failure responses.

UI build output: `personalLoan-UI/dist/personalLoan-UI`. API executable jar: `personalLoan-api/build/libs/personalLoan-api-0.0.1-SNAPSHOT.jar`.

## API

| Method | Path | Behavior |
| --- | --- | --- |
| GET | `/actuator/health` | API and MongoDB health |
| GET | `/api/dashboard` | Read or initialize demo dashboard |
| POST | `/api/loans` | Validate and persist a demo loan application; returns 201 |

Example request:

```json
{
  "applicantName": "Portfolio Demo",
  "email": "demo@example.com",
  "amount": 15000,
  "termMonths": 36,
  "purpose": "Education"
}
```

Amounts: $1,000–$50,000 with at most two decimal places. Terms: 12, 24, 36, 48 or 60 months. Purposes: `Home improvement`, `Education`, `Travel`, `Other`. Status and creation timestamp are set by the server. Invalid data returns 400; unavailable MongoDB returns 503.

## Scope

This is an initial local portfolio application. It reads the configured MongoDB account profile and saved applications without automatic seed data. Loan estimates use an illustrative fixed 10% annual personal loan rate with no fees. It does not perform financial transactions or credit decisions. Authentication, user-specific authorization, real account integrations and deployment hardening are future work. Use fictional application details. All services bind locally by default.

Stop the UI and API terminals with Ctrl+C. Stop the local `mongod` terminal with Ctrl+C, or use `docker compose stop` for the container. Data persists between restarts.

Version compatibility references: [Angular](https://v21.angular.dev/reference/versions), [Spring Boot](https://docs.spring.io/spring-boot/3.5/system-requirements.html).

The shell dashboard reads GraphQL summaries for up to 10 newest saved applications from each API. REST summary endpoints remain available for compatibility.

## GraphQL

The shell widgets and both Angular loan apps now use Spring GraphQL queries and mutations backed by the existing MongoDB repositories. See [GraphQL setup, endpoints, examples, and checks](docs/graphql.md).

See the [data flow and sequence diagrams](docs/data-flow.md) for the UI → GraphQL → Spring Boot → MongoDB request and response paths.

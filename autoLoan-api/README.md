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

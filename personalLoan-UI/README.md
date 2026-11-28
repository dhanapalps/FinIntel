# FinIntel Personal Loan MFE1

Angular 21 remote app using webpack Module Federation. Runs independently on **http://127.0.0.1:4201** and is loaded by the FinIntel shell on **4200** under `/personal-loan`.

```powershell
npm ci
npm start
npm run build
```

Exposes `./Routes` as `mfe1` from `remoteEntry.js`. Standalone pages: `/` for the dashboard and `/apply` for the application. `/personal-loan` remains an alias to `/apply` for old links. In the shell use `/personal-loan` and `/personal-loan/apply`.

The standalone proxy forwards API calls to port **8080**. When hosted, the shell proxy routes those requests. Output: `dist/personalLoan-UI`. See [shell documentation](../shell/README.md) for federation setup and deployment.

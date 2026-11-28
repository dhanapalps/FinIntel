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

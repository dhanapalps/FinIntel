# FinIntel Angular Module Federation Shell

The shell runs on **4200** and loads independently built Angular remote routes using webpack 5 Module Federation and `@angular-architects/module-federation` 21.2.3. All projects use Angular 21 and `@angular-builders/custom-webpack`.

| Project | Federation name | Port | Remote entry |
| --- | --- | --- | --- |
| `shell` | `finintelShell` | 4200 | Host |
| `personalLoan-UI` | `mfe1` | 4201 | `http://127.0.0.1:4201/remoteEntry.js` |
| `autoLoan-UI` | `mfe2` | 4202 | `http://127.0.0.1:4202/remoteEntry.js` |

Each remote exposes `./Routes`. The host fetches `src/assets/mf.manifest.json` at startup, then loads each remote when its route opens. Shared Angular packages and RxJS are singletons with strict version checks. Each project also shares Angular 21 private relative chunks through `federation-shared.cjs` to keep injection context and signals consistent across public entry points. Keep all Angular packages on the same locked patch version when upgrading. `index-transform.cjs` marks webpack development entry scripts as ES modules. Each project has its own `package.json`, lockfile, webpack config and production build; the shell never imports remote source files or iframes.

## Start

Start MongoDB and both existing APIs (Personal Loan on 8080, Auto Loan on 8081). Then open three terminals from the repository root:

```powershell
# Terminal 1
cd personalLoan-UI
npm ci
npm start
```

```powershell
# Terminal 2
cd autoLoan-UI
npm ci
npm start
```

```powershell
# Terminal 3
cd shell
npm ci
npm start
```

Open **http://127.0.0.1:4200**. Keep all three servers running. The remotes also work independently at their own URLs. Stop an owned server with Ctrl+C in its terminal.

## Routes

| Shell URL | Source |
| --- | --- |
| `/` | Shell workspace home |
| `/personal-loan` | MFE1 account overview |
| `/personal-loan/apply` | MFE1 personal loan form |
| `/auto-loan` | MFE2 auto loan form |
| `/auto-loan/applications` | MFE2 saved applications |

Standalone MFE1 uses `/` and `/apply`; its original `/personal-loan` URL redirects to `/apply`. Standalone MFE2 uses `/` and `/applications`. Feature links are relative so they remain inside the current host prefix.

## API routing

Federated components execute in the shell origin. `shell/proxy.conf.json` forwards `/api/auto-loans` to **8081**, then all remaining `/api` requests to **8080**. `/actuator` on the shell checks the Personal Loan API. Check the Auto Loan API directly at `http://127.0.0.1:8081/actuator/health`.

The remotes retain their own standalone proxy files. MongoDB database names and API code are unchanged. A failed remote shows a recovery panel without preventing access to the workspace or the other remote. Retry reloads the shell and attempts a fresh connection.

## Build and verify

Run `npm run build` inside each of the three UI project folders. Builds generate `THIRD_PARTY_NOTICES.txt` using the tracked collector in `scripts/third-party-notices.mjs`; this avoids a license-webpack-plugin 4 failure on webpack federation synthetic modules while retaining installed package notices. Output directories are `shell/dist/shell`, `personalLoan-UI/dist/personalLoan-UI`, and `autoLoan-UI/dist/autoLoan-UI`.

From the repository root with all services running:

```powershell
.\scripts\smoke-test-mfe.ps1
```

This checks all three UI servers, the runtime manifest, remote entries and their CORS headers, and database-backed API reads through the shell. To test fictional application saves through the shell:

```powershell
.\scripts\smoke-test.ps1 -BaseUrl http://127.0.0.1:4200
.\scripts\smoke-test-auto-loan.ps1 -BaseUrl http://127.0.0.1:4200
```

Each save smoke test creates a demo application record. Browser verification should also check navigation between remotes, calculator updates, submissions and page refresh on a deep URL.

## Deployment and adding remotes

Deploy the three `dist` directories independently. Update the deployed `assets/mf.manifest.json` with the production remote-entry URLs. Configure remote hosts to allow the shell origin using CORS. Keep compatible Angular and RxJS versions aligned across builds. The shell currently owns the shared FinIntel global stylesheet; component-specific styling should stay with the owning feature when extending the apps.

Configure SPA history fallback for each host, serve `.js` files with a JavaScript MIME type, and avoid caching `remoteEntry.js` and the manifest indefinitely. Serve the shell and remotes over HTTPS in a hosted environment. The Angular dev proxy is local-only: a production reverse proxy must route the two API paths as above. Authentication and user-specific authorization remain future work; use fictional data in this local portfolio demo.

To add MFE3, create an independent Angular project, expose a routes module in its webpack config, add its URL to the runtime manifest, and add a shell lazy route and navigation link. Assign a new port and API path namespace.

References: [Angular Architects Module Federation](https://github.com/angular-architects/module-federation-plugin/blob/main/libs/mf/README.md), [standalone components guide](https://www.angulararchitects.io/blog/module-federation-with-angulars-standalone-components/).

## Remote development reload behavior

The two remote dev servers set liveReload and hmr to false. Their webpack dev clients must not reload the hosting shell when a remote is first opened, particularly when the shell is accessed through localhost while the manifest uses 127.0.0.1. After changing remote source, refresh the shell manually once compilation completes. The shell retains its own live reload.

## Shell theme

The header includes an accessible Dark mode switch. The shell applies the selected theme to the document root, so its workspace and both federated apps use the same theme. The preference is stored as `finintel-theme` in browser local storage and restored after refresh. With no saved selection, the initial theme follows the operating system preference. If storage is unavailable, the toggle still works for the active page. Standalone remote apps retain their own light styling; the theme is owned by the shell.

Theme initialization runs before Angular renders the shell. Shared dark styling lives in `src/theme.css`, and state and persistence live in `src/app/theme.service.ts`. When adding MFE pages, use the existing shared classes or extend the shell theme stylesheet so their forms, tables and feedback states remain consistent.

## Dashboard app widgets

The shell workspace displays a clickable Personal Loan widget and Auto Loan widget. Each loads the latest **up to 10** saved applications from MongoDB through its own API, newest first. Existing smaller collections display their available records without inserting placeholders. Each record shows applicant name, purpose or vehicle, financed amount, term, saved date and status. Selecting any part of a widget opens the corresponding federated app. The widgets inherit the active shell theme.

The Refresh button reloads both widgets. Returning to the workspace also reloads the saved records. Loading, empty and unavailable states are independent, so one API outage does not prevent the other widget from loading.

| Widget | Summary endpoint | Source |
| --- | --- | --- |
| Personal Loan | `/api/loans/recent` | Personal Loan API / `mang_bank.loan_applications` |
| Auto Loan | `/api/auto-loans/recent` | Auto Loan API / `finintel_auto_loan.auto_loan_applications` |

Both endpoints limit the database query to 10 records and sort by creation time descending, then ID descending for a stable tie-break. Summary responses omit applicant email. Run `.\scripts\smoke-test-widgets.ps1` from the repository root to verify the data limit, order and summary response through the shell.

## Collapsible shell menu

The hamburger button at the left of the shell header opens and closes navigation. Desktop navigation starts open and the content expands when it is closed. On screens up to 760px, navigation starts closed and opens as a drawer with a backdrop. Close it using the close button, backdrop or Escape; selecting an app closes the mobile drawer. Focus stays inside the open mobile menu and returns to the toggle when closed. The drawer uses the active shell theme and respects reduced-motion preferences.

<!-- BEGIN FILE FLOW -->
## File connections: opening an app and submitting an application

The shell does not contain a loan form or save directly to MongoDB. It loads the selected Angular remote and forwards that remote's HTTP requests. Start at **1** and follow the selected product branch downward.

```mermaid
flowchart TD
    A["1. Open Personal Loan or Auto Loan<br/>app.component.ts or loan-widget.component.ts"]
    B["2. Match route and load remote<br/>app.routes.ts"]
    C["3. Resolve remoteEntry URL<br/>assets/mf.manifest.json loaded by main.ts"]
    P["4. Personal Loan remote.routes.ts<br/>loan.component.ts"]
    Q["4. Auto Loan remote.routes.ts<br/>auto-loan.component.ts"]
    PS["5. Submit form<br/>bank-api.service.ts"]
    QS["5. Submit form<br/>auto-loan-api.service.ts"]
    PH["6. Personal Loan graphql-client.ts<br/>HTTP POST mutation + variables"]
    QH["6. Auto Loan graphql-client.ts<br/>HTTP POST mutation + variables"]
    PP["7. shell/proxy.conf.json<br/>Personal Loan API :8080"]
    QP["7. shell/proxy.conf.json<br/>Auto Loan API :8081"]
    PB["8. Schema, resolver, service, repository<br/>personalLoan-api"]
    QB["8. Schema, resolver, service, repository<br/>autoLoan-api"]
    PD[("9. MongoDB<br/>mang_bank.loan_applications")]
    QD[("9. MongoDB<br/>finintel_auto_loan.auto_loan_applications")]
    A --> B --> C
    C -->|"mfe1"| P
    C -->|"mfe2"| Q
    P --> PS --> PH --> PP --> PB --> PD
    Q --> QS --> QH --> QP --> QB --> QD
```

The manifest is registered at shell startup by [main.ts](src/main.ts); [app.routes.ts](src/app/app.routes.ts) uses it when the user opens an app. Each remote's [webpack configuration](../personalLoan-UI/webpack.config.js) exposes its `remote.routes.ts` as `./Routes`. The manifest selects the remote URL; it does not forward API requests.

| Shell file | Connection |
| --- | --- |
| [app.component.ts](src/app/app.component.ts), [loan-widget.component.ts](src/app/loan-widget.component.ts) | Links navigate to the selected app through Angular Router. |
| [main.ts](src/main.ts), [mf.manifest.json](src/assets/mf.manifest.json) | Register the remote entry URLs for `mfe1` and `mfe2`. |
| [app.routes.ts](src/app/app.routes.ts) | Loads the selected remote's `./Routes` using `loadRemoteModule()`. |
| [proxy.conf.json](proxy.conf.json) | Routes `/api/auto-loans` to 8081 and other `/api` paths to 8080 during development. |
| [home.component.ts](src/app/home.component.ts) | `refresh()` independently requests both saved-application widgets. |
| [dashboard-widgets.service.ts](src/app/dashboard-widgets.service.ts) | Builds `recentPersonalLoans` and `recentAutoLoans` GraphQL queries and maps their summaries to widget rows. |
| [graphql-client.ts](src/app/graphql-client.ts) | Sends widget queries using HttpClient and checks response errors. Submission requests use the selected remote's own helper. |

After a successful submission, the result returns through the selected API, the proxy, and the remote's client to its form. The shell widgets fetch current MongoDB summaries when the workspace opens or Refresh is clicked.

### Shell-to-application submission sequence

```mermaid
sequenceDiagram
    actor User
    participant Router as shell app.routes.ts
    participant Remote as Selected remote routes and form
    participant Client as Remote API service + graphql-client.ts
    participant Proxy as shell proxy.conf.json
    participant API as Selected Spring Boot GraphQL API
    participant DB as Selected MongoDB collection
    Note over Router: main.ts has registered mf.manifest.json at startup
    User->>Router: Open Personal Loan or Auto Loan
    Router->>Remote: Load remoteEntry and exposed Routes
    User->>Remote: Enter form values and submit
    Remote->>Client: apply(form values)
    Client->>Proxy: HTTP POST mutation + input variables
    Proxy->>API: Forward to port 8080 or 8081
    API->>API: Validate schema, input fields and business rules
    API->>DB: Repository saves application document
    DB-->>API: Saved record with ID
    API-->>Proxy: GraphQL JSON data or errors
    Proxy-->>Client: HTTP response
    Client-->>Remote: Saved application or error
    Remote-->>User: Display confirmation or error
```

Detailed submission flows: [Personal Loan UI](../personalLoan-UI/README.md#file-connections-submitting-a-personal-loan-application), [Personal Loan API](../personalLoan-api/README.md#file-connections-submitting-a-personal-loan-application), [Auto Loan UI](../autoLoan-UI/README.md#file-connections-submitting-an-auto-loan-application), and [Auto Loan API](../autoLoan-api/README.md#file-connections-submitting-an-auto-loan-application). See [all-project diagrams](../docs/data-flow.md) for shared query and response sequences.
<!-- END FILE FLOW -->

# DoofPlus Web Application

![Angular](https://img.shields.io/badge/Angular-22-dd0031?style=for-the-badge&logo=angular)
![Material](https://img.shields.io/badge/Material-22-ff4081?style=for-the-badge&logo=angular)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178c6?style=for-the-badge&logo=typescript)
![License](https://img.shields.io/badge/License-MIT-green.svg?style=for-the-badge)

Official implementation of the DoofPlus Web Application, built from the Figma mock-ups of the project report.

It follows the course base project (`learning-center`): Angular 22, Angular Material, ngx-translate (English and Spanish), and consumes the DoofPlus Platform (RESTful API). Each bounded context has its own `domain`, `application`, `infrastructure` and `presentation` layers, and the shared base classes (`BaseApi`, `BaseApiEndpoint`, `BaseAssembler`, `BaseForm`) live in `src/app/shared`.

## 🚀 Run & Installation

### Prerequisites
- [Node.js](https://nodejs.org/) (v20+ recommended)
- npm package manager
- DoofPlus Platform RESTful API running locally (profile `dev`) or deployed

### Setup
```bash
npm install
npm start
```
- `npm start` opens the app at `http://localhost:4200/` against the API at `http://localhost:8080/api/v1` (`environment.development.ts`).
- `npm run build` builds the production app against the deployed API (`environment.ts`).

## 🌐 Deployment

| Resource | URL |
|----------|-----|
| **Web Application** (Firebase Hosting, project `doofplus-webapp-open`) | https://doofplus-webapp-open.web.app |
| **RESTful API** (DoofPlus Platform on Render) | https://doofplus-platform-api.onrender.com/api/v1 |
| **API documentation** (Swagger UI) | https://doofplus-platform-api.onrender.com |
| **Website** (GitHub Pages) | https://ingescompany.github.io/doofplus-website/ |

To publish a release on Firebase Hosting:

```bash
npm ci
npm run build
npx firebase-tools deploy --only hosting --project doofplus-webapp-open
```

> **Note:** the free plan of Render puts the API to sleep when it is not used, so the first request after a while can take a few minutes.

## ☁️ Deployment on AWS Amplify

The repository includes [`amplify.yml`](amplify.yml), so AWS Amplify Hosting builds the app with Node.js 22 and publishes `dist/IngesCompany-Frontend/browser`.

1. In AWS Amplify (region `us-east-1`), create an app, connect GitHub and choose this repository and the `main` branch. Amplify detects `amplify.yml`.
2. In **Hosting → Environment variables**, add `API_URL` with the HTTPS origin of the RESTful API in Amazon ECS, without path or final slash (for example `https://u20241f733-api.example.com`). Before `ng build`, [`scripts/set-api-url.mjs`](scripts/set-api-url.mjs) writes `${API_URL}/api/v1` into `src/environments/environment.ts`; without `API_URL`, the build keeps the URL of that file.
3. In **Hosting → Rewrites and redirects**, add the rewrite of the Angular routes, so that reloading a route such as `/qa/deviations` does not answer 404:
   - Source address: `</^[^.]+$|\.(?!(css|gif|ico|jpg|jpeg|js|json|png|svg|txt|webp|woff|woff2)$)([^.]+$)/>`
   - Target address: `/index.html`
   - Type: `200 (Rewrite)`
4. Copy the Amplify URL (for example `https://main.d123example.amplifyapp.com`) and add it to the allowed origins of the RESTful API (`CORS_ALLOWED_ORIGINS` in the ECS service), so that the browser can call the API.
5. Save and redeploy whenever `API_URL` changes, because Angular reads it at build time.

To check the URL that a build will use: `API_URL=https://api.example.com node scripts/set-api-url.mjs` (it edits `src/environments/environment.ts`, so restore the file afterwards with `git checkout -- src/environments/environment.ts`).

## 🔐 Test accounts

Every account uses the password `DoofPlus2026!` and the two-factor code `482106`.

| User | Email | Environment |
|------|-------|-------------|
| María México · QA Specialist (release privilege) | `maria.mexico@andinos.com.pe` | QA/QC |
| Alberto Valle · Production Supervisor | `alberto.valle@andinos.com.pe` | Production |
| Carlos Medina · Administrator | `carlos.medina@andinos.com.pe` | Administration |

> **Note:** Signing in to an environment that does not match the role shows the "Access not authorized" state.

## 🧩 Bounded Contexts and Routes

| Bounded context | Folder | Routes |
|-----------------|--------|--------|
| Identity & Access Management | `src/app/iam` | `/sign-in`, `/sign-in/:environment` (credentials, 2FA, not authorized), `/administration/users`, `/administration/users/invite` |
| Organizations & Profiles | `src/app/organizations` | `/register` (RUC already registered, verification), `/administration/overview`, `/<environment>/profile` |
| Subscriptions & Payments | `src/app/subscriptions` | `/administration/subscription` (declined payment, plan change review) |
| Manufacturing & Batch Management | `src/app/manufacturing` | `/production/overview`, `/production/orders`, `/production/orders/:code`, `/production/products`, `/production/batches` (batch not created), `/production/batches/:code`, `/production/raw-materials` |
| IoT Monitoring | `src/app/monitoring` | `/production/iot`, `/production/equipment`, `/production/sensors/:code`, `/production/incidents`, `/production/batches/:code/iot` |
| Quality & Compliance | `src/app/quality` | `/qa/overview`, `/qa/indicators`, `/qa/documents` (self-approval blocked), `/qa/deviations`, `/qa/capa` (root cause required), `/qa/batch-release` (release blocked), `/qa/analytical-results`, `/qa/audits`, `/qa/regulatory-reports`, `/<environment>/audit-trail`, `/<environment>/tasks` |

## 🏗️ Architecture & Folder Structure (DDD)

The project follows **Domain-Driven Design (DDD)** applied to frontend development. Every bounded context is completely isolated and strictly divided into four layers:

```text
src/app/<bounded-context>/
├── domain/           # Entities, Aggregates, and Interfaces (Business logic)
├── application/      # Stores, State Management, and Use Cases (Signals)
├── infrastructure/   # Services, Assemblers (DTO mapping), HTTP endpoints
└── presentation/     # Smart/Dumb Components, Views, and Local Routes
```

## 💡 Business Rules Implemented

- Two-factor code after the password; the environment is checked after the identity is verified.
- Separation of duties: the author of a document version cannot approve it; a CAPA owner cannot be its reviewer.
- A batch can only be created with a unique code and an approved master formula.
- Equipment that is not fit for use, or whose sensors feed another batch in progress, cannot be associated with a batch.
- An out-of-specification result requires a deviation; a deviation needs reviewed evidence before it is submitted.
- Batch release requires every readiness check and the re-entered password of a user with the QA release privilege. Every signature is recorded in the audit trail.

## 🛠️ Tech Stack & Conventions

- **Framework:** Angular 22 (Zoneless configuration with Signals).
- **UI Library:** Angular Material.
- **i18n:** `ngx-translate` for real-time localization (EN/ES).
- **Backend API:** DoofPlus Platform RESTful API (Spring Boot).
- **Components:** Standalone components (no NgModules).

# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [3.4.3] - 2026-12-05
### Fixed
- Administration overview, subscription and invitation form: the three count the same active users; an invited user that has not created the account yet is no longer counted.
- Profile and preferences: the area of the profile is shown again, and the language of the preferences follows the EN / ES switch of the top bar.
- Sign-in and page titles: the two lines of a long title no longer overlap.

## [3.4.2] - 2026-12-05
### Fixed
- Administration overview: the declined payment alert is shown only for a pending or active subscription, with the text of its status («stays Active until the end of the paid period» for an active one), instead of saying that a cancelled or expired subscription stays Pending.

## [3.4.1] - 2026-12-05
### Fixed
- Every date of the Web Application follows the language chosen by the user: in Spanish it shows the Spanish month with the day first (04 ene 2028) instead of «Jan 04, 2028», and it changes as soon as the user switches EN / ES.

## [3.4.0] - 2026-12-04
### Added
- Subscriptions: the subscription page shows the status of the subscription, pays a pending one with Niubiz, pays the next period or cancels an active one after a confirmation, and explains a cancelled or expired one (US52, US53).

### Fixed
- Administration overview: the cancelled and expired subscription statuses are translated, and the renewal date is shown only while the subscription is active.
- Subscriptions: a declined renewal of an active subscription no longer says that the subscription stays Pending.

## [3.3.1] - 2026-12-03
### Fixed
- Firebase Hosting: the browser revalidates every file on each visit (`no-cache` with its ETag), so a new release never shows untranslated keys with the translations of the previous one kept in the cache for an hour.

## [3.3.0] - 2026-12-03
### Added
- IAM: the organization registration and the accept-invitation screen ask for the six-digit personal verification code of the new account, which the platform asks at every sign-in after the password (two-factor authentication, US06).

## [3.2.0] - 2026-12-03
### Added
- IAM: accept-invitation screen (`/sign-in/accept-invitation`) for invited members to set a password and create their account, and display of API 422 plan user-limit errors on the invitation form.
- IAM: the sign-in shows that the account is locked for 15 minutes after five wrong passwords or codes in a row (`account-locked` from the platform), and the hint of the code says so again.
- Administration: the profile panel of the selected user, and the users and invitations of the organization of the administrator only.

### Changed
- Removed invitation expiry from the invitation form and aligned remaining notification/invitation texts with the emails the platform sends.
- The invitation form shows the user limit of the plan of the subscription instead of a fixed unlimited value.

## [3.1.0] - 2026-12-02
### Added
- The registration shows that the plans are loading while the DoofPlus Platform starts, requests them again every 10 seconds for up to 3 minutes and offers to try again if they still cannot be loaded.
- The batch release shows why the platform refused it (for example, a batch with deviations that Quality has not dispositioned).

### Changed
- Subscriptions no longer show «Auto-renew enabled»: the subscription renews with the payment of the next period, and a cancelled one keeps access until the end of the paid period.
- The sign-in describes the personal verification code of the account instead of an authenticator app.
- The registration says that the workspace is activated when the administrator pays the subscription with Niubiz, instead of promising an email verification link; invitations say that the user creates the account with the invited email.

### Fixed
- The audit trail records «Batch released (electronic signature)» only after the platform released the batch.
- The production overview no longer shows a fixed shift handover, and the administration overview counts only the pending invitations.

## [3.0.0] - 2026-12-01
### Changed
- **BREAKING:** the Web Application works only with the DoofPlus Platform 3.x (plural sub-resources, subscriptions activated only by a payment and the plan catalog loaded by the platform). Earlier versions of the platform and the Fake API are no longer supported.
- Version 3.0.0 is the Sprint 4 version of the Web Application agreed with the course; it publishes the changes of 1.5.0.

## [1.5.0] - 2026-12-01
### Added
- The registration of an organization starts with the plan and billing cycle chosen in the Plans section of the Website (`/register?plan=enterprise&billing=annual`).
- The footer of the public pages and of each environment is the footer of the Website, with a Developers column that links to the Swagger UI of the RESTful API and to its repository.
- US57: reject a planned production order with its reason from the order list or the order detail. The dialog cannot be confirmed without a reason, shows why the platform refused the rejection (400, 404 or 409) without changing the order, and the list and the detail show the reason of a rejected order.
- Equipment history: the calibrations and maintenances of each piece of equipment, recorded and listed through the DoofPlus Platform, and the overdue maintenance flag.
- Deployment on AWS Amplify Hosting: `amplify.yml` (Node.js 22, `npm ci`, `ng build` and `dist/IngesCompany-Frontend/browser`) and `scripts/set-api-url.mjs`, which writes the API base URL from the `API_URL` variable of Amplify before the build.

### Changed
- The production build calls the DoofPlus Platform 3 deployed at `https://doofplus-platform-api.onrender.com/api/v1`.
- Quality indicators show the last 12 months: the deviations by root cause and month, the recurrent root causes with their linked CAPA, and the traceability completeness over the batches that really finished production, instead of fixed numbers and dates.
- Subscriptions no longer promise a renewal reminder by email or an email verification before the first charge.
- Manufacturing calls the plural sub-resources of the DoofPlus Platform.

### Removed
- The Fake API (json-server); the app works only against the DoofPlus Platform.

## [1.4.1] - 2026-11-24
### Changed
- Manufacturing: releasing a production batch calls `POST /production-batches/{id}/distribution-release` of the DoofPlus Platform 2.0.0.


## [1.4.0] - 2026-11-15
### Added
- IAM: the invitations and the role profiles come from the DoofPlus Platform (`/invitations` of the organization of the administrator and `/roles`); the permission matrix of each role lives in `iam/domain/model/role-permissions.ts`.
### Removed
- The Fake API (`fakeApiBaseUrl`): every bounded context uses the DoofPlus Platform.

## [1.3.0] - 2026-11-15
### Added
- IAM signs up and signs in with the DoofPlus Platform (JWT and two-factor code).
- Subscriptions use the platform API for plans, subscriptions, payments and plan changes.
- Manufacturing uses the platform API for products, master formulas, production orders, production batches and raw material lots.
- Quality & Compliance uses the platform API (`contratos/quality-api.json`), including the removal of evidence not yet reviewed.
### Changed
- The toasts, labels and not found page of the workspace are translated into English and Spanish.
- The global search of batches matches their batch number in the platform.

## [1.2.0] - 2026-11-14
### Added
- Organizations & Profiles and IoT Monitoring use the DoofPlus Platform RESTful API published on Render (`platformProviderApiBaseUrl`): organizations, facilities, user profiles, administrative activities, contact inquiries, equipment, sensors, readings and alerts.
### Changed
- IAM, Manufacturing, Quality & Compliance and Subscriptions keep the Fake API (`fakeApiBaseUrl`) until their endpoints match the Web Application.
- The global search matches the exact code of each record, so it works with the API and the Fake API.


## [1.1.0] - 2026-11-09
### Added
- Public "Contact us" page (`/contact`) in the Organizations & Profiles bounded context: the inquiry is stored as a `ContactInquiry` with status `received`, with validation, confirmation, English and Spanish texts and ARIA attributes. It is linked from the public header and from the environment selection.
- Global search of a record by its exact code from the top bar; quality documents and batches open from the URL.
- Confirmation before leaving the registration with unsaved data.
- DoofPlus shield as favicon.
### Changed
- Public pages link one level up and, in development, to the local website.
- "Contact us" has the same look as the AW frontend (fields, card shadow and footer).
- CONTRIBUTING.md uses the `doofplus-web-application` repository name in its title.
### Fixed
- Role permissions are translated in the profile matrix and in the invitation form.
- Contact us titles no longer overlap on mobile.
- Dosage forms in the product catalog and evidence package metadata in audits are translated.
- Feedback and lock states when receiving materials and saving the CAPA root cause; change details in every audit trail event; evidence removal while uploading.
- Terms and privacy links of the footer open in a new tab.
### Removed
- Redundant "Invite user" button of the administration overview.

## [1.0.2] - 2026-11-01
### Fixed
- Links to the website (back link, help, terms and privacy) use the URL published by the IngesCompany organization.

## [1.0.1] - 2026-10-09
### Fixed
- The production build reads the fake API published on Render instead of `localhost:3000`.
- Tables and alerts of seven views copied before the accessibility work now have names and roles for screen readers.
- Seed data: material lot RM-26104 starts in sampling again.
### Added
- Firebase project alias in `.firebaserc`; the deploy cache `.firebase/` is ignored.

## [1.0.0] - 2026-10-09
### Added
- Identity & Access Management (IAM) bounded context: environment selection, sign-in with two-factor code, role-based access and user invitations.
- Organizations & Profiles bounded context: organization registration, administration overview and profile preferences.
- Subscriptions & Payments bounded context: plans, plan change and billing history.
- Manufacturing & Batch Management bounded context: production overview, orders, products and master formulas, batches and raw-material receipt.
- IoT Monitoring bounded context: IoT overview, equipment and sensors, incidents and batch IoT evidence.
- Quality & Compliance bounded context: quality overview, documents, deviations and CAPA, analytical results, batch release, audits, audit trail, regulatory reports and tasks.
- Frontend layout, Angular Material setup, English and Spanish translations, and json-server fake API integration.
- Firebase Hosting configuration and a start script to publish the fake API.

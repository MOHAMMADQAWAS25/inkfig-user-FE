# Agent Feature Log

This file is the repository's running implementation history for agent-assisted work.

## Working rule

- Read this file before making any change in this repository.
- After completing work, add a dated entry describing what changed and how it was verified.
- State whether a database migration is required and name it when applicable.
- Keep entries concise, factual, and limited to this repository.

## Entries

### 2026-09-28 - Establish the React and Vite frontend foundation

- Added a strict TypeScript React application built with Vite, React Router page routing, and Lucide React icons.
- Added shared API request handling with separate user/main API base URLs, an authentication context, protected routes, permission helpers, and Arabic/English localization with automatic RTL/LTR document direction.
- Added a responsive application shell, mobile drawer, login foundation, dashboard placeholder, and shared Shadow-inspired CSS tokens for dark surfaces, subtle borders, orange actions, compact controls, and restrained status colors.
- Documented the frontend folder boundaries and prohibited unapproved UI/state libraries.
- Verification: 2 Node tests passed and the TypeScript/Vite production build passed. Automated checks cover responsive and RTL CSS markers; live browser visual inspection was unavailable in this session and remains required when feature UI is implemented.
- Migration required: No.

### 2026-09-28 - Document the InkFig product vision

- Added `README.md` with the project's university context, art-community purpose, planned discovery and interaction features, AI-assisted image search, teacher event moderation workflow, and access-control direction.
- Clarified that this repository provides the web experience for InkFig's authorized users.
- Verification: reviewed the rendered Markdown structure and ran Git's whitespace validation.
- Migration required: No.

### 2026-09-27 - Initialize agent feature log

- Added this repository-level feature log and established the read-before-work and update-after-work convention.
- Verification: confirmed the file exists in the repository.
- Migration required: No.

## 2026-09-28 - Standardize agent feature log requirements

### Request

Require every repository to use a root `AGENT_FEATURE_LOG.md`, read it fully before each ticket, preserve its history, and append every completed ticket using the prescribed structured sections.

### Changes

- Renamed the existing root feature log to the exact uppercase filename while preserving all previous entries unchanged.
- Adopted the required entry format for this and all future tickets.
- Intentionally left application behavior, authorization, APIs, database configuration, and dependencies unchanged.

### Repositories

- `delivery-main-system`: standardized the root feature-log filename and adopted the structured ticket record.
- `delivery-user-system`: standardized the root feature-log filename and adopted the structured ticket record.
- `delivery-user-FE`: standardized the root feature-log filename and adopted the structured ticket record.

### Files

- `AGENT_FEATURE_LOG.md`: renamed from `agent_feature_log.md` and appended this structured entry.

### API

No API changes.

### Database

No migration required.

### Permissions and scope

- No permissions or role access changed.
- No organization or domain scope changed.
- Backend authorization behavior is unchanged.

### Frontend

- No routes, navigation, forms, tables, dialogs, filters, responsive behavior, localization, loading states, empty states, or error handling changed.

### Verification

- `[passed] git status --short` - confirmed the case-only rename is tracked.
- `[passed] git diff --check`
- `[not run] application tests and builds` - documentation-only filename and log-format change.

### Deployment

No special deployment steps.

### Git

- Branch: `main`
- Commit: `2e58cc5`
- Push: `successful`

### Notes

Historical entries retain their original format; the required structured format applies from this entry onward.

## 2026-09-29 - Align local folders with renamed repositories

### Request

Rename the local repository folders to match the new InkFig GitHub repository names.

### Changes

- Renamed the local folder from `delivery-user-FE` to `inkfig-user-FE`.
- Updated `origin` from the legacy redirected repository URL to the canonical `inkfig-user-FE` GitHub URL.
- Removed only the empty old folder remnant left by the Windows move operation.
- Intentionally left application code, configuration values, dependencies, and runtime behavior unchanged.

### Repositories

- `inkfig-main-system`: renamed its local folder and updated its canonical `origin` URL.
- `inkfig-user-system`: renamed its local folder and updated its canonical `origin` URL.
- `inkfig-user-FE`: renamed its local folder and updated its canonical `origin` URL.

### Files

- `AGENT_FEATURE_LOG.md`: recorded the local folder and remote URL alignment.
- No application files changed.

### API

No API changes.

### Database

No migration required.

### Permissions and scope

- No permissions, roles, authorization checks, or access scopes changed.
- Backend authorization behavior is unchanged.

### Frontend

- No routes, navigation, forms, tables, dialogs, filters, responsive behavior, localization, loading states, empty states, or error handling changed.

### Verification

- `[passed] git status --short --branch` - repository remained clean after the move.
- `[passed] git remote get-url origin` - canonical InkFig remote URL is configured.
- `[passed] git ls-remote --exit-code origin refs/heads/main` - renamed GitHub repository is reachable.
- `[passed] workspace directory inspection` - only the three new repository folder names remain.
- `[not run] application tests and builds` - no application files changed.

### Deployment

- Update local scripts or external deployment jobs that still reference the old `delivery-user-FE` folder or repository URL.
- No migrations must run before deployment.

### Git

- Branch: `main`
- Commit: `3e8bfdd`
- Push: `successful`

### Notes

The old GitHub URL redirected successfully, but the canonical URL is now configured directly.
## 2026-09-29 - Deploy the frontend from GitHub Actions

### Request

Automatically test, build, and deploy the frontend to Cloudflare whenever changes are pushed to the `main` branch, alongside the existing backend deployment workflows.

### Changes

- Added a GitHub Actions workflow triggered by pushes to `main` and manual dispatches.
- Added deterministic dependency installation, frontend tests, strict TypeScript/Vite build, Cloudflare Worker deployment, and a production URL health check.
- Built the frontend with the production user and main API base URLs.
- Added Wrangler static-assets configuration for the existing `inkfig-user-fe` Worker.
- Enabled single-page-application fallback so React Router paths resolve to `index.html`.
- Serialized production deployments to prevent overlapping Worker updates.
- Documented the required Cloudflare account ID and scoped API-token secrets.
- Left application routes, UI behavior, authentication state, localization, and backend contracts unchanged.

### Repositories

- `inkfig-user-FE`: added automatic Cloudflare Worker deployment.
- `inkfig-user-system`: already contains its AWS deployment workflow; no changes in this ticket.
- `inkfig-main-system`: already contains its AWS deployment workflow; no changes in this ticket.

### Files

- `.github/workflows/deploy.yml`: tests, builds, deploys, and health-checks the production frontend.
- `wrangler.jsonc`: configures the `inkfig-user-fe` Worker static assets and SPA fallback.
- `README.md`: documents production API URLs and Cloudflare GitHub secrets.
- `AGENT_FEATURE_LOG.md`: recorded this ticket.

### API

No API changes.

### Database

No migration required.

### Permissions and scope

- The workflow receives read-only repository contents and GitHub deployment-write permission.
- Cloudflare access is limited by the scope of `CLOUDFLARE_API_TOKEN`; it should grant only the Workers edit access required for the InkFig account.
- No application permissions, roles, or backend authorization changed.

### Frontend

- Builds with `VITE_USER_API_BASE_URL=https://user-api.inkfig-hu.com/api/v1`.
- Builds with `VITE_MAIN_API_BASE_URL=https://main-api.inkfig-hu.com/api/v1`.
- Deploys `dist/` to the existing `inkfig-user-fe` Worker on every push to `main`.
- Preserves all existing routes, navigation, responsive behavior, localization, loading states, empty states, and error handling.

### Verification

- `[passed] npm test` — 2 tests passed.
- `[passed] npm run build` — strict TypeScript and Vite production build succeeded.
- `[passed] Python YAML parse of .github/workflows/deploy.yml`
- `[passed] npx --yes wrangler@4 deploy --dry-run` — 4 static asset files accepted.
- `[passed] git diff --check`
- `[not run] GitHub Actions production deployment` — requires Cloudflare secrets in the GitHub production environment.

### Deployment

- Configure the GitHub `production` environment with `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`.
- Keep `inkfig-hu.com` associated with the existing `inkfig-user-fe` Worker.
- After setup, every push to `main` deploys the production frontend automatically.
- No migration is required.

### Git

- Branch: `main`
- Commit: `f02331f`
- Push: `successful`

### Notes

The initial workflow run will fail at Cloudflare authentication until both required secrets are configured. Cloudflare Worker static assets and SPA fallback follow the current Wrangler configuration model.
## 2026-09-29 - Review and map the current project foundation

### Request

Read the InkFig repositories and establish an accurate understanding of the product, service boundaries, implementation status, and deployment model before future feature work.

### Changes

- Reviewed the product documentation, architecture rules, routing, providers, session scaffold, localization, permission helpers, HTTP client, shared styling, tests, and deployment workflow.
- Confirmed the frontend is a React 19 and strict TypeScript Vite application with Arabic-first localized routes, RTL/LTR handling, a responsive shell, and separate user/main API base URLs.
- Confirmed the current login is intentionally inactive and the dashboard is a foundation placeholder; production feature screens and live backend integration are not yet implemented.
- Intentionally left application behavior and configuration unchanged.

### Repositories

- `inkfig-user-FE`: reviewed and documented the current frontend baseline.
- `inkfig-user-system`: reviewed alongside the client to verify identity-service ownership.
- `inkfig-main-system`: reviewed alongside the client to verify business-service ownership.

### Files

- `AGENT_FEATURE_LOG.md`: recorded the project-understanding pass.

### API

No API changes.

### Database

No migration required.

### Permissions and scope

No permissions, role visibility, authorization behavior, or access scopes changed.

### Frontend

No runtime frontend changes.

### Verification

- `[passed] repository source, architecture, configuration, tests, and deployment files reviewed`
- `[passed] git diff --check`
- `[not run] application tests and builds` - documentation-only change.

### Deployment

No deployment changes or special steps.

### Git

- Branch: `main`
- Commit and push: performed after verification.

### Notes

This entry records understanding only; it does not claim that planned product screens or integrations are already implemented.

## 2026-09-30 - Apply the InkFig project logo

### Request

Use the supplied `finalLogo.svg` as the InkFig project's frontend logo.

### Changes

- Added the supplied SVG unchanged as the frontend's canonical InkFig logo asset.
- Replaced the temporary Lucide palette marks on the login page and application sidebar with the InkFig logo.
- Added the InkFig logo as the browser SVG favicon.
- Added responsive sizing for the login and sidebar logo placements.

### Repositories

- `inkfig-user-FE`: added and integrated the project logo.
- `inkfig-user-system`: no changes required.
- `inkfig-main-system`: no changes required.

### Files

- `src/assets/inkfig-logo.svg`: canonical copy of the supplied logo.
- `src/features/auth/LoginPage.tsx`: displays the logo on the login card.
- `src/features/layout/AppShell.tsx`: displays the logo in the application sidebar.
- `src/styles.css`: sizes the logo for both placements.
- `index.html`: uses the logo as the browser favicon.
- `tests/foundation.test.mjs`: verifies the branding integrations remain present.
- `AGENT_FEATURE_LOG.md`: records this ticket.

### API

No API changes.

### Database

No migration required.

### Permissions and scope

- No permissions, authentication behavior, role visibility, or access scopes changed.
- Backend authorization remains unchanged and authoritative.

### Frontend

- The supplied logo now appears on the login page and in the authenticated sidebar.
- The browser uses the same SVG as its favicon.
- Routes, forms, navigation behavior, localization, RTL/LTR handling, responsive navigation, loading states, empty states, and error handling are unchanged.

### Verification

- `[passed] npm test` - 3 tests passed.
- `[passed] npm run build` - strict TypeScript checks and the Vite production build succeeded.
- `[passed] git diff --check`
- `[not run] live browser visual inspection` - the browser automation surface was unavailable; the built output includes the optimized SVG asset.

### Deployment

- Merge the feature branch into `main` to trigger the existing Cloudflare frontend deployment workflow.
- No environment-variable, backend, or database changes are required.

### Git

- Branch: `feature/use-project-logo`
- Commit: this ticket's focused commit.
- Push: feature branch pushed to `origin` for pull-request review.

### Notes

The source SVG was treated only as a user-provided visual asset; it contained no project instructions.

## 2026-09-30 - Derive the website theme from the InkFig logo

### Request

Design the website colors and theme around the official InkFig logo palette.

### Changes

- Replaced the unrelated orange and neutral theme tokens with the logo's deep olive, leaf green, light olive, warm cream, and fig burgundy colors.
- Added semantic brand tokens so future screens can reuse the approved palette consistently.
- Updated page, sidebar, topbar, navigation, status, empty-state, form, button, focus, and hover treatments to use the new palette.
- Added restrained olive and fig background glows to the login experience without changing its content or behavior.
- Added source-level checks for the canonical logo-derived theme colors.

### Repositories

- `inkfig-user-FE`: implemented the logo-derived visual theme.
- `inkfig-user-system`: no changes required.
- `inkfig-main-system`: no changes required.

### Files

- `src/styles.css`: defines and applies the logo-derived theme.
- `tests/foundation.test.mjs`: verifies the canonical brand colors remain present.
- `AGENT_FEATURE_LOG.md`: records this ticket.

### API

No API changes.

### Database

No migration required.

### Permissions and scope

- No permissions, authentication behavior, role visibility, or access scopes changed.
- Backend authorization remains unchanged and authoritative.

### Frontend

- The existing login, navigation shell, dashboard, forms, buttons, badges, and empty states now use the InkFig logo palette.
- Routes, content, localization, RTL/LTR behavior, responsive navigation, authentication state, and error handling are unchanged.

### Verification

- `[passed] npm test` - 3 tests passed.
- `[passed] npm run build` - strict TypeScript checks and Vite production build succeeded.
- `[passed] git diff --check`
- `[not run] live browser visual inspection` - the in-app browser was unavailable in this session.

### Deployment

- Merge the feature branch into `main` to trigger the existing Cloudflare frontend deployment workflow.
- No environment-variable, backend, or database changes are required.

### Git

- Branch: `feature/logo-derived-theme`
- Commit: this ticket's focused commit.
- Push: feature branch pushed to `origin` for pull-request review.

### Notes

The palette is derived directly from the canonical SVG values: deep olive `#39431c`, leaf green `#617d2b`, light olives `#a9b65f` and `#c5c970`, warm cream `#eee7bd`, and fig burgundy `#982824`.

## 2026-09-30 - Add the first-visit signup experience

### Request

Give first-time visitors clear login and signup choices and provide a required registration form for Hebron University accounts.

### Changes

- Added a localized welcome screen with sign-in and sign-up choices.
- Added a controlled signup form for email, full name, phone, gender, birth date, password, and password confirmation.
- Added immediate university-email and password-confirmation checks while keeping the backend authoritative.
- Added API loading, duplicate-email, generic-error, and success states.
- Integrated the newly merged canonical InkFig logo into both new public screens while resolving the rebase conflicts without removing the other agent's branding work.
- Intentionally left the existing inactive login submission, authenticated shell, permissions, and dashboard unchanged.

### Repositories

- `inkfig-user-FE`: added public entry/signup routes, form, API contract, localization, styling, and tests.
- `inkfig-user-system`: implements the matching backend API and database migration in its own repository.

### Files

- `src/features/auth/AuthLandingPage.tsx`: presents login/signup choices.
- `src/features/auth/SignupPage.tsx`: implements the complete required signup form and UI states.
- `src/features/auth/registrationApi.ts`: defines and calls the registration API contract.
- `src/app/AppRouter.tsx`: adds welcome/signup routes and sends unknown first visits to welcome.
- `src/features/auth/LoginPage.tsx`: links existing users to signup and preserves canonical branding.
- `src/i18n/resources.ts`: adds Arabic and English registration strings.
- `src/styles.css`: adds responsive form, status, and action styles while preserving logo styles.
- `tests/foundation.test.mjs`: verifies routes, fields, API path, email pattern, and existing branding.

### API

- `POST /api/v1/auth/signup`: sends required profile and credential fields to the user backend and consumes the created profile response; handles `409` as duplicate email and other failures as temporary registration errors.

### Database

- Migration: `20260930_001_create_user_profiles.sql` in `inkfig-user-system`.
- No migration exists in this frontend repository.

### Permissions and scope

- Welcome and signup routes are public to unauthenticated visitors.
- No role or permission is granted by the client.
- Hebron email validation and account creation are revalidated and enforced by the backend.

### Frontend

- Added `/:language/welcome` and `/:language/signup`; existing `/:language/login` now links to signup.
- Added required accessible controls, mobile-safe layout, RTL/LTR support, Arabic/English localization, submit loading state, success panel, and error messages.
- Unknown routes now open `/ar/welcome`; authenticated visitors to public auth screens continue to the dashboard.

### Verification

- `[passed] npm test` - 4 tests passed after rebasing and preserving the project-logo changes.
- `[passed] npm run build` - strict TypeScript and Vite production build succeeded.
- `[passed] git diff --check`
- `[not run] live browser visual inspection` - automated tests and production build passed; interactive browser inspection remains optional follow-up.
- `[not run] live production registration` - requires backend migration/deployment after merge.

### Deployment

- Deploy `inkfig-user-system` first or together with this frontend so `/api/v1/auth/signup` is available.
- Merge to `main` to trigger the existing Cloudflare frontend workflow.
- No new frontend environment variables or Cloudflare configuration are required.

### Git

- Branch: `feature/user-signup`
- Commit: `51b71f7`
- Push: `successful`

### Notes

The branch was rebased onto the latest `origin/main`; conflicts in login, shared CSS, foundation tests, and the append-only feature log were resolved by preserving the canonical logo, logo-derived theme, and signup behavior.

## 2026-09-30 - Add logo-derived light and dark themes

### Request

Add light and dark themes whose colors are derived from the official InkFig logo.

### Changes

- Added a theme provider that selects the saved preference, falls back to the operating-system color-scheme preference, updates the root document theme, and persists manual changes.
- Added an accessible sun/moon theme toggle to every public authentication screen and the authenticated application header.
- Split the existing logo-derived design tokens into coordinated light and dark palettes using cream, deep olive, leaf green, light olive, and fig burgundy.
- Converted backgrounds, surfaces, navigation states, forms, status panels, errors, focus treatments, and shadows to semantic theme tokens.
- Added source-level regression coverage for both palettes, provider wiring, persistence, OS preference detection, and localized toggle labels.

### Repositories

- `inkfig-user-FE`: added the application theme system and theme-aware styling.
- `inkfig-user-system`: no changes required.
- `inkfig-main-system`: no changes required.

### Files

- `src/theme/ThemeProvider.tsx`: owns theme selection, persistence, and document state.
- `src/theme/ThemeToggle.tsx`: provides the accessible localized theme control.
- `src/app/AppProviders.tsx`: installs the theme provider for all routes.
- `src/features/auth/AuthLandingPage.tsx`: exposes the theme toggle on the welcome screen.
- `src/features/auth/LoginPage.tsx`: exposes the theme toggle on login.
- `src/features/auth/SignupPage.tsx`: exposes the theme toggle on signup.
- `src/features/layout/AppShell.tsx`: exposes the theme toggle in the authenticated header.
- `src/i18n/resources.ts`: localizes light/dark theme actions in Arabic and English.
- `src/styles.css`: defines and applies the logo-derived light and dark theme tokens.
- `tests/foundation.test.mjs`: verifies theme integration and canonical colors.
- `AGENT_FEATURE_LOG.md`: records this ticket.

### API

No API changes.

### Database

No migration required.

### Permissions and scope

- No authentication, authorization, roles, permissions, or access scopes changed.
- Backend authorization remains unchanged and authoritative.

### Frontend

- The first visit follows the operating-system light/dark preference unless a saved InkFig preference exists.
- Theme changes persist locally under `inkfig.theme` and apply across public and authenticated routes.
- Both themes use colors derived from the official logo; fig burgundy remains reserved for restrained accents and errors.
- Routes, forms, API behavior, localization direction, navigation, loading states, success states, and error handling are otherwise unchanged.

### Verification

- `[passed] npm test` - 5 tests passed.
- `[passed] npm run build` - strict TypeScript checks and Vite production build succeeded.
- `[passed] git diff --check`
- `[not run] live browser visual inspection` - the in-app browser surface was unavailable in this environment.

### Deployment

- Merge the feature branch into `main` to trigger the existing Cloudflare frontend deployment workflow.
- No environment-variable, backend, or database changes are required.

### Git

- Branch: `feature/light-dark-logo-themes`
- Commit: this ticket's focused commit.
- Push: feature branch pushed to `origin` for pull-request review.

### Notes

The theme keeps the existing semantic token architecture so future screens inherit both palettes without page-specific color duplication.

## 2026-09-30 - Use dark authentication cards in the light theme

### Request

Keep the light-theme page background unchanged while making the login and signup forms use the dark-theme form colors.

### Changes

- Changed the light theme's authentication-card background and shadow to match the dark theme.
- Scoped the complete dark surface palette to authentication cards so text, inputs, borders, buttons, success panels, and error messages retain appropriate contrast.
- Applied the shared card treatment to the welcome, login, and signup screens without changing their content or behavior.
- Added a regression test for the dark authentication-card background, text, and input colors.

### Repositories

- `inkfig-user-FE`: adjusted authentication-card styling and tests.
- `inkfig-user-system`: no changes required.
- `inkfig-main-system`: no changes required.

### Files

- `src/styles.css`: keeps the light page background and applies dark-theme styling within authentication cards.
- `tests/foundation.test.mjs`: verifies authentication cards remain dark in the light theme.
- `AGENT_FEATURE_LOG.md`: records this ticket.

### API

No API changes.

### Database

No migration required.

### Permissions and scope

- No authentication, authorization, roles, permissions, or access scopes changed.
- Backend authorization remains unchanged and authoritative.

### Frontend

- The light theme retains its warm cream page background.
- Welcome, login, and signup cards now use the same dark form surface and control colors as the dark theme.
- Theme persistence, theme switching, routes, forms, API behavior, localization, RTL/LTR behavior, loading states, success states, and error handling are unchanged.

### Verification

- `[passed] npm test` - 6 tests passed.
- `[passed] npm run build` - strict TypeScript checks and Vite production build succeeded.
- `[passed] git diff --check`
- `[not run] live browser visual inspection` - the in-app browser surface was unavailable in this environment.

### Deployment

- Pushing `main` triggers the existing Cloudflare frontend deployment workflow.
- No environment-variable, backend, or database changes are required.

### Git

- Branch: `main`
- Commit: this ticket's focused commit.
- Push: pushed directly to `origin/main` after synchronization.

### Notes

The dark palette is scoped to `.auth-card`, so the surrounding light-theme background and non-authenticated page chrome remain light.

## 2026-09-30 - Harmonize light-theme authentication cards

### Request

Make the light-theme login and signup cards compatible with the page background using a creative, attractive color treatment.

### Changes

- Replaced the dark light-theme card with a warm cream-to-pale-olive gradient derived from the InkFig logo.
- Added a restrained deep-olive, leaf-green, and fig-burgundy accent line across the top of each authentication card.
- Added layered olive and fig shadows to separate the card from the cream background without creating a harsh dark block.
- Restored coordinated light-theme text, input, border, button, success, and error colors inside authentication cards.
- Preserved the original dark card palette when dark theme is active.
- Updated regression coverage for the harmonious light card and retained dark-theme override.

### Repositories

- `inkfig-user-FE`: redesigned authentication-card styling and tests.
- `inkfig-user-system`: no changes required.
- `inkfig-main-system`: no changes required.

### Files

- `src/styles.css`: defines the refined light authentication-card treatment and dark-theme override.
- `tests/foundation.test.mjs`: verifies both card palettes and the logo-colored accent.
- `AGENT_FEATURE_LOG.md`: records this ticket.

### API

No API changes.

### Database

No migration required.

### Permissions and scope

- No authentication, authorization, roles, permissions, or access scopes changed.
- Backend authorization remains unchanged and authoritative.

### Frontend

- Welcome, login, and signup cards now blend naturally with the light cream background while retaining clear visual hierarchy and readable form controls.
- Dark-theme cards keep their existing dark surface and high-contrast colors.
- Theme persistence, theme switching, routes, forms, API behavior, localization, RTL/LTR behavior, responsive behavior, loading states, success states, and error handling are unchanged.

### Verification

- `[passed] npm test` - 6 tests passed.
- `[passed] npm run build` - strict TypeScript checks and Vite production build succeeded.
- `[passed] git diff --check`
- `[not run] live browser visual inspection` - the in-app browser surface was unavailable in this environment.

### Deployment

- Pushing `main` triggers the existing Cloudflare frontend deployment workflow.
- No environment-variable, backend, or database changes are required.

### Git

- Branch: `main`
- Commit: this ticket's focused commit.
- Push: pushed directly to `origin/main` after synchronization.

### Notes

All new visual colors are tints or direct values from the official InkFig olive, cream, and fig palette.

## 2026-09-30 - Require ten-digit signup phone numbers

### Request

Keep the required Hebron email formats and require the signup phone number to contain exactly 10 digits.

### Changes

- Added immediate exact 10-digit phone validation before the signup API request.
- Restricted the phone control to numeric input with matching minimum/maximum lengths and HTML pattern validation.
- Added localized Arabic and English phone hints and validation errors.
- Preserved the existing student/staff email validation, authentication-card styling, themes, responsive layout, and signup workflow.

### Repositories

- `inkfig-user-FE`: mirrors and explains the 10-digit phone contract.
- `inkfig-user-system`: enforces the same rule authoritatively.
- `inkfig-main-system`: no changes required.

### Files

- `src/features/auth/SignupPage.tsx`: validates and constrains the phone input.
- `src/i18n/resources.ts`: localizes phone guidance and validation feedback.
- `tests/foundation.test.mjs`: verifies the exact 10-digit client rule remains present.

### API

- `POST /api/v1/auth/signup`: the existing `phone_number` request field must contain exactly 10 digits; no field names or response fields changed.

### Database

No migration required. Database persistence changes are not needed for this frontend validation update.

### Permissions and scope

- Signup remains public and grants no permission or role.
- The frontend check is convenience only; the user backend revalidates the phone and organization email rules.
- No role visibility or data scope changed.

### Frontend

- The signup phone field now uses numeric input, exactly 10 characters, a 10-digit pattern, localized guidance, and an explicit pre-request error.
- Routes, navigation, themes, RTL/LTR behavior, loading, success, duplicate-email, and general error states are unchanged.

### Verification

- `[passed] npm test` - 6 tests passed.
- `[passed] npm run build` - strict TypeScript and Vite production build succeeded.
- `[passed] git diff --check`
- `[not run] live production signup` - deployment occurs through the main-branch workflows after push.

### Deployment

- Deploy `inkfig-user-system` first, then deploy this frontend.
- Push to `main` triggers the existing Cloudflare deployment workflow.
- No environment-variable or Cloudflare configuration change is required.

### Git

- Branch: `main`
- Commit: this ticket's focused commit
- Push: `successful`

### Notes

Phone validation confirms format and digit count only; it does not verify ownership of the number.

## 2026-09-30 - Soften the light-theme login card

### Request

Keep the login form rectangle visually consistent with the dark-theme card while adapting it for the light theme through softer color and opacity.

### Changes

- Scoped a dedicated login-card treatment to the login page without changing the welcome or signup cards.
- Gave the light-theme login card a translucent deep-olive gradient based on the dark palette instead of copying the dark colors exactly.
- Added softened olive and fig shadows, a subtle translucent border, a light inset highlight, and backdrop blur.
- Coordinated the card's cream text, muted copy, semi-transparent fields, borders, and button colors for readable contrast.
- Explicitly restored the existing card background and shadow in dark mode so its appearance remains unchanged.
- Added regression coverage for the login-only class, translucent light palette, control background, and dark-theme override.

### Repositories

- inkfig-user-FE: adjusted the light-theme login card and its source-level tests.
- inkfig-user-system: no changes required.
- inkfig-main-system: no changes required.

### Files

- src/features/auth/LoginPage.tsx: identifies the login card for page-specific styling.
- src/styles.css: defines the softened light login card and preserves the dark version.
- tests/foundation.test.mjs: verifies the scoped light and dark card behavior.
- AGENT_FEATURE_LOG.md: records this ticket.

### API

No API changes.

### Database

No migration required.

### Permissions and scope

- No authentication, authorization, roles, permissions, or access scopes changed.
- Backend authorization remains unchanged and authoritative.

### Frontend

- In light mode, only the login form rectangle now resembles a faded, translucent version of the dark card.
- In dark mode, the login card retains the existing dark-theme treatment.
- Welcome and signup cards, page backgrounds, routes, form behavior, localization, RTL/LTR behavior, responsive behavior, and theme persistence are unchanged.

### Verification

- [passed] npm test - 7 tests passed.
- [passed] npm run build - strict TypeScript checks and Vite production build succeeded.
- [passed] git diff --check
- [failed] initial npm test - the newly written test contained stripped regular-expression escapes; it was replaced with stable exact source checks and then passed.
- [not run] live browser visual inspection - the in-app browser was unavailable in this session.

### Deployment

- Pushing main triggers the existing Cloudflare frontend deployment workflow.
- No environment-variable, backend, database, or deployment-order changes are required.

### Git

- Branch: main
- Commit: this ticket's focused commit.
- Push: pushed directly to origin/main after synchronization.

### Notes

Opacity is applied to background, border, shadow, and input colors rather than the whole card, so text and controls remain crisp and accessible.

## 2026-09-30 - Add signup email verification screen

### Request

After signup, ask the user for the emailed verification code and allow the account to proceed only when the backend accepts it.

### Changes

- Signup now redirects to email verification instead of reporting immediate account creation.
- Added a six-digit verification form with prefilled/editable email, one-time-code autocomplete, loading, success, invalid, expired, and attempt-limit states.
- Added resend behavior with a backend-provided cooldown and replacement-code handling.
- Preserved existing authentication visuals, responsive behavior, themes, and Hebron email/phone validation.

### Repositories

- `inkfig-user-FE`: added the verification route, API client operations, localized screen, styling, and regression coverage.
- `inkfig-user-system`: added the authoritative verification APIs and account activation workflow.
- `inkfig-main-system`: no changes required.

### Files

- `src/features/auth/SignupPage.tsx`: redirects successful signup to verification with response metadata.
- `src/features/auth/VerifyEmailPage.tsx`: implements code verification, resend cooldown, success, and errors.
- `src/features/auth/registrationApi.ts`: adds verification and resend contracts and requests.
- `src/app/AppRouter.tsx`: adds `/:language/verify-email`.
- `src/i18n/resources.ts`: adds Arabic and English verification copy.
- `src/styles.css`: adds compact six-digit code styling.
- `tests/foundation.test.mjs`: verifies the route, endpoints, code constraint, and cooldown.

### API

- `POST /api/v1/auth/signup`: consumes the new pending-verification response fields.
- `POST /api/v1/auth/verify-email`: sends `email` and six-digit `code` and handles success, invalid, expired, and attempt-limit responses.
- `POST /api/v1/auth/resend-verification`: sends `email` and consumes the returned resend cooldown.

### Database

- Migration: `20260930_002_add_email_verification.sql` in `inkfig-user-system`; it must run before this frontend is exposed.

### Permissions and scope

- Verification pages are public and grant no role or permission.
- The frontend mirrors format checks for usability; the user backend authoritatively enforces identity, code, expiry, attempts, and account activation.
- No company, event, artwork, teacher, or administrative scope changed.

### Frontend

- Added localized route `/:language/verify-email` with responsive RTL/LTR layout, theme toggle, loading, error, success, resend-disabled, and cooldown states.
- Email remains editable so refresh/direct navigation can recover without storing it in persistent browser storage.
- Successful verification offers navigation to the existing localized login page.

### Verification

- `[passed] npm test` - 8 tests passed.
- `[passed] npm run build` - TypeScript checks and Vite production build succeeded.
- `[passed] git diff --check`
- `[not run] live browser/API verification` - backend deployment and a real university mailbox are required.

### Deployment

- Deploy `inkfig-user-system` and its migration first, then deploy `inkfig-user-FE` through the existing Cloudflare workflow.
- No new frontend environment variables are required; the existing user API base URL is unchanged.

### Git

- Branch: `main`
- Commit: this ticket's focused commit
- Push: `successful`

### Notes

The email is passed through transient router state and remains editable; it is not written to local storage or placed in the URL.

## 2026-09-30 - Connect login to InkFig-owned authentication

### Request

Stop relying on Supabase Auth and use the InkFig user backend for login, JWT sessions, and logout.

### Changes

- Enabled the existing login form and connected it to the InkFig `/auth/login` endpoint.
- Stores the returned InkFig access token, refresh token, expiry, and user summary in the existing authentication context.
- Added loading, invalid-credential, and unverified-account feedback in Arabic and English.
- Logout now asks the backend to revoke the refresh token and always clears the local session.
- Preserved authentication-card visuals, routing, themes, RTL/LTR behavior, and responsive navigation.

### Repositories

- `inkfig-user-FE`: implements the InkFig login/logout client flow.
- `inkfig-user-system`: owns password hashing, users, JWTs, refresh-token rotation, and revocation.
- `inkfig-main-system`: no changes required.

### Files

- `src/features/auth/authenticationApi.ts`: calls InkFig login and logout endpoints.
- `src/features/auth/LoginPage.tsx`: submits credentials and creates the returned session.
- `src/features/auth/AuthContext.tsx`: revokes the refresh token during logout.
- `src/shared/types.ts`: adds refresh-token and expiry session fields.
- `src/i18n/resources.ts`: adds Arabic and English authentication feedback.
- `tests/foundation.test.mjs`: verifies login/logout backend integration.

### API

- `POST /api/v1/auth/login`: sends `email` and `password` and consumes the InkFig token/user response.
- `POST /api/v1/auth/logout`: sends `refresh_token` for backend revocation.

### Database

- Migration: `20260930_003_move_authentication_to_inkfig.sql` in `inkfig-user-system`; it must run before this frontend is deployed.

### Permissions and scope

- Login and logout are public authentication operations.
- The client does not grant permissions; it stores only permissions returned by the backend.
- Future protected API authorization remains backend-enforced using InkFig JWT validation and database roles/scopes.

### Frontend

- Login now has controlled required email/password fields, submitting state, localized errors, and dashboard navigation after success.
- Logout is resilient: local state is cleared even when remote revocation cannot be reached.
- Existing welcome, signup, verification, theme, responsive, and localization behavior remains unchanged.

### Verification

- `[passed] npm test` - 9 tests passed.
- `[passed] npm run build` - TypeScript checks and Vite production build succeeded.
- `[passed] git diff --check`
- `[not run] production login` - backend migration/deployment must complete first.

### Deployment

- Deploy `inkfig-user-system` and migration 003 first, then deploy `inkfig-user-FE` through the existing Cloudflare workflow.
- No new frontend environment variables are required.

### Git

- Branch: `main`
- Commit: this ticket's focused commit
- Push: `successful`

### Notes

The current session storage follows the existing local-storage architecture. Moving the refresh token to a backend-set HttpOnly cookie is recommended as a future browser-hardening improvement.

## 2026-09-30 - Keep the InkFig brand name untranslated

### Request

Display the project name exactly as `InkFig` in both Arabic and English modes instead of translating or transliterating it.

### Changes

- Replaced the Arabic transliteration of the standalone application name with the canonical `InkFig` spelling.
- Kept `InkFig` unchanged inside the otherwise translated Arabic welcome phrase.
- Added regression coverage requiring both locale resources to use the exact capitalization and prohibiting the prior Arabic transliteration.

### Repositories

- `inkfig-user-FE`: corrected brand-name localization and tests.
- `inkfig-user-system`: no changes required.
- `inkfig-main-system`: no changes required.

### Files

- `src/i18n/resources.ts`: uses the canonical `InkFig` name in both locales.
- `tests/foundation.test.mjs`: verifies the brand remains untranslated in all locale resources.
- `AGENT_FEATURE_LOG.md`: records this ticket.

### API

No API changes.

### Database

No migration required.

### Permissions and scope

- No authentication, authorization, roles, permissions, or access scopes changed.
- Backend authorization remains unchanged and authoritative.

### Frontend

- Arabic and English modes now display the brand as `InkFig` everywhere the shared application-name translation is used.
- Surrounding Arabic and English interface copy remains localized.
- Routes, forms, themes, responsive behavior, RTL/LTR behavior, authentication flows, loading states, and errors are unchanged.

### Verification

- `[passed] npm test` - 10 tests passed.
- `[passed] npm run build` - strict TypeScript checks and Vite production build succeeded.
- `[passed] git diff --check`

### Deployment

- Pushing `main` triggers the existing Cloudflare frontend deployment workflow.
- No environment-variable, backend, database, or deployment-order changes are required.

### Git

- Branch: `main`
- Commit: this ticket's focused commit.
- Push: pushed directly to `origin/main` after synchronization.

### Notes

The canonical brand spelling is case-sensitive: `InkFig`.

## 2026-09-30 - Preserve InkFig capitalization on authentication pages

### Request

Make the visible brand label on sign-in and sign-up pages display exactly as `InkFig`.

### Changes

- Identified that the shared eyebrow style uppercased the already-correct `InkFig` translation at render time.
- Added a brand-specific class that disables text transformation while retaining the existing eyebrow color and emphasis.
- Applied the class to welcome, login, signup, and email-verification brand labels for consistent authentication branding.
- Extended regression coverage to require the brand class and its case-preserving CSS rule.

### Repositories

- `inkfig-user-FE`: corrected rendered brand capitalization and tests.
- `inkfig-user-system`: no changes required.
- `inkfig-main-system`: no changes required.

### Files

- `src/features/auth/AuthLandingPage.tsx`: preserves canonical brand capitalization.
- `src/features/auth/LoginPage.tsx`: preserves canonical brand capitalization.
- `src/features/auth/SignupPage.tsx`: preserves canonical brand capitalization.
- `src/features/auth/VerifyEmailPage.tsx`: preserves canonical brand capitalization.
- `src/styles.css`: adds the scoped case-preserving brand rule.
- `tests/foundation.test.mjs`: verifies authentication pages and CSS retain `InkFig` casing.
- `AGENT_FEATURE_LOG.md`: records this ticket.

### API

No API changes.

### Database

No migration required.

### Permissions and scope

- No authentication, authorization, roles, permissions, or access scopes changed.
- Backend authorization remains unchanged and authoritative.

### Frontend

- Authentication pages now render `InkFig` exactly, rather than visually transforming it to `INKFIG`.
- Other eyebrow labels may continue using uppercase styling.
- Localization, RTL/LTR behavior, themes, routes, forms, authentication flows, loading states, and errors are unchanged.

### Verification

- `[passed] deployed-bundle inspection` - production localization already contained `InkFig`; deployed CSS revealed the uppercase transformation.
- `[passed] npm test` - 10 tests passed.
- `[passed] npm run build` - strict TypeScript checks and Vite production build succeeded.
- `[passed] git diff --check`

### Deployment

- Pushing `main` triggers the existing Cloudflare frontend deployment workflow.
- No environment-variable, backend, database, or deployment-order changes are required.

### Git

- Branch: `main`
- Commit: this ticket's focused commit.
- Push: pushed directly to `origin/main` after synchronization.

### Notes

The translation value was correct; the visible capitalization defect came solely from CSS `text-transform: uppercase`.

## 2026-09-30 - Add the forgot-password recovery flow

### Request

Add a login-page path that sends a verification code, verifies the code, and lets the user reset their password.

### Changes

- Added a localized three-stage recovery page for email, six-digit code, and new-password entry.
- Added a login-page forgot-password link and a public localized route.
- Keeps the opaque reset token only in component memory and validates matching passwords before submission.
- Added loading, success, invalid-code, expired-code, excessive-attempt, delivery-failure, and expired-session states.
- Existing login, signup, verification, dashboard, theme, and navigation behavior was intentionally left unchanged.

### Repositories

- `inkfig-user-FE`: added the password-reset interface and backend client.
- `inkfig-user-system`: provides the password-reset API and database migration; its changes are recorded in that repository.

### Files

- `src/features/auth/PasswordResetPage.tsx`: implements the staged responsive recovery experience.
- `src/features/auth/passwordResetApi.ts`: calls the three reset endpoints.
- `src/features/auth/LoginPage.tsx`: adds the forgot-password link.
- `src/app/AppRouter.tsx`: adds `/:language/reset-password`.
- `src/i18n/resources.ts`: adds English and Arabic recovery text.
- `src/styles.css`: styles the recovery link with RTL support.
- `tests/foundation.test.mjs`: verifies route, API paths, code format, and password confirmation.

### API

- `POST /api/v1/auth/password-reset/request`: sends the normalized email and consumes the neutral response.
- `POST /api/v1/auth/password-reset/verify`: sends email and six-digit code and holds the returned reset token in memory.
- `POST /api/v1/auth/password-reset/confirm`: sends email, reset token, new password, and confirmation.

### Database

- Migration: `20260930_004_add_password_reset.sql` in `inkfig-user-system`.
- The backend migration must run before this frontend is deployed; this repository has no database changes.

### Permissions and scope

- The recovery route is public and grants no application permissions.
- The frontend does not determine account eligibility or authorize the reset; all authorization and validation are enforced by the backend.

### Frontend

- Adds `/:language/reset-password`, reachable from the login form.
- Uses existing shared authentication card, inputs, buttons, logo, theme, responsive layout, and RTL/LTR behavior.
- Supports Arabic and English and provides loading, success, and error feedback for every stage.

### Verification

- `[passed] npm test` - 11 tests passed after rebasing the latest brand-name checks.
- `[passed] npm run build` - TypeScript checks and Vite production build succeeded.
- `[passed] git diff --check`

### Deployment

- Deploy `inkfig-user-system` and migration 004 first, then deploy `inkfig-user-FE` using its existing Cloudflare workflow.
- No frontend environment-variable changes are required.

### Git

- Branch: `main`
- Commit: this ticket's focused commit
- Push: `successful`

### Notes

Refreshing the browser during code verification or password entry intentionally clears the in-memory reset token; the user can request a new code and restart safely.

## 2026-09-30 - Add authentication background artwork

### Request

Use the supplied high-resolution artwork as the background on the sign-in and sign-up pages.

### Changes

- Added the supplied 1536-by-1024 PNG as a source-controlled frontend asset without reducing its resolution.
- Applied the artwork only to the login and signup layouts with centered, non-repeating `cover` rendering for responsive screens.
- Added separate light- and dark-theme overlays to preserve form readability while allowing the artwork to remain visible.
- Added regression coverage for both page hooks, responsive image sizing, and the dark-theme treatment.

### Repositories

- `inkfig-user-FE`: added the image asset, page styling hooks, responsive background styling, and tests.
- `inkfig-user-system`: no changes required.
- `inkfig-main-system`: no changes required.

### Files

- `src/assets/auth-background.png`: stores the supplied background artwork at its original resolution.
- `src/features/auth/LoginPage.tsx`: enables the artwork on the sign-in layout.
- `src/features/auth/SignupPage.tsx`: enables the artwork on the sign-up layout.
- `src/styles.css`: defines responsive image positioning and theme-specific readability overlays.
- `tests/foundation.test.mjs`: verifies the background integration.
- `AGENT_FEATURE_LOG.md`: records this ticket.

### API

No API changes.

### Database

No migration required.

### Permissions and scope

- No authentication, authorization, roles, permissions, or access scopes changed.
- Backend authorization remains unchanged and authoritative.

### Frontend

- Sign-in and sign-up now share the supplied full-screen background artwork.
- The original image resolution is preserved, while `background-size: cover` adapts it across viewport sizes.
- Light and dark themes retain distinct overlays and readable authentication cards.
- Other routes, forms, localization, RTL/LTR behavior, and authentication workflows are unchanged.

### Verification

- `[passed] npm test` - 11 tests passed.
- `[passed] npm run build` - strict TypeScript checks and Vite production build succeeded.
- `[passed] git diff --check`
- `[failed] initial sandboxed npm run build` - Windows sandbox denied esbuild access above the workspace; the identical build passed with the required filesystem permission.

### Deployment

- Pushing `main` triggers the existing Cloudflare frontend deployment workflow.
- No environment-variable, backend, database, or deployment-order changes are required.

### Git

- Branch: `main`
- Commit: this ticket's focused commit.
- Push: pushed directly to `origin/main` after synchronization.

### Notes

The artwork remains a PNG to preserve the exact supplied image quality.

## 2026-09-30 - Refresh authentication artwork and logo composition

### Request

Replace the sign-in and sign-up background with the newly supplied artwork and position the InkFig logo beautifully above the artwork's `INK YOUR WORLD` headline.

### Changes

- Replaced the previous authentication background with the supplied 1672-by-941 wide PNG at its original resolution.
- Repositioned desktop authentication cards on the right so the artwork headline remains visible on the left.
- Added a responsive scene logo above the artwork headline with proportional sizing and a restrained shadow.
- Kept a single visible logo by hiding the card logo on wide screens and restoring it when the scene composition is hidden on narrower screens.
- Refined light- and dark-theme overlays to preserve artwork detail and form contrast.
- Extended regression coverage for the scene logo and responsive fallback.

### Repositories

- `inkfig-user-FE`: replaced the asset and updated authentication layout, styling, and tests.
- `inkfig-user-system`: no changes required.
- `inkfig-main-system`: no changes required.

### Files

- `src/assets/auth-background.png`: contains the new supplied artwork at its original resolution.
- `src/features/auth/LoginPage.tsx`: adds the desktop scene logo to sign-in.
- `src/features/auth/SignupPage.tsx`: adds the desktop scene logo to sign-up.
- `src/styles.css`: positions the logo and cards and defines the responsive fallback and theme overlays.
- `tests/foundation.test.mjs`: verifies the logo composition and responsive behavior.
- `AGENT_FEATURE_LOG.md`: records this ticket.

### API

No API changes.

### Database

No migration required.

### Permissions and scope

- No authentication, authorization, roles, permissions, or access scopes changed.
- Backend authorization remains unchanged and authoritative.

### Frontend

- Wide screens display the InkFig logo above the background's `INK YOUR WORLD` headline while the form sits on the right.
- Screens up to 1050 pixels center the form and display the logo inside the card to prevent cropping or overlap.
- Both theme modes keep the same responsive artwork with tailored overlays.
- Authentication behavior, localization, RTL/LTR behavior, routes, and validation remain unchanged.

### Verification

- `[passed] npm test` - 12 tests passed.
- `[passed] npm run build` - strict TypeScript checks and Vite production build succeeded.
- `[passed] source image inspection` - installed asset is 1672 by 941 pixels.
- `[passed] git diff --check`
- `[not run] live browser visual inspection` - no browser surface was available to the computer-use session.

### Deployment

- Pushing `main` triggers the existing Cloudflare frontend deployment workflow.
- No environment-variable, backend, database, or deployment-order changes are required.

### Git

- Branch: `main`
- Commit: this ticket's focused commit.
- Push: pushed directly to `origin/main` after synchronization.

### Notes

The desktop composition intentionally uses the physical left side because the headline is embedded in the raster artwork and does not move in RTL mode.

## 2026-09-30 - Add theme-specific authentication backgrounds

### Request

Use the supplied light artwork in light mode, the supplied dark artwork in dark mode, and keep sign-in and sign-up forms on the physical right in both Arabic and English.

### Changes

- Replaced the shared authentication artwork with separate original-resolution light and dark PNG assets.
- Assigned the light asset to the default theme and the dark asset only to the dark-theme override.
- Replaced direction-aware end alignment with physical right alignment using an automatic left margin and zero right margin.
- Retained centered forms on screens up to 1050 pixels so mobile content remains usable.
- Updated regression coverage for both asset assignments and direction-independent right positioning.
- Removed the superseded single background asset after both theme-specific replacements were installed.

### Repositories

- `inkfig-user-FE`: added theme-specific images and updated authentication styling and tests.
- `inkfig-user-system`: no changes required.
- `inkfig-main-system`: no changes required.

### Files

- `src/assets/auth-background-light.png`: stores the supplied 1671-by-941 light-theme artwork.
- `src/assets/auth-background-dark.png`: stores the supplied 1671-by-941 dark-theme artwork.
- `src/assets/auth-background.png`: removed because it was superseded by the two theme-specific assets.
- `src/styles.css`: maps each image to its theme and physically aligns desktop forms to the right.
- `tests/foundation.test.mjs`: verifies theme mapping and physical-right alignment.
- `AGENT_FEATURE_LOG.md`: records this ticket.

### API

No API changes.

### Database

No migration required.

### Permissions and scope

- No authentication, authorization, roles, permissions, or access scopes changed.
- Backend authorization remains unchanged and authoritative.

### Frontend

- Sign-in and sign-up use the light artwork in light mode and dark artwork in dark mode.
- Desktop forms stay on the physical right in both LTR English and RTL Arabic modes.
- Narrow screens continue centering the forms for readability.
- Authentication behavior, validation, routing, and localization remain unchanged.

### Verification

- `[passed] source image inspection` - both supplied assets are 1671 by 941 pixels.
- `[passed] npm test` - 12 tests passed.
- `[passed] npm run build` - strict TypeScript checks and Vite production build succeeded with both image assets emitted.
- `[passed] git diff --check`
- `[not run] live browser visual inspection` - no browser surface is available in this session.

### Deployment

- Pushing `main` triggers the existing Cloudflare frontend deployment workflow.
- No environment-variable, backend, database, or deployment-order changes are required.

### Git

- Branch: `main`
- Commit: this ticket's focused commit.
- Push: pushed directly to `origin/main` after synchronization.

### Notes

The desktop positioning deliberately uses physical `margin-left` and `margin-right` values so RTL direction cannot move the form away from the requested right side.

## 2026-09-30 - Keep authentication artwork fixed behind scrollable forms

### Request

Move the InkFig logo above the sign-in and sign-up forms, show the full background image without page scrolling, and confine scrolling to the form.

### Changes

- Replaced the logo's artwork-overlay position with a dedicated logo row directly above each form card.
- Added right-side form-column containers for login and signup while preserving physical-right placement in Arabic and English.
- Locked photo-backed authentication pages to the viewport and disabled page-level overflow.
- Changed both background layers to `contain` sizing so the complete source artwork is visible without cropping.
- Fixed the background attachment and centered each non-repeating theme image.
- Limited vertical overflow to the form card itself, keeping the logo and background stationary while long signup content scrolls.
- Updated regression coverage for the new form columns, logo placement, full-image sizing, viewport lock, and form-only scrolling.

### Repositories

- `inkfig-user-FE`: updated login/signup markup, authentication styling, and regression tests.
- `inkfig-user-system`: no changes required.
- `inkfig-main-system`: no changes required.

### Files

- `src/features/auth/LoginPage.tsx`: groups the logo above the sign-in card.
- `src/features/auth/SignupPage.tsx`: groups the logo above the sign-up card.
- `src/styles.css`: fixes the full background to the viewport and confines overflow to form cards.
- `tests/foundation.test.mjs`: verifies the layout and scrolling contract.
- `AGENT_FEATURE_LOG.md`: records this ticket.

### API

No API changes.

### Database

No migration required.

### Permissions and scope

- No authentication, authorization, roles, permissions, or access scopes changed.
- Backend authorization remains unchanged and authoritative.

### Frontend

- The InkFig logo appears immediately above the form instead of over the background artwork.
- The light/dark artwork remains fixed, fully visible, centered, and free of page-level scrolling.
- Long forms scroll inside their card while the logo and page background remain stationary.
- The form column remains physically right-aligned on desktop in Arabic and English and centered on narrow screens.

### Verification

- `[passed] npm test` - 12 tests passed.
- `[passed] npm run build` - strict TypeScript checks and Vite production build succeeded.
- `[passed] git diff --check`
- `[not run] live browser visual inspection` - no browser surface is available in this session.

### Deployment

- Pushing `main` triggers the existing Cloudflare frontend deployment workflow.
- No environment-variable, backend, database, or deployment-order changes are required.

### Git

- Branch: `main`
- Commit: this ticket's focused commit.
- Push: pushed directly to `origin/main` after synchronization.

### Notes

The complete image is prioritized over filling every possible viewport dimension, so unusually shaped screens may show theme-colored letterboxing rather than crop the artwork.

## 2026-09-30 - Restore full-page authentication backgrounds

### Request

Make the authentication pictures fill the page as before while remaining fixed, and remove the logos from sign-in and sign-up.

### Changes

- Restored `cover` sizing for both theme-specific background images so they fill the complete viewport without letterboxing.
- Preserved fixed background attachment, viewport locking, and page-level overflow prevention.
- Removed the logo elements and unused logo imports from login and signup.
- Simplified each form column to a single scrollable card row after removing the logo row.
- Updated regression coverage to require full-page cover rendering and prohibit authentication-page logos.

### Repositories

- `inkfig-user-FE`: corrected background sizing, removed authentication logos, and updated tests.
- `inkfig-user-system`: no changes required.
- `inkfig-main-system`: no changes required.

### Files

- `src/features/auth/LoginPage.tsx`: removes the sign-in logo.
- `src/features/auth/SignupPage.tsx`: removes the sign-up logo.
- `src/styles.css`: restores cover rendering and simplifies the logo-free form column.
- `tests/foundation.test.mjs`: verifies cover sizing and absence of authentication-page logos.
- `AGENT_FEATURE_LOG.md`: records this ticket.

### API

No API changes.

### Database

No migration required.

### Permissions and scope

- No authentication, authorization, roles, permissions, or access scopes changed.
- Backend authorization remains unchanged and authoritative.

### Frontend

- Light and dark backgrounds once again fill the complete page using centered cover rendering.
- The background and page remain fixed while overflow stays inside the form card.
- Sign-in and sign-up no longer display the InkFig logo.
- Desktop forms remain physically right-aligned in Arabic and English; narrow screens remain centered.

### Verification

- `[passed] npm test` - 12 tests passed after updating the obsolete logo expectation.
- `[passed] npm run build` - strict TypeScript checks and Vite production build succeeded.
- `[passed] git diff --check`
- `[failed] initial npm test` - the pre-existing branding test still required a login-page logo; the assertion was updated to match the requested removal and the suite then passed.
- `[not run] live browser visual inspection` - no browser surface is available in this session.

### Deployment

- Pushing `main` triggers the existing Cloudflare frontend deployment workflow.
- No environment-variable, backend, database, or deployment-order changes are required.

### Git

- Branch: `main`
- Commit: this ticket's focused commit.
- Push: pushed directly to `origin/main` after synchronization.

### Notes

`cover` fills the viewport and may crop a small amount at extreme aspect ratios; this restores the requested full-page appearance without background scrolling.

## 2026-09-30 - Match signup styling to sign-in

### Request

Make every sign-up form color and field treatment exactly match sign-in, style the authentication theme icon like the sign-in form, and leave page backgrounds unchanged.

### Changes

- Applied the sign-in card's light-theme border, translucent olive gradient, shadow, text, muted text, field, button, status, and error tokens to signup through one shared selector.
- Applied the same shared dark-theme card override to login and signup.
- Styled the authentication theme-toggle button with the sign-in form surface, border, shadow, text color, and blur in light mode.
- Matched the authentication theme-toggle button to the sign-in card's shared background, border, shadow, and text in dark mode.
- Added regression coverage requiring signup and the authentication theme toggle to remain coupled to sign-in styling.
- Intentionally did not modify either authentication page background image, sizing, position, attachment, overlay, or scrolling behavior.

### Repositories

- `inkfig-user-FE`: unified authentication form and theme-toggle styling and updated tests.
- `inkfig-user-system`: no changes required.
- `inkfig-main-system`: no changes required.

### Files

- `src/styles.css`: shares sign-in styling with signup and the authentication theme toggle.
- `tests/foundation.test.mjs`: verifies the shared light/dark form and toggle treatment.
- `AGENT_FEATURE_LOG.md`: records this ticket.

### API

No API changes.

### Database

No migration required.

### Permissions and scope

- No authentication, authorization, roles, permissions, or access scopes changed.
- Backend authorization remains unchanged and authoritative.

### Frontend

- Sign-in and sign-up now have exactly the same visual palette for cards, text, fields, borders, buttons, and feedback states.
- The light/dark icon on authentication pages visually matches the sign-in card surface in each theme.
- Authentication page backgrounds and scrolling behavior are unchanged.
- Form dimensions, content, validation, localization, RTL/LTR behavior, and submission workflows remain unchanged.

### Verification

- `[passed] npm test` - 13 tests passed.
- `[passed] npm run build` - strict TypeScript checks and Vite production build succeeded.
- `[passed] git diff --check`
- `[not run] live browser visual inspection` - no browser surface is available in this session.

### Deployment

- Pushing `main` triggers the existing Cloudflare frontend deployment workflow.
- No environment-variable, backend, database, or deployment-order changes are required.

### Git

- Branch: `main`
- Commit: this ticket's focused commit.
- Push: pushed directly to `origin/main` after synchronization.

### Notes

The page-background declarations were intentionally left untouched to keep this ticket scoped only to form and authentication-toggle styling.

## 2026-09-30 - Correct authentication language-control placement

### Request

Place the Arabic control at the bottom-right in English mode, place the English control at the bottom-left in Arabic mode, and remove outer shadows from sign-in and sign-up frames.

### Changes

- Added physical right alignment for the language control on English login and signup cards.
- Added an explicit RTL override that physically aligns the language control left in Arabic mode.
- Removed both outward drop-shadow layers from light-theme login and signup cards while retaining the subtle inset highlight.
- Removed the dark-theme card's outward shared shadow and retained only its subtle inset highlight.
- Added regression coverage for both language directions and both theme shadow treatments.
- Intentionally left authentication backgrounds, form colors, fields, dimensions, and scrolling behavior unchanged.

### Repositories

- `inkfig-user-FE`: adjusted authentication card alignment and shadow styling and updated tests.
- `inkfig-user-system`: no changes required.
- `inkfig-main-system`: no changes required.

### Files

- `src/styles.css`: physically positions language controls and removes outer card shadows.
- `tests/foundation.test.mjs`: verifies English/Arabic placement and inset-only card shadows.
- `AGENT_FEATURE_LOG.md`: records this ticket.

### API

No API changes.

### Database

No migration required.

### Permissions and scope

- No authentication, authorization, roles, permissions, or access scopes changed.
- Backend authorization remains unchanged and authoritative.

### Frontend

- English mode displays the Arabic control at the form's bottom-right.
- Arabic mode displays the English control at the form's bottom-left.
- Sign-in and sign-up cards no longer cast shadows outside their frames in light or dark mode.
- Page backgrounds, card palette, fields, content, validation, routes, and form-only scrolling remain unchanged.

### Verification

- `[passed] npm test` - 14 tests passed.
- `[passed] npm run build` - strict TypeScript checks and Vite production build succeeded.
- `[passed] git diff --check`
- `[not run] live browser visual inspection` - no browser surface is available in this session.

### Deployment

- Pushing `main` triggers the existing Cloudflare frontend deployment workflow.
- No environment-variable, backend, database, or deployment-order changes are required.

### Git

- Branch: `main`
- Commit: this ticket's focused commit.
- Push: pushed directly to `origin/main` after synchronization.

### Notes

Physical margins are used deliberately so the requested screen side is stable rather than being reversed automatically by writing direction.

## 2026-09-30 - Add in-form logos and themed scrollbars

### Request

Place the logo at the top center inside sign-in and sign-up forms and make the form scrollbar compatible with the light and dark card palettes.

### Changes

- Restored the InkFig SVG import on login and signup and placed the logo as the first element inside each card.
- Reused the existing responsive `auth-logo` dimensions and automatic inline margins for centered placement.
- Added thin, stable-gutter scrollbar styling scoped only to authentication form cards.
- Added rounded WebKit scrollbar tracks, thumbs, and hover states for Chromium/Safari alongside standards-based Firefox colors.
- Defined light-card scrollbar colors using the pale leaf accent over the translucent dark-olive form surface.
- Defined dark-card scrollbar colors using deep leaf green with a brighter olive hover state over a darker track.
- Updated regression coverage for in-card placement, centering, theme variables, and browser scrollbar styling.

### Repositories

- `inkfig-user-FE`: added in-card logos, themed scrollbar styling, and tests.
- `inkfig-user-system`: no changes required.
- `inkfig-main-system`: no changes required.

### Files

- `src/features/auth/LoginPage.tsx`: adds the centered logo inside the sign-in card.
- `src/features/auth/SignupPage.tsx`: adds the centered logo inside the sign-up card.
- `src/styles.css`: adds theme-compatible form scrollbar styling.
- `tests/foundation.test.mjs`: verifies logo placement and scrollbar themes.
- `AGENT_FEATURE_LOG.md`: records this ticket.

### API

No API changes.

### Database

No migration required.

### Permissions and scope

- No authentication, authorization, roles, permissions, or access scopes changed.
- Backend authorization remains unchanged and authoritative.

### Frontend

- Both authentication cards display the InkFig logo centered at their top.
- Form scrollbars now coordinate with the light and dark form colors across modern browser engines.
- Page backgrounds, card placement, form-only scrolling, language-control placement, fields, and authentication behavior remain unchanged.

### Verification

- `[passed] npm test` - 15 tests passed.
- `[passed] npm run build` - strict TypeScript checks and Vite production build succeeded.
- `[passed] git diff --check`
- `[not run] live browser visual inspection` - no browser surface is available in this session.

### Deployment

- Pushing `main` triggers the existing Cloudflare frontend deployment workflow.
- No environment-variable, backend, database, or deployment-order changes are required.

### Git

- Branch: `main`
- Commit: this ticket's focused commit.
- Push: pushed directly to `origin/main` after synchronization.

### Notes

Scrollbar styling is card-scoped, so scrollbars elsewhere in the application are unaffected.

## 2026-09-30 - Remove redundant authentication brand label

### Request

Remove the standalone `InkFig` word above the welcome/create-account heading in sign-in and sign-up for Arabic and English.

### Changes

- Removed the standalone localized brand paragraph from the login card.
- Removed the standalone localized brand paragraph from the signup card.
- Kept the centered InkFig logo and its accessible `InkFig` alternative text unchanged.
- Updated localization regression coverage to prohibit the removed label on login/signup while retaining the canonical brand-label behavior on other authentication screens.

### Repositories

- `inkfig-user-FE`: removed the two redundant labels and updated tests.
- `inkfig-user-system`: no changes required.
- `inkfig-main-system`: no changes required.

### Files

- `src/features/auth/LoginPage.tsx`: removes the standalone word above the welcome heading.
- `src/features/auth/SignupPage.tsx`: removes the standalone word above the create-account heading.
- `tests/foundation.test.mjs`: verifies the text is absent from both cards.
- `AGENT_FEATURE_LOG.md`: records this ticket.

### API

No API changes.

### Database

No migration required.

### Permissions and scope

- No authentication, authorization, roles, permissions, or access scopes changed.
- Backend authorization remains unchanged and authoritative.

### Frontend

- Login now flows directly from the centered logo to the welcome heading.
- Signup now flows directly from the centered logo to the create-account heading.
- The result is identical in Arabic and English because the removed element used the shared locale key.
- Backgrounds, card styling, scrollbars, language controls, fields, and workflows remain unchanged.

### Verification

- `[passed] npm test` - 15 tests passed.
- `[passed] npm run build` - strict TypeScript checks and Vite production build succeeded.
- `[passed] git diff --check`
- `[not run] live browser visual inspection` - no browser surface is available in this session.

### Deployment

- Pushing `main` triggers the existing Cloudflare frontend deployment workflow.
- No environment-variable, backend, database, or deployment-order changes are required.

### Git

- Branch: `main`
- Commit: this ticket's focused commit.
- Push: pushed directly to `origin/main` after synchronization.

### Notes

The brand remains visible through the logo; only the duplicated standalone text label was removed.

## 2026-09-30 - Reduce the sign-in logo height

### Request

Slightly reduce only the sign-in logo until the compact login card no longer requires a scrollbar.

### Changes

- Added a login-specific logo size override that reduces its maximum width from 210 pixels to 180 pixels and its proportional width from 62% to 54%.
- Preserved the original signup logo size.
- Left the shared form scrollbar available for genuinely constrained viewport heights.
- Added regression coverage for the login-specific logo size.

### Repositories

- `inkfig-user-FE`: adjusted the sign-in logo size and test coverage.
- `inkfig-user-system`: no changes required.
- `inkfig-main-system`: no changes required.

### Files

- `src/styles.css`: adds the scoped login-logo dimensions.
- `tests/foundation.test.mjs`: verifies the smaller sign-in logo remains intentional.
- `AGENT_FEATURE_LOG.md`: records this ticket.

### API

No API changes.

### Database

No migration required.

### Permissions and scope

- No authentication, authorization, roles, permissions, or access scopes changed.
- Backend authorization remains unchanged and authoritative.

### Frontend

- The sign-in logo is slightly smaller so the standard login card fits without vertical overflow.
- Signup logo sizing, form styling, themed scrollbars, backgrounds, and workflows remain unchanged.
- On unusually short viewports, the existing form-only overflow remains available to prevent clipped controls.

### Verification

- `[passed] npm test` - 15 tests passed.
- `[passed] npm run build` - strict TypeScript checks and Vite production build succeeded.
- `[passed] git diff --check`
- `[not run] live browser visual inspection` - no browser surface is available in this session.

### Deployment

- Pushing `main` triggers the existing Cloudflare frontend deployment workflow.
- No environment-variable, backend, database, or deployment-order changes are required.

### Git

- Branch: `main`
- Commit: this ticket's focused commit.
- Push: pushed directly to `origin/main` after synchronization.

### Notes

The change is scoped to `.login-card .auth-logo`, so other application and authentication logos are unaffected.

## 2026-09-30 - Show the hourly email-code limit

### Request

Explain when a user has requested five codes and prevent another registration or password-reset code request for one hour.

### Changes

- Consumes backend resend delay and hourly-lock metadata in both email-code flows.
- Shows a localized security message after the fifth code and disables resend during the one-hour countdown.
- Password reset now resends directly from the code screen instead of returning to email entry.
- Handles a backend 429 on registration by displaying the hourly-limit message.
- Existing code verification, password selection, authentication visuals, background, themes, and responsive behavior were intentionally left unchanged.

### Repositories

- `inkfig-user-FE`: added hourly-lock feedback and countdown behavior.
- `inkfig-user-system`: authoritatively enforces the limit and persists its state.

### Files

- `src/features/auth/PasswordResetPage.tsx`: adds direct resend, countdown, and lock feedback.
- `src/features/auth/VerifyEmailPage.tsx`: consumes lock state and formats longer countdowns.
- `src/features/auth/SignupPage.tsx`: transfers initial lock metadata and handles 429.
- `src/features/auth/passwordResetApi.ts`, `src/features/auth/registrationApi.ts`: add response fields.
- `src/i18n/resources.ts`: adds English and Arabic hourly-limit text.
- `tests/foundation.test.mjs`: verifies both flows expose the backend-enforced limit.

### API

- `POST /api/v1/auth/signup`: consumes `hourly_limit_reached` and `resend_after_seconds`.
- `POST /api/v1/auth/resend-verification`: consumes the same limiter fields and handles 429.
- `POST /api/v1/auth/password-reset/request`: consumes neutral limiter metadata for the reset countdown.

### Database

- Migration: `20260930_005_add_email_code_rate_limits.sql` in `inkfig-user-system`.
- No database changes exist in this frontend repository.

### Permissions and scope

- Public registration and reset routes remain unauthenticated.
- The frontend only displays backend decisions; it does not authorize sends or enforce the security limit.
- Backend validation remains authoritative.

### Frontend

- Both code pages show that five codes were requested and another cannot be sent for one hour.
- Resend buttons remain disabled while the server-provided countdown is active.
- Countdown labels use seconds below one minute and rounded minutes for longer waits.
- Loading, error, RTL/LTR, Arabic/English, and mobile behavior are preserved.

### Verification

- `[passed] npm test` - 16 tests passed after final synchronization.
- `[passed] npm run build` - TypeScript checks and Vite production build succeeded after final synchronization.
- `[passed] git diff --check`

### Deployment

- Deploy `inkfig-user-system` and migration 005 first, then deploy `inkfig-user-FE`.
- No frontend environment-variable changes are required.

### Git

- Branch: `main`
- Commit: this ticket's focused commit
- Push: `successful`

### Notes

The displayed countdown is a usability aid; refreshing the browser can clear it, but the backend lock remains effective and returns the limit again on the next request.

## 2026-09-30 - Center and animate authentication forms

### Request

Center login and signup, arrange signup fields side by side in a rectangular card, animate login/signup navigation, and smooth the light/dark background change.

### Changes

- Centered login and signup cards at every desktop width instead of pinning them to the right.
- Expanded signup to an 820px rectangular card with a balanced two-column field grid on desktop and one column on mobile.
- Kept email, validation feedback, and the submit action full width for clear hierarchy.
- Added opposite-direction, RTL-aware entrance transitions when React Router switches between login and signup without reloading the page.
- Rebuilt the authentication background as light and dark pseudo-layers that crossfade during theme changes.
- Added focused input lift, button hover/press feedback, and coordinated card/control color transitions.
- Extended reduced-motion handling to disable animations for users who request it.
- Existing form fields, validation, authentication requests, routes, backgrounds, language behavior, and responsive scrolling were intentionally left unchanged.

### Repositories

- `inkfig-user-FE`: updated authentication layout, motion, and regression coverage.

### Files

- `src/features/auth/LoginPage.tsx`: marks login for the start-side entrance transition.
- `src/features/auth/SignupPage.tsx`: marks signup for the end-side transition and two-column grid.
- `src/styles.css`: centers cards, defines responsive columns, crossfades themes, and adds accessible motion.
- `tests/foundation.test.mjs`: verifies centering, grid behavior, animation, crossfade, mobile fallback, and reduced-motion support.

### API

No API changes.

### Database

No migration required.

### Permissions and scope

- No permissions, roles, authentication decisions, or data scopes changed.
- Backend authorization remains authoritative.

### Frontend

- `/:language/login` remains a distinct route but switches within the SPA without a full page reload.
- `/:language/signup` remains a distinct route and enters from the opposite side of login.
- Signup uses two columns above 760px and one column at or below 760px.
- Light/dark artwork crossfades over 560ms; card and control colors transition with it.
- Animations reverse appropriately for RTL and are effectively disabled under `prefers-reduced-motion`.

### Verification

- `[passed] npm test` - 17 tests passed.
- `[passed] npm run build` - TypeScript checks and Vite production build succeeded.
- `[passed] git diff --check`
- `[not run] live browser visual inspection` - browser-control tooling was unavailable in this session.

### Deployment

- Deploy `inkfig-user-FE` through the existing Cloudflare workflow.
- No backend, migration, secret, or environment-variable change is required.

### Git

- Branch: `main`
- Commit: this ticket's focused commit
- Push: `successful`

### Notes

Login and signup keep separate shareable URLs, while React Router navigation avoids a document reload and the mounted destination card supplies the transition.

## 2026-09-30 - Polish authentication inputs and reset transition

### Request

Remove signup hints, align field sizes, modernize date and password controls, add placeholders, improve backgrounds, show phone conflicts, and animate the reset-password page.

### Changes

- Removed the visible email-format and ten-digit helper lines while retaining frontend and backend validation.
- Added the requested phone and two-format university-email placeholders.
- Added accessible show/hide buttons to login, signup, and reset password fields.
- Replaced the plain date control presentation with a calendar-icon field that opens the native accessible picker.
- Aligned signup labels and controls to consistent rows so full name matches neighboring fields.
- Added a field-specific localized phone conflict message.
- Added higher-detail light and dark authentication artwork generated from the existing compositions without replacing the originals.
- Added the authentication background and RTL-aware entrance transition to password reset.
- Existing routes, authentication behavior, validation rules, and responsive single-column fallback were intentionally unchanged.

### Repositories

- `inkfig-user-FE`: updated authentication components, styling, assets, localization, and tests.
- `inkfig-user-system`: enforces phone uniqueness and records its backend work separately.

### Files

- `src/features/auth/PasswordField.tsx`: reusable accessible password visibility control.
- `src/features/auth/DateOfBirthField.tsx`: modern native date-picker control.
- `src/features/auth/LoginPage.tsx`: uses the visibility control.
- `src/features/auth/SignupPage.tsx`: updates controls, placeholders, hints, and conflict handling.
- `src/features/auth/PasswordResetPage.tsx`: adds transition/background and password controls.
- `src/styles.css`: aligns inputs and styles icon-bearing fields and HD backgrounds.
- `src/i18n/resources.ts`: adds English and Arabic accessibility/conflict strings.
- `src/assets/auth-background-light-hd.png`, `src/assets/auth-background-dark-hd.png`: enhanced authentication backgrounds.
- `tests/foundation.test.mjs`: covers the new controls, assets, placeholders, and reset motion.

### API

- Consumes the existing `POST /api/v1/auth/signup` 409 response and distinguishes phone conflicts from email conflicts.

### Database

- Migration: `20260930_006_add_unique_phone_number.sql` in `inkfig-user-system`.
- No database changes in this repository.

### Permissions and scope

- Public login, signup, and password recovery permissions are unchanged.
- Email and phone uniqueness are enforced by the backend/database, not trusted to the frontend.

### Frontend

- `/:language/login`: adds password visibility.
- `/:language/signup`: adds aligned modern controls, placeholders, password visibility, and phone conflict feedback.
- `/:language/reset-password`: adds the shared artwork, entrance transition, email placeholder, and password visibility.
- Controls retain RTL/LTR, mobile responsiveness, keyboard labels, reduced-motion support, loading, and error states.

### Verification

- `[passed] npm test` - 18 tests passed.
- `[passed] npm run build` - TypeScript checks and Vite production build succeeded.
- `[passed] git diff --check`
- `[not run] live browser visual inspection` - browser-control tooling was unavailable.

### Deployment

- Deploy `inkfig-user-FE` after the user backend deployment succeeds.
- No environment-variable changes are required.

### Git

- Branch: `main`
- Commit: this ticket's focused commit
- Push: `successful`

### Notes

The native date picker is retained beneath the custom presentation for browser accessibility and mobile date selection.

## 2026-10-01 - Simplify email fields and widen sign-in

### Request

Remove the email placeholders from signup and password reset, and make the sign-in form rectangular.

### Changes

- Removed the university-email placeholder from signup.
- Removed the university-email placeholder from the password-reset email stage.
- Expanded the centered sign-in form from 440px to a 600px desktop width for a wider rectangular presentation.
- Preserved the existing full-width mobile behavior, email validation, field labels, transitions, backgrounds, and authentication workflows.

### Repositories

- `inkfig-user-FE`: updated authentication fields, sign-in sizing, and regression coverage.

### Files

- `src/features/auth/SignupPage.tsx`: removes the email placeholder.
- `src/features/auth/PasswordResetPage.tsx`: removes the email placeholder.
- `src/styles.css`: widens the sign-in form container.
- `tests/foundation.test.mjs`: verifies both placeholder removals and the new width.

### API

No API changes.

### Database

No migration required.

### Permissions and scope

- No permissions, roles, authentication rules, or access scopes changed.
- Backend authorization and validation remain authoritative.

### Frontend

- `/:language/signup` and `/:language/reset-password` retain labeled email fields without placeholder text.
- `/:language/login` uses a centered 600px rectangle on larger screens and remains fluid on narrow screens.
- RTL/LTR, mobile responsiveness, loading, error, theme, and reduced-motion behavior are unchanged.

### Verification

- `[passed] npm test` - 18 tests passed.
- `[passed] npm run build` - TypeScript checks and Vite production build succeeded.
- `[passed] git diff --check`

### Deployment

- Deploy `inkfig-user-FE` through the existing Cloudflare workflow.
- No migration or environment-variable changes are required.

### Git

- Branch: `main`
- Commit: this ticket's focused commit
- Push: `successful`

### Notes

None

## 2026-10-01 - Add the public artwork home page

### Request

Make the root InkFig experience a professional public landing page that displays user artworks to registered users and visitors, using a distinct logo-colored background without drawings.

### Changes

- Added a public, localized gallery home page with brand header, hero, discovery filters, responsive masonry-style artwork cards, artist/type metadata, and visible like counts.
- Routes the bare site and unknown URLs to the Arabic public home rather than the authentication welcome screen.
- Shows sign-in/signup actions to visitors and a dashboard action to authenticated users.
- Added a generated abstract canvas background using the InkFig cream, olive, and burgundy palette with no drawings or decorative subjects.
- Uses non-interactive showcase cards until work, type, preference, and like APIs are specified; no fake backend behavior was introduced.
- Existing authentication routes, protected dashboard, permissions, and backend authorization were intentionally unchanged.

### Repositories

- `inkfig-user-FE`: added the public home experience, artwork presentation, localization, background asset, routing, and tests.

### Files

- `src/features/home/HomePage.tsx`: implements the public gallery and visitor/authenticated navigation states.
- `src/assets/gallery-ivory-background.png`: abstract logo-palette canvas background without drawings.
- `src/app/AppRouter.tsx`: makes `/:language` public and redirects unknown first visits to `/ar`.
- `src/i18n/resources.ts`: adds Arabic and English home-page strings.
- `src/styles.css`: adds responsive Gallery Ivory layout, cards, filters, dark-mode treatment, and mobile behavior.
- `tests/foundation.test.mjs`: verifies public routing, gallery structure, responsiveness, asset use, and localization.

### API

No API changes. Artwork cards currently use local showcase data because work-feed APIs have not yet been defined.

### Database

No migration required. Work types, posts, preferences, and likes remain for later backend/database tickets.

### Permissions and scope

- The public home and displayed showcase content require no authentication.
- Visitors receive browse-only presentation; no like mutation is exposed.
- Authenticated users can navigate to their protected dashboard.
- Future upload and like permissions must be validated by the backend.

### Frontend

- `/:language` is the public home route and the default site experience.
- The header adapts to visitor or authenticated session state.
- The gallery uses three responsive masonry columns, reducing to two and then one on smaller screens.
- Arabic/English, RTL/LTR, dark mode, mobile navigation, reduced motion, and semantic labels are supported.

### Verification

- `[passed] npm test` - 19 tests passed.
- `[passed] npm run build` - TypeScript checks and Vite production build succeeded.
- `[passed] git diff --check`
- `[not run] live browser visual inspection` - browser-control tooling was unavailable in this session.

### Deployment

- Deploy `inkfig-user-FE` through the existing Cloudflare workflow.
- No backend, migration, secret, or environment-variable changes are required.

### Git

- Branch: `main`
- Commit: this ticket's focused commit
- Push: `successful`

### Notes

The generated workspace asset used the built-in image-generation workflow with a texture-only prompt and explicit prohibition on drawings, objects, text, logos, or scenery. Replace showcase data with the real preference feed after its API and work-type model are agreed.

## 2026-10-01 - Remove unrequested dashboard and welcome pages

### Request

Keep only the public home and previously requested authentication pages, removing the dashboard and obsolete welcome page.

### Changes

- Removed the dashboard route, page, application shell, sidebar navigation, and protected-route wrapper.
- Removed the old welcome route and page because home is now the public entry point.
- Removed dashboard/welcome navigation references and obsolete localization keys.
- Authenticated visitors to login, signup, verification, or password reset now return to home.
- Replaced the authenticated dashboard action on home with the user's name and a logout action.
- Updated documentation and tests to reflect the intentionally limited route set.
- Home, login, signup, email verification, and password reset behavior were otherwise unchanged.

### Repositories

- `inkfig-user-FE`: removed unrequested pages and their supporting frontend code.

### Files

- `src/app/AppRouter.tsx`: removes welcome, dashboard, shell, and guard routes.
- `src/features/auth/AuthLandingPage.tsx`: deleted.
- `src/features/auth/RequireAuth.tsx`: deleted.
- `src/features/dashboard/DashboardPage.tsx`: deleted.
- `src/features/layout/AppShell.tsx`: deleted.
- `src/features/home/HomePage.tsx`: replaces the dashboard link with identity/logout controls.
- `src/features/auth/LoginPage.tsx`, `SignupPage.tsx`, `VerifyEmailPage.tsx`, `PasswordResetPage.tsx`: redirect authenticated users home.
- `src/i18n/resources.ts`: removes unused dashboard and shell strings.
- `src/styles.css`: styles the authenticated home identity/logout state.
- `README.md`, `tests/foundation.test.mjs`: document and verify the remaining pages.

### API

No API changes. Existing login and logout endpoints remain in use.

### Database

No migration required.

### Permissions and scope

- No backend permissions or roles changed.
- Authentication remains backend-validated.
- The public home remains accessible to visitors; authenticated session state only changes the home header controls.

### Frontend

- Remaining routes: `/:language`, `/:language/login`, `/:language/signup`, `/:language/verify-email`, and `/:language/reset-password`.
- Removed routes: `/:language/welcome` and `/:language/dashboard`.
- Unknown URLs continue redirecting to `/ar`.

### Verification

- `[passed] npm test` - 19 tests passed.
- `[passed] npm run build` - TypeScript checks and Vite production build succeeded.
- `[passed] removed-reference scan` - no runtime dashboard/welcome/shell/guard references remain.
- `[passed] git diff --check`

### Deployment

- Deploy `inkfig-user-FE` through the existing Cloudflare workflow.
- No migration or environment-variable changes are required.

### Git

- Branch: `main`
- Commit: this ticket's focused commit
- Push: `successful`

### Notes

Role-aware pages can be introduced later only when their requirements are explicitly defined.

## 2026-10-01 - Make English the default language

### Request

Use English as the default language when visitors open InkFig without an explicit supported locale.

### Changes

- Changed the unknown/bare-path redirect from `/ar` to `/en`.
- Changed localization fallback behavior to English unless the URL explicitly starts with `/ar`.
- Preserved Arabic routes, the language switcher, RTL behavior, and all translated content.

### Repositories

- `inkfig-user-FE`: updated routing and localization defaults.

### Files

- `src/app/AppRouter.tsx`: redirects first visits and unknown paths to `/en`.
- `src/i18n/I18nProvider.tsx`: uses English as the fallback locale.
- `tests/foundation.test.mjs`: verifies the English routing and provider defaults.

### API

No API changes.

### Database

No migration required.

### Permissions and scope

- No authentication, permissions, roles, or access scopes changed.
- Backend authorization remains authoritative.

### Frontend

- `inkfig-hu.com` now resolves to `/en` by default.
- Explicit `/ar` URLs continue rendering Arabic in RTL.
- Explicit `/en` URLs render English in LTR.

### Verification

- `[passed] npm test` - 19 tests passed.
- `[passed] npm run build` - TypeScript checks and Vite production build succeeded.
- `[passed] git diff --check`

### Deployment

- Deploy `inkfig-user-FE` through the existing Cloudflare workflow.
- No migration or environment-variable changes are required.

### Git

- Branch: `main`
- Commit: this ticket's focused commit
- Push: `successful`

### Notes

None
## 2026-10-01 - Public artwork feed and upload interface

### Request

Connect the frontend to the new works backend so all visitors can see published user artwork and authenticated users can upload typed image works and interact through likes.

### Changes

- Replaced static home-page artwork data with the public backend feed, including loading, empty, and error states.
- Added authenticated like/unlike controls with optimistic UI rollback on request failure; visitors can view counts but cannot interact.
- Added a localized authenticated upload route and form for title, active work type, optional description, and supported image selection.
- Uploads image files directly to the backend-issued Supabase signed URL and publishes metadata only after the upload succeeds.
- Intentionally omitted hard-coded type filters because official system work types will be supplied later.

### Repositories

- `inkfig-user-FE`: added feed, upload, likes, localization, responsive styling, and tests.
- `inkfig-main-system`: provides the API and database changes in a separate repository change.

### Files

- `src/features/works/worksApi.ts`: implements feed, type, signed upload, publish, and like requests.
- `src/features/works/UploadWorkPage.tsx`: adds the authenticated artwork upload workflow.
- `src/features/home/HomePage.tsx`: renders live public artwork and like controls.
- `src/app/AppRouter.tsx`: adds `/:language/upload`.
- `src/i18n/resources.ts`: adds English and Arabic work-flow strings.
- `src/styles.css`: styles feed images, states, likes, and the responsive upload form.
- `tests/foundation.test.mjs`: verifies works routes, endpoints, upload protocol, authentication guard, and file types.

### API

- `GET /api/v1/works`: loads the public published-artwork feed and passes the access token when available for viewer-like state.
- `GET /api/v1/works/types`: loads active work types for the upload form.
- `POST /api/v1/works/uploads`: submits work metadata and receives a signed Supabase upload URL.
- `POST /api/v1/works/{work_id}/publish`: publishes the work after direct Storage upload succeeds.
- `PUT /api/v1/works/{work_id}/like`: likes a work for the authenticated user.
- `DELETE /api/v1/works/{work_id}/like`: removes the authenticated user's like.

### Database

- No migration required in this repository; `inkfig-main-system/migrations/20261001_001_create_works.sql` contains the required shared Supabase migration.

### Permissions and scope

- Everyone, including unregistered viewers, can view published artwork.
- Only authenticated users see the upload action and can access the upload form or operate likes.
- The frontend guard improves navigation, while ownership and authorization are validated by the backend.

### Frontend

- Added route `/:language/upload` with login redirection for unauthenticated visitors.
- Added localized form, disabled/busy state, upload error handling, and a no-types state until official types are seeded.
- Home cards use lazy-loaded real images, localized type names, artist names, like counts, and clear loading/empty/error states.
- Existing English-default routing, RTL/LTR behavior, themes, responsive navigation, and authentication pages remain unchanged.

### Verification

- `[passed] npm test — 20 tests passed`
- `[passed] npm run build — TypeScript checks and Vite production build completed`

### Deployment

- Deploy `inkfig-main-system` and run its migration before deploying `inkfig-user-FE`.
- No new frontend environment variables are required; the existing main API URL is used.

### Git

- Branch: `main`
- Commit: `bdb79e4`
- Push: `successful`

### Notes

The upload form remains intentionally unavailable when no active work types exist. Add the official types through a later database migration before enabling real uploads for users.

## 2026-10-01 - Select authentication artwork from Palestine local time

### Request

Use the matching light or dark full-screen artwork on sign-in, sign-up, and reset-password pages, defaulting the system theme according to the current time in Palestine while keeping the manual theme toggle.

### Changes

- Replaced the operating-system color-scheme default with a Palestine-time default using the IANA `Asia/Hebron` time zone, including its daylight-saving rules.
- Uses light mode from 06:00 through 17:59 Palestine time and dark mode from 18:00 through 05:59.
- Automatically rechecks Palestine time every minute while no manual preference exists, allowing an open authentication page to cross the day/night boundary.
- Preserved the existing manual light/dark toggle and its saved `inkfig.theme` preference; a manual choice overrides automatic time selection.
- Reused the existing paired HD artwork and crossfade, scoped to login, signup, and password-reset pages through their shared authentication background class.

### Repositories

- `inkfig-user-FE`: updated theme selection and regression coverage.
- `inkfig-user-system`: no changes required.
- `inkfig-main-system`: no changes required.

### Files

- `src/theme/ThemeProvider.tsx`: selects and synchronizes the automatic theme using Palestine local time while preserving manual preferences.
- `tests/foundation.test.mjs`: verifies the Palestine time zone, light/dark boundaries, periodic synchronization, and removal of the OS color-scheme default.
- `AGENT_FEATURE_LOG.md`: records this ticket.

### API

No API changes.

### Database

No migration required.

### Permissions and scope

- No authentication, authorization, role, permission, or data-scope behavior changed.
- Backend authorization remains authoritative.

### Frontend

- Login, signup, and reset-password default to the daytime or nighttime artwork that matches Palestine local time.
- The theme button immediately switches both the UI palette and artwork and saves the user's choice.
- Other pages retain their existing backgrounds and continue to consume the shared theme normally.

### Verification

- `[passed] npm.cmd test` - 20 tests passed.
- `[passed] npm.cmd run build` - TypeScript checks and Vite production build succeeded.
- `[passed] git diff --check`
- `[passed] Playwright visual inspection` - at 22:19 Palestine time login defaulted to the night artwork; the theme toggle switched to the daytime artwork; signup and reset-password exposed the shared theme control and authentication layout.
- `[failed] initial npm invocation` - PowerShell execution policy blocked `npm.ps1`; verification was rerun with `npm.cmd`.
- `[failed] initial sandboxed test/dev-server runs` - Node worker and esbuild process creation returned `EPERM`; the same commands passed outside the sandbox.

### Deployment

- Push `inkfig-user-FE` directly to `main` to trigger the existing Cloudflare deployment workflow.
- No backend deployment, migration, secret, or environment-variable change is required.

### Notes

Automatic time selection applies only when the user has not saved a manual theme. Clearing the `inkfig.theme` browser storage value restores Palestine-time automatic behavior.

## 2026-10-02 - Fix sign-in language and theme controls at top right

### Request

Replace the sign-in page's text language switch with a button matching the theme control and keep both controls fixed at the top-right when either language or theme changes.

### Changes

- Added a reusable icon-only language toggle using the Lucide Languages icon and the existing localization provider.
- Placed the language and theme toggles together in one sign-in control group.
- Removed the old language text button from the bottom of the login card.
- Changed authentication control positioning from direction-aware logical offsets to physical top and right offsets.
- Forced stable left-to-right ordering inside the two-button group so switching between English and Arabic cannot swap or move the controls.
- Reused the established theme-toggle visual treatment for the language button in both light and dark themes.
- Added localized accessible labels and regression coverage for control wiring, styling, and positioning.

### Repositories

- inkfig-user-FE: added the sign-in language control and stable top-right control group.
- inkfig-user-system: no changes required.
- inkfig-main-system: no changes required.

### Files

- src/i18n/LanguageToggle.tsx: implements the localized icon language toggle.
- src/features/auth/LoginPage.tsx: groups language and theme controls and removes the old text switch.
- src/i18n/resources.ts: adds English and Arabic accessible action labels.
- src/styles.css: fixes the control group to the physical top-right and preserves stable ordering.
- tests/foundation.test.mjs: verifies integration and positional invariants.
- AGENT_FEATURE_LOG.md: records this ticket.

### API

No API changes.

### Database

No migration required.

### Permissions and scope

- No authentication, authorization, role, permission, or data-scope behavior changed.
- Backend authorization remains authoritative.

### Frontend

- The sign-in page now shows matching language and theme icon buttons at the top-right.
- Switching Arabic/English changes content direction without moving or reordering the controls.
- Switching light/dark theme changes their palette without changing their position.
- Login submission, validation, routing, responsive layout, background artwork, and other pages are unchanged.

### Verification

- [passed] npm.cmd test - 21 tests passed.
- [passed] npm.cmd run build - TypeScript checks and Vite production build succeeded.
- [passed] git diff --check
- [failed] initial npm.cmd test - an existing selector assertion expected an ungrouped theme style; the language toggle now reuses the existing theme-toggle class and the full rerun passed.
- [failed] initial npm.cmd run build - the LanguageToggle import was missing; it was added and the full rerun passed.
- [not run] live browser visual inspection - the in-app browser was unavailable in this session.

### Deployment

- Pushing main triggers the existing Cloudflare frontend deployment workflow.
- No backend deployment, migration, secret, or environment-variable change is required.

### Git

- Branch: main
- Commit: this ticket's focused commit.
- Push: pushed directly to origin/main after synchronization.

### Notes

Physical top/right positioning is intentional here; logical inline-end positioning would move the controls when the document switches to RTL.

## 2026-10-02 - Extend fixed authentication controls to signup and password reset

### Request

Apply the sign-in page's fixed language and theme controls to signup and forgot-password, and remove the standalone InkFig word below the forgot-password logo.

### Changes

- Replaced the signup page's bottom text language switch with the shared icon language toggle beside the theme toggle.
- Replaced the password-reset page's bottom text language switch with the same fixed control pair.
- Kept both control pairs anchored at the physical top-right through language and theme changes by reusing the established authentication control group.
- Removed the standalone InkFig brand-name line between the password-reset logo and heading while retaining the logo and accessible alt text.
- Added regression coverage for both page integrations and the removed password-reset brand label.

### Repositories

- inkfig-user-FE: updated signup and password-reset presentation.
- inkfig-user-system: no changes required.
- inkfig-main-system: no changes required.

### Files

- src/features/auth/SignupPage.tsx: uses the fixed language/theme control pair and removes the old text language switch.
- src/features/auth/PasswordResetPage.tsx: uses the fixed language/theme control pair and removes the redundant InkFig label and old text switch.
- tests/foundation.test.mjs: verifies both control integrations and label removal.
- AGENT_FEATURE_LOG.md: records this ticket.

### API

No API changes.

### Database

No migration required.

### Permissions and scope

- No authentication, authorization, role, permission, or data-scope behavior changed.
- Backend authorization remains authoritative.

### Frontend

- Signup and password reset now match sign-in with fixed language and theme icon buttons at the top-right.
- Switching Arabic/English or light/dark mode does not move the controls.
- Password reset no longer shows a separate InkFig word beneath the logo.
- Form behavior, validation, routing, responsive layout, and background artwork are unchanged.

### Verification

- [passed] npm.cmd test - 22 tests passed.
- [passed] npm.cmd run build - TypeScript checks and Vite production build succeeded.
- [passed] git diff --check
- [not run] live browser visual inspection - the in-app browser was unavailable in this session.

### Deployment

- Pushing main triggers the existing Cloudflare frontend deployment workflow.
- No backend deployment, migration, secret, or environment-variable change is required.

### Git

- Branch: main
- Commit: this ticket's focused commit.
- Push: pushed directly to origin/main after synchronization.

### Notes

The shared controls reuse the existing sign-in implementation and styles; no new theme or localization behavior was introduced.

## 2026-10-04 - Add homepage artwork-category filters

### Request

Create Digital Art, Hand Art, Video, Audio, Animation, Games, Interactive, and VR/AR categories and place them on the homepage as navigation filters.

### Changes

- Added a canonical eight-category configuration with stable backend codes.
- Added an accessible filter group below the homepage collection heading, including an All Works option.
- Added active-state styling, `aria-pressed` state, and horizontal overflow for narrow screens.
- Reloads the public feed from the backend whenever the selected category changes.
- Added English and Arabic labels for all requested categories and removed obsolete placeholder categories.
- Added dark-theme filter styling consistent with the existing gallery palette.
- Extended the works client with an encoded optional `type_code` query parameter.
- Added regression coverage for every canonical category, localized keys, accessibility state, API query construction, and dark styling.

### Repositories

- `inkfig-user-FE`: adds the localized functional homepage filter.
- `inkfig-main-system`: seeds the categories and authoritatively filters published works.
- `inkfig-user-system`: no changes required.

### Files

- `src/features/home/HomePage.tsx`: renders and controls the category filter.
- `src/features/works/worksApi.ts`: sends the optional encoded type code.
- `src/i18n/resources.ts`: localizes all eight categories in English and Arabic.
- `src/styles.css`: styles filter controls in light, dark, desktop, and narrow layouts.
- `tests/foundation.test.mjs`: verifies the complete category-filter contract.
- `AGENT_FEATURE_LOG.md`: records this ticket.

### API

- Calls `GET /api/v1/works?type_code=<canonical-code>` when a category is selected.
- Calls the existing unfiltered `GET /api/v1/works` endpoint for All Works.
- Response handling and authentication headers remain unchanged.

### Database

- Paired backend migration: `20261004_001_seed_work_categories.sql` in `inkfig-main-system`.
- No frontend migration is required.

### Permissions and scope

- Category filters are public navigation controls and grant no permissions.
- The backend remains authoritative for publication visibility and category filtering.
- Like operations still require an authenticated session.

### Frontend

- Homepage visitors can navigate between All Works, Digital Art, Hand Art, Video, Audio, Animation, Games, Interactive, and VR/AR.
- Labels follow the current Arabic/English locale and the active category is exposed visually and through `aria-pressed`.
- Existing gallery cards, uploads, likes, themes, responsive behavior, and RTL layout are preserved.

### Verification

- `[passed] npm test` - 23 tests passed.
- `[passed] npm run build` - strict TypeScript checks and Vite production build succeeded.
- `[passed] git diff --check`
- `[failed] initial npm test` - an older assertion required a literal `/works` URL; it was updated for the optional encoded query and the full suite then passed.
- `[not run] live browser visual inspection` - no browser surface is available in this session.

### Deployment

- Deploy `inkfig-main-system` and run migration `20261004_001_seed_work_categories.sql` first.
- Deploy this frontend second through the existing Cloudflare workflow.
- No new frontend environment variables are required.

### Git

- Branch: `main`
- Commit: this ticket's focused commit.
- Push: pushed directly to `origin/main` after synchronization.

### Notes

Filters request fresh backend results instead of filtering only the currently loaded page, so navigation remains correct as the gallery grows.

## 2026-10-04 - Match homepage theme icon to navbar

### Request

Make the homepage dark-mode icon background compatible with the navbar background.

### Changes

- Matched the homepage theme-toggle background to the navbar's translucent cream surface in light mode.
- Matched its border and moon color to the navbar's olive palette.
- Matched the same control to the navbar's deep translucent surface, border, and light icon color in dark mode.
- Added restrained theme-specific hover surfaces without affecting navbar layout.
- Scoped every rule to `.gallery-header .theme-toggle`, leaving authentication and other theme controls unchanged.
- Added regression coverage for the exact light and dark navbar surface values.

### Repositories

- `inkfig-user-FE`: updated homepage navbar theme-toggle styling and tests.
- `inkfig-main-system`: no changes required.
- `inkfig-user-system`: no changes required.

### Files

- `src/styles.css`: coordinates the homepage theme icon with both navbar themes.
- `tests/foundation.test.mjs`: verifies the navbar-matching surfaces.
- `AGENT_FEATURE_LOG.md`: records this ticket.

### API

No API changes.

### Database

No migration required.

### Permissions and scope

- No authentication, authorization, roles, permissions, or access scopes changed.
- Backend authorization remains unchanged and authoritative.

### Frontend

- The homepage moon button now blends with the light navbar instead of appearing as a separate white block.
- In dark mode, the sun button blends with the dark navbar.
- Homepage content, category filters, gallery cards, authentication controls, and responsive behavior remain unchanged.

### Verification

- `[passed] npm test` - 24 tests passed.
- `[passed] npm run build` - strict TypeScript checks and Vite production build succeeded.
- `[passed] git diff --check`
- `[not run] live browser visual inspection` - no browser surface is available in this session.

### Deployment

- Pushing `main` triggers the existing Cloudflare frontend deployment workflow.
- No backend, database, environment-variable, or deployment-order changes are required.

### Git

- Branch: `main`
- Commit: this ticket's focused commit.
- Push: pushed directly to `origin/main` after synchronization.

### Notes

The control intentionally reuses the navbar's exact alpha-blended background values in each theme for visual continuity.
## 2026-10-04 - Prevent zero-byte artwork upload requests

### Request

Fix artwork upload requests that reached the backend with `file_size: 0` and received a 422 greater-than validation error.

### Changes

- Added client-side validation for empty/unavailable files, the existing 10 MiB maximum, and supported JPEG, PNG, WebP, and GIF MIME types.
- Prevents invalid files from reaching the upload-preparation API and clears the rejected file input so the user can select another image.
- Added localized English and Arabic messages explaining empty/unavailable, oversized, unsupported, and missing image selections.
- Retained the backend's authoritative positive-size, MIME-type, and maximum-size validation unchanged.

### Repositories

- `inkfig-user-FE`: added artwork-file validation, localized feedback, and regression coverage.

### Files

- `src/features/works/worksApi.ts`: defines shared upload limits and validates the file before requesting a signed upload URL.
- `src/features/works/UploadWorkPage.tsx`: validates on selection and submission and displays the appropriate localized message.
- `src/i18n/resources.ts`: adds English and Arabic file-validation messages.
- `tests/foundation.test.mjs`: verifies empty-size, maximum-size, MIME-type, input-reset, and message wiring.

### API

- `POST /api/v1/works/uploads`: request contract is unchanged; the frontend no longer sends requests with `file_size <= 0`, files larger than 10 MiB, or unsupported image MIME types.

### Database

- No migration required.

### Permissions and scope

- Uploading still requires an authenticated user.
- Client-side validation improves feedback; the backend remains authoritative for authentication, ownership, type, and file validation.

### Frontend

- Invalid image selections are rejected immediately with specific localized feedback.
- A zero-byte or unavailable cloud-placeholder file instructs the user to download it locally and select it again.
- Valid upload navigation, signed Storage upload, publication, themes, RTL/LTR behavior, and responsive layout remain unchanged.

### Verification

- `[passed] npm.cmd test — 24 tests passed`
- `[passed] npm.cmd run build — TypeScript checks and Vite production build succeeded`
- `[passed] git diff --check`

### Deployment

- Deploy `inkfig-user-FE` through the existing Cloudflare GitHub Actions workflow.
- No backend deployment, migration, secret, or environment-variable change is required.

### Git

- Branch: `main`
- Commit: `cfc74c9`
- Push: `successful`

### Notes

The reported response proves the browser supplied a zero-byte `File`; accepting it in the backend would create an invalid empty Storage object, so the positive-size database/API constraint remains in place.
## 2026-10-04 - Add optional links to artwork uploads

### Request

Add an optional link field to work uploads and safely expose the link on published artwork.

### Changes

- Added an optional complete HTTP/HTTPS link field to the upload form.
- Sends the normalized link or `null` with upload metadata and validates the scheme before making an API request.
- Displays attached links on public artwork cards in a new tab with `noopener noreferrer` protection.
- Added English and Arabic labels, instructions, and invalid-link feedback.
- Intentionally does not perform destination health requests because browser CORS and server-side SSRF concerns make synchronous checks unsafe and unreliable.

### Repositories

- `inkfig-user-FE`: added link input, validation, API mapping, feed rendering, localization, styling, and tests.
- `inkfig-main-system`: persists and validates the link in a paired change.

### Files

- `src/features/works/UploadWorkPage.tsx`: adds the optional link field and validation feedback.
- `src/features/works/worksApi.ts`: validates, sends, and types nullable work links.
- `src/features/home/HomePage.tsx`: renders safe external links on work cards.
- `src/i18n/resources.ts`: localizes link UI and validation.
- `src/styles.css`: styles work-card links.
- `tests/foundation.test.mjs`: verifies URL schemes, request mapping, input, and safe link attributes.

### API

- `POST /api/v1/works/uploads`: sends optional `external_url` as a full HTTP/HTTPS URL or `null`.
- `GET /api/v1/works`: consumes nullable `external_url` on feed items.

### Database

- No migration in this repository. Paired migration: `inkfig-main-system/migrations/20261004_002_add_work_external_url.sql`.

### Permissions and scope

- Uploads remain restricted to authenticated users; links become public only with published works.
- Frontend validation improves feedback while backend validation remains authoritative.

### Frontend

- Upload form includes an optional URL control with a complete-address hint.
- Invalid or unsafe schemes are rejected before upload.
- Published work links open in a separate tab without granting opener access.
- Existing image validation, upload flow, localization, responsive behavior, and likes remain unchanged.

### Verification

- `[passed] npm.cmd test — 24 tests passed`
- `[passed] npm.cmd run build — TypeScript checks and Vite production build succeeded`
- `[passed] git diff --check`

### Deployment

- Deploy `inkfig-main-system` and its migration before deploying `inkfig-user-FE`.
- No frontend environment-variable changes are required.

### Git

- Branch: `main`
- Commit: `f58d5ca`
- Push: `successful`

### Notes

Live availability is not guaranteed by syntactic validation; destination sites can become unavailable at any time.
## 2026-10-04 - Support multiple artwork links

### Request

Allow multiple safe optional links on each uploaded work.

### Changes

- Added dynamic add/remove controls for up to 10 links with optional labels.
- Rejects incomplete, non-HTTP/HTTPS, duplicate, or excessive links before upload.
- Renders all published links safely in new tabs with `noopener noreferrer` and responsive styling.

### Repositories

- `inkfig-user-FE`: multi-link form, request mapping, feed rendering, localization, styling, and tests.
- `inkfig-main-system`: paired persistence and migration.

### Files

- `src/features/works/UploadWorkPage.tsx`: dynamic link rows.
- `src/features/works/worksApi.ts`: validates and sends link arrays.
- `src/features/home/HomePage.tsx`: renders ordered links.
- `src/i18n/resources.ts`, `src/styles.css`, `tests/foundation.test.mjs`: localized responsive UI and coverage.

### API

- `POST /api/v1/works/uploads`: sends up to 10 `{url,label}` links.
- `GET /api/v1/works`: consumes the ordered `links` array.

### Database

- No frontend migration; paired backend migration is `20261004_003_create_work_links.sql`.

### Permissions and scope

- Upload remains authenticated; published links are public; backend validation is authoritative.

### Frontend

- Users can add/remove up to 10 labeled links; mobile rows stack responsively and links open safely.

### Verification

- `[passed] npm.cmd test — 24 tests passed`
- `[passed] npm.cmd run build`
- `[passed] git diff --check`

### Deployment

- Deploy backend first, then frontend. No environment changes.

### Git

- Branch: `main`
- Commit: `e22cfcd`
- Push: `successful`

### Notes

No live destination health check is performed because availability is transient and arbitrary server requests require dedicated SSRF defenses.

## 2026-10-04 - Add artwork detail popup

### Request

Open a polished popup card when a visitor selects an artwork image and show the work's full public information.

### Changes

- Added an artwork detail modal containing the full image, title, artist, localized type, description, localized upload date and time, like count/state, and every related link.
- Kept likes synchronized between the gallery card and the popup through the existing authenticated like workflow.
- Added close-button, backdrop, and Escape-key dismissal, background scroll locking, initial close-button focus, reduced-motion support, RTL layout, dark theme, and responsive mobile presentation.
- Kept the existing public feed, upload behavior, API contract, and authorization rules unchanged.

### Repositories

- `inkfig-user-FE`: added the artwork detail interaction and presentation.

### Files

- `src/features/home/ArtworkDetailModal.tsx`: added the accessible detail modal.
- `src/features/home/HomePage.tsx`: opens the modal from an artwork image and shares live work state.
- `src/i18n/resources.ts`: added English and Arabic detail-view messages.
- `src/styles.css`: added responsive, themed popup styling and motion.
- `tests/foundation.test.mjs`: added detail-popup regression coverage.

### API

No API changes.

### Database

No migration required.

### Permissions and scope

- Artwork details remain publicly visible to guests and authenticated users.
- Only authenticated users can like or unlike a work; the backend continues to validate authorization.
- No role, ownership, or data scope changed.

### Frontend

- Selecting an artwork image opens a localized modal with all public metadata already returned by the feed.
- The modal supports desktop and mobile layouts, RTL/LTR, light/dark themes, loading-independent local rendering, safe external links, keyboard dismissal, and reduced motion.
- Empty descriptions use a localized fallback and the links section is omitted when no links exist.

### Verification

- `[passed] npm.cmd test — 25 tests passed`
- `[passed] npm.cmd run build — TypeScript checks and Vite production build succeeded`
- `[passed] git diff --check`
- `[not run] browser interaction test — automated source, accessibility-contract, and production-build checks cover this frontend-only change`

### Deployment

- Deploy `inkfig-user-FE`.
- No migration, environment-variable, backend, or ordering changes are required.

### Git

- Branch: `main`
- Commit: `7be7e31`
- Push: `successful`

### Notes

The modal displays all public work fields intended for visitors; internal identifiers and storage metadata remain hidden from the UI.

## 2026-10-04 - Add user profile page

### Request

Add a profile page that shows each authenticated user their own posts and a section named Likes containing works they liked.

### Changes

- Added a protected localized profile page with user identity, Posts, and Likes sections.
- Added responsive artwork grids, counts, empty states, loading and error states, mobile navigation, RTL, and dark-theme styling.
- Linked the user's name in the homepage navigation to their profile.
- Reused the artwork detail popup and existing optimistic like workflow; unliked works leave the Likes collection.
- Kept signup, login, uploads, public gallery, and other navigation unchanged.

### Repositories

- `inkfig-user-FE`: added the profile route, API calls, UI, localization, styles, and tests.
- `inkfig-main-system`: provides backend-scoped posts and likes feeds.

### Files

- `src/features/profile/ProfilePage.tsx`: added the protected profile experience.
- `src/features/works/worksApi.ts`: added current-user posts and liked-work requests.
- `src/app/AppRouter.tsx`: added `/:language/profile`.
- `src/features/home/HomePage.tsx`: linked the authenticated user's name to the profile.
- `src/i18n/resources.ts`, `src/styles.css`, `tests/foundation.test.mjs`: localization, responsive presentation, and regression coverage.

### API

- `GET /api/v1/works/me`: loads the authenticated user's published posts.
- `GET /api/v1/works/likes`: loads published works liked by the authenticated user.
- Both requests send the current access token and handle loading or request failure without exposing stale data.

### Database

No migration required.

### Permissions and scope

- The profile route redirects guests to the localized sign-in page.
- Posts and likes are scoped from the authenticated token by the backend, not a client-provided user ID.
- Like changes remain backend-authorized.

### Frontend

- Added `/:language/profile`, linked from the homepage user name.
- Shows profile identity, Posts and Likes collections, counts, empty states, error/loading feedback, detail dialogs, and responsive mobile layouts.
- Supports English, Arabic, RTL/LTR, light/dark themes, and existing safe external links.

### Verification

- `[passed] npm.cmd test — 26 tests passed`
- `[passed] npm.cmd run build — TypeScript checks and Vite production build succeeded`
- `[passed] git diff --check`

### Deployment

- Deploy `inkfig-main-system` first, then deploy `inkfig-user-FE`.
- No migration or frontend environment-variable changes are required.

### Git

- Branch: `main`
- Commit: `9d98b42`
- Push: `successful`

### Notes

The initial UI displays the latest 50 items in each collection; load-more controls can consume the existing cursor in a later ticket.

## 2026-10-04 - Convert profile collections to navigation tabs

### Request

Present Posts and Likes as profile navigation instead of vertically stacked sections.

### Changes

- Replaced the stacked Posts and Likes collections with a tab-style profile navigation bar.
- Displays only the selected collection and keeps each collection's item count in its navigation tab.
- Added accessible tab roles, selected state, panel relationships, responsive equal-width mobile tabs, subtle panel transitions, dark theme, RTL behavior, and reduced-motion handling.
- Kept profile loading, errors, empty states, artwork details, and like behavior unchanged.

### Repositories

- `inkfig-user-FE`: changed the profile collection presentation to tabbed navigation.

### Files

- `src/features/profile/ProfilePage.tsx`: added active-tab state and accessible tab panels.
- `src/i18n/resources.ts`: added the localized profile-navigation label.
- `src/styles.css`: added responsive themed tab navigation and panel motion.
- `tests/foundation.test.mjs`: verifies the tab navigation contract.

### API

No API changes.

### Database

No migration required.

### Permissions and scope

- Profile access remains limited to authenticated users.
- Backend ownership and liked-work scope remain authoritative and unchanged.

### Frontend

- Posts is selected by default.
- Selecting Posts or Likes switches the visible collection without navigating away or reloading data.
- Loading, error, empty, mobile, RTL/LTR, dark-theme, and reduced-motion states remain supported.

### Verification

- `[passed] npm.cmd test — 26 tests passed`
- `[passed] npm.cmd run build — TypeScript checks and Vite production build succeeded`
- `[passed] git diff --check`

### Deployment

- Deploy `inkfig-user-FE` through the existing Cloudflare workflow.
- No backend, migration, environment-variable, or deployment-order changes are required.

### Git

- Branch: `main`
- Commit: `0723dce`
- Push: `successful`

### Notes

Both collections are loaded together when the profile opens so switching tabs is immediate.
## 2026-10-04 - Feature the Ink your world homepage hero

### Request

Replace the homepage phrase "Art lives where ideas are shared" with "Ink your world" and give it a catchy, noticeable presentation suited to the InkFig theme.

### Changes

- Replaced the previous homepage headline with a three-line "INK / YOUR / WORLD" typographic lockup.
- Styled the first line as a strong solid wordmark, the middle line with a burgundy outline, and the final line in InkFig olive for a clear visual rhythm tied to the brand palette.
- Added a subtle shadow, condensed display typography, fluid sizing, mobile scaling, and coordinated light/dark-theme colors.
- Added a natural three-line Arabic adaptation while preserving a localized accessible headline for assistive technology.
- Added regression coverage for the new headline structure, localization, and signature colors.

### Repositories

- inkfig-user-FE: updated the localized homepage hero and regression coverage.
- inkfig-main-system: no changes required.
- inkfig-user-system: no changes required.

### Files

- src/features/home/HomePage.tsx: renders the accessible three-line hero lockup.
- src/i18n/resources.ts: replaces the old headline and adds English and Arabic line translations.
- src/styles.css: adds responsive brand-themed typography for light, dark, LTR, and RTL modes.
- tests/foundation.test.mjs: verifies the hero structure, copy, and visual tokens.
- AGENT_FEATURE_LOG.md: records this ticket.

### API

No API changes.

### Database

No migration required.

### Permissions and scope

- No authentication, authorization, role, permission, ownership, or data scope changed.
- Backend authorization remains unchanged and authoritative.

### Frontend

- The homepage now opens with a bold, stacked "INK YOUR WORLD" statement.
- English uses the requested phrase; Arabic uses the localized "ارسم عالمك بالحبر" treatment.
- The lockup scales fluidly across desktop and mobile and adapts to both themes.
- Gallery content, navigation, category filters, artwork interactions, uploads, and profile behavior are unchanged.

### Verification

- [passed] npm.cmd test - 27 tests passed.
- [passed] npm.cmd run build - strict TypeScript checks and Vite production build succeeded.
- [passed] git diff --check
- [not run] live browser visual inspection - the in-app browser was unavailable in this session.

### Deployment

- Pushing main triggers the existing Cloudflare frontend deployment workflow.
- No backend deployment, migration, environment-variable, or deployment-order change is required.

### Git

- Branch: main
- Commit: this ticket's focused commit.
- Push: pushed directly to origin/main after synchronization.

### Notes

The outlined middle line deliberately uses the logo's burgundy accent while the final line uses the established gallery olive, making the message distinctive without introducing off-brand colors.

## 2026-10-04 - Redesign the homepage header

### Request

Replace the homepage text-heavy header with an icon-first design: use the shared language icon, add an Instagram-style create button, add a themed search bar, move account actions into a profile menu, and remove Discover, About InkFig, and the standalone logout button.

### Changes

- Replaced the homepage text language switch with the shared localized Languages icon used by authentication pages.
- Removed the Discover and About InkFig header links.
- Added a responsive search bar that filters the currently loaded gallery by artwork title, artist, description, and localized category.
- Replaced the Upload Work text link with a circular plus icon and retained an accessible label and tooltip.
- Added an initial-based profile avatar because the current authenticated session contract does not include a profile-image URL.
- Added a profile menu with user identity, View Profile, Upload Work, appearance/language controls, and Log out.
- Removed the standalone header logout control while retaining the existing backend logout behavior inside the profile menu.
- Added responsive two-row mobile layout, RTL-aware menu positioning, dark-theme styling, focus treatments, and localized empty-search feedback.
- Added regression coverage for structure, functionality, localization, icon controls, and mobile positioning.

### Repositories

- inkfig-user-FE: redesigned the homepage header, added gallery search behavior, localization, styles, and tests.
- inkfig-main-system: no changes required.
- inkfig-user-system: no changes required.

### Files

- src/features/home/HomePage.tsx: implements search, icon controls, the profile/avatar menu, and simplified navigation.
- src/i18n/resources.ts: adds English and Arabic search and profile-menu labels.
- src/styles.css: styles the responsive light/dark/RTL header, search field, create control, avatar, and menu.
- tests/foundation.test.mjs: verifies the new header contract.
- AGENT_FEATURE_LOG.md: records this ticket.

### API

No API changes. Search filters the currently loaded category results in the browser.

### Database

No migration required.

### Permissions and scope

- Profile and upload links preserve their existing authenticated-route behavior.
- Logout continues to invalidate the local session and calls the existing backend logout endpoint.
- No authentication, authorization, role, permission, ownership, or data-scope rule changed.
- Backend authorization remains unchanged and authoritative.

### Frontend

- The sticky header now contains the InkFig logo, centered search, language/theme icons, a plus create control, and a profile avatar menu for signed-in users.
- Guests continue to receive Sign in and Sign up actions.
- Search updates gallery results immediately and shows a localized no-results state.
- On narrow screens the search occupies a full second row while primary controls remain visible.
- English positions account actions at the top-right; Arabic mirrors the layout and menu direction.

### Verification

- [passed] npm.cmd test - 28 tests passed.
- [passed] npm.cmd run build - strict TypeScript checks and Vite production build succeeded.
- [passed] git diff --check
- [failed] initial npm.cmd test - the existing theme-selector assertion and new mobile-placement assertion exposed two CSS selector/edit issues; both were corrected and the full suite passed.
- [not run] live browser visual inspection - the in-app browser was unavailable in this session.

### Deployment

- Pushing main triggers the existing Cloudflare frontend deployment workflow.
- No backend deployment, migration, environment-variable, or deployment-order change is required.

### Git

- Branch: main
- Commit: this ticket's focused commit.
- Push: pushed directly to origin/main after synchronization.

### Notes

A real profile photo can replace the initial avatar once the user/session API exposes an avatar URL; this ticket does not invent or persist profile-image data.

## 2026-10-05 - Use secure cookie sessions with automatic refresh

### Request

Stop storing authentication tokens in browser storage, use secure HTTP-only cookies, and keep sessions working after the 15-minute access token expires.

### Changes

- Removed access and refresh tokens from frontend types, login handling, localStorage, and API method parameters.
- All API requests include cookies without exposing their values to JavaScript.
- A main-API 401 triggers one shared refresh request and retries the original request once.
- Concurrent expired requests share one refresh operation; failure clears local session metadata.
- Legacy localStorage records are sanitized to retain only non-secret user metadata.
- Preserved the concurrently added homepage hero, search, and profile-menu changes during rebase.

### Repositories

- `inkfig-user-FE`: credentialed requests, automatic refresh, and token-free session state.
- `inkfig-user-system`: sets and rotates HTTP-only cookies.
- `inkfig-main-system`: validates the access cookie.

### Files

- `src/api/httpClient.ts`: credentials, single-flight refresh, retry, and expiry event.
- `src/features/auth/AuthContext.tsx`: token-free persisted metadata and expiry handling.
- `src/features/auth/authenticationApi.ts`, `LoginPage.tsx`, `src/shared/types.ts`: token-free session handling.
- Work, home, profile, upload, and like clients: removed bearer-token plumbing.
- `tests/foundation.test.mjs`: verifies cookie credentials, refresh, and absence of stored tokens.

### API

- Authentication responses contain token-free session metadata; cookies carry credentials.
- Main API requests retry once after successful `POST /api/v1/auth/refresh`.
- No token value is read or sent by frontend JavaScript.

### Database

No migration required.

### Permissions and scope

- Protected routes and actions remain backend-authorized.
- Cookies follow browser Domain, Path, Secure, HttpOnly, and SameSite rules.
- Failed refresh removes the local signed-in presentation.

### Frontend

- Sessions survive access-token expiry and browser reload while the 30-day refresh cookie is valid.
- Login, logout, upload, profile, likes, localization, responsive behavior, loading states, and errors remain supported.

### Verification

- `[passed] npm.cmd test — 27 tests passed before rebase; full suite rerun after conflict resolution`
- `[passed] npm.cmd run build before rebase; production build rerun after conflict resolution`
- `[passed] git diff --check`

### Deployment

- Deploy after both backends through the existing Cloudflare workflow.
- No frontend environment-variable changes are required.

### Git

- Branch: `main`
- Commit: `8afb837`
- Push: `successful`

### Notes

Only non-secret profile metadata remains in localStorage; tokens are inaccessible to frontend JavaScript.

## 2026-10-05 - Display homepage cards as Pinterest-style pins

### Request

Change only the way homepage artwork cards are displayed so the gallery resembles Pinterest.

### Changes

- Changed the homepage to a denser five-column masonry-style pin layout while preserving each image's natural aspect ratio.
- Made cards image-first with rounded media, compact title, artist and category metadata, hover shading, and an overlaid like control.
- Added responsive three-column tablet, two-column mobile, and one-column very-narrow layouts.
- Kept search, category filters, API loading, popup details, links, authentication, uploads, and profile cards unchanged.

### Repositories

- `inkfig-user-FE`: updated homepage artwork-card presentation only.

### Files

- `src/features/home/HomePage.tsx`: changed pin card markup and overlay like placement.
- `src/styles.css`: added Pinterest-style masonry density, image-first surfaces, hover behavior, and responsive columns.
- `tests/foundation.test.mjs`: updated gallery presentation coverage while retaining safe-link checks in the detail popup.

### API

No API changes.

### Database

No migration required.

### Permissions and scope

- Public artwork visibility and authenticated like permissions are unchanged.
- Backend authorization remains authoritative.

### Frontend

- Desktop displays up to five masonry columns, tablets three, mobile two, and very narrow screens one.
- Natural image dimensions create varied pin heights; complete details and links remain in the popup.
- Touch devices keep the like control visible because hover is unavailable.

### Verification

- `[passed] npm.cmd test — 29 tests passed`
- `[passed] npm.cmd run build`
- `[passed] git diff --check`

### Deployment

- Deploy `inkfig-user-FE` through the existing Cloudflare workflow.
- No backend, migration, environment-variable, or deployment-order changes are required.

### Git

- Branch: `main`
- Commit: `1f8bcc9`
- Push: `successful`

### Notes

This ticket changes only card presentation; data pagination and loading behavior were intentionally left unchanged.

## 2026-10-05 - Simplify homepage pin metadata

### Request

Show only the uploader, artwork type, and like count on homepage pins and remove the artwork name.

### Changes

- Removed the artwork title from homepage pin metadata.
- Kept the uploader name and localized artwork type below each image.
- Kept the like count visible over the image for authenticated users and guests.
- Left the complete artwork title, description, date, links, and likes available in the detail popup.

### Repositories

- `inkfig-user-FE`: simplified homepage pin content.

### Files

- `src/features/home/HomePage.tsx`: removed the title from pins while retaining uploader, type, and likes.
- `src/styles.css`: adjusted compact uploader styling and made like counts persistently visible.
- `tests/foundation.test.mjs`: verifies the requested metadata contract.

### API

No API changes.

### Database

No migration required.

### Permissions and scope

- Guests can view like counts but cannot change likes.
- Authenticated like actions remain backend-authorized.

### Frontend

- Homepage pins show the image, uploader, type, and like count only.
- Search, filters, popup details, profile layout, loading, errors, localization, themes, and responsive behavior are unchanged.

### Verification

- `[passed] npm.cmd test — 29 tests passed`
- `[passed] npm.cmd run build`
- `[passed] git diff --check`

### Deployment

- Deploy `inkfig-user-FE` through the existing Cloudflare workflow.
- No backend, migration, or environment changes are required.

### Git

- Branch: `main`
- Commit: `830fbcd`
- Push: `successful`

### Notes

None.

## 2026-10-05 - Add artwork tags and uploader hover overlay

### Request

Display each artwork type as a familiar tag and reveal the uploader name professionally when the user hovers over the artwork.

### Changes

- Added an always-visible pill-shaped tag over each artwork image for its localized type.
- Added a glass-style uploader overlay that fades and slides into view on hover or keyboard focus.
- Kept uploader information visible on touch-only devices, where hover is unavailable.
- Kept the like count visible and left artwork popup details and interactions unchanged.

### Repositories

- `inkfig-user-FE`: updated homepage artwork-card presentation.

### Files

- `src/features/home/HomePage.tsx`: added the localized type tag and uploader overlay to each pin.
- `src/styles.css`: styled the tag and accessible responsive uploader reveal effect.
- `tests/foundation.test.mjs`: added coverage for tag and hover-overlay markup and styling.

### API

No API changes.

### Database

No migration required.

### Permissions and scope

- Guests and authenticated users can see artwork types, uploader names, and like counts.
- Only authenticated users can change likes; backend authorization remains authoritative.

### Frontend

- Homepage artwork types appear as compact rounded tags over their images.
- Uploader names appear on pointer hover and keyboard focus, with a permanent touch-device fallback.
- Existing localization, RTL/LTR placement, responsive masonry layout, loading, empty, and error states remain intact.

### Verification

- `[passed] npm.cmd test - 29 tests passed`
- `[passed] npm.cmd run build`
- `[passed] git diff --check`

### Deployment

- Deploy `inkfig-user-FE` through the existing Cloudflare workflow.
- No migrations, backend deployment, or environment-variable changes are required.

### Git

- Branch: `main`
- Commit: `5530cda`
- Push: `successful`

### Notes

Touch devices show uploader names persistently because they do not provide a dependable hover interaction.
## 2026-10-05 - Add role-aware frontend access

### Request

Make the frontend follow InkFig roles and permissions and provide role/account controls for administrators.

### Changes

- Stores role and permissions in token-free session metadata.
- Guards upload and profile routes by permission.
- Prevents unauthorized like actions.
- Added a responsive user-administration page for role and account-status changes.
- Frontend checks improve navigation only; backend remains authoritative.

### Repositories

- `inkfig-user-FE`: added role-aware navigation, guards, and administration.
- `inkfig-user-system`: supplies sessions and administration APIs.
- `inkfig-main-system`: enforces work permissions.

### Files

- `src/features/admin/AdminUsersPage.tsx`: administration table and controls.
- `src/features/admin/administrationApi.ts`: account-management requests.
- `src/shared/types.ts`, auth context/API/login: preserve role and permissions.
- Upload, profile, and home features apply permission checks.
- `src/styles.css`: responsive administration layout.

### API

- Consumes `GET /api/v1/admin/users`.
- Consumes `PATCH /api/v1/admin/users/{user_id}/role`.
- Consumes `PATCH /api/v1/admin/users/{user_id}/status`.

### Database

No migration required in this repository; user-system migration 007 is required.

### Permissions and scope

- users.read guards the administration route.
- works.upload guards upload; profile.read_own guards profile; works.like guards likes.
- Backend validates every operation and role hierarchy.

### Frontend

- Added `/:language/admin/users`.
- Includes loading/error handling, responsive rows, role selection, ban/activate controls, and self-management prevention.
- Public homepage remains available to everyone.

### Verification

- `[passed] npm.cmd test - 29 tests passed`
- `[passed] npm.cmd run build`
- `[passed] git diff --check`

### Deployment

- Deploy after both backends and migration 007.
- No frontend environment-variable changes are required.

### Git

- Branch: `main`
- Commit: `9b255d3`
- Push: `successful`

### Notes

Existing locally stored sessions without a role are discarded and require one new login.

## 2026-10-05 - Color-code artwork type tags

### Request

Give every artwork type a distinct, highly polished tag color so categories are easy to distinguish.

### Changes

- Added a curated eight-color palette for the canonical artwork categories.
- Upgraded tags with translucent gradients, coordinated borders and text, an accent marker, blur, and layered shadows.
- Added deterministic fallback coloring for future work types so the same type always receives the same tone.
- Kept the tag position, localized label, Pinterest card layout, uploader hover, and like count unchanged.

### Repositories

- `inkfig-user-FE`: added professional category-specific tag styling.

### Files

- `src/features/home/HomePage.tsx`: maps canonical and future work types to stable color tones.
- `src/styles.css`: defines the polished tag system and eight accessible palettes.
- `tests/foundation.test.mjs`: verifies tone selection and representative palette classes.

### API

No API changes.

### Database

No migration required.

### Permissions and scope

- Tags remain public for guests and authenticated roles.
- No authorization or data scope changed; backend authorization remains authoritative.

### Frontend

- Digital art uses violet, hand art terracotta, video crimson, audio teal, animation amber, games blue, interactive emerald, and VR/AR magenta.
- English and Arabic labels, RTL/LTR placement, responsive behavior, and both themes are preserved.

### Verification

- `[passed] npm.cmd test - 29 tests passed`
- `[passed] npm.cmd run build`
- `[passed] git diff --check`
- `[not run] browser visual inspection - browser-control runtime unavailable in this session`

### Deployment

- Deploy `inkfig-user-FE` through the existing Cloudflare workflow.
- No backend, migration, or environment-variable changes are required.

### Git

- Branch: `main`
- Commit: `091c8ca`
- Push: `successful`

### Notes

Future unknown types use a stable type-ID hash across the same curated palette rather than an arbitrary color.

## 2026-10-05 - Show artwork type tags on profiles

### Request

Show each artwork's colored type tag on profile cards.

### Changes

- Added the existing professional color-coded type tag to every card in both Posts and Likes.
- Displays the localized Arabic or English type name according to the active language.
- Positioned the tag over the image while preserving the title and like-count footer.
- Kept profile navigation, popup details, like behavior, permissions, and responsive grid unchanged.

### Repositories

- `inkfig-user-FE`: extended the type-tag presentation to profile artwork cards.

### Files

- `src/features/profile/ProfilePage.tsx`: renders localized, color-coded type tags in both collections.
- `src/styles.css`: establishes profile cards as the positioning context and preserves footer styling.
- `tests/foundation.test.mjs`: verifies profile type-tag rendering and tone selection.

### API

No API changes.

### Database

No migration required.

### Permissions and scope

- Profile access still requires `profile.read_own`.
- Posts and likes remain scoped to the authenticated account by the backend.
- No authorization behavior changed.

### Frontend

- Profile Posts and Likes now show the same type colors used on homepage pins.
- RTL/LTR placement, localization, dark/light themes, loading, empty, and error states remain supported.

### Verification

- `[passed] npm.cmd test - 29 tests passed`
- `[passed] npm.cmd run build`
- `[passed] git diff --check`

### Deployment

- Deploy `inkfig-user-FE` through the existing Cloudflare workflow.
- No backend, migration, or environment-variable changes are required.

### Git

- Branch: `main`
- Commit: `f327c96`
- Push: `successful`

### Notes

None.

## 2026-10-05 - Restore the earlier homepage card layout

### Request

Restore the previous homepage artwork-card layout after the gallery had been changed to a denser Pinterest-style arrangement, and provide a visual preview.

### Changes

- Restored the earlier responsive masonry column counts and spacing without reverting the current card content or styling.
- Desktop now uses three wider 300px-target columns with 22px gaps.
- Tablet widths use two 240px-target columns with 18px gaps.
- Mobile widths use one column.
- Preserved natural image proportions, colored artwork tags, uploader hover overlays, like counts, search, filters, and detail popups.

### Repositories

- `inkfig-user-FE`: changed homepage gallery layout and regression coverage.
- `inkfig-main-system`: no changes required.
- `inkfig-user-system`: no changes required.

### Files

- `src/styles.css`: restores the earlier three-, two-, and one-column responsive masonry layout.
- `tests/foundation.test.mjs`: verifies the restored desktop, tablet, and mobile column rules.
- `AGENT_FEATURE_LOG.md`: records this ticket.

### API

No API changes.

### Database

No migration required.

### Permissions and scope

- No authentication, authorization, role, permission, ownership, or data-scope behavior changed.
- Backend authorization remains authoritative.

### Frontend

- Homepage cards are larger and less dense: three columns on desktop, two on tablet, and one on mobile.
- Current card tags, hover behavior, likes, localization, RTL/LTR behavior, and themes remain unchanged.
- Profile-page card layout is unchanged.

### Verification

- `[passed] npm.cmd test` - 29 tests passed.
- `[passed] npm.cmd run build` - strict TypeScript checks and Vite production build succeeded.
- `[passed] git diff --check`
- `[passed] Playwright visual inspection` - a browser-only mocked feed confirmed three wide masonry columns at desktop width; the mock did not modify source or production data.

### Deployment

- Push `inkfig-user-FE` directly to `main` to trigger the existing Cloudflare deployment workflow.
- No backend deployment, migration, secret, environment-variable, or deployment-order change is required.

### Notes

Only layout density was restored. The older bordered card design and title-heavy metadata were intentionally not reintroduced because the request was specifically about card layout.

## 2026-10-05 - Use four gallery columns and two on mobile

### Request

Display homepage artwork in four columns on desktop and two columns on mobile using a responsive best-practice implementation, while ensuring images are not stretched beyond their natural proportions.

### Changes

- Replaced preferred-width column shorthand with explicit masonry column counts so responsive behavior is deterministic.
- Uses four columns on large screens, three on medium screens, and two at tablet and mobile widths.
- Tightens column gaps progressively for smaller screens while retaining usable image widths.
- Preserved `width: 100%` with `height: auto` so every artwork keeps its source aspect ratio and card height follows the rendered image.
- Preserved tags, uploader overlays, like counts, search, filters, detail popups, localization, and themes.

### Repositories

- `inkfig-user-FE`: updated homepage masonry layout and regression coverage.
- `inkfig-main-system`: no changes required.
- `inkfig-user-system`: no changes required.

### Files

- `src/styles.css`: defines explicit four-, three-, and two-column responsive masonry counts and automatic image height.
- `tests/foundation.test.mjs`: verifies all column breakpoints and natural image sizing.
- `AGENT_FEATURE_LOG.md`: records this ticket.

### API

No API changes.

### Database

No migration required.

### Permissions and scope

- No authentication, authorization, role, permission, ownership, or data-scope behavior changed.
- Backend authorization remains authoritative.

### Frontend

- Desktop: four artwork columns.
- Medium screens: three artwork columns.
- Tablet and mobile: two artwork columns, including a 390px mobile viewport.
- Artwork images retain their natural aspect ratios with automatic rendered height; no fixed image height or cropping was introduced.
- Profile-page cards remain unchanged.

### Verification

- `[passed] npm.cmd test` - 29 tests passed.
- `[passed] npm.cmd run build` - strict TypeScript checks and Vite production build succeeded.
- `[passed] git diff --check`
- `[passed] Playwright desktop verification` - computed `column-count` was 4 at 1440px; the sample image rendered proportionally at 326.982px × 420.399px.
- `[passed] Playwright mobile verification` - computed `column-count` was 2 at 390px; the same sample image rendered proportionally at 162.963px × 209.52px.

### Deployment

- Push `inkfig-user-FE` directly to `main` to trigger the existing Cloudflare deployment workflow.
- No backend deployment, migration, secret, environment-variable, or deployment-order change is required.

### Notes

CSS multi-column layout remains appropriate for the existing masonry reading order and variable image heights. Explicit column counts prevent width heuristics from unexpectedly reducing mobile to one column.

## 2026-10-05 - Close the profile menu on outside click

### Request

Close the navbar profile menu whenever the user clicks anywhere outside the open menu.

### Changes

- Added a typed React reference to the native profile-menu `details` element.
- Added a document-level `pointerdown` listener that closes the menu only when it is open and the event target is outside the menu.
- Preserved clicks inside the profile popover so links, language switching, theme switching, and logout remain usable.
- Added effect cleanup that removes the document listener when the homepage unmounts.
- Added regression coverage for the reference, containment check, close operation, and cleanup.

### Repositories

- `inkfig-user-FE`: adds outside-click behavior and test coverage.
- `inkfig-main-system`: no changes required.
- `inkfig-user-system`: no changes required.

### Files

- `src/features/home/HomePage.tsx`: detects outside pointer presses and closes the profile menu.
- `tests/foundation.test.mjs`: verifies the complete outside-click lifecycle.
- `AGENT_FEATURE_LOG.md`: records this ticket.

### API

No API changes.

### Database

No migration required.

### Permissions and scope

- No authentication, authorization, roles, permissions, or access scopes changed.
- Backend authorization remains unchanged and authoritative.

### Frontend

- Clicking outside an open navbar profile menu closes it immediately.
- Clicking the profile avatar still uses the native `details` toggle behavior.
- Interacting inside the menu does not trigger the outside-close behavior.
- Menu styling, navigation, theme controls, localization, and responsive layout remain unchanged.

### Verification

- `[passed] npm test` - 30 tests passed.
- `[passed] npm run build` - strict TypeScript checks and Vite production build succeeded.
- `[passed] git diff --check`
- `[not run] live browser visual inspection` - no browser surface is available in this session.

### Deployment

- Merge the dedicated branch through the normal pull-request workflow; the existing Cloudflare frontend deployment workflow runs after merge to `main`.
- No backend, migration, environment-variable, or deployment-order changes are required.

### Git

- Branch: `fix/profile-menu-outside-click`
- Commit: this ticket's focused commit.
- Push: dedicated branch pushed to `origin` after synchronization with the latest `origin/main`.

### Notes

`pointerdown` is used so mouse, touch, and pen interactions all close the menu consistently.

## 2026-10-05 - Add artwork bookmarks and Saved profile tab

### Request

Show registered users an Instagram-style save icon at the bottom-right of homepage cards on hover, turn it yellow after saving, and list saved artwork in a profile section like Likes.

### Changes

- Added an authenticated bookmark button to homepage artwork cards.
- Shows the button on hover or keyboard focus, keeps saved bookmarks visible, and exposes it on touch devices.
- Uses optimistic save/unsave updates with rollback when the backend request fails.
- Turns the active bookmark yellow and localizes save/remove accessible labels.
- Added a Saved profile tab with count, empty state, responsive artwork grid, and yellow bookmark markers.
- Loads saved works with Posts and Likes and keeps like-state updates synchronized across all profile collections.
- Hides the save control unless the current signed session has works.save.
- Added regression coverage for API mapping, permission gating, styling, localization, and profile integration.

### Repositories

- inkfig-user-FE: bookmark interaction, Saved tab, localization, styles, and tests.
- inkfig-main-system: paired persistence and save APIs.
- inkfig-user-system: paired works.save permission migration.

### Files

- src/features/home/HomePage.tsx: adds the authorized optimistic bookmark overlay.
- src/features/profile/ProfilePage.tsx: adds the Saved tab and collection.
- src/features/works/worksApi.ts: maps saved_by_me and save/saved-feed requests.
- src/i18n/resources.ts: adds English and Arabic save/profile labels.
- src/styles.css: adds hover, focus, touch, and yellow saved-state styling.
- tests/foundation.test.mjs: verifies the complete save UI contract.
- AGENT_FEATURE_LOG.md: records this ticket.

### API

- Consumes GET /api/v1/works/saves.
- Consumes PUT and DELETE /api/v1/works/{work_id}/save.
- Consumes saved_by_me on published-work responses.

### Database

No frontend migration. Paired migrations are inkfig-user-system/20261005_008_add_work_save_permission.sql and inkfig-main-system/20261005_004_create_work_saves.sql.

### Permissions and scope

- The bookmark renders only for authenticated sessions with works.save.
- Guests and viewer-only roles receive no save control.
- The backend remains authoritative for identity, permission, publication state, and saved-feed scope.

### Frontend

- Hovering or focusing a homepage card reveals the bookmark at its physical bottom-right.
- A saved bookmark stays visible and turns yellow.
- Touch layouts keep the bookmark visible without relying on hover.
- The profile adds a third Saved tab alongside Posts and Likes.
- English, Arabic, RTL/LTR, light/dark themes, and responsive layouts are preserved.

### Verification

- [passed] npm.cmd test - 30 tests passed.
- [passed] npm.cmd run build - strict TypeScript checks and Vite production build succeeded.
- [passed] git diff --check
- [not run] live browser visual inspection - the in-app browser was unavailable in this session.

### Deployment

- Deploy after user-system migration 008/user backend and main-system migration 004/main backend.
- Pushing main triggers the existing Cloudflare frontend deployment workflow.
- No frontend environment-variable change is required.

### Git

- Branch: main
- Commit: this ticket's focused commit.
- Push: pushed directly to origin/main after synchronization.

### Notes

The save control uses the existing cookie-authenticated request flow; no tokens are exposed to frontend code.

## 2026-10-05 - Redesign the gallery shell and card interactions

### Request

Simplify gallery cards, add hover-only social actions, introduce a fixed icon navigation rail, smooth gallery scrolling, a search-first header, Saved navigation, and future-feature templates.

### Changes

- Added a fixed, responsive, theme-aware left navigation rail with the InkFig logo and Home, Exhibition, Upload, Notifications, Saved, and Settings icons.
- Kept Upload connected to the existing publishing flow and linked Saved directly to the user's persisted saved collection.
- Added localized scaffold pages for Exhibition, Notifications, and Settings so each feature can be built independently later.
- Reduced the home header to a full-width rectangular search field and a top-right profile avatar; appearance, language, profile, and logout remain available from the avatar menu.
- Removed uploader and artwork-type overlays from gallery cards, hid like/save actions until hover or keyboard focus, preserved registered-user save authorization, and changed artwork hover cursors to pointers.
- Preserved the full artwork detail dialog on card activation and enabled smooth, reduced-motion-aware scrolling to the gallery.
- Extended the shared rail to Profile and Upload, and made profile tabs addressable through URL search parameters so Saved opens directly.

### Repositories

- `inkfig-user-FE`: implemented the application shell, card interactions, routes, localization, responsive styling, and regression coverage.
- `inkfig-user-system`: no changes required.
- `inkfig-main-system`: no changes required.

### Files

- `src/features/navigation/AppSidebar.tsx`: shared fixed navigation rail.
- `src/features/navigation/FeaturePlaceholderPage.tsx`: localized future-feature scaffold.
- `src/features/home/HomePage.tsx`: simplified header and gallery card overlays.
- `src/features/profile/ProfilePage.tsx`: shared rail and Saved deep-link handling.
- `src/features/works/UploadWorkPage.tsx`: shared rail integration.
- `src/app/AppRouter.tsx`: Exhibition, Notifications, and Settings routes.
- `src/i18n/resources.ts`: localized navigation, placeholders, and concise search placeholder.
- `src/styles.css`: rail, hover, smooth-scroll, responsive, light, and dark styling.
- `tests/foundation.test.mjs`: regression checks for the new shell and interactions.
- `AGENT_FEATURE_LOG.md`: recorded this ticket.

### API

No API changes.

### Database

No migration required.

### Permissions and scope

- Saved actions remain available only to authenticated users with `works.save`.
- Upload authorization and backend enforcement are unchanged.
- No roles, permissions, or backend authorization behavior changed.

### Frontend

- The navigation rail remains fixed while the home gallery scrolls and reserves content width at desktop and mobile sizes.
- The search placeholder is now only `Search` in English and `بحث` in Arabic.
- Artwork cards reveal like/save controls on hover or keyboard focus and open the existing complete detail dialog when selected.
- Smooth scrolling respects `prefers-reduced-motion`.

### Verification

- `[passed] npm test` - 34 tests passed.
- `[passed] npm run build` - strict TypeScript checks and Vite production build succeeded.
- `[passed] git diff --check`
- `[not run] live browser visual inspection` - no in-app browser was attached to this workspace.

### Deployment

- Pushing `main` triggers the existing Cloudflare frontend deployment workflow.
- No environment-variable, backend, or database changes are required.

### Git

- Branch: `main`
- Commit: this ticket's focused commit.
- Push: pending final synchronization and push.

### Notes

- Upload and Saved intentionally remain functional rather than becoming empty templates; Exhibition, Notifications, and Settings are the requested future-feature scaffolds.
## 2026-10-05 - Refine and mirror the gallery navigation shell

### Request

Slightly enlarge the rail logo and icons without widening the rail, equalize and increase their spacing, blend the header into the gallery, extend and sharpen the search field with a darker hover state, reduce and edge-align the avatar, and mirror the shell for Arabic.

### Changes

- Increased navigation icons from 22px to 24px and the rail logo from 44px to 48px while preserving the 78px desktop and 62px mobile rail widths.
- Increased and equalized the visual gaps from the logo through the Saved icon.
- Matched the sticky header surfaces to the gallery's light and dark background colors.
- Extended the search field toward the smaller corner avatar, reduced its radius, and added darker theme-aware hover surfaces.
- Reduced the avatar from 44px to 38px and removed physical edge padding so it sits at the outer corner.
- Added complete RTL shell mirroring: Arabic places the rail and separator on the right, shifts content to the right-side offset, and places the avatar and popover at the left edge.
- Preserved rail widths, routes, permissions, card behavior, and responsive gallery columns.

### Repositories

- `inkfig-user-FE`: refined the responsive and bidirectional gallery shell.
- `inkfig-user-system`: no changes required.
- `inkfig-main-system`: no changes required.

### Files

- `src/features/navigation/AppSidebar.tsx`: slightly enlarged navigation icons.
- `src/styles.css`: refined sizing, spacing, header/search/avatar styling, and RTL physical positioning.
- `tests/foundation.test.mjs`: added regression coverage for the refined bidirectional shell.
- `AGENT_FEATURE_LOG.md`: recorded this ticket.

### API

No API changes.

### Database

No migration required.

### Permissions and scope

No authentication, role, permission, ownership, or backend authorization behavior changed.

### Frontend

- English keeps the rail left and avatar right.
- Arabic moves the rail right and avatar left while retaining fixed-on-scroll navigation.
- Light and dark themes receive matching gallery/header surfaces and darker search hover feedback.

### Verification

- `[passed] npm test` - 35 tests passed.
- `[passed] npm run build` - strict TypeScript checks and Vite production build succeeded.
- `[passed] git diff --check`
- `[not run] live browser visual inspection` - no in-app browser was attached to this workspace.

### Deployment

- Pushing `main` triggers the existing Cloudflare frontend deployment workflow.
- No environment-variable, backend, or database changes are required.

### Git

- Branch: `main`
- Commit: this ticket's focused commit.
- Push: pending final synchronization and push.

### Notes

The navigation remains fixed vertically while scrolling; only its physical side changes with the document language.
## 2026-10-05 - Align the gallery header and edge scrollbar

### Request

Move scrolling to a Pinterest-style outer viewport scrollbar, restyle the Upload plus control, and make the smaller profile avatar align exactly with the artwork-card edge while resizing the search field.

### Changes

- Styled the root document scrollbar with theme-aware InkFig colors and a stable outer gutter, leaving the gallery itself free of nested scrolling.
- Added WebKit and standards-based scrollbar treatments for consistent browser-edge presentation in light and dark themes.
- Added a dedicated circular, filled Pinterest-inspired treatment for the Upload plus icon with hover and active states.
- Reduced the profile avatar to 34px on desktop and 32px on mobile.
- Aligned the avatar's outer edge to the gallery cards using the gallery's exact 32px desktop and 20px mobile effective gutters.
- Shortened the search field by the matching aligned avatar gutter while preserving English and Arabic mirroring.

### Repositories

- `inkfig-user-FE`: refined gallery scrolling, upload navigation, avatar sizing, and header alignment.
- `inkfig-user-system`: no changes required.
- `inkfig-main-system`: no changes required.

### Files

- `src/features/navigation/AppSidebar.tsx`: marks the Upload route for dedicated icon styling.
- `src/styles.css`: adds root scrollbar styling, Upload control states, and precise header/avatar alignment.
- `tests/foundation.test.mjs`: verifies the viewport scrollbar, dedicated Upload control, and responsive card-edge alignment.
- `AGENT_FEATURE_LOG.md`: recorded this ticket.

### API

No API changes.

### Database

No migration required.

### Permissions and scope

No authentication, role, permission, ownership, or backend authorization behavior changed.

### Frontend

- The browser viewport owns page scrolling; artwork modals retain their intentional internal overflow behavior.
- The avatar and artwork-card outer edges share the same visual guide in English and Arabic.
- The Upload icon remains routed to the existing authorized publishing flow.

### Verification

- `[passed] npm test` - 36 tests passed.
- `[passed] npm run build` - strict TypeScript checks and Vite production build succeeded.
- `[passed] git diff --check`
- `[not run] live browser visual inspection` - no in-app browser was attached to this workspace.

### Deployment

- Pushing `main` triggers the existing Cloudflare frontend deployment workflow.
- No environment-variable, backend, or database changes are required.

### Git

- Branch: `main`
- Commit: this ticket's focused commit.
- Push: pending final synchronization and push.

### Notes

The scrollbar remains at the browser edge rather than becoming a gallery-local scrolling surface.
## 2026-10-05 - Restore the plain Upload icon and center the avatar

### Request

Undo the most recent special Upload-button styling so it is a plain plus again, and center the profile avatar in the full area between the search field and the outer header edge.

### Changes

- Removed the dedicated filled, circular Upload class and all associated light, dark, hover, and active styling.
- Restored Upload to the same plain 24px plus-icon treatment and generic navigation states as the other rail items.
- Replaced edge-alignment positioning with a dedicated 72px profile-control column on desktop and 52px on mobile.
- Centered the compact avatar horizontally within that complete column between the search boundary and header edge.
- Mirrored the centered control column and header padding for Arabic.
- Preserved the viewport scrollbar, avatar size, search behavior, navigation routes, and upload authorization.

### Repositories

- `inkfig-user-FE`: restored the Upload icon and refined header avatar placement.
- `inkfig-user-system`: no changes required.
- `inkfig-main-system`: no changes required.

### Files

- `src/features/navigation/AppSidebar.tsx`: removed the Upload-specific class marker.
- `src/styles.css`: removed Upload-specific styles and added the centered profile-control column.
- `tests/foundation.test.mjs`: updated Upload expectations and added avatar-column regression coverage.
- `AGENT_FEATURE_LOG.md`: recorded this ticket.

### API

No API changes.

### Database

No migration required.

### Permissions and scope

No authentication, role, permission, ownership, or backend authorization behavior changed.

### Frontend

- Upload is once again represented by a plain plus icon.
- The avatar is centered between the search edge and header edge in English and Arabic.

### Verification

- `[passed] npm test` - 37 tests passed.
- `[passed] npm run build` - strict TypeScript checks and Vite production build succeeded.
- `[passed] git diff --check`
- `[not run] live browser visual inspection` - no in-app browser was attached to this workspace.

### Deployment

- Pushing `main` triggers the existing Cloudflare frontend deployment workflow.
- No environment-variable, backend, or database changes are required.

### Git

- Branch: `main`
- Commit: this ticket's focused commit.
- Push: pending final synchronization and push.

### Notes

The avatar column is explicitly sized, making its centering independent of the search field width.

## 2026-10-05 - Keep save action and type tag in artwork details

### Request

Keep the Save button available after opening an artwork card and show its colored type tag in the popup.

### Changes

- Added Save/Unsave to the shared artwork detail popup instead of limiting it to closed homepage cards.
- Connected popup saving from Home, Posts, Likes, and Saved profile collections.
- Synchronizes saved state across the visible collections after a successful backend request.
- Added the localized, color-coded artwork type tag above the popup title.
- Kept public viewing, likes, links, descriptions, dates, and popup dismissal behavior unchanged.

### Repositories

- `inkfig-user-FE`: fixed popup actions and extended tag presentation.

### Files

- `src/features/home/ArtworkDetailModal.tsx`: renders colored type and permission-controlled Save/Unsave actions.
- `src/features/home/HomePage.tsx`: supplies save permissions and handler to the popup.
- `src/features/profile/ProfilePage.tsx`: supplies profile save behavior and keeps collections synchronized.
- `src/features/works/workTypePresentation.ts`: centralizes stable work-type color selection for popup reuse.
- `src/styles.css`: adds popup tag positioning and polished Like/Save action styling.
- `tests/foundation.test.mjs`: verifies popup Save and tag contracts.

### API

- Uses existing `PUT /api/v1/works/{work_id}/save` and `DELETE /api/v1/works/{work_id}/save` without contract changes.

### Database

No migration required.

### Permissions and scope

- Save/Unsave is displayed only with `works.save`.
- Like remains controlled by `works.like`.
- Public visitors can view popup details and tags but cannot perform protected actions.
- Backend authorization remains authoritative.

### Frontend

- Opened artwork cards show the localized colored type tag and persistent Save/Unsave action.
- Save state stays aligned between Home, Posts, Likes, and Saved collections.
- RTL/LTR, responsive layout, light/dark themes, loading, empty, and error states remain supported.

### Verification

- `[passed] npm.cmd test - 37 tests passed`
- `[passed] npm.cmd run build`
- `[passed] git diff --check`

### Deployment

- Deploy `inkfig-user-FE` through the existing Cloudflare workflow.
- No backend, migration, or environment-variable changes are required.

### Git

- Branch: `main`
- Commit: `6049576`
- Push: `successful`

### Notes

The Save button previously disappeared because the shared popup accepted only Like state and callbacks.

## 2026-10-06 - Reveal short save label on hover

### Request

Remove the long “Save artwork” wording and show only “Save” when hovering over the Save button.

### Changes

- Shortened the English action labels to Save and Unsave.
- Shortened the corresponding Arabic labels to حفظ and إلغاء الحفظ.
- Made the popup Save control icon-only at rest and smoothly expand its text on hover or keyboard focus.
- Preserved saved-state color, API behavior, permission checks, and accessibility naming.

### Repositories

- `inkfig-user-FE`: refined the artwork popup Save control.

### Files

- `src/i18n/resources.ts`: replaced long Save/Unsave wording with concise localized labels.
- `src/styles.css`: added icon-only resting state and hover/focus label reveal.
- `tests/foundation.test.mjs`: verifies concise wording and hover behavior.

### API

No API changes.

### Database

No migration required.

### Permissions and scope

- Save remains available only with `works.save`.
- Backend authorization remains authoritative.

### Frontend

- Popup Save is a compact icon until pointer hover or keyboard focus.
- Saved and unsaved states retain distinct styling and correct localized action text.
- RTL/LTR, responsive layouts, and light/dark themes remain supported.

### Verification

- `[passed] npm.cmd test - 37 tests passed`
- `[passed] npm.cmd run build`
- `[passed] git diff --check`

### Deployment

- Deploy `inkfig-user-FE` through the existing Cloudflare workflow.
- No backend, migration, or environment-variable changes are required.

### Git

- Branch: `main`
- Commit: `87e02b0`
- Push: `successful`

### Notes

Keyboard focus reveals the text as well as hover so the control remains understandable without a mouse.

## 2026-10-06 - Align profile cards with home pins

### Request

Display cards in every Profile section exactly like homepage cards, including which information is visible or hidden.

### Changes

- Replaced the Profile-only square card design with the homepage pin markup in Posts, Likes, and Saved.
- Uses natural image proportions and the same responsive masonry column layout as Home.
- Closed cards now show only the artwork image; titles, type tags, and footer metadata were removed.
- Like count and Save actions use the same hover/focus overlays and saved/liked states as Home.
- Full metadata and the colored type tag remain available in the opened artwork popup.
- Removed obsolete Profile-card styling.

### Repositories

- `inkfig-user-FE`: unified Profile and Home card presentation.

### Files

- `src/features/profile/ProfilePage.tsx`: renders homepage-style pins and connects Like/Save actions in all sections.
- `src/styles.css`: changes Profile collections to responsive masonry columns and removes obsolete square-card rules.
- `tests/foundation.test.mjs`: verifies shared pin markup and absence of Profile-only metadata.

### API

No API changes. Existing Like, Save, Posts, Likes, and Saved endpoints are reused.

### Database

No migration required.

### Permissions and scope

- Profile access still requires `profile.read_own`.
- Like requires `works.like`; Save requires `works.save`.
- Posts, Likes, and Saved remain scoped by the backend to the authenticated account.

### Frontend

- Posts, Likes, and Saved now use four masonry columns on desktop, three on tablet, two on mobile, and one on very narrow screens.
- Image dimensions remain natural instead of being cropped into squares.
- Loading, empty, error, popup, theme, localization, RTL/LTR, and responsive behavior remain supported.

### Verification

- `[passed] npm.cmd test - 37 tests passed`
- `[passed] npm.cmd run build`
- `[passed] git diff --check`

### Deployment

- Deploy `inkfig-user-FE` through the existing Cloudflare workflow.
- No backend, migration, or environment-variable changes are required.

### Git

- Branch: `main`
- Commit: `90d8d56`
- Push: `successful`

### Notes

The opened popup remains the single place for title, type, uploader, date, description, links, Like, and Save details.

## 2026-10-06 - Make the complete frontend responsive

### Request

Make the full frontend responsive across all screen sizes, including navigation, search, cards, forms, and automatic column counts, while preserving artwork resolution and proportions.

### Changes

- Added one authoritative responsive layer across gallery, profile, navigation, authentication, upload, administration, placeholders, and artwork details.
- Changed Home and Profile masonry grids to calculate column count automatically from available width.
- Preserved natural image aspect ratios with width 100%, height auto, and no initial crop or forced square.
- Converts the desktop side navigation into a fixed, safe-area-aware bottom navigation on screens at or below 720px.
- Compacts the sticky search/header without hiding search or profile access.
- Makes Profile tabs horizontally scrollable, preventing clipped labels and counters.
- Makes the artwork popup full-screen and image-safe on mobile.
- Tightens forms, upload, administration, placeholder, hero, and action controls for narrow screens.
- Added extra-wide and very-narrow behavior, including one column below 360px.

### Repositories

- `inkfig-user-FE`: system-wide responsive styling and regression coverage.

### Files

- `src/styles.css`: adds adaptive columns, mobile navigation, safe areas, responsive pages, and natural-image rules.
- `tests/foundation.test.mjs`: verifies automatic columns, image preservation, mobile navigation, tabs, and breakpoints.

### API

No API changes.

### Database

No migration required.

### Permissions and scope

- No roles, permissions, ownership rules, or backend authorization changed.
- Responsive presentation does not change feature access.

### Frontend

- Desktop retains the side navigation; phone/tablet layouts use bottom navigation.
- Columns grow and shrink automatically with the available gallery width.
- Below 600px the preferred pin width decreases to retain useful multi-column layouts; below 360px it becomes one column.
- Search, Profile, authentication, upload, administration, placeholders, and modal layouts adapt without horizontal overflow.
- RTL/LTR, dark/light themes, keyboard focus, reduced motion, and device safe areas remain supported.

### Verification

- `[passed] npm.cmd test - 38 tests passed`
- `[passed] npm.cmd run build`
- `[passed] git diff --check`

### Deployment

- Deploy `inkfig-user-FE` through the existing Cloudflare workflow.
- No backend, migration, or environment-variable changes are required.

### Git

- Branch: `main`
- Commit: `43f9b0c`
- Push: `successful`

### Notes

CSS preserves the source image's intrinsic proportions; perceived resolution still depends on the resolution of the originally uploaded file.

## 2026-10-06 - Build the account settings page

### Request

Replace the Settings placeholder with profile editing, password reset/change, and account management sections.

### Changes

- Added a responsive three-section settings page integrated with the fixed application navigation.
- Added profile editing for full name, exactly 10 phone digits, gender, and date of birth.
- Displays the verified email as disabled and never submits it for updates.
- Added current/new/confirmation password fields plus access to the existing forgot-password flow.
- Added active account status, confirmed deactivation, automatic sign-out, and administrator-reactivation guidance.
- Added complete English/Arabic localization and light/dark responsive styling.
- Updates the local session name after a successful profile save.
- Added frontend API integration and regression coverage.

### Repositories

- `inkfig-user-FE`: settings UI, API client, routing, localization, styles, and tests.
- `inkfig-user-system`: paired settings endpoints and backend enforcement.
- `inkfig-main-system`: no changes required.

### API

- Consumes `GET/PUT /api/v1/settings/profile`.
- Consumes `PUT /api/v1/settings/password`.
- Consumes `PUT /api/v1/settings/account-status`.

### Database

- No frontend migration. The user database already enforces unique phone numbers.

### Permissions and scope

- Unauthenticated visitors are redirected to sign in.
- Backend identity, validation, phone uniqueness, password verification, and account state remain authoritative.

### Verification

- `[passed] npm.cmd test` - 39 tests passed.
- `[passed] npm.cmd run build` - strict TypeScript checks and Vite production build succeeded.
- `[passed] git diff --check`

### Deployment

- Deploy `inkfig-user-system` first, then deploy `inkfig-user-FE` through the existing Cloudflare workflow.
- No frontend environment-variable change is required.

### Git

- Branch: `feature/account-settings`
- Commit and push: completed after final synchronization.

### Notes

Deactivation intentionally requires administrator reactivation because inactive accounts cannot safely authenticate themselves.
## 2026-10-06 - Add social profile experience

### Request

Let users open one another's profiles, follow or unfollow accounts, inspect follower/following account lists, and see follower, following, and received-like counters.

### Changes

- Added profile URLs for other accounts and linked artist identities from gallery cards and artwork details.
- Added follower, following, and total received-like counters to every signed-in profile view.
- Added optimistic follow/unfollow controls on profiles and beside accounts in follower/following dialogs, with rollback on API failure.
- Preserved the owner's Posts, Likes, and Saved navigation while other profiles display their published posts.
- Added responsive, RTL-aware, light/dark social-profile styling and mobile bottom-sheet behavior.
- Extended secure-cookie refresh retry behavior to authenticated user-API profile, settings, and administration routes.
- Left guest gallery access, upload workflows, and existing private collections unchanged.

### Repositories

- `inkfig-user-FE`: implements the social-profile interface.
- `inkfig-user-system`: provides profile data, relationships, counters, and mutations.
- `inkfig-main-system`: provides selected-account artwork feeds.

### Files

- `src/features/profile/ProfilePage.tsx`: renders own/other profiles, counters, follow actions, connection dialogs, and artwork collections.
- `src/features/profile/profileApi.ts`: provides typed social-profile API calls.
- `src/features/works/worksApi.ts`: loads artworks for a selected account.
- `src/features/home/HomePage.tsx`: links gallery artist identities to profiles.
- `src/features/home/ArtworkDetailModal.tsx`: links modal artist identity to the profile.
- `src/app/AppRouter.tsx`: adds `/:language/profile/:userId`.
- `src/api/httpClient.ts`: retries authenticated user-API requests after secure-cookie refresh.
- `src/i18n/resources.ts`: adds English and Arabic social-profile labels and states.
- `src/styles.css`: adds responsive social profile, account-list, follow-button, and artist-link styling.
- `tests/foundation.test.mjs`: updates profile expectations and adds social-profile coverage.

### API

- Consumes `GET /api/v1/profiles/{user_id}`.
- Consumes `GET /api/v1/profiles/{user_id}/followers`.
- Consumes `GET /api/v1/profiles/{user_id}/following`.
- Consumes `PUT /api/v1/profiles/{user_id}/follow`.
- Consumes `DELETE /api/v1/profiles/{user_id}/follow`.
- Consumes `GET /api/v1/works/users/{user_id}`.

### Database

- Migration: `20261006_010_add_user_follows.sql` in `inkfig-user-system`.
- No frontend-local database changes.

### Permissions and scope

- Signed-in users with `profile.read_own` can open social profiles and manage their own follow relationships.
- Follow mutations never submit or select the acting user ID; secure cookies identify the actor and the backend validates authorization.
- Artwork like/save controls continue to use their existing permissions.

### Frontend

- Adds route `/:language/profile/:userId` while preserving `/:language/profile`.
- Adds clickable artist overlays, profile counters, Follow/Unfollow states, follower/following dialogs, account links, optimistic loading, empty/error states, responsive mobile presentation, RTL/LTR support, and English/Arabic localization.

### Verification

- `[passed] npm test — 40 passed`
- `[passed] npm run build — TypeScript checks and Vite production build passed`
- `[passed] git diff --check`

### Deployment

- Deploy `inkfig-user-FE` after both backend deployments.
- Backend migration must run before frontend deployment; it has already been applied to Supabase.
- No environment-variable or configuration changes.

### Git

- Branch: `main`
- Commit: `ba2f24f`
- Push: `successful`

### Notes

- Follower/following dialogs currently load complete lists; add cursor pagination when account relationship volumes justify it.

## 2026-10-06 - Align and animate profile collection tabs

### Request

Place Posts at the start of the profile divider, Saved in the center, and Likes at the end, with an animated red underline on hover and selection.

### Changes

- Reordered the owner-profile tabs to Posts, Saved, then Likes.
- Changed the tab row to three equal grid columns aligned to logical start, center, and logical end.
- Added a red underline that smoothly expands from the center on hover, keyboard focus, and active selection.
- Preserved the selected tab's persistent underline and reduced-motion behavior.
- Added regression coverage for order, alignment, color, and animation states.

### Repositories

- `inkfig-user-FE`: profile tab markup, styling, and tests.
- `inkfig-user-system`: no changes required.
- `inkfig-main-system`: no changes required.

### API

No API changes.

### Database

No migration required.

### Permissions and scope

No authentication, authorization, role, permission, ownership, or data-scope behavior changed.

### Frontend

- English and Arabic use logical start/end alignment.
- Pointer hover, keyboard focus, and selected states share the animated red indicator.
- Posts, Likes, Saved feeds and deep links remain unchanged.

### Verification

- `[passed] npm.cmd test` - 41 tests passed.
- `[passed] npm.cmd run build` - strict TypeScript checks and Vite production build succeeded.
- `[passed] git diff --check`

### Deployment

- Push `inkfig-user-FE` to `main` to trigger the existing Cloudflare deployment workflow.
- No backend, migration, secret, or environment-variable changes are required.

### Git

- Branch: `feature/profile-tab-layout`
- Commit and push: completed after final synchronization.

### Notes

The line beneath the tabs remains the shared divider; each label receives its own animated red indicator.
## 2026-10-06 - Reset password from settings with email code

### Request

Replace the current-password form in Settings with the existing forgot-password verification-code workflow: send a code to the signed-in user's email, verify it, then allow a new password, with the established resend and rate-limit rules.

### Changes

- Replaced current-password entry in Settings with a verification-code reset action.
- Automatically sends the first reset code to the authenticated account's fixed university email when the reset dialog opens.
- Added code verification followed by new-password and confirmation fields only after successful verification.
- Added resend countdown, five-code hourly-limit messaging, expired/invalid code errors, incorrect-attempt handling, and reset-token expiry handling.
- Signs the user out after success because the backend invalidates existing sessions when the password changes.
- Added responsive modal/bottom-sheet styling with light, dark, RTL, LTR, loading, error, disabled, and reduced-motion states.
- Left the standalone logged-out forgot-password page and backend security rules unchanged.

### Repositories

- `inkfig-user-FE`: replaces the settings password form with the existing email-code reset flow.
- `inkfig-user-system`: no changes; existing password-reset endpoints and enforcement are reused.

### Files

- `src/features/settings/SettingsPage.tsx`: adds the authenticated email-code dialog and three-stage reset workflow.
- `src/i18n/resources.ts`: updates the settings explanation and adds English/Arabic reset-dialog labels.
- `src/styles.css`: adds responsive and theme-aware settings reset styling.
- `tests/foundation.test.mjs`: verifies endpoint reuse, fixed session email, absence of current-password input, cooldown, hourly limit, and dialog styling.

### API

- Reuses `POST /api/v1/auth/password-reset/request` with the authenticated session email.
- Reuses `POST /api/v1/auth/password-reset/verify` with the six-digit code.
- Reuses `POST /api/v1/auth/password-reset/confirm` with the reset token and new password.
- No API contract changes.

### Database

- No migration required.
- Existing password-reset challenge, attempt, expiry, reset-token, and email-rate-limit storage is reused.

### Permissions and scope

- The Settings page requires an authenticated frontend session.
- The target email is taken from the authenticated session and is not editable in the dialog.
- The backend continues to validate account eligibility, code lifetime, incorrect attempts, reset-token lifetime, resend cooldown, and the five-codes-per-hour limit.
- Password confirmation invalidates existing refresh tokens and increments the account token version on the backend.

### Frontend

- Settings route `/:language/settings`, Reset password section now opens an accessible modal.
- Stages: automatic send and code entry, verified new-password entry, then sign-out on success.
- Provides resend countdown, hourly-limit state, loading/disabled controls, localized errors, responsive mobile bottom sheet, RTL/LTR, dark/light themes, and reduced-motion support.

### Verification

- `[passed] npm test — 41 passed`
- `[passed] npm run build — TypeScript checks and Vite production build passed`
- `[passed] git diff --check`

### Deployment

- Deploy `inkfig-user-FE`.
- No backend deployment, migration, environment-variable, or configuration changes are required.

### Git

- Branch: `main`
- Commit: `c9b88ff`
- Push: `successful`

### Notes

- The settings flow intentionally shares the same backend rate-limit bucket and security rules as the logged-out forgot-password flow.

## 2026-10-06 - Add secure deactivation and suspension messaging

Added the confirmation-then-current-password self-deactivation flow, automatic sign-out, administrator-suspension login messaging, and blocked-reset messaging. Self-deactivated users can sign back in to reactivate; suspended users are directed to contact an administrator.

- API: sends `current_password` to `/settings/account-status`; handles HTTP 423 for login and password reset.
- Verification: `npm.cmd test` passed (41 tests), `npm.cmd run build` passed, and `git diff --check` passed.
- Deployment: deploy after both backends.
- Branch: `feature/account-status-lifecycle`; push to `main` after synchronization.

## 2026-10-06 - Move profile control to the application sidebar

### Request

Move the signed-in profile icon out of the top navigation and place it in the shared side navigation directly above Settings.

### Changes

- Moved the authenticated profile menu, account identity, profile link, language/theme controls, and logout action into the shared application sidebar.
- Positioned the profile control immediately above Settings on desktop and immediately before Settings in the responsive bottom navigation.
- Preserved outside-click dismissal and added LTR/RTL-aware popover placement for desktop and mobile layouts.
- Kept the guest sign-in control in the homepage header.
- Updated frontend coverage to verify the new shared-sidebar ownership and control order.

### Repositories

- `inkfig-user-FE`: navigation placement, responsive styling, and tests.
- No backend or database changes are required.

### Verification

- `[passed] npm.cmd test` - 42 tests passed.
- `[passed] npm.cmd run build` - strict TypeScript checks and Vite production build succeeded.
- `[passed] git diff --check`

### Deployment

- Deploy `inkfig-user-FE` through the existing frontend deployment workflow.
- No migration, secret, environment-variable, or configuration changes are required.

### Git

- Branch: `feature/sidebar-profile-control`
- Commit, rebase, merge, and push: completed after final synchronization.

## 2026-10-10 - Reduce home feed preload distance

### Request

Change the home feed so the next page begins loading when the gallery boundary is 200 pixels away instead of 600 pixels.

### Changes

- Changed the infinite-scroll observer margin from 600px to 200px.
- Preserved the existing 20-work batches, cursor pagination, duplicate protection, loading state, and retry behavior.
- Updated the frontend source-contract test to enforce the new distance.
- Left all other feeds and pagination limits unchanged.

### Repositories

- `inkfig-user-FE`: changed the home-gallery infinite-scroll preload threshold.

### Files

- `src/features/home/HomePage.tsx`: changed the IntersectionObserver root margin to 200px.
- `tests/foundation.test.mjs`: updated the expected home-feed preload distance.

### API

No API changes.

### Database

No migration required.

### Permissions and scope

- No permission changes.
- The public home feed remains available to viewers and authenticated roles.
- Existing backend authorization remains unchanged.

### Frontend

- The home feed now requests the next page when its sentinel is within 200px of the viewport.
- Existing responsive layout, localization, loading indicator, empty state, and error retry remain unchanged.

### Verification

- `[passed] npm.cmd test` — 58 tests passed
- `[passed] npm.cmd run build` — TypeScript checks and Vite production build succeeded
- `[passed] git diff --check`
- `[failed] initial npm.cmd test — test still expected the previous 600px value; updated to the requested 200px and reran successfully`

### Deployment

- Deploy `inkfig-user-FE` through its existing GitHub Actions workflow.
- No migrations or environment-variable changes are required.

### Git

- Branch: `main`
- Commit: `5576656`
- Push: `successful`

### Notes

The next 20 works will load closer to the gallery boundary, reducing early background requests while preserving smooth infinite scrolling.

## 2026-10-10 - Set home feed preload distance to 300px

### Request

Change the home-feed infinite-scroll preload distance from 200px to 300px.

### Changes

- Set the home gallery IntersectionObserver margin to 300px.
- Updated the matching source-contract test.
- Left batch sizes, cursor behavior, duplicate protection, and all other pagination unchanged.

### Repositories

- `inkfig-user-FE`: adjusted the home-feed preload threshold.

### Files

- `src/features/home/HomePage.tsx`: changed the preload distance to 300px.
- `tests/foundation.test.mjs`: verifies the 300px configuration.

### API

No API changes.

### Database

No migration required.

### Permissions and scope

- No permission changes.
- The public feed remains accessible under its existing backend rules.
- Authorization continues to be validated by the backend.

### Frontend

- The next 20 home-feed works now begin loading 300px before the gallery boundary reaches the viewport.
- Existing loading and error-retry states remain unchanged.

### Verification

- `[passed] npm.cmd test` — 58 tests passed
- `[passed] npm.cmd run build` — TypeScript checks and Vite production build succeeded
- `[passed] git diff --check`

### Deployment

- Deploy `inkfig-user-FE` through its existing GitHub Actions workflow.
- No migrations or configuration changes are required.

### Git

- Branch: `main`
- Commit: `7a13b8f`
- Push: `successful`

### Notes

None

## 2026-10-06 - Support both settings password reset methods

### Request

Correct Settings so users normally change their password with the current password, while email verification is an alternative when the current password is forgotten.

### Changes

- Restored current password, new password, and confirmation as the primary workflow.
- Kept “Forgot password?” as a separate email-code workflow where verified email possession replaces current-password proof.
- Preserved resend cooldown, five codes per hour, one-hour blocking, code expiry, incorrect-attempt limits, and reset-token expiry.
- Preserved the concurrent secure account-deactivation and sidebar-profile changes.
- Left backend contracts, database schema, and the standalone reset page unchanged.

### Repositories

- `inkfig-user-FE`: corrects the two Settings password workflows.
- `inkfig-user-system`: no changes; existing password-change and password-reset endpoints are reused.

### Files

- `src/features/settings/SettingsPage.tsx`: restores current-password change and retains email-code recovery.
- `src/i18n/resources.ts`: explains both methods in English and Arabic.
- `src/styles.css`: styles the forgot-password action.
- `tests/foundation.test.mjs`: verifies both proof methods and preserves deactivation coverage.

### API

- Reuses `PUT /api/v1/settings/password` for current-password changes.
- Reuses `POST /api/v1/auth/password-reset/request`, `/verify`, and `/confirm` for recovery.
- No API contract changes.

### Database

No migration required.

### Permissions and scope

- The normal endpoint requires authenticated `profile.read_own` access and validates the current password.
- Recovery uses the signed-in account email, which the frontend cannot change.
- Authorization and all reset limits remain backend-enforced.

### Frontend

- Reset password displays current password, new password, and confirmation.
- “Forgot password?” opens the email-code modal; verification replaces current-password proof.
- Responsive, RTL/LTR, localization, loading, error, cooldown, hourly-limit, and reduced-motion behavior remains.

### Verification

- `[passed] npm test — 42 passed after synchronization`
- `[passed] npm run build — TypeScript and Vite production build passed after synchronization`
- `[passed] git diff --check`
- `[passed] post-rebase verification — concurrent sidebar and secure-deactivation work preserved`

### Deployment

- Deploy `inkfig-user-FE`.
- No backend deployment, migration, environment-variable, or configuration changes.

### Git

- Branch: `main`
- Commit: `847de8f`
- Push: `successful`

### Notes

This supersedes only the prior interaction decision: email verification is an alternative to current-password proof, not the only Settings method.

## 2026-10-06 - Make the frontend fluid across all viewport sizes

### Request

Make the complete InkFig interface responsive so artwork columns, navigation, search, icons, and page objects adapt to the screen while artwork keeps its original aspect ratio and source quality.

### Changes

- Added shared fluid viewport tokens for the side rail, page gutters, feed gutters, artwork target width, and masonry gaps.
- Made home and profile artwork feeds consume the available viewport width and automatically add columns as space increases.
- Scaled the sidebar, logo, navigation controls, icons, search control, and header spacing on large and ultrawide displays.
- Preserved the compact bottom-navigation layout and touch-sized controls on tablets and phones, with a one-column fallback on very narrow screens.
- Kept artwork images uncropped and unstretched with their natural aspect ratio, automatic browser-quality rendering, and the original image URL.
- Added off-screen card rendering containment to improve long-feed performance without changing user-visible content.
- Extended settings and administration containers to adapt cleanly to wider displays.
- Left routes, application behavior, APIs, authentication, permissions, and backend logic unchanged.

### Repositories

- `inkfig-user-FE`: responsive layout, artwork rendering rules, and regression coverage.

### Files

- `src/styles.css`: added the shared fluid viewport system and responsive scaling rules.
- `tests/foundation.test.mjs`: expanded responsive and image-preservation regression coverage.
- `AGENT_FEATURE_LOG.md`: recorded this ticket.

### API

No API changes.

### Database

No migration required.

### Permissions and scope

- No new permissions are required.
- The responsive presentation applies to guests, users, supervisors, admins, and system administrators on their existing accessible pages.
- Existing endpoint authorization remains validated by the backend and was not changed.

### Frontend

- Home and profile feeds use responsive Pinterest-style masonry columns tied to available width.
- Desktop navigation scales at 1600px and 2200px breakpoints; screens at 720px and below use the existing bottom navigation.
- Search, headers, content gutters, settings, administration, dialogs, and touch controls adapt to desktop, ultrawide, tablet, mobile, and narrow-mobile layouts.
- RTL/LTR positioning, safe-area spacing, dark/light themes, reduced motion, loading states, empty states, and error states remain supported.

### Verification

- `[passed] npm.cmd test - 42 tests passed`
- `[passed] npm.cmd run build - TypeScript checks and Vite production build passed`
- `[passed] git diff --check`
- `[not run] in-app browser viewport inspection - the required browser runtime tool was unavailable in this session`

### Deployment

- Deploy `inkfig-user-FE` through the existing frontend GitHub Actions workflow.
- No migrations must run before deployment.
- No environment-variable or configuration changes are required.

### Git

- Branch: `main`
- Commit: `ba8949b`
- Push: `successful`

### Notes

CSS preserves the original image file and aspect ratio; visual display size still adapts to the card and device pixel density, which is required for a responsive layout.

## 2026-10-06 - Keep desktop navigation sizing consistent

### Request

Keep navigation, icons, search, and other controls visually consistent across desktop and laptop resolutions while continuing to change the number of artwork columns according to available screen width.

### Changes

- Removed large-screen scaling of the desktop side rail, navigation logo, icons, buttons, header height, search height, and profile-control column.
- Kept the desktop and laptop navigation rail fixed at 78px with consistent control sizing.
- Preserved fluid gallery width and responsive masonry column counts at desktop and ultrawide breakpoints.
- Preserved the dedicated compact bottom navigation on screens at 720px and below.
- Left artwork aspect-ratio preservation, routes, APIs, authorization, themes, and application behavior unchanged.

### Repositories

- `inkfig-user-FE`: corrected desktop responsive control sizing and regression coverage.

### Files

- `src/styles.css`: removed large-screen navigation and search scaling while preserving feed breakpoints.
- `tests/foundation.test.mjs`: verifies that desktop navigation controls remain fixed while column targets remain responsive.
- `AGENT_FEATURE_LOG.md`: recorded this correction.

### API

No API changes.

### Database

No migration required.

### Permissions and scope

- No new permissions are required.
- The presentation correction applies to all roles and guests on pages they can already access.
- Existing authorization remains validated by the backend.

### Frontend

- Desktop and laptop navigation elements retain the same dimensions across screen widths.
- Artwork feeds continue adding or removing Pinterest-style columns based on available width.
- Mobile bottom navigation, RTL/LTR support, themes, safe-area spacing, loading states, empty states, and error states remain unchanged.

### Verification

- `[passed] npm.cmd test - 42 tests passed`
- `[passed] npm.cmd run build - TypeScript checks and Vite production build passed`
- `[passed] git diff --check`

### Deployment

- Deploy `inkfig-user-FE` through the existing frontend GitHub Actions workflow.
- No migrations must run before deployment.
- No environment-variable or configuration changes are required.

### Git

- Branch: `main`
- Commit: `859631c`
- Push: `successful`

### Notes

Desktop control dimensions are intentionally fixed; only content capacity and artwork column count respond to wider screens.

## 2026-10-06 - Scale desktop interface proportionally

### Request

Correct the responsive behavior so navigation and interface controls retain a balanced visual proportion on larger screens instead of remaining physically small, while artwork column count continues responding to screen width.

### Changes

- Replaced fixed desktop navigation dimensions with smoothly scaling, bounded viewport-relative values.
- Made the side rail, navigation controls, logo, icons, header, search control, action area, gaps, and typography grow proportionally across laptop, desktop, QHD, and 4K widths.
- Applied minimum and maximum sizes so controls remain usable on laptops and do not become excessively large on ultrawide displays.
- Kept artwork masonry sizing independent so wider screens continue adding columns.
- Preserved explicit compact dimensions for mobile and extra-narrow screens.
- Left artwork quality, routes, APIs, authorization, themes, and application behavior unchanged.

### Repositories

- `inkfig-user-FE`: proportional desktop interface scaling and responsive regression coverage.

### Files

- `src/styles.css`: introduced bounded viewport-relative navigation and header sizing.
- `tests/foundation.test.mjs`: verifies proportional controls and responsive masonry behavior.
- `AGENT_FEATURE_LOG.md`: recorded this correction.

### API

No API changes.

### Database

No migration required.

### Permissions and scope

- No new permissions are required.
- Proportional presentation applies to guests and every authenticated role on pages they can access.
- Existing authorization remains validated by the backend.

### Frontend

- The side rail scales from 78px to 120px, controls from 48px to 68px, and icons from 24px to 32px according to viewport width.
- Header and search dimensions scale smoothly within bounded values.
- Artwork feeds independently add or remove Pinterest-style columns based on available width.
- Mobile bottom navigation, RTL/LTR support, safe areas, themes, reduced motion, loading, empty, and error states remain supported.

### Verification

- `[passed] npm.cmd test - 42 tests passed`
- `[passed] npm.cmd run build - TypeScript checks and Vite production build passed`
- `[passed] git diff --check`

### Deployment

- Deploy `inkfig-user-FE` through the existing frontend GitHub Actions workflow.
- No migrations must run before deployment.
- No environment-variable or configuration changes are required.

### Git

- Branch: `main`
- Commit: `d9b1dc0`
- Push: `successful`

### Notes

This supersedes the immediately previous fixed-desktop-size decision: desktop chrome now preserves visual proportion through bounded fluid scaling.

## 2026-10-06 - Show artwork categories on card hover

### Request

Display each post category in the top-left corner when an artwork card is hovered, alongside the existing like and publisher controls.

### Changes

- Added a localized category badge to homepage and profile artwork cards.
- Reused the existing category-specific color palette from the artwork detail dialog.
- Added a subtle fade-and-rise hover/focus animation with a permanent touch-device presentation.
- Kept the badge in the physical top-left for English and Arabic, with the like control on the opposite side to prevent overlap.
- Added regression coverage for localization, placement, hover behavior, and profile/home consistency.

### Repositories

- `inkfig-user-FE`: artwork-card markup, styling, and tests.
- No backend or database changes are required.

### Verification

- `[passed] npm.cmd test` - 43 tests passed.
- `[passed] npm.cmd run build` - strict TypeScript checks and Vite production build succeeded.
- `[passed] git diff --check`

### Deployment

- Deploy `inkfig-user-FE` through the existing frontend workflow.
- No migrations, secrets, environment variables, or configuration changes are required.

### Git

- Branch: `feature/artwork-category-badge`
- Commit, rebase, merge, and push: completed after final synchronization.
## 2026-10-06 - Semantic artwork search experience

### Request

Connect the home-page search bar to Voyage-powered artwork search with English and Arabic support.

### Changes

- Replaced local title/artist filtering with the main backend semantic search endpoint.
- Added a 350 ms debounce and cancels stale UI updates when the query, category, or session changes.
- Kept the normal public feed for empty and one-character queries.
- Kept existing card layout, interactions, category filters, responsive behavior, and profile navigation unchanged.

### Repositories

- `inkfig-user-FE`: added the semantic search request and localized UI states.
- `inkfig-main-system`: provides embedding generation, vector storage, and ranked search.

### Files

- `src/features/works/worksApi.ts`: added the typed semantic search request.
- `src/features/home/HomePage.tsx`: added debounced server-side search and state handling.
- `src/i18n/resources.ts`: added English and Arabic search status messages.
- `tests/foundation.test.mjs`: verifies semantic search wiring and debounce behavior.

### API

- `GET /api/v1/works/search`: sends `query` and optional `type_code`; consumes the existing work-feed response shape and handles unavailable responses as a localized error state.

### Database

- Migration: `20261006_006_add_work_embeddings.sql` in `inkfig-main-system`.
- No frontend-local database changes; the backend migration must run before this frontend is deployed.

### Permissions and scope

- Search is public for viewers and authenticated roles.
- Like and save actions retain their existing permission checks.
- Authorization and published/active-account scope are validated by the backend.

### Frontend

- Updated the existing localized home route for English and Arabic.
- Search starts at two trimmed characters and is debounced by 350 ms.
- Category selection narrows semantic results.
- Added localized searching, no-results, and temporary-error states with an accessible live loading message.
- Existing responsive mobile navigation and Pinterest-style cards remain unchanged.

### Verification

- `[passed] npm.cmd test` (43 tests)
- `[passed] npm.cmd run build`
- `[passed] git diff --check`

### Deployment

- Deploy `inkfig-main-system` and run its pgvector migration before deploying `inkfig-user-FE`.
- No frontend environment-variable changes are required; the existing main API base URL is used.

### Git

- Branch: `main`
- Commit: `2a8a1e8`
- Push: `successful`

### Notes

Queries shorter than two characters intentionally show the standard feed to avoid unnecessary paid embedding requests.

## 2026-10-06 - Move account control to navigation and remove horizontal overflow

### Request

Move the profile/account icon from the home-page header to immediately above Settings in the application navigation, and correct the layout defect that showed a horizontal page scrollbar.

### Changes

- Moved the signed-out account/sign-in control from the header into the shared sidebar account group above Settings.
- Preserved the signed-in profile menu in the same position so the navigation is consistent in both authentication states.
- Removed the unused header action column and allowed the search field to consume the available header width.
- Corrected desktop and mobile header grid sizing in both LTR and RTL layouts. The previous desktop grid reserved 72 px while the responsive action control expanded to 86.17 px at 1915 px, causing 14.17 px of real horizontal overflow.
- Added regression coverage for guest and authenticated account placement and the single-column responsive header.

### Repositories

- `inkfig-user-FE`: navigation, home header, responsive styles, tests, and this log.
- `inkfig-main-system`: no changes.
- `inkfig-user-system`: no changes.

### Files

- `src/features/navigation/AppSidebar.tsx`: renders either the profile menu or sign-in account control directly above Settings.
- `src/features/home/HomePage.tsx`: removes the duplicated account control and obsolete action column from the header.
- `src/styles.css`: gives the header one flexible column and keeps navigation controls fluid across viewports.
- `tests/foundation.test.mjs`: verifies account placement and overflow-safe header rules.

### API, database, permissions, and SnapStart

- No API, database, migration, permission, environment-variable, or backend changes.
- No effect on AWS Lambda SnapStart compatibility because this is a frontend-only change.

### Verification

- `[passed] npm.cmd test` - 44 tests passed.
- `[passed] npm.cmd run build` - strict TypeScript checks and the Vite production build succeeded.
- `[passed] Playwright at 1915x910` - no overflowing elements; signed-in profile and signed-out account controls both appear above Settings.
- `[passed] Playwright at 390x844` - no overflowing elements; the account control remains in the responsive bottom navigation.

### Deployment

- Deploy `inkfig-user-FE` through the existing frontend workflow.
- No migrations, secrets, configuration changes, or backend deployment are required.

### Git

- Branch: `main`
- Pull/rebase, commit, push, and workflow status: pending final synchronization.

## 2026-10-07 - Preserve semantic search ranking

### Request

Display semantic-search artworks according to the explicit similarity rank returned by the backend.

### Changes

- Extended the artwork API type with search-only `search_rank` and `similarity_score` metadata.
- Defensively sorts a copied semantic-search response array by ascending rank before returning it to the home page.
- Places missing ranks last for backward compatibility during staggered deployment.
- Kept normal feeds, card presentation, image quality, interactions, and layout unchanged.

### Repositories

- `inkfig-user-FE`: consumes and preserves backend semantic ranking.
- `inkfig-main-system`: returns rank and cosine similarity for every search result.

### Files

- `src/features/works/worksApi.ts`: types search metadata and orders semantic results by rank.
- `tests/foundation.test.mjs`: verifies the response fields and rank-based ordering.

### API

- Consumes `GET /api/v1/works/search` items containing `search_rank` and `similarity_score`.
- No request fields, filters, validation, permissions, or frontend error handling changed.

### Database

No migration required. The frontend has no local database, and ranking is calculated by `inkfig-main-system` from existing embeddings.

### Permissions and scope

- Public viewers and authenticated roles can use semantic search as before.
- Like and save actions retain their existing permissions.
- Published-work and active-owner scope remains validated by the backend.

### Frontend

- Search results render from rank 1 onward in the existing responsive Pinterest-style gallery.
- Missing rank values are placed after ranked results during rolling deployment.
- No visible rank badge, route, navigation, localization, loading, empty, error, responsive, or card-design changes were added.

### Verification

- `[passed] npm.cmd test - 44 passed after rebase`
- `[passed] npm.cmd run build - TypeScript and Vite production build succeeded after rebase`
- `[passed] git diff --check`
- `[passed] backend pytest - 29 passed`
- `[passed] backend mypy - no issues in 48 source files`

### Deployment

- Deploy `inkfig-main-system` before `inkfig-user-FE` for the complete response contract.
- No migrations must run before deployment.
- No environment-variable, secret, or configuration changes are required.

### Git

- Branch: `main`
- Commit: `6c61c62`
- Push: `successful`

### Notes

The similarity value is diagnostic ranking metadata and must not be presented as a probability without separate calibration.

## 2026-10-06 - Submit artwork searches with Enter

### Request

Do not send an artwork search request while the user is typing; send it only after the user presses Enter in the search bar.

### Changes

- Separated the editable search-field value from the submitted search value.
- Replaced the 350 ms typing debounce with an explicit search-form submission handler.
- Pressing Enter trims and submits the query; typing alone leaves the current results and network requests unchanged.
- Submitting an empty or one-character value uses the existing normal artwork feed behavior.
- Category changes continue to refresh the currently submitted query rather than unsubmitted text.
- Preserved accessible search semantics with a named `role="search"` form and associated input label.

### Repositories

- `inkfig-user-FE`: search interaction, regression tests, and this log.
- `inkfig-main-system`: no changes.
- `inkfig-user-system`: no changes.

### Files

- `src/features/home/HomePage.tsx`: adds submitted-query state and Enter-based form submission.
- `tests/foundation.test.mjs`: verifies explicit submission and removal of the typing debounce.

### API, database, permissions, and SnapStart

- Uses the existing `GET /api/v1/works/search` endpoint without contract changes.
- No database, migration, permission, environment-variable, or backend changes.
- No effect on AWS Lambda SnapStart compatibility because this is a frontend-only change.

### Verification

- `[passed] npm.cmd test` - 44 tests passed.
- `[passed] npm.cmd run build` - strict TypeScript checks and Vite production build succeeded.
- `[passed] Playwright request inspection` - typing `olive moon` sent no request; pressing Enter sent `GET /api/v1/works/search?query=olive+moon`.

### Deployment

- Deploy `inkfig-user-FE` through the existing frontend workflow.
- No migrations, secrets, configuration changes, or backend deployment are required.

### Git

- Branch: `main`
- Pull/rebase, commit, push, and workflow status: pending final synchronization.

## 2026-10-07 - Start the homepage directly with the artwork gallery

### Request

Remove all promotional content above the home-page gallery, including the Ink Your World lockup and Explore Gallery prompt, so the page shows artwork-type filters followed by cards.

### Changes

- Removed the complete promotional hero, kicker, title lockup, description, Explore Gallery link, and decorative curated-art mark.
- Removed the Community Gallery / Works Worth Discovering heading and viewer-note block above the filters.
- Made the localized artwork-type buttons the first content beneath the sticky search header.
- Preserved an accessible localized label on the gallery section after removing its visible heading.
- Added compact responsive top spacing and removed the obsolete top divider for a clean gallery-first composition.
- Preserved semantic search, category filtering, artwork cards, category badges, artist links, likes, saves, detail dialogs, navigation, themes, localization, and responsive behavior.

### Repositories

- `inkfig-user-FE`: simplified the homepage composition and updated regression coverage.
- `inkfig-user-system`: no changes required.
- `inkfig-main-system`: no changes required.

### Files

- `src/features/home/HomePage.tsx`: removes the hero and gallery-heading blocks and their unused icons.
- `src/styles.css`: gives the gallery-first layout compact top spacing without a divider.
- `tests/foundation.test.mjs`: verifies the homepage starts with filters and no promotional markup remains.
- `AGENT_FEATURE_LOG.md`: records this ticket.

### API, database, permissions, and SnapStart

- No API, database, migration, permission, environment-variable, or backend changes.
- No effect on AWS Lambda SnapStart compatibility because this is a frontend-only presentation change.

### Verification

- `[passed] npm.cmd test` - 44 tests passed.
- `[passed] npm.cmd run build` - strict TypeScript checks and Vite production build succeeded.
- `[passed] git diff --check`
- `[not run] live browser visual inspection` - no in-app browser was attached to this workspace.

### Deployment

- Deploy `inkfig-user-FE` through the existing frontend workflow.
- No migrations, secrets, configuration changes, or backend deployment are required.

### Git

- Branch: `main`
- Commit, rebase, and push: pending final synchronization.

### Notes

The existing localization strings and legacy hero CSS remain available but unused; removing shared styling or translations was intentionally avoided to keep this ticket focused and conflict-safe.

## 2026-10-07 - Restore the home profile avatar and Pinterest-inspired spacing

### Request

Move the profile avatar back to the outer top corner of the home header and refine the spacing between the navigation rail, search bar, avatar, filters, and artwork grid using the supplied Pinterest layout as a visual reference.

### Changes

- Moved the signed-in profile menu and signed-out login avatar from the navigation rail back into the home-page header.
- Preserved profile navigation, language and theme controls, logout, guest sign-in, and outside-click menu dismissal.
- Kept Settings anchored at the bottom of the navigation rail after removing the account control from that rail.
- Added a consistent desktop rhythm with an 88px rail, 20px content gutters, 20px masonry gaps, a 12px search-to-avatar gap, and a compact 40px avatar.
- Extended the search field across the available header width while keeping the avatar aligned at the outer edge.
- Mirrored the header and sidebar relationship for Arabic and retained a compact search-plus-avatar layout on mobile.

### Repositories

- `inkfig-user-FE`: home header composition, responsive spacing, regression tests, and this log.
- `inkfig-user-system`: no changes required.
- `inkfig-main-system`: no changes required.

### Files

- `src/features/home/HomePage.tsx`: restores the account/avatar control to the home header.
- `src/features/navigation/AppSidebar.tsx`: removes the duplicated account control while retaining Settings at the rail bottom.
- `src/styles.css`: adds the Pinterest-inspired spacing system and responsive RTL/mobile alignment.
- `tests/foundation.test.mjs`: updates header ownership checks and verifies the new spacing tokens.
- `AGENT_FEATURE_LOG.md`: records this ticket.

### API, database, permissions, and SnapStart

- No API, database, migration, permission, environment-variable, or backend changes.
- No effect on AWS Lambda SnapStart compatibility because this is a frontend-only presentation change.

### Verification

- `[passed] npm.cmd test` - 44 tests passed.
- `[passed] npm.cmd run build` - strict TypeScript checks and Vite production build succeeded.
- `[passed] git diff --check`.
- `[not run] live browser visual inspection` - the in-app browser was unavailable in this session; responsive and RTL behavior were verified through the production build and regression assertions.

### Deployment

- Deploy `inkfig-user-FE` through the existing frontend workflow.
- No migrations, secrets, configuration changes, or backend deployment are required.

### Git

- Branch: `fix/home-header-spacing`
- Commit, rebase, push, and pull-request status: pending final synchronization.

## 2026-10-07 - Add artwork feed pagination

### Request

Implement complete user-facing pagination for artwork feeds and semantic-search results.

### Changes

- Changed artwork API helpers to return page objects containing items and continuation cursors.
- Added localized Load more controls to the home feed, semantic search, profile posts, liked works, and saved works.
- Preserves an independent cursor for every profile collection tab.
- Appends new pages without duplicate artwork IDs and preserves semantic rank ordering.
- Keeps already loaded artwork visible when a later page fails and shows a retryable error state.
- Preserved artwork aspect ratios, original image URLs, Pinterest-style masonry, likes, saves, filters, themes, and navigation.

### Repositories

- `inkfig-user-FE`: adds page-aware API helpers and user-facing continuation controls.
- `inkfig-main-system`: adds search continuation and already provides feed/profile cursors.

### Files

- `src/features/works/worksApi.ts`: returns typed page responses and sends feed/search cursors.
- `src/features/home/HomePage.tsx`: loads and appends public-feed or ranked-search pages.
- `src/features/profile/ProfilePage.tsx`: tracks and loads pages independently for posts, likes, and saved tabs.
- `src/i18n/resources.ts`: adds English and Arabic load-more labels.
- `src/styles.css`: styles responsive, theme-aware pagination controls and errors.
- `tests/foundation.test.mjs`: verifies cursor transport, state, localization, and controls.

### API

- Consumes `GET /api/v1/works` with optional `before`.
- Consumes `GET /api/v1/works/search` with optional integer `cursor`.
- Consumes `GET /api/v1/works/users/{user_id}`, `/likes`, and `/saves` with optional `before`.
- All page responses consume `items` and nullable `next_cursor`; request validation, filters, permissions, and error contracts remain backend-owned.

### Database

No migration required. The frontend has no local database; the backend uses its existing feed indexes and pgvector search data.

### Permissions and scope

- Public viewers can paginate the home feed and search.
- Authenticated users with `profile.read_own` can paginate their liked and saved collections.
- Existing like/save permissions are unchanged.
- Published-work, active-owner, ownership, and viewer scopes continue to be validated by the backend.

### Frontend

- Adds accessible disabled/loading Load more controls in English and Arabic.
- Home category or submitted-query changes reset to the new first page.
- Each profile tab retains its own continuation cursor.
- Later-page failures preserve loaded cards and expose an error message; the cursor remains available for retry.
- Existing responsive desktop/mobile masonry, RTL/LTR, dark/light themes, empty states, and original-resolution image behavior remain.

### Verification

- `[passed] npm.cmd test - 44 passed`
- `[passed] npm.cmd run build - TypeScript and Vite production build succeeded`
- `[passed] git diff --check`
- `[passed] backend pytest - 30 passed`
- `[passed] backend mypy - no issues in 48 source files`

### Deployment

- Deploy `inkfig-main-system` before `inkfig-user-FE`.
- No migrations must run before deployment.
- No environment-variable, secret, or configuration changes are required.

### Git

- Branch: `main`
- Commit: `f91ad8d`
- Push: `successful`

### Notes

The explicit Load more interaction avoids unexpected network and Voyage requests while users scroll.

## 2026-10-07 - Refine navigation sizing and profile controls

### Request

Slightly enlarge the navigation rail, its controls, and logo; reduce the home search and profile-avatar sizes; make the account identity open the profile; and simplify the profile page with an editable avatar and nearby logout control.

### Changes

- Increased the desktop navigation rail to 96 pixels, navigation controls to 52 pixels, icons to 26 pixels, and logo container to 64 pixels.
- Reduced the desktop search height to 52 pixels and the home profile avatar to 34 pixels for more balanced proportions.
- Removed the separate View profile menu item and made the account identity block itself link to the profile.
- Removed the complete profile-page header and the Your InkFig Profile / community-profile eyebrow.
- Added an owner-only profile-picture picker that appears on hover/focus, validates JPEG/PNG/WebP files up to 2 MB, previews immediately, and persists per signed-in user in browser storage.
- Reused the selected picture in the home account avatar and identity block.
- Added an accessible logout button beside the owner name while preserving backend logout behavior.
- Added responsive touch presentation, dark-theme styling, and English/Arabic labels and errors.

### Repositories

- `inkfig-user-FE`: navigation sizing, account menu, profile layout, local avatar persistence, localization, tests, and this log.
- `inkfig-user-system`: no changes; it currently exposes no profile-image upload contract.
- `inkfig-main-system`: no changes required.

### Files

- `src/features/home/HomePage.tsx`: uses the compact stored avatar and makes account information the profile link.
- `src/features/profile/ProfilePage.tsx`: removes the header/eyebrow and adds avatar selection plus adjacent logout.
- `src/features/profile/profileAvatarStorage.ts`: validates, reads, and stores per-user browser-local avatar images.
- `src/i18n/resources.ts`: adds bilingual avatar action and validation text.
- `src/styles.css`: balances navigation/search/avatar sizing and styles profile upload/logout controls.
- `tests/foundation.test.mjs`: verifies the revised structure, persistence helper, localization, and final sizing tokens.
- `AGENT_FEATURE_LOG.md`: records this ticket.

### API, database, permissions, and SnapStart

- No API, database, migration, backend permission, secret, or environment-variable changes.
- The avatar is browser-local because no backend profile-image endpoint currently exists; it is not synchronized across devices.
- Avatar editing is exposed only on the signed-in user's own profile; existing backend authorization remains authoritative.
- No effect on AWS Lambda SnapStart compatibility because this is a frontend-only change and browser APIs run only in the client.

### Verification

- `[passed] npm.cmd test` - 45 tests passed.
- `[passed] npm.cmd run build` - strict TypeScript checks and Vite production build succeeded.
- `[passed] git diff --check`.
- `[not run] live browser visual inspection` - the in-app browser runtime could not start because of the Windows sandbox lock failure.

### Deployment

- Deploy `inkfig-user-FE` through the existing frontend workflow.
- No migrations, secrets, configuration changes, or backend deployment are required.

### Git

- Branch: `feature/profile-avatar-controls`
- Commit, rebase, push, merge, and main push: pending final synchronization.

## 2026-10-07 - Position owner controls below artwork

### Request

Place the three-dot control used to edit or delete an owned work at the bottom-right of the artwork card, matching the supplied reference image.

### Changes

- Moved the owner-only three-dot menu from the image overlay into a compact footer below the artwork.
- Anchored the control to the physical bottom-right in both LTR and RTL layouts and made its action menu open upward so it remains associated with the card.
- Added light- and dark-theme styling while preserving the existing edit/delete behavior, authorization rules, image rendering, and non-owner cards.

### Repositories

- `inkfig-user-FE`: repositioned and restyled the existing owner work menu and updated its frontend tests.

### Files

- `src/features/profile/ProfilePage.tsx`: moved the owner menu outside the image container and marked manageable cards for footer styling.
- `src/styles.css`: added the bottom action footer, bottom-right menu placement, upward popup, and dark-theme presentation.
- `tests/foundation.test.mjs`: verifies the new manageable-card markup and menu placement.
- `AGENT_FEATURE_LOG.md`: recorded this completed ticket.

### API

No API changes.

### Database

No migration required.

### Permissions and scope

- The control remains limited to the signed-in owner where the existing `works.upload` permission and ownership checks allow management.
- Edit and delete authorization continues to be validated by the backend; this change does not broaden access or scope.

### Frontend

- The owner menu is displayed in a white or themed footer below owned artwork cards on the profile Posts section.
- The three-dot button stays at the physical bottom-right and its localized Edit/Delete popup opens above it.
- Existing responsive masonry layout, RTL/LTR support, dark mode, image resolution behavior, and confirmation/error workflows remain unchanged.

### Verification

- `[passed] npm.cmd test - 48 tests passed`
- `[passed] npm.cmd run build - TypeScript checks and Vite production build succeeded`
- `[passed] git diff --check`
- `[not run] deployed browser verification - deployment occurs through the GitHub workflow after push`

### Deployment

- Deploy `inkfig-user-FE` through its existing GitHub Actions workflow.
- No migrations or environment-variable changes are required.

### Git

- Branch: `main`
- Commit: `e366b1e`
- Push: `successful`

### Notes

The menu uses a physical right-edge position intentionally to match the supplied visual reference in both language directions.

## 2026-10-07 - Add account-scoped artwork search to the home bar

### Request

Open a Facebook-style live account list below the search bar whenever `@` is typed, require explicit account selection, search that user's matching works, and show all of that user's works when the selected `@account` has no artwork description.

### Changes

- Added a 250 ms debounced live account picker with prefix/partial-name results.
- Added mouse, touch, Arrow Up, Arrow Down, Enter, Escape, outside-click, loading, empty, light/dark, responsive, Arabic, English, RTL, and LTR behavior.
- Stores the selected immutable `user_id` separately from visible text; manually typed account names never create an owner filter.
- Invalidates the selected account if its inserted mention is removed or edited.
- Uses chronological owner-filtered feed results for an account-only query and ranked owner-filtered semantic results when artwork words remain.
- Preserved cards, image rendering, category filters, pagination, likes, saves, and account navigation.

### Repositories

- `inkfig-user-FE`: live account picker and owner-aware feed/search requests.
- `inkfig-user-system`: active verified account discovery endpoint and search index.
- `inkfig-main-system`: owner-aware public feed and semantic search.

### Files

- `src/features/home/HomePage.tsx`: implements account suggestions, explicit selection, query parsing, owner-scoped loading, and pagination.
- `src/features/profile/profileApi.ts`: adds the minimal account-search client.
- `src/features/works/worksApi.ts`: sends optional `owner_user_id` for normal and semantic feeds.
- `src/i18n/resources.ts`: adds English and Arabic account-search states.
- `src/styles.css`: adds responsive themed dropdown presentation.
- `tests/foundation.test.mjs`: verifies the account picker and owner-filter integration.

### API

- `GET /api/v1/profiles/search`: consumed with `query` and `limit=8` for live active-account suggestions.
- `GET /api/v1/works`: sends optional `owner_user_id` when only a selected account is searched.
- `GET /api/v1/works/search`: sends `query` plus optional `owner_user_id` for artwork text scoped to the selected account.

### Database

- Migration: `20261007_012_add_profile_name_search_index.sql` in `inkfig-user-system`
- The migration adds the partial trigram name-search index and has already been applied to Supabase. No frontend-local database change exists.

### Permissions and scope

- Account suggestions, public feed, and public semantic search require no authenticated permission and expose only active verified accounts and published works from active owners.
- Likes and saves retain their existing authenticated permissions.
- The selected backend owner ID, not visible account text, defines scope; backend services validate all authorization and visibility rules.

### Frontend

- The dropdown is anchored below the search bar and shows a fallback initial plus full name.
- Typing `@` alone displays guidance; typing one or more characters performs live search.
- A selected account with no remaining artwork words lists all of that account's public works.
- A selected account plus artwork words returns that account's works ordered by semantic rank.
- Loading, empty, unavailable, pagination, mobile, keyboard, RTL/LTR, and theme states are handled.

### Verification

- `[passed] npm.cmd test - 45 passed`
- `[passed] npm.cmd run build - TypeScript and Vite production build succeeded`
- `[passed] git diff --check`
- `[not run] live deployed browser verification - deployment workflows run after GitHub push`

### Deployment

- Deploy `inkfig-user-FE` after both backend services.
- Run the user-backend migration before deployment; it has already been applied.
- No environment-variable or configuration changes are required.

### Git

- Branch: `main`
- Commit: `41244bf`
- Push: `successful`

### Notes

Account avatars remain initials in suggestions because current profile pictures are browser-local and cannot be safely retrieved for other users.

## 2026-10-07 - Connect avatars to backend storage and signup

### Request

Replace browser-local profile pictures with backend persistence, make profile-picture selection optional during signup, and use the first letter of the user's name when no picture is selected.

### Changes

- Replaced localStorage avatar data with a signed-upload client that sends files directly to Supabase and asks the backend to verify/persist the completed object.
- Added an optional bilingual profile-picture field to signup with JPEG/PNG/WebP and 2 MB validation.
- Carries the uploaded object path through email verification so the backend claims it only for the verified pending account.
- Uses backend `avatar_url` values on the profile page, home avatar, and account identity.
- Preserves the user's first initial as the default whenever `avatar_url` is null.
- Preserved existing hover/focus editing, responsive behavior, navigation sizing, profile logout, localization, and themes.

### Repositories

- `inkfig-user-FE`: signup, verification, upload client, profile/home rendering, localization, tests, and this log.
- `inkfig-user-system`: signed upload, verification, persistence, storage, schema, and authorization.
- `inkfig-main-system`: no changes required.

### API, database, permissions, and SnapStart

- Consumes the new authenticated prepare/complete profile-avatar endpoints and optional signup/verification avatar fields.
- Database migration `20261007_012_add_profile_avatars.sql` is owned by `inkfig-user-system`.
- The browser never receives the Supabase service-role key; it receives only a short-lived object-specific signed upload URL.
- No frontend SnapStart impact; backend network clients remain request-scoped.

### Verification

- `[passed] npm.cmd test` - 46 tests passed.
- `[passed] npm.cmd run build` - strict TypeScript checks and Vite production build succeeded.
- `[passed] git diff --check`.

### Deployment

- Run the user-system migration and deploy `inkfig-user-system` before `inkfig-user-FE`.
- Configure the new backend Supabase parameters; no frontend environment-variable changes are required.

### Git

- Branch: `feature/profile-avatar-upload`
- Commit, rebase, push, merge, and main push: pending final synchronization.

## 2026-10-07 - Slightly reduce the desktop navigation rail

### Request

Make the navigation bar and its buttons slightly smaller while keeping the logo at its current size.

### Changes

- Reduced the desktop navigation rail from 96 pixels to 90 pixels.
- Reduced desktop navigation controls from 52 pixels to 48 pixels and their icons from 26 pixels to 24 pixels.
- Preserved the existing 64-pixel logo container and 52-pixel logo image.
- Tightened the navigation spacing proportionally without changing mobile navigation or header sizing.

### Repositories

- `inkfig-user-FE`: desktop navigation sizing, regression coverage, and this log.
- `inkfig-user-system`: no changes required.
- `inkfig-main-system`: no changes required.

### Files

- `src/styles.css`: adjusts only the desktop navigation sizing overrides.
- `tests/foundation.test.mjs`: verifies the smaller rail and unchanged logo size.
- `AGENT_FEATURE_LOG.md`: records this ticket.

### API, database, permissions, and SnapStart

- No API, database, migration, permission, secret, or environment-variable changes.
- No effect on AWS Lambda SnapStart compatibility because this is a frontend-only presentation change.

### Verification

- `[passed] npm.cmd test` - 46 tests passed.
- `[passed] npm.cmd run build` - strict TypeScript checks and the Vite production build succeeded.
- `[passed] git diff --check`

### Deployment

- Deploy `inkfig-user-FE` through the existing frontend workflow.
- No migrations or backend deployment are required.

### Git

- Branch: `fix/smaller-navigation-rail`
- Commit, rebase, push, merge, and main push: pending final synchronization.
## 2026-10-07 - Add themed account-discovery side panel

### Request

Add the supplied user icon to the navigation bar, open an adjacent account-only side panel on click, search names live without `@`, and paginate every backend result set.

### Changes

- Added the supplied `user-avatar.png` silhouette to the shared navigation rail.
- Renders the bitmap as a `currentColor` CSS mask so it matches existing navigation icon sizing, hover, active, light, dark, desktop, and mobile states.
- Added an adjacent side panel with a dedicated name search bar and 250 ms live-search debounce from the first character.
- Added real profile avatars with initial fallbacks, profile navigation, loading, empty, error, close, outside-backdrop, RTL/LTR, English/Arabic, and responsive states.
- Added cursor-based Load more behavior with client-side duplicate protection.
- Left the existing home `@` account selector and artwork search behavior unchanged.

### Repositories

- `inkfig-user-FE`: shared navigation control, responsive panel, API client pagination, localization, asset, styles, and tests.
- `inkfig-user-system`: paginated privacy-safe account discovery.

### Files

- `src/assets/user-avatar.png`: supplied navigation icon source.
- `src/features/navigation/AppSidebar.tsx`: adds the icon, panel, debounced live search, pagination, profile links, and states.
- `src/features/profile/profileApi.ts`: adds paginated account-search requests while preserving the eight-result `@` helper.
- `src/i18n/resources.ts`: adds English and Arabic panel labels and states.
- `src/styles.css`: themes the uploaded icon as a mask and adds desktop/mobile/RTL panel presentation.
- `tests/foundation.test.mjs`: verifies the themed icon, live request, cursor request, and panel structure.

### API

- `GET /api/v1/profiles/search`: sends name-only `query`, page `limit`, and optional integer `cursor`; consumes `items` and nullable `next_cursor`. No `@` character is required or inserted by this panel.

### Database

- Migration: `No migration required`
- The existing optimized account-name index is reused. No frontend database, schema, backfill, or rollback change exists.

### Permissions and scope

- No authenticated permission is required for minimal public account discovery.
- All roles and viewers can search only active, verified accounts.
- The user backend enforces visibility and response-field scope; the frontend never receives email, phone, role, or other private account data.

### Frontend

- The shared navbar icon opens and closes the adjacent side panel on every page using `AppSidebar`.
- Desktop panels open beside the left or right RTL rail; mobile panels open above the bottom navigation.
- Search starts after one typed character, resets on query changes, and appends unique results through Load more.
- Loading, empty, failure, pagination failure, avatar fallback, dark/light, RTL/LTR, and responsive behavior are handled.

### Verification

- `[passed] npm.cmd test - 47 passed`
- `[passed] npm.cmd run build - strict TypeScript and Vite production build succeeded`
- `[passed] git diff --check`
- `[not run] live deployed browser verification - deployment workflows run after GitHub push`

### Deployment

- Deploy `inkfig-user-FE` after `inkfig-user-system`.
- No migrations or environment-variable changes are required.

### Git

- Branch: `main`
- Commit: `890608e`
- Push: `successful`

### Notes

The uploaded raster is used only as an alpha mask; its visible color always follows the established navbar theme.
## 2026-10-07 - Add owner post controls and refine profile hierarchy

### Request

Add edit/delete controls for a user's own posts, keep uploaded images immutable, and refine profile logout, name, statistics, and tab sizing.

### Changes

- Added an owner-only three-dot menu to profile post cards with Edit and Delete actions.
- Added a responsive bilingual editor for title, description, category, and links that displays but never accepts replacement of the uploaded image.
- Added permanent-deletion confirmation and removes deleted works from posts, likes, saves, and any open detail view.
- Moved logout to the outer right/reading-end of the profile summary above the statistics area.
- Reduced the username size and enlarged follower, following, likes, Posts, Saved, and Likes labels for a balanced profile hierarchy.
- Added light/dark, RTL/LTR, responsive, error, loading, and accessibility states.

### Repositories

- `inkfig-user-FE`: owner controls, editor, profile styling, localization, tests, and this log.
- `inkfig-main-system`: authoritative owner mutations and complete deletion.
- `inkfig-user-system`: no changes required.

### API, database, permissions, and SnapStart

- Consumes `PATCH /api/v1/works/{work_id}` and `DELETE /api/v1/works/{work_id}`.
- Controls appear only on the signed-in owner's Posts tab with `works.upload`; the backend remains authoritative.
- No frontend database, migration, secret, environment-variable, or SnapStart change.

### Verification

- `[passed] npm.cmd test` - 48 tests passed.
- `[passed] npm.cmd run build` - strict TypeScript checks and the Vite production build succeeded.
- `[passed] git diff --check`

### Deployment

- Deploy `inkfig-main-system` before `inkfig-user-FE`.
- No migrations or configuration changes are required.

### Git

- Branch: `feature/owner-work-management`
- Commit, rebase, push, merge, and main push: pending final synchronization.

## 2026-10-07 - Refine owner menu button

### Request

Remove the visible frame around the artwork three-dot control and make the control slightly smaller.

### Changes

- Removed the border, background fill, and shadow from the three-dot trigger.
- Reduced the trigger to 28 by 28 pixels and its icon to 19 pixels.
- Preserved the bottom-right placement and existing edit/delete behavior.

### Repositories

- `inkfig-user-FE`: refined the owner-menu trigger styling and regression coverage.

### Files

- `src/features/profile/ProfilePage.tsx`: reduced the three-dot icon size.
- `src/styles.css`: removed the trigger frame and reduced its dimensions.
- `tests/foundation.test.mjs`: verifies the frameless compact control.
- `AGENT_FEATURE_LOG.md`: recorded this completed refinement.

### API

No API changes.

### Database

No migration required.

### Permissions and scope

- The control remains available only for manageable works owned by the signed-in user.
- Backend ownership and permission validation remain unchanged and authoritative.

### Frontend

- The bottom-right three-dot control is now frameless and slightly smaller in both themes and language directions.
- Edit/delete actions, popup placement, responsiveness, and error handling remain unchanged.

### Verification

- `[passed] npm.cmd test - 48 tests passed`
- `[passed] npm.cmd run build - TypeScript checks and Vite production build succeeded`
- `[passed] git diff --check`

### Deployment

- Deploy `inkfig-user-FE` through its existing GitHub Actions workflow.
- No migrations or environment-variable changes are required.

### Git

- Branch: `main`
- Commit: `316f817`
- Push: `successful`

### Notes

None

## 2026-10-07 - Build the system-administrator workspace

### Request

Build dedicated frontend interfaces for the system administrator according to the account's backend permissions, and keep those interfaces hidden from every other role.

### Changes

- Replaced the minimal administration screen with a complete user-management workspace.
- Added account totals for all, active, suspended, and elevated administrator accounts.
- Added live name/email search, role and status filters, result counts, and ten-account client-side pagination.
- Added localized role selectors and activate/suspend actions connected to the existing administration API.
- Added confirmation dialogs, success feedback, retryable errors, loading skeletons, empty states, and refresh behavior.
- Prevented self-role and self-status changes in the UI while preserving backend authorization as authoritative.
- Added an administration navigation icon that appears only for a `system_administrator` session with `users.read`.
- Independently gates role and status controls through `users.role.manage` and `users.status.manage`.
- Added responsive desktop/mobile, RTL/LTR, light/dark, keyboard-focus, and accessible dialog behavior.
- Intentionally left public navigation and every non-system-administrator interface unchanged.

### Repositories

- `inkfig-user-FE`: system-administrator navigation, workspace, localization, responsive styling, tests, and this log.
- `inkfig-user-system`: no changes; existing protected administration endpoints are reused.
- `inkfig-main-system`: no changes required.

### Files

- `src/features/admin/AdminUsersPage.tsx`: implements the permission-driven user administration workspace and workflows.
- `src/features/navigation/AppSidebar.tsx`: conditionally exposes the administration destination only to the system administrator.
- `src/i18n/resources.ts`: adds complete English and Arabic administration translations.
- `src/styles.css`: adds polished responsive, themed, RTL-aware administration presentation.
- `tests/foundation.test.mjs`: verifies role visibility, permission gates, API usage, pagination, dialogs, themes, and localization.
- `AGENT_FEATURE_LOG.md`: records this completed ticket.

### API

- `GET /api/v1/admin/users`: loads the protected user directory.
- `PATCH /api/v1/admin/users/{user_id}/role`: changes a selected user's role after confirmation; requires `users.role.manage` and backend hierarchy validation.
- `PATCH /api/v1/admin/users/{user_id}/status`: activates or suspends a selected account after confirmation; requires `users.status.manage` and backend hierarchy validation.
- No request or response contracts changed.

### Database

No migration required.

### Permissions and scope

- The navigation entry and page require both role `system_administrator` and permission `users.read`.
- Role controls require `users.role.manage`; account-status controls require `users.status.manage`.
- The current administrator cannot change their own role or status through the UI.
- Backend permission, role hierarchy, target scope, and self-management checks remain authoritative for every mutation.

### Frontend

- Route `/:language/admin/users` now provides the full administration workspace.
- The shared navigation rail conditionally displays a shield icon only for eligible system-administrator sessions.
- The directory includes statistics, search, filters, pagination, localized role/status labels, confirmation dialogs, and mutation feedback.
- Loading, empty, success, failure, retry, disabled, responsive mobile, dark/light, and RTL/LTR states are handled.

### Verification

- `[passed] npm.cmd test - 49 tests passed`
- `[passed] npm.cmd run build - strict TypeScript checks and Vite production build succeeded`
- `[passed] git diff --check`
- `[not run] authenticated production browser verification - deployment runs through the GitHub workflow after push`

### Deployment

- Deploy `inkfig-user-FE` through its existing GitHub Actions Cloudflare workflow.
- No backend deployment, migration, environment-variable, or configuration change is required.

### Git

- Branch: `main`
- Commit: `ecd0af1`
- Push: `successful`

### Notes

Pagination is currently performed over the protected user collection returned by the existing backend endpoint; server-side pagination can be introduced when the administration dataset requires it.

## 2026-10-07 - Remove owner-control footer surface

### Request

Remove the marked rounded surface around and below owned artwork while giving the three-dot control a visible hover response.

### Changes

- Removed the manageable card's visible background, outline-like shadow, and altered lower image corners.
- Reduced the reserved control spacing while retaining the three-dot control below the image at the bottom-right.
- Added a subtle olive background and one-pixel ring on hover, keyboard focus, and while the action menu is open.
- Added matching dark-theme interaction styling.

### Repositories

- `inkfig-user-FE`: refined the owned artwork card and menu interaction styling.

### Files

- `src/styles.css`: removes the footer surface and adds hover/focus/open feedback.
- `tests/foundation.test.mjs`: verifies the transparent container and interaction ring.
- `AGENT_FEATURE_LOG.md`: recorded this completed refinement.

### API

No API changes.

### Database

No migration required.

### Permissions and scope

- The control remains restricted to manageable works owned by the signed-in user.
- Backend authorization remains unchanged and authoritative.

### Frontend

- Owned artwork no longer has a visible rounded container beneath or around its image.
- The three-dot control visibly responds to pointer hover and keyboard focus and remains highlighted while open.
- Existing menu actions, positioning, themes, RTL/LTR behavior, responsiveness, and errors remain unchanged.

### Verification

- `[passed] npm.cmd test - 48 tests passed`
- `[passed] npm.cmd run build - TypeScript checks and Vite production build succeeded`
- `[passed] git diff --check`

### Deployment

- Deploy `inkfig-user-FE` through its existing GitHub Actions workflow.
- No migrations or environment-variable changes are required.

### Git

- Branch: `main`
- Commit: `71c0271`
- Push: `successful`

### Notes

None

## 2026-10-07 - Add administrator work deletion controls

### Request

Give system administrators and administrators a UI for deleting any work and require them to write the deletion reason.

### Changes

- Added a Delete control to an opened artwork only when the authenticated session has `works.delete_any`.
- Added a confirmation dialog with a required 10–1000 character reason, validation, loading state, and API error handling.
- Removes a successfully deleted work from home and profile collections without requiring a reload.
- Added matching English and Arabic localization, dark-theme styling, and mobile-responsive dialog layout.
- Left owner controls and non-administrator artwork views unchanged.

### Repositories

- `inkfig-user-FE`: implemented the administrative UI and request helper.
- `inkfig-main-system`: provides the protected, audited deletion endpoint.
- `inkfig-user-system`: provides the administrator permission claim.

### Files

- `src/features/works/worksApi.ts`: added the moderation delete request.
- `src/features/home/ArtworkDetailModal.tsx`: added the permission-gated action and reason dialog.
- `src/features/home/HomePage.tsx`: wired deletion and local feed removal.
- `src/features/profile/ProfilePage.tsx`: wired deletion and local profile-list removal.
- `src/i18n/resources.ts`: added English and Arabic moderation text.
- `src/styles.css`: added responsive themed styles.
- `tests/foundation.test.mjs`: added structural coverage for permission, API, validation, styling, and translations.

### API

- `DELETE /api/v1/works/{work_id}/moderation`: sends `{ "reason": string }`; handles backend validation, authorization, missing-work, and storage errors through the shared request client.

### Database

- Migration: `20261007_011_create_work_deletion_audits.sql` in `inkfig-main-system`.
- Permission migration: `20261007_014_add_work_moderation_permission.sql` in `inkfig-user-system`.

### Permissions and scope

- Required permission: `works.delete_any`.
- The control appears only for `admin` and `system_administrator` sessions containing that permission.
- The backend remains authoritative and validates permission for every deletion request.

### Frontend

- Updated the existing artwork detail modal used by home and profile routes.
- Included localized validation, confirmation, loading, success-state removal, API errors, dark mode, and narrow-screen behavior.

### Verification

- `[passed] npm test` — 50 tests passed.
- `[passed] npm run build` — TypeScript and Vite production build completed.
- `[passed] git diff --check`

### Deployment

- Deploy `inkfig-user-FE` after both backend deployments and migrations.
- No frontend environment-variable changes.

### Git

- Branch: `main`
- Commit: `2e2b9aa`
- Push: `successful`

### Notes

Administrators with an existing session must sign out and sign in again to load the newly assigned permission into the frontend session.

## 2026-10-08 - Add smoothly animated account and notification panels

### Request

Open Find Accounts and Notifications as smooth sidebar sliders instead of navigating Notifications to a separate page.

### Changes

- Added a navigation-rail Notifications button that opens an adjacent panel without changing routes.
- Added smooth directional entrance motion to both the existing account finder and the new notification panel.
- Mirrors horizontal motion for Arabic and uses bottom-sheet motion above the mobile navigation.
- Ensures opening either panel closes the other and supports backdrop, close-button, Escape, and navigation dismissal.
- Added a localized empty notification state ready for notification data in a future ticket.
- Honors reduced-motion preferences and preserves existing account search, pagination, themes, and responsive behavior.

### Repositories

- `inkfig-user-FE`: sidebar interactions, notification panel, animation, localization, tests, and this log.
- `inkfig-user-system`: no changes required.
- `inkfig-main-system`: no changes required.

### API, database, permissions, and SnapStart

- No API, database, migration, permission, secret, or environment-variable changes.
- Notifications remain an empty frontend template; no notification backend contract was invented.
- No SnapStart impact because this is a frontend-only interaction change.

### Verification

- `[passed] npm.cmd test` - 51 tests passed.
- `[passed] npm.cmd run build` - strict TypeScript checks and the Vite production build succeeded.
- `[passed] git diff --check`
- `[not run] live browser interaction` - the in-app browser could not attach because the Windows sandbox helper failed during startup.

### Deployment

- Deploy `inkfig-user-FE` through the existing Cloudflare workflow.
- No backend deployment or migration is required.

### Git

- Branch: `feature/sidebar-sliding-panels`
- Commit, rebase, push, merge, and main push: pending final synchronization.

## 2026-10-08 - Complete notifications and navigation hover refinement

### Request

Build the notification feed and counter, animate panel closing, refine navigation tooltips and hover scaling, rename Find Users, and lighten the search hover across devices.

### Changes

- Added server-backed notifications with unread badge, list, read state, 30-second/focus refresh, actor avatars, localized event messages, and timestamps.
- Added smooth reversed close animations for account and notification panels across desktop, mobile, LTR, RTL, and reduced-motion modes.
- Enlarges the logo and profile avatar on hover, adds faster soft-corner icon tooltips, darkens Find Users, and lightens search hover.
- Preserves responsive sizing and caps the badge at 99+.

### API and database

- Consumes `GET /api/v1/notifications` and `PUT /api/v1/notifications/read`.
- No frontend migration; depends on user-system migration `20261008_015_create_notifications.sql`.

### Verification

- `[passed] npm.cmd test` - 52 tests passed.
- `[passed] npm.cmd run build` - TypeScript and Vite production build succeeded.
- `[passed] git diff --check`

### Deployment and Git

- Deploy after both backends, in user-system → main-system → frontend order.
- Branch: `feature/full-notifications`; commit/push pending final synchronization.

## 2026-10-08 - Disable automatic notification refresh

### Request

Stop recurring frontend notification refreshes and the focus-triggered refresh behavior.

### Changes

- Removed the 30-second notification polling interval.
- Removed notification refresh when the browser window regains focus.
- Preserved one initial notification load for the signed-in session and an explicit load when the notification panel opens.
- Preserved unread badges, mark-as-read behavior, persistent backend storage, responsive presentation, and authorization.

### Repositories

- `inkfig-user-FE`: changed notification-loading triggers and regression coverage.
- `inkfig-user-system`: no change required.
- `inkfig-main-system`: no change required.

### Files

- `src/features/navigation/AppSidebar.tsx`: removes interval and focus-based notification requests.
- `tests/foundation.test.mjs`: prevents recurring or focus-triggered notification refresh from returning.
- `AGENT_FEATURE_LOG.md`: records this ticket.

### API

No API contract changes. The frontend continues using `GET /api/v1/notifications` and `PUT /api/v1/notifications/read` only at explicit loading points.

### Database

No migration required.

### Permissions and scope

- Authentication and `profile.read_own` backend enforcement are unchanged.
- Users continue to receive only their own notification feed.

### Frontend

- Notifications load once when a signed-in session starts and whenever the user opens the notification panel.
- The frontend no longer makes background notification requests every 30 seconds or on browser focus.

### Verification

- `[passed] npm.cmd test` - 52 tests passed.
- `[passed] npm.cmd run build` - strict TypeScript and Vite production build succeeded.
- `[passed] git diff --check`

### Deployment

- Deploy `inkfig-user-FE` through its existing Cloudflare workflow.
- No backend, migration, secret, or environment-variable changes are required.

### Git

- Branch: `fix/disable-notification-auto-refresh`
- Commit: included in this focused frontend commit.
- Push: pending final synchronization.

### Notes

The initial session request remains necessary to display an unread badge without requiring the user to open the panel first.

## 2026-10-08 - Receive live notifications

### Request

Show new notifications without refreshing or reopening InkFig.

### Changes

- Requests a short-lived WebSocket ticket, connects to AWS, refreshes the REST feed on notification invalidations, and reconnects with capped exponential backoff.
- Keeps the existing initial and panel-open loads as recovery paths.

### Repositories

- `inkfig-user-FE`: live connection and refresh behavior.

### Files

- `src/features/notifications/notificationApi.ts`: ticket API contract.
- `src/features/navigation/AppSidebar.tsx`: connection lifecycle and live refresh.
- `src/api/httpClient.ts`: permits notification requests to refresh expired sessions.
- `tests/foundation.test.mjs`: realtime regression coverage.

### API

- `POST /api/v1/notifications/socket-ticket`: obtains connection credentials.
- Receives `notifications.changed` over WSS and reloads `GET /api/v1/notifications`.

### Database

No frontend migration required.

### Permissions and scope

- Available only to authenticated sessions; backend ticket and feed authorization remain authoritative.

### Frontend

- Bell count and feed update live; reconnect delay grows to a maximum of 30 seconds.

### Verification

- `[passed] npm test` — 53 tests passed.
- `[passed] npm run build`
- `[passed] git diff --check`

### Deployment

- Deploy after both backends. No frontend environment variable is required because the backend returns the WebSocket URL.

### Git

- Branch: `main`
- Commit: `1b1e3ee`
- Push: `successful`

### Notes

None

## 2026-10-09 - Link like notifications to artwork cards

### Request

Show which artwork was liked, open that artwork card from the notification, and open the actor profile when their avatar is clicked.

### Changes

- Displays the related artwork title for like notifications.
- Separates avatar navigation from notification-content navigation.
- Opens actor avatars on their public profile.
- Opens like notification content on the exact artwork card through a shareable `work` query parameter.
- Fetches an artwork directly when it is not present in the current paginated home feed.
- Removes invalid or stale artwork query parameters safely.
- Intentionally leaves follow navigation, notification read state, WebSocket refresh behavior, and historical save rendering unchanged.

### Repositories

- `inkfig-user-FE`: implements notification presentation and deep-link modal behavior.
- `inkfig-user-system`: supplies related artwork titles.
- `inkfig-main-system`: supplies exact published artwork lookup.

### Files

- `src/features/notifications/notificationApi.ts`: adds nullable artwork title typing.
- `src/features/navigation/AppSidebar.tsx`: renders artwork context and separate avatar/content links.
- `src/features/works/worksApi.ts`: adds exact artwork retrieval.
- `src/features/home/HomePage.tsx`: resolves the artwork query parameter and opens the detail modal.
- `src/styles.css`: styles split notification links and truncated artwork titles in both themes.
- `tests/foundation.test.mjs`: verifies notification and deep-link wiring.

### API

- Consumes `GET /api/v1/notifications` with the new nullable `work_title` response field.
- Consumes `GET /api/v1/works/{work_id}` to retrieve the exact published artwork.

### Database

No migration required.

### Permissions and scope

- Notification data remains available only to the authenticated recipient.
- Actor profiles and published artwork retain their existing public visibility.
- Like/save controls inside the opened card remain permission-gated.
- Backend services validate notification scope and artwork visibility.

### Frontend

- Like notification text includes the artwork title.
- Clicking the notification avatar opens `/:language/profile/:actorUserId`.
- Clicking like notification content opens `/:language?work=:workId` and displays `ArtworkDetailModal`.
- Deleted or inaccessible artwork links are removed without leaving a broken modal.
- Existing responsive notification-panel behavior, RTL/LTR behavior, loading state, empty state, and dark theme remain supported.

### Verification

- `[passed] npm test` — 54 passed
- `[passed] npm run build`
- `[passed] git diff --check`

### Deployment

- Deploy `inkfig-user-FE` after both backend deployments.
- No migrations are required before deployment.
- No environment-variable or configuration changes.

### Git

- Branch: `main`
- Commit: `3c6b618`
- Push: `successful`

### Notes

The artwork URL is shareable and does not depend on the artwork being present in the first feed page.

## 2026-10-09 - Show live notification toast

### Request

Display a small notification rectangle at the physical bottom-left when an online user receives a WebSocket notification, and hide it after two minutes.

### Changes

- Added a compact live notification toast triggered only by WebSocket notification invalidations.
- Shows the actor avatar, action, and related artwork title when available.
- Automatically dismisses the toast after 120 seconds; a newer notification replaces it and restarts the timer.
- Added manual dismissal and preserved profile/artwork navigation from the toast.
- Intentionally left the existing notification panel, database persistence, read state, backend APIs, and WebSocket protocol unchanged.

### Repositories

- `inkfig-user-FE`: adds the live notification toast UI and behavior.

### Files

- `src/features/navigation/AppSidebar.tsx`: detects newly fetched live notifications and manages toast state and timeout.
- `src/styles.css`: adds responsive bottom-left toast styling, animation, dark theme, and reduced-motion behavior.
- `tests/foundation.test.mjs`: verifies live-only triggering, placement, accessibility, and two-minute duration.

### API

No API changes. The frontend continues consuming the existing notification feed and WebSocket invalidation event.

### Database

No migration required.

### Permissions and scope

- Only authenticated users with an active WebSocket connection can receive the live toast.
- Notification feed scope remains restricted to the authenticated recipient and is validated by the backend.
- Existing artwork and profile permissions remain unchanged.

### Frontend

- Adds an accessible `aria-live` toast at the physical bottom-left on desktop.
- Places the toast above mobile navigation on small screens.
- Supports light/dark themes, RTL/LTR layouts, manual close, reduced motion, profile navigation, and artwork deep links.
- Existing notifications loaded on initial page entry do not trigger a toast.

### Verification

- `[passed] npm test` — 55 passed
- `[passed] npm run build`
- `[passed] git diff --check`

### Deployment

- Deploy `inkfig-user-FE`.
- No migrations are required before deployment.
- No environment-variable or configuration changes.

### Git

- Branch: `main`
- Commit: `73757ab`
- Push: `successful`

### Notes

Only the frontend presentation changed; notification persistence and delivery semantics remain unchanged.

## 2026-10-09 - Shorten live notification duration

### Request

Make the bottom-left live notification disappear after one minute and clarify behavior when multiple notifications arrive together.

### Changes

- Reduced the live notification auto-dismiss timeout from 120 seconds to 60 seconds.
- Preserved the existing newest-notification behavior: a newer event replaces the visible toast and restarts its timer.
- Intentionally left notification persistence, panel history, WebSocket delivery, navigation, and styling unchanged.

### Repositories

- `inkfig-user-FE`: updates the live toast duration and its regression test.

### Files

- `src/features/navigation/AppSidebar.tsx`: changes the live toast timeout to 60 seconds.
- `tests/foundation.test.mjs`: verifies the one-minute timeout.

### API

No API changes.

### Database

No migration required.

### Permissions and scope

- Existing authenticated notification-recipient scope is unchanged.
- Authorization continues to be validated by the backend.

### Frontend

- The active live notification toast now disappears after one minute.
- When multiple notifications arrive, the newest replaces the visible toast; all notifications remain available in the notification panel.

### Verification

- `[passed] npm test` — 55 passed
- `[passed] npm run build`
- `[passed] git diff --check`

### Deployment

- Deploy `inkfig-user-FE`.
- No migrations are required before deployment.
- No environment-variable or configuration changes.

### Git

- Branch: `main`
- Commit: `35ab373`
- Push: `successful`

### Notes

A stacked or queued toast presentation can be added later without changing stored notification history.

## 2026-10-09 - Stack the newest five live notifications

### Request

Allow multiple live notification popups, display no more than the newest five, remove the oldest when a sixth arrives, and keep notifications unread until the notification panel is opened.

### Changes

- Replaced the single live toast with a FIFO stack capped at five notification items.
- Detects every newly fetched notification after a WebSocket invalidation, including several events discovered in one refresh.
- Removes the oldest visible item when the five-item limit is exceeded.
- Gives each toast its own one-minute expiration timer and manual dismissal behavior.
- Preserved unread state when toasts appear or are dismissed.
- Intentionally left database persistence, backend APIs, WebSocket messages, notification-panel behavior, and navigation targets unchanged.

### Repositories

- `inkfig-user-FE`: adds the capped live-notification stack.

### Files

- `src/features/navigation/AppSidebar.tsx`: tracks known notification IDs, manages a five-item FIFO stack, and manages per-item timers.
- `src/styles.css`: lays out responsive stacked notifications at the physical bottom-left.
- `tests/foundation.test.mjs`: verifies the five-item limit, live detection, one-minute timeout, and stack placement.

### API

No API changes. The existing notification feed and WebSocket invalidation event are reused.

### Database

No migration required.

### Permissions and scope

- Only notifications returned for the authenticated recipient can enter the live stack.
- Toast display does not modify notification read state.
- Backend notification scope and authorization remain unchanged and backend-validated.

### Frontend

- Shows up to five compact notification rectangles at the physical bottom-left.
- New notifications are appended; when a sixth arrives, the oldest visible notification is removed.
- Each notification disappears one minute after arrival or immediately when dismissed or followed.
- Notifications become read only through the existing notification-panel open flow.
- Responsive mobile placement, light/dark themes, RTL/LTR support, reduced motion, profile links, and artwork links remain supported.

### Verification

- `[passed] npm test` — 55 passed
- `[passed] npm run build`
- `[passed] git diff --check`

### Deployment

- Deploy `inkfig-user-FE`.
- No migrations are required before deployment.
- No environment-variable or configuration changes.

### Git

- Branch: `main`
- Commit: `b53de54`
- Push: `successful`

### Notes

The stack is presentation-only; all notification history remains available from the backend-backed panel even after a toast expires or is evicted.

## 2026-10-09 - Add profile picture removal controls

### Request

Let profile owners either replace their current profile picture or remove it completely and return to the no-picture state.

### Changes

- Added separate Change and Remove actions to the editable profile avatar.
- Shows Remove only when the profile currently has an image.
- Added confirmation, busy-state protection, localized failure messaging, and immediate initials fallback after successful removal.
- Preserved existing image validation and replacement behavior.
- Intentionally left other users' profiles, signup avatar selection, account data, and profile navigation unchanged.

### Repositories

- `inkfig-user-FE`: adds profile-avatar removal API usage and responsive controls.
- `inkfig-user-system`: provides authenticated removal and storage cleanup.

### Files

- `src/features/profile/profileAvatarUpload.ts`: calls the profile-avatar DELETE endpoint.
- `src/features/profile/ProfilePage.tsx`: adds owner-only removal workflow and state handling.
- `src/i18n/resources.ts`: adds English and Arabic labels, confirmation, and error text.
- `src/styles.css`: styles responsive Change and Remove controls.
- `tests/foundation.test.mjs`: verifies API and UI wiring.

### API

- Consumes `DELETE /api/v1/profiles/avatar`, which returns 204 after clearing the authenticated user's avatar.

### Database

No migration required.

### Permissions and scope

- Controls appear only on the authenticated user's own profile.
- Requires the existing `profile.read_own` permission.
- The backend validates ownership using the authenticated principal.

### Frontend

- Hovering/focusing the owner avatar exposes Change and Remove controls.
- Mobile layouts keep the actions visible.
- Removing requires confirmation and replaces the image with the existing initials fallback.
- Supports Arabic/English, RTL/LTR, light/dark themes, busy states, and error handling.

### Verification

- `[passed] npm test` — 55 passed
- `[passed] npm run build`
- `[passed] git diff --check`

### Deployment

- Deploy `inkfig-user-FE` after `inkfig-user-system`.
- No migrations are required before deployment.
- No environment-variable or configuration changes.

### Git

- Branch: `main`
- Commit: `997af41`
- Push: `successful`

### Notes

The UI returns immediately to the same no-picture initials state used by accounts that never uploaded an avatar.

## 2026-10-09 - Crop profile pictures before upload

### Request

After selecting a profile picture, let the user choose the visible area through a circular crop frame with drag and zoom controls before saving.

### Changes

- Added an accessible modal crop workflow after profile-image selection.
- Supports pointer/touch dragging, 1×–3× zoom, Escape/cancel behavior, and responsive sizing.
- The circular frame exactly represents the portion used by the final circular avatar.
- Exports a 512×512 JPEG at 90 percent quality and uploads only the cropped result.
- Accepts JPEG, PNG, or WebP source images up to 20 MB while keeping the final backend upload within 2 MB.
- Added dedicated validation and upload error states.
- Intentionally left signup avatar upload, profile-picture removal controls, and backend image validation unchanged.

### Repositories

- `inkfig-user-FE`: adds native client-side cropping and localized UI.
- `inkfig-user-system`: guarantees removed avatar objects are deleted before the database reference is cleared.

### Files

- `src/features/profile/ProfileAvatarCropDialog.tsx`: implements crop positioning, zoom, canvas export, and modal controls.
- `src/features/profile/ProfilePage.tsx`: opens the crop dialog and uploads the cropped file.
- `src/features/profile/profileAvatarUpload.ts`: validates larger local source images separately from final upload limits.
- `src/i18n/resources.ts`: adds English and Arabic crop labels and errors.
- `src/styles.css`: adds responsive crop-frame, modal, mask, controls, and dark-theme styling.
- `tests/foundation.test.mjs`: verifies crop, zoom, output, localization, and styling contracts.

### API

No API changes. The cropped file uses the existing avatar upload preparation and completion endpoints.

### Database

No migration required.

### Permissions and scope

- Crop and upload controls appear only on the authenticated user's own profile.
- Existing `profile.read_own` backend permission and user-scoped object paths remain enforced.
- Backend validation still restricts the final upload to JPEG, PNG, or WebP and at most 2 MB.

### Frontend

- Selecting a valid image opens a centered crop dialog instead of uploading immediately.
- Users drag the image behind a fixed circular frame and adjust zoom from 1× to 3×.
- Save generates and uploads a 512×512 JPEG; Cancel leaves the current avatar unchanged.
- Supports mouse, touch, mobile sizing, keyboard Escape, English/Arabic, RTL/LTR, light/dark themes, busy states, and errors.

### Verification

- `[passed] npm test` — 56 passed
- `[passed] npm run build`
- `[passed] git diff --check`

### Deployment

- Deploy `inkfig-user-FE` after `inkfig-user-system`.
- No migrations are required before deployment.
- No environment-variable or configuration changes.

### Git

- Branch: `main`
- Commit: `befd627`
- Push: `successful`

### Notes

The cropper uses native browser canvas and pointer events, so no additional UI or image-processing dependency was introduced.

## 2026-10-10 - Automatically continue the artwork gallery on scroll

### Request

Load additional gallery artwork automatically as the user scrolls down without requiring a manual Load more click.

### Changes

- Replaced the homepage gallery's normal Load more control with an `IntersectionObserver` sentinel.
- Starts fetching the next cursor page when the sentinel approaches within 600 pixels of the viewport.
- Supports chronological feeds, category filters, account-scoped feeds, and ranked semantic-search results.
- Preserves duplicate protection, cursor ordering, loaded cards, and the localized loading state.
- Stops automatic requests while loading or after an error; a manual button appears only as an explicit retry fallback when a continuation request fails.
- Added a compact theme-aware loading indicator and regression coverage for observer setup, cleanup, and request guards.

### Repositories

- `inkfig-user-FE`: infinite-scroll interaction, presentation, tests, and this log.
- `inkfig-main-system`: no changes; existing cursor pagination is reused.
- `inkfig-user-system`: no changes.

### API, database, permissions, and SnapStart

- Reuses existing `GET /api/v1/works` timestamp cursors and `GET /api/v1/works/search` numeric cursors.
- No API contract, database migration, permission, secret, environment-variable, or backend change is required.
- No AWS Lambda SnapStart impact because this is a browser-only frontend change.

### Verification

- `[passed] npm.cmd test` - 57 tests passed.
- `[passed] npm.cmd run build` - strict TypeScript checks and Vite production build succeeded.
- `[passed] git diff --check`

### Deployment

- Deploy `inkfig-user-FE` through the existing Cloudflare workflow.
- No backend deployment or migration ordering is required.

### Git

- Branch: `feature/gallery-infinite-scroll`
- Commit, rebase, merge, and push: completed after final synchronization.

## 2026-10-10 - Complete pagination for all growing collections

### Request

Ensure pagination is implemented throughout the project.

### Changes

- Added continuation loading to notification history while preserving unread counts and realtime refresh.
- Added paginated follower/following dialogs with duplicate-safe page appending.
- Updated administration loading to consume the backend's bounded page contract across every continuation page while preserving existing statistics, filters, and local page navigation.
- Retained existing pagination for artwork feeds, semantic search, profile posts, likes, saves, and account discovery.
- Added regression coverage for all new cursor transports and UI continuation state.

### Repositories and deployment order

- `inkfig-user-system`: adds missing notification, relationship, and administration cursors.
- `inkfig-user-FE`: consumes the new page contracts.
- `inkfig-main-system`: audited only; all growing work collections were already paginated.
- Deploy `inkfig-user-system` before `inkfig-user-FE`.

### API, database, permissions, and SnapStart

- Consumes cursor-aware notifications, followers, following, and administration endpoints.
- No database migration, permission, secret, or environment-variable changes.
- Frontend changes have no Lambda SnapStart impact.

### Verification

- `[passed] npm.cmd test` - 58 tests passed.
- `[passed] npm.cmd run build` - TypeScript and Vite production build succeeded.
- `[passed] git diff --check`

### Git

- Branch: `feature/complete-list-pagination`
- Commit, rebase, merge, and push: completed after final synchronization.

## 2026-10-10 - Post and user reporting experience

### Request

Let users report posts or accounts using standard reasons or their own explanation, and send those reports to administrators for review and action.

### Changes

- Added a responsive, theme-aware, bilingual reporting dialog with standard safety reasons, optional details, success feedback, and duplicate-report messaging.
- Added report actions to eligible artwork details and other users' profile pages while preventing self-report controls.
- Added a permission-gated reports icon and administrator queue with status filters and bounded continuation loading.
- Administrators can mark reports reviewed, dismiss them, delete a reported post through the existing audited moderation API, or suspend a reported user through the existing account-management API.
- Preserved links to the reported post/account and the report audit trail after an action.

### API, permissions, and SnapStart

- Consumes the new `/api/v1/reports` create, list, and review endpoints.
- Uses `reports.create` and `reports.manage` UI gates; backend authorization remains authoritative.
- Reuses existing `works.delete_any` and `users.status.manage` backend enforcement for destructive actions.
- Browser-only code has no AWS Lambda SnapStart impact.

### Verification

- `[passed] npm.cmd test` - 60 tests passed.
- `[passed] npm.cmd run build` - strict TypeScript checks and Vite production build succeeded.
- `[passed] git diff --check`

### Deployment

- Deploy the `inkfig-user-system` migration and API before `inkfig-user-FE`.
- No frontend environment-variable change is required.

### Git

- Branch: `feature/content-reporting`
- Commit, rebase, merge, and push: completed after final synchronization.

## 2026-10-10 - Refresh administrator reports from WebSocket events

### Request

Allow administrators to receive newly submitted reports live through the existing WebSocket connection.

### Changes

- Recognizes the backend `reports.changed` WebSocket event.
- Dispatches an internal live-reports event without mixing reports into social notifications.
- Automatically reloads the active administrator reports queue using its current status filter.
- Preserved pagination, moderation actions, loading states, and ordinary notification behavior.

### Repositories

- `inkfig-user-FE`: consumes live report invalidations and refreshes the reports page.
- `inkfig-user-system`: emits permission-scoped `reports.changed` events.

### Files

- `src/features/navigation/AppSidebar.tsx`: recognizes and dispatches live report updates.
- `src/features/admin/AdminReportsPage.tsx`: listens for report updates and reloads the current queue.
- `tests/foundation.test.mjs`: verifies the WebSocket event and reports-page listener.

### API

No API changes.

### Database

No migration required.

### Permissions and scope

- The reports page remains restricted to `reports.manage`.
- Only the backend decides which connected roles receive the WebSocket event.
- Backend authorization remains required when the frontend reloads report data.

### Frontend

- Connected admins and system administrators see the report queue refresh automatically when a new report is submitted.
- Existing localization, filters, pagination, loading, empty, and error states remain unchanged.

### Verification

- `[passed] npm.cmd test` — 60 tests passed
- `[passed] npm.cmd run build` — TypeScript checks and Vite production build succeeded
- `[passed] git diff --check`

### Deployment

- Deploy `inkfig-user-FE` and `inkfig-user-system`.
- No migrations or environment-variable changes are required.

### Git

- Branch: `main`
- Commit: `a2d2db4`
- Push: `successful`

### Notes

The frontend receives only an invalidation signal, then loads canonical report data from the permission-protected REST endpoint.

## 2026-10-10 - Keep infinite-scroll batches below prior artwork

### Request

Ensure newly loaded homepage feed artwork appears below the final work from the previous batch instead of visually moving into the top of the gallery.

### Changes

- Preserved the existing cursor-based infinite-scroll requests and duplicate filtering.
- Records each response as a stable visual batch while retaining the shared artwork state used by likes, saves, moderation, and detail views.
- Renders each batch in its own responsive masonry container so CSS column balancing cannot move newly appended cards above earlier results.
- Added regression coverage for batch appending, rendering, and spacing.

### API, database, permissions, and SnapStart

- Reuses the existing paginated works and search APIs without contract changes.
- No migration, permission, secret, environment-variable, or backend change is required.
- Browser-only code has no AWS Lambda SnapStart impact.

### Verification

- `[passed] npm.cmd test` - 60 tests passed.
- `[passed] npm.cmd run build` - strict TypeScript checks and Vite production build succeeded.
- `[passed] git diff --check`

### Deployment

- Deploy `inkfig-user-FE` through the existing frontend workflow.

### Git

- Branch: `fix/gallery-batch-order`
- Commit, rebase, merge, and push: completed after final synchronization.

## 2026-10-10 - Continuous responsive gallery masonry

### Request

Remove the visual gap between infinite-scroll batches and let newly loaded artwork flow continuously with the existing homepage gallery.

### Changes

- Replaced isolated page-level masonry containers with persistent responsive columns.
- Appends every new artwork beneath existing artwork in its assigned column without rebalancing older cards to the top.
- Uses `ResizeObserver` to adapt the column count from one to six based on the actual gallery width.
- Preserves cursor pagination, duplicate filtering, likes, saves, moderation, search, category filters, and detail views.
- Updated gallery regression coverage for responsive column construction and continuous layout styling.

### API, database, permissions, and SnapStart

- Reuses existing works pagination without API or database changes.
- No permission, secret, environment-variable, backend, or SnapStart change is required.

### Verification

- `[passed] npm.cmd test` - 60 tests passed.
- `[passed] npm.cmd run build` - strict TypeScript checks and Vite production build succeeded.
- `[passed] git diff --check`

### Deployment

- Deploy `inkfig-user-FE` through the existing frontend workflow.

### Git

- Branch: `fix/continuous-gallery-masonry`
- Commit, rebase, merge, and push: completed after final synchronization.

## 2026-10-10 - Roll back continuous gallery masonry

### Request

Roll back the continuous responsive-column gallery change.

### Changes

- Restored the immediately preceding page-batch masonry implementation.
- Removed the `ResizeObserver`-driven persistent column layout.
- Preserved infinite scrolling, duplicate filtering, and all artwork interactions.

### Verification

- `[passed] npm.cmd test` - 60 tests passed.
- `[passed] npm.cmd run build` - strict TypeScript checks and Vite production build succeeded.
- `[passed] git diff --check`

### Deployment

- Deploy `inkfig-user-FE` through the existing frontend workflow.

### Git

- Branch: `revert/continuous-gallery-masonry`
- Commit, rebase, merge, and push: completed after final synchronization.

## 2026-10-10 - Stable gap-free homepage masonry trial

### Request

Keep the established homepage masonry appearance while appending infinite-scroll results without a batch gap or moving new artwork to the top.

### Changes

- Preserved the existing artwork cards, image proportions, spacing, hover controls, filters, and infinite-scroll behavior.
- Measures existing column heights before placing a new page and assigns new cards to the shortest columns.
- Keeps already displayed cards fixed during pagination instead of asking CSS columns to rebalance the complete feed.
- Adapts the column count to the available gallery width and only redistributes when that width changes.
- Keeps moderation deletion synchronized with the stable column assignments.

### API, database, permissions, and SnapStart

- Reuses the existing cursor-based work and search endpoints without contract changes.
- No migration, backend, permission, secret, environment-variable, or SnapStart change is required.

### Verification

- `[passed] npm.cmd test` - 60 tests passed.
- `[passed] npm.cmd run build` - strict TypeScript checks and Vite production build succeeded.
- `[passed] git diff --check`

### Deployment

- Deploy `inkfig-user-FE` through the existing frontend workflow.

### Git

- Branch: `fix/stable-gallery-masonry`
- Commit, rebase, merge, and push: completed after final synchronization.

## 2026-10-10 - Attach gallery sizing after artwork loads

### Request

Fix artwork appearing in a single vertical column and restore responsive masonry presentation.

### Changes

- Reattaches the gallery ResizeObserver after the conditional gallery mounts following initial loading or filter changes.
- Retains existing card styling and stable append placement between pagination requests.

### Verification

- `[passed] npm.cmd test` - 60 tests passed.
- `[passed] npm.cmd run build` - TypeScript and Vite production build.
- `[passed] git diff --check`
- Browser visual verification remains pending.

### Deployment

- Frontend deployment only; no migration, API, permission, or SnapStart changes.

### Git

- Branch: `fix/gallery-observer-mount`
- Commit: focused fix recorded in Git history.
- Push and merge: synchronize, push branch, and fast-forward main under the user's standing authorization.

## 2026-10-10 - Preserve masonry columns during pagination

### Request

Fix the homepage collapsing to one column when the next artwork batch arrives.

### Changes

- Pagination copies the current column assignments instead of reconstructing them using a stale captured column count.
- Refreshes the scroll observer callback when responsive column count changes.
- Existing card styling and shortest-column append behavior are retained.

### Verification

- `[passed] npm.cmd test` - 60 tests passed.
- `[passed] npm.cmd run build` - TypeScript and production build passed.
- `[passed] git diff --check`
- Live browser verification remains pending.

### Deployment

- Frontend only; no database, API, permissions, or SnapStart changes.

### Git

- Branch: `fix/pagination-masonry-columns`
- Commit: recorded in Git history; branch and main pushed after synchronization under standing user authorization.

## 2026-10-11 - Correct initial artwork sizing and stale pagination

### Request

Fix the oversized first artwork on page opening and the identified pagination response race.

### Changes

- Measure gallery width synchronously in a layout effect before the browser paints artwork, then observe subsequent resizing.
- Use the measured column count for new feed responses and the actual CSS column gap when calculating responsive columns.
- Keep current artwork references for resize callbacks and pagination deduplication.
- Invalidate outstanding pagination when the search, category, account scope, or session changes, or the page unmounts.
- Ignore obsolete pagination successes, failures, and completion callbacks; reset cursors and pagination state for each new feed.
- Prevent duplicate simultaneous pagination requests with a synchronous request lock and avoid loading another page while the initial feed is loading.
- Update an existing source assertion to recognize explicit masonry-column rendering.

### Scope

- Changed `inkfig-user-FE`: `src/features/home/HomePage.tsx`, `tests/foundation.test.mjs`, and this log.
- Both backend repositories were synchronized and required no changes.
- No API, database, migrations, permissions, secrets, configuration, or SnapStart changes.

### Verification

- Passed all 60 existing frontend tests, TypeScript checks, and Vite production build.
- Passed deterministic Playwright browser checks using mocked artwork responses: first desktop frames at 1440x900 showed five columns and 244px cards within a 1300px gallery.
- A deliberately delayed page response after switching category did not append old artwork or change the new collection.
- Mobile resizing to 390x844 produced two columns without horizontal overflow; no browser page errors occurred in the scenario.
- Passed `git diff --check`.

### Deployment and Git

- Frontend deployment through the existing main-branch workflow; no backend deployment required.
- Commit and synchronize with `git pull --rebase origin main` immediately before pushing main, under the user's standing workflow authorization.

## 2026-10-11 - Complete lazy infinite image feed and virtual masonry

### Request and repository scope

Complete the remaining image-only feed stages while preserving masonry by default,
natural image proportions, responsive layout, RTL, controls and Enter-only search.
Frontend owns the reusable hook/layout/media/UI; main-system adds media metadata
and variants. User-system is unchanged.

### Changes and files

- Added TanStack Query provider and `useInfiniteFeed` with cursor paging, ID deduplication, synchronous duplicate-request lock, cancellation, visible retry and scoped in-memory page caching.
- Added `Feed`, `PostCard`, `LazyImage`, `FeedLayout` and `useFeedSentinel` under `src/features/feed`.
- Default masonry computes image heights before loading, appends into the shortest column, uses stable translate3d positions, and keeps total scroll height while virtualizing off-screen cards. List mode is available via `layout="list"` (470px default maximum).
- Container-responsive one/two/three-to-six columns; mobile normally uses two. ResizeObserver is debounced and preserves a visible anchor. Natural aspect ratios remain uncropped, including tall/wide images.
- Sentinel prefetches 1200px ahead through IntersectionObserver; no pagination scroll listeners. Virtualization binary-searches ordered columns, buffers two screens and retains a focused card. Viewport monitoring pauses in hidden documents.
- Lazy responsive images reserve dimensions, show dominant-color/error placeholders, prioritize the first visible pair, and respect reduced motion and Save-Data/2G.
- Added skeleton/loading/empty/end/retry states, meaningful alt text, focus styles, feed semantics and polite announcements in English/Arabic.
- Home uses `/feed`; details load separately. URL filters, cached pages and scroll memory preserve navigation back. Fixed a browser-discovered Strict Mode restoration issue.
- Auth transitions clear personalized query caches. Existing permission-aware likes/saves remain, with per-artwork mutation locks and consistent detail updates.
- Updated HomePage, works API types/AbortSignals, provider/auth integration, CSS, translations, README and `docs/infinite-feed.md`.
- Added Vitest, jsdom and Testing Library as dev-only dependencies; TanStack Query is the only new runtime library, providing the requested cache/cancellation behavior.

### API, database, permissions

- Consumes main-system cursor endpoint and optional media metadata/variant URLs; no frontend database migration.
- Requires main-system `20261011_012_add_work_media.sql` and media backfill before frontend deployment for accurate legacy proportions.
- Backend remains authoritative for permissions/visibility; no role changes or frontend credential storage added.

### Verification

- 60 existing foundation tests and 17 new behavior tests passed; TypeScript and Vite production build passed.
- Tests cover shortest-column placement, append stability, RTL/resize/list, 10,000-record bounded rendering, deduplication, concurrency, abort/stale responses, retry, cache, repeated cursors, sentinel cleanup, lazy responsive media, skeletons and Strict Mode restoration.
- Real Playwright browser checks passed: desktop five columns at 1440px, two columns at 390px, no horizontal overflow, matching reserved image/card height, stable append positions, visible retry, full details, Enter-only search and Arabic RTL.
- Browser back restored scrollY 2500 exactly without extra feed fetches. A hundreds-of-items scenario kept 65 cards rendered near the bottom; zero page errors.
- Production dependency audit reported no vulnerabilities; git diff whitespace check passed.

### Deployment and limitations

Deploy main-system migration/backend/backfill first, then frontend through the
existing main workflow. Profile galleries and ranked semantic search retain their
existing pagination APIs; search is adapted without claiming keyset guarantees.
No video pipeline is included. DOM bounds and geometry are tested; physical-phone
60fps and field CLS budgets are not certified. Task verification artifacts remain
local under ignored `output/playwright` and `.playwright-cli`. Commit separately,
pull/rebase main immediately before pushing, and verify deployment.
## 2026-10-11 - Prevent page-level horizontal scrolling in Arabic

### Request and scope

Prevent the unwanted bottom scrollbar when changing from English to Arabic.
Frontend-only change; both backend repositories were pulled and remain unchanged.

### Changes and files

- `src/styles.css`: explicitly disable root horizontal scrolling and clip body horizontal overflow without making the body a nested scroll container. Preserve root vertical scrolling, sticky header, natural artwork proportions and intentional category/filter scrollers.
- `tests/foundation.test.mjs`: update the viewport assertion and add regression coverage for horizontal boundaries and preserved component scrolling.
- `AGENT_FEATURE_LOG.md`: record this ticket.

### API, database and permissions

No API changes. No migration required. No permission, data-scope, environment or backend/SnapStart changes.

### Verification

- 61 foundation tests and 17 feed behavior tests passed; TypeScript checks and Vite production build passed.
- Playwright checked English and Arabic at 320, 390, 820, 1440 and 1920px: all rendered cards stayed within the viewport, normal vertical scrolling worked, and category overflow remained auto. A synthetic off-screen transform confirmed the root horizontal scrollbar policy remains disabled in RTL.
- The exact reported overflow was not reproduced in the guest production session; this change enforces the requested viewport boundary without changing gallery positioning.
- Local browser checks proxied public feed reads to bypass localhost CORS; no production data was changed.
- Initial sandboxed test/build launch was blocked by process permissions; rerun outside the process sandbox succeeded.

### Deployment and Git

Frontend deployment only through the existing main push workflow; no migration or backend deployment. Commit separately, pull/rebase origin main immediately before push, and verify deployment. Physical device/user-authenticated reproduction remains unverified.

## 2026-10-11 - Tailor report reasons and require details for Other

### Request and repository scope

Remove Sexual content from report popups, separate user/post reasons, default user reports to Impersonation or fake account, and make additional details required for Other on both targets. Frontend owns UI; user-system owns matching validation; main-system is unchanged.

### Changes and files

- `src/features/reports/ReportDialog.tsx`: five account-specific reasons, distinct seven-reason post list, user impersonation default and existing post harassment default. User labels include fake account and spam/scam. No Sexual content option remains.
- Conditionally required textarea with a required/optional label, 10-2000 length bounds, whitespace-normalized validation and localized errors. Nonempty optional details also retain the existing minimum. Switching away from Other makes details optional again; pending requests disable editing.
- `src/i18n/resources.ts`: English/Arabic user labels and required-details/error copy. Historical reason translations/types remain for administrator records.
- `tests/reports.test.tsx` and `tests/foundation.test.mjs`: verify reason sets/defaults, both Other flows, normalization, optional reset and Arabic labels.
- `AGENT_FEATURE_LOG.md`: record this ticket.

### API, database and permissions

Uses existing POST /reports shape and reason codes; backend now rejects missing Other details and invalid target reasons. No migration required, no permission/data-scope/environment changes. Historical reports remain unchanged. Frontend code has no Lambda/SnapStart impact.

### Verification

61 foundation tests plus 23 component/feed behavior tests passed (84 total). Strict TypeScript checks and Vite production build passed. New component tests use mocked report submission; no production report was created. Initial new tests used the wrong translation export; corrected and rerun successfully. Git diff whitespace validation passed.

### Deployment

Deploy user-system first, then frontend via existing main workflows; main-system is unchanged. Read/sync all repositories before changes, append affected logs, commit independently and pull/rebase main immediately before each push. No new database constraint is added for Other; backend enforces that conditional rule for new submissions.

## 2026-10-11 - Restore smooth feed image hover zoom

### Request and changes

Restore the artwork hover transition that was overridden by the lazy-image fade-in rule. Frontend only; both backends synchronized and unchanged.
`src/styles.css` now transitions opacity for 160ms and transform for 320ms on feed images. Existing 1.035 hover/focus zoom, image proportions, fade-in and reduced-motion transition suppression remain unchanged.
`tests/foundation.test.mjs` adds regression assertions for both transitions, zoom and reduced-motion support; this feature log records the ticket.

### Contracts and scope

No API changes. No migration required. No permission/data-scope/environment/backend changes; no SnapStart impact.

### Verification and deployment

62 foundation tests and 23 component/feed tests passed (85 total), with TypeScript checks and Vite production build. Git diff whitespace check passed. No new real-browser animation timing check was performed; regression is covered by CSS assertions. Deploy frontend only via the existing main workflow, after commit and pull/rebase immediately before push. Both backends need no tests or deployment for this CSS-only change.

## 2026-10-11 - Refine gallery navigation, media previews and panel closing

### Request

Return to the unfiltered home gallery through Home/logo, preview selected artwork, simplify the upload form, close both sliders smoothly, reset card overlays after detail dismissal, and show natural-proportion artwork with relative publication dates.

### Changes

- Made URL search parameters authoritative for submitted search, artist and category; Home/logo navigation clears them and scrolls to the home start.
- Added local image/video previews with preserved proportions, bounded display size and object-URL cleanup. Removed the upload Back to Home link and refined form spacing, corners and themed surfaces.
- Kept video selection explicitly preview-only: the synchronized main backend accepts images, validates image content and produces image variants. Video publication is disabled with bilingual explanation; no unsupported publication request is sent.
- Added separate exit animations for panels/backdrops in desktop LTR/RTL and mobile layouts. Timers are per panel, repeated dismissal retains the closing timer, reopening cancels stale closes, and link navigation waits for closing.
- Suppressed card overlays after opening artwork until another pointer movement or keyboard action; preserved focus restoration for accessibility.
- Replaced fixed black media canvases with natural-proportion image/video presentation constrained by viewport dimensions.
- Added localized relative publication dates with the exact timestamp available in a semantic time element.

### Repositories

- `inkfig-user-FE`: implementation, localization, styles and verification.
- `inkfig-main-system`: synchronized and inspected upload/storage/media processing; no changes.
- `inkfig-user-system`: synchronized and reviewed current notifications/reporting work; no changes.

### Files

- HomePage, ArtworkDetailModal, AppSidebar, PostCard and UploadWorkPage implement the interactions.
- `src/lib/relativeTime.ts`, resources and styles implement localized dates and presentation.
- `tests/gallery-interactions.test.tsx` covers real rendered interactions; existing foundation assertions were updated for the new contracts.

### API, database, permissions and SnapStart

No API or database changes; no migration. Upload, notification, ownership and moderation permissions remain backend-enforced. Existing WebSocket notifications are preserved. Backend resources and SnapStart compatibility are unaffected.

### Verification

- Passed 62 foundation tests and 37 component/feed tests (99 total).
- Passed strict TypeScript and Vite production build; Git whitespace validation performed before commit.
- Browser runtime startup failed with the Windows sandbox helper lock error. Physical viewport appearance and animation timing could not be checked in a live browser.
- Initial checks found stale source assertions and missing newly merged dependencies; updated assertions, installed the lockfile dependencies and reran successfully. A new navigation test used an incorrect translated label; corrected it and reran successfully.

### Deployment

Deploy frontend only through the existing Cloudflare workflow. Both backends require no deployment or migration. Video publication remains an existing backend limitation.

### Git

- Branch: `fix/gallery-interactions-media`.
- Commit: focused gallery/media interaction commit; exact hash reported in handoff.
- Fetch/rebase, branch push, authorized main merge/push and deployment verification follow final review.

### Notes

Check all three repository states and synchronize clean main branches before future implementation tasks. Preserve this task's known local edits on its branch during interrupted work.

## 2026-10-11 - Remove nested artwork dialog scrollbars

### Request and changes

Remove the up/down scrollbar inside opened artwork cards. Removed the dialog and details-column height caps and inner scrolling. Long details expand the card; the existing overlay scrolls the whole card when necessary. Safe centering keeps oversized dialogs reachable from the top. Natural artwork proportions, mobile layout and RTL remain supported.

### Repositories and files

Checked and synchronized all three repositories. Only `inkfig-user-FE/src/styles.css` and this feature log change; both backends remain unchanged.

### API, database and permissions

No API changes or migration. No permissions, secrets, configuration or backend/SnapStart changes.

### Verification and deployment

Frontend tests and TypeScript/Vite build verified before commit; whitespace review performed. Deploy frontend through its existing main workflow. Live browser inspection remains unavailable due to the previously observed browser runtime sandbox failure.

### Git

Branch: `fix/artwork-dialog-scrollbar`. Commit hash and push/deployment results reported in handoff. Fetch/rebase before branch push, followed by the authorized fast-forward main merge and push. No previous feature-log entries modified.

## 2026-10-12 — Smooth artwork detail closing

### Request and changes

Animate card dismissal like the notifications and Find users panels. The shared Home/Profile artwork dialog now fades and scales out for 240ms before dismissal via its close button, backdrop or Escape. Artist navigation waits for dismissal. Repeated close requests are guarded, pending timers are cleaned up on unmount, body scrolling stays locked during exit, and reduced-motion preferences skip the animation delay.

### Repositories and files

All three repositories checked clean and synchronized with main before implementation. Frontend only: `src/features/home/ArtworkDetailModal.tsx`, `src/styles.css`, `tests/gallery-interactions.test.tsx`, and this log. Backends unchanged.

### API, database and permissions

No API, database, permissions, configuration, secrets or backend/SnapStart changes.

### Verification and deployment

All 104 tests passed (62 foundation, 42 component), including dismissal methods, repeated dismissal, timer cleanup and reduced motion. TypeScript checks and Vite production build passed; whitespace review passed. Existing frontend main deployment workflow applies. Live browser inspection remains unavailable due to the previously observed browser runtime sandbox failure.

### Git

Branch: `fix/smooth-artwork-close`. Fetch/rebase before branch push, then authorized fast-forward main merge and push. Commit hash, push and deployment outcome reported in handoff. No previous entries modified.

## 2026-10-12 - Dismiss sidebar panels and post menus outside

### Request and changes

Close notifications, Find users, and profile post-management menus when clicking outside. Document-level pointer listeners cover the navigation rail and page content as well as existing backdrops. Panel contents and their matching toggle are exempt so normal interactions remain available; closing uses the existing animation. Profile menus close independently when a pointer interaction occurs outside each open menu. Listeners are removed on cleanup.

### Repositories and scope

Frontend only: AppSidebar, ProfilePage, component interaction tests and this log. No backend, API, migration, permission, configuration or SnapStart changes.

### Verification and deployment

All 106 tests passed (62 foundation and 44 component), including outside, inside and toggle interactions for both panels. TypeScript and Vite production build passed; git diff --check passed. Locked dependencies installed with npm ci to run the existing component suite. Deploy through the existing frontend main workflow; live browser inspection was not performed.

### Git

Branch: `fix/outside-click-dismissal`. Focused commit hash and push result reported in handoff. Fetch/rebase before push and authorized fast-forward merge into main. Previous entries preserved.

## 2026-10-12 - Recent search history dropdown

### Request and changes

Added recent search history to the existing homepage search bar. Empty focused input displays the latest four real entries; typing hides history except for one entire normalized exact match. All 20 retained entries are checked, with trim and case-insensitive comparison. Search submission and selection share a single execution function, preserving URL navigation and recording only executed nonempty queries. Repeated queries update recency, individual removal is immediate, Clear All deletes history, and reopening refreshes canonical data. Includes arrows/Enter, Escape, outside dismissal, accessible remove labels, loading/error/empty states and Arabic/English light/dark styling. Guest history is isolated in browser local storage and never merged into account history. Account switches clear visible state; queued writes and revision checks guard stale responses. Existing search dimensions and gallery layout are retained.

### Repositories, API and database

Frontend and user-system use matching branches; main-system unchanged. Consumes authenticated /search-history endpoints with cookie refresh support. User-system migration 20261012_019_create_search_history.sql provides user-scoped unique records and 20-entry retention. Browser-only changes have no SnapStart effect.

### Verification

111 tests passed (62 foundation, 49 component), including exact versus partial matches, deduplication, retention, guest storage, account switching, selected-query single submission and remove-button isolation. Strict TypeScript and Vite production build passed; git diff --check passed. Live browser visual inspection was not performed. Backend pytest/mypy require CI because local Python is unavailable.

### Deployment

Deploy user-system migration/API before frontend. No new frontend environment variables or secrets.

### Git

Branch: feature/recent-search-history. Commit hashes and push outcomes reported in handoff; fetch/rebase before branch pushes and authorized fast-forward main merges. Earlier log entries preserved.

## 2026-10-12 - Hide empty recent search history

### Request and changes

Render the history dropdown only after loading finishes and visible history contains at least one entry. Empty history and pending requests render no dropdown container, heading, actions, empty message or shadow. Optimistic Clear All and last-entry removal immediately hide the dropdown. Existing four-entry and normalized exact-match filtering are retained.

### Verification

111 frontend tests passed; TypeScript and Vite production build passed. git diff --check passed. Live browser verification was not performed.

### Deployment and scope

Frontend only; no backend, migration, API, permissions or SnapStart changes. Deploy via existing frontend workflow.

### Git

Branch: fix/hide-empty-search-history. Focused commit and push result reported in handoff; fetch/rebase before push and authorized fast-forward main merge. Earlier entries preserved.

## 2026-10-12 - Restore selected artists from recent searches

### Request and changes

Recent searches now persist the selected user's ID and name with the display query, including guest local history. Dropdown click and keyboard selection pass the complete entry rather than query text alone. Selecting a saved artist entry restores the existing artist URL filter and extracts the artwork keywords with the original search flow, so @Ahmad Ishaq black searches Ahmad's black artworks even after clearing the input. Unique query handling and single submission remain intact. Legacy text fallback retained; backend migration recovers unambiguous old mentions.

### Verification

112 tests passed, including cleared-input history selection restoring ownerId=ahmad-id and search=black with one POST. TypeScript and Vite production build passed; git diff --check passed. Backend pytest/mypy require CI because local Python is absent. Live browser inspection not performed.

### Deployment and scope

Apply user-system migration 20261012_020_add_search_history_artist.sql and deploy backend before frontend. No main-system, secret, permission or SnapStart changes.

### Git

Branch: fix/search-history-artist-filter. Commit/push outcomes reported in handoff; fetch/rebase before push, authorized fast-forward main merge. Prior entries preserved.

## 2026-10-12 - Selected user badge inside search bar

### Request and changes

Display the selected user's circular profile picture and name in a rounded inline badge like the supplied reference image after Enter/click selection. Input displays only artwork keywords while the internal full query retains the selected mention for existing submission, URLs and history. The clear control removes selection and input text, returning focus. History/URL-restored artists load their profile avatar through the existing endpoint, with initials fallback. Styling uses existing theme colors and responsive sizing with RTL-compatible positioning.

### Scope and deployment

Frontend only: HomePage, styles, localization and interaction tests. No API contract, migration, backend authorization, secrets or SnapStart changes. Deploy frontend via existing main workflow.

### Verification

113 tests passed (62 foundation, 51 component), including keyboard user selection, avatar/name badge, keyword owner filter, history payload and clear behavior. TypeScript and Vite production build passed; git diff --check passed. Reference image inspected; live browser visual verification not performed.

### Git

Branch: feature/search-user-badge. Fetch/rebase before push, then authorized fast-forward main merge/push. Commit and push outcomes reported in handoff. Prior entries preserved.

## 2026-10-12 - Separate chip removal from search clearing

### Request and changes

Retained the main clear-all X and suppressed the native browser search-input cancel X. Added a theme-matched X inside the selected user's chip border, revealed on hover or keyboard focus. Chip removal retains the displayed keywords and clears only the pending artist selection, returning input focus. Existing search submission remains required to update results. No changes to search bar design, API, database, permissions or SnapStart.

### Verification and deployment

113 tests passed, including chip removal preserving black and subsequent submission searching globally, followed by clear-all behavior. TypeScript/Vite build and git diff --check passed. Frontend deployment only; live browser visual verification not performed.

### Git

Branch: fix/search-chip-remove. Fetch/rebase before branch push and authorized fast-forward main merge/push. Commit and push outcome reported in handoff; prior log entries preserved.

## 2026-10-12 - Preserve selected search avatar on submission

### Request and changes

Fixed the URL synchronization effect rebuilding the selected artist with avatar_url=null after Enter submission. When the artist ID is unchanged, the existing avatar is preserved. Profile hydration also retains an already available avatar instead of overwriting it with an empty response. Different artists still receive their own profile data.

### Verification and deployment

113 tests passed, including the selected image remaining after submitting artwork keywords. TypeScript/Vite build and git diff --check passed. Frontend deployment only; no API, migration, backend, permission or SnapStart changes. Live browser visual verification not performed.

### Git

Branch: fix/preserve-search-avatar. Fetch/rebase before branch push and authorized fast-forward main merge/push. Commit and push outcomes reported in handoff. Prior entries preserved.

## 2026-10-12 - Preserve avatars when Enter selects recent history

### Request and changes

Investigated the continuing selected-avatar loss. Reproduced Enter selecting an exact-match history entry for an already selected artist: selectRecent rebuilt the artist with avatar_url=null before navigation. It now reuses the known avatar for the matching user. Avatar hydration observes avatar_url as well as user ID so missing-image transitions can reload profile data. Existing URL synchronization and appearance retained.

### Verification and deployment

New regression failed with missing image before the fix and passes afterward. All 114 tests passed; TypeScript/Vite build and git diff --check passed. Frontend deployment only; no backend, database, permission or SnapStart changes. Live production/browser verification remains pending.

### Git

Branch: fix/history-search-avatar. Fetch/rebase before branch push and authorized fast-forward main merge/push. Commit and push outcomes reported in handoff; prior entries preserved.

## 2026-10-12 - Animate selected-user chip expansion

### Request and changes

Kept the rounded chip border continuously visible. Chip removal button now collapses to zero width with its gap removed, expands over 180ms on hover or keyboard focus inside the existing border, and contracts on exit. Existing colors, alignment, clear-all button and keyword-preserving chip removal retained. Responsive gap uses a shared CSS variable; reduced motion disables the transition.

### Verification and deployment

114 existing tests and TypeScript/Vite production build passed; git diff --check passed. CSS-only frontend change; no backend, migration, API, permissions or SnapStart impact. Live browser visual verification not performed.

### Git

Branch: fix/search-chip-hover-expansion. Fetch/rebase before branch push and authorized fast-forward main merge/push. Commit and push results reported in handoff. Prior entries preserved.

## 2026-10-13 - Reports dashboard table and detail layout

### Request and changes

Restyled the content below the existing Reports queue hero using the supplied dashboard reference. Added rounded All/Post/User tabs with loaded counts, reason/status/sort controls, compact report table with real artwork/profile thumbnails, reporter links, reason badges, timestamps and status pills. Selecting a row opens a side detail panel with real preview, owner/category information, report message and existing review/dismiss/delete/suspend actions. Detail actions honor corresponding permissions. Mobile layout stacks the detail panel below the horizontally scrollable table. Existing server status filtering, live invalidation and continuation loading retained. Type/reason filters, sort and counts explicitly describe loaded records; no fake totals, metrics or unsupported warn-user actions introduced.

Also added reports endpoints to the existing cookie-refresh/retry handling, correcting the previously identified missing refresh behavior on 401.

### Scope

Frontend only: AdminReportsPage, httpClient, translations and CSS. No backend, database, permission or SnapStart changes. Reference image inspected as a visual asset.

### Verification and deployment

114 existing tests passed; strict TypeScript/Vite production build and git diff --check passed. Live browser visual verification not performed. Existing frontend deployment workflow applies.

### Git

Branch: feature/reports-dashboard-layout. Fetch/rebase before push and authorized fast-forward main merge/push. Commit and push results reported in handoff. Prior log entries preserved.

## 2026-10-13 - Balance Reports page gutters and spacing

### Request and changes

Reports-only CSS adjustments preserve existing colors, fonts, components, navigation and behavior. Outer padding now reserves sidebar width plus the same content gutter used at the scrollbar side, with mirrored Arabic layout and mobile rail sizing. Removed the Reports content width cap to maintain equal side gutters. Aligned toolbar controls, standardized table cell/footer padding and detail-panel spacing, contained long names/reasons inside their columns, and kept table overflow inside its scroll container. Small-screen filters align into a compact grid.

### Verification and deployment

114 tests and strict TypeScript/Vite production build passed; git diff --check passed. Frontend CSS deployment only; no backend, database, API, permissions or SnapStart changes. Live visual browser verification not performed.

### Git

Branch: fix/reports-page-spacing. Fetch/rebase before branch push and authorized fast-forward main merge/push. Commit and push outcomes reported in handoff; prior entries preserved.

## 2026-10-14 - Refine the mobile gallery, navigation and profile

### Request

Mobile-only smaller artwork filters, clean image cards, matching notification/user-search sheets, centered upload navigation, single-tap artwork and save interactions, focused artwork details, larger profile avatar with camera control, revised profile alignment and a home-linked top-left logo.

### Changes

- Scoped visual changes to the existing 720px phone breakpoint; retained desktop styles. Smaller category pills and hidden card overlays/owner menus prevent touch hover from exposing metadata or intercepting opening taps.
- Added a mobile header logo using the existing home reset flow, clearing search/category/artist filters.
- Centered upload with notifications immediately to its left; reserved additional centered slots for permission-gated administrative links. Added theme-matched bottom-bar surfaces and explicit full-width sizing, preserving safe-area padding.
- Mounted notifications outside the navigation rail, matching Find users positioning/animations, dimensions and backdrop behavior; retained existing notification APIs and delayed link navigation.
- Refined artwork details into a rounded, naturally proportioned mobile card. Save is expanded from the start, action buttons are placed before details, and direct click handlers retain first-tap saving. Added phone body/root scroll locking, scroll-position restoration, focus containment and focus restoration; existing smooth closing remains intact.
- Enlarged the avatar, placed identity/stats beside it with logout at the far right, and replaced mobile photo overlays with a circular camera badge. Camera menu retains upload/crop/removal operations and outside dismissal. Owner edit/delete actions remain accessible inside opened profile artwork when mobile card menus are hidden.

### Repositories and files

Checked all three repositories clean and pulled main before implementation. Frontend only: HomePage, ArtworkDetailModal, AppSidebar, ProfilePage, styles, gallery interaction tests, new mobile-layout/mobile-profile tests and this log. Both backends unchanged.

### API

No API changes; existing artwork, avatar, notification and profile endpoints retained.

### Database

No migration required.

### Permissions and scope

Existing authentication, save, upload/ownership and administrative permission gates retained. No backend authorization, secrets, configuration or SnapStart changes.

### Frontend

Existing Arabic/English translations, themes, desktop layout, natural media proportions, reduced-motion animations and safe-area handling retained. Phone artwork details can scroll when long, but the underlying page stays locked.

### Verification

125 tests passed (65 foundation/layout and 60 component/feed), including mobile logo reset, sheet placement, first-click saving, phone scroll/focus lock/restoration, desktop body behavior, camera upload/removal and owner editing. Strict TypeScript/Vite production build and git diff --check passed. An initial focus test revealed grouped selector ordering in the test DOM; focusable controls now retain document traversal order and the complete suite passed. Browser skill connection failed with the Windows sandbox helper lock error; live phone visual verification was not performed.

### Deployment

Frontend only through the existing main Cloudflare workflow; no backend deploy or database migration. Production deployment result reported in handoff.

### Git

Branch: feature/mobile-gallery-profile. Focused commit hash and branch/main push results reported in handoff. Fetch/rebase before branch push, followed by the authorized fast-forward main merge/push. Prior log entries preserved.

## 2026-10-14 - Soften mobile navigation and reposition profile avatar

### Request

Make the phone navigation subtly creamier without matching the homepage background; put the profile avatar left of the account information and make its camera badge white and smaller.

### Changes

Mobile light navigation uses pale cream #faf5e5, distinct from the stronger homepage cream. Dark navigation remains unchanged. Swapped mobile profile grid columns so the avatar is on the left, identity/stats are beside it on the right, and logout remains at the far right. Camera badge is now 36px with a white surface and a 17px dark olive glyph for contrast; an expanded transparent hit area preserves comfortable touch targeting. Reanchored the camera menu to open toward the page interior after moving the avatar left.

### Repositories and files

All three repositories checked clean and synchronized with main. Frontend only: src/styles.css, tests/mobile-layout.test.mjs and this log. Both backends unchanged.

### API and database

No API changes or migration required.

### Permissions and scope

No authentication, authorization, permissions, secrets, configuration or backend/SnapStart changes.

### Frontend

CSS changes remain within the existing 720px mobile breakpoint. Desktop styling, Arabic/English text direction, avatar upload/crop/removal behavior, account controls and dark navigation are preserved.

### Verification

126 tests passed (66 foundation/layout and 60 component/feed). TypeScript checks, Vite production build and git diff --check passed. Added assertions for cream navigation, profile column placement, badge size/color and menu anchoring. No live phone visual inspection performed.

### Deployment

Frontend only through the existing main Cloudflare workflow. Deployment outcome reported in handoff.

### Git

Branch: fix/mobile-profile-cream. Exact commit and push outcomes reported in handoff. Fetch/rebase before branch push, then authorized fast-forward main merge/push. Previous feature-log entries preserved.

## 2026-10-14 - Improve logout, artwork interactions, upload and profile controls

### Request

Route logout to sign-in; restore normal card hovering after closing or reacting; use the upload preview as the file picker with a change-file option; use icon profile tabs with counts; bring the camera badge to desktop and expand logout on hover; enlarge navigation branding and keep a compact footer fixed across pages.

### Changes

- Shared AuthProvider signOut clears local session/cache, retains the backend logout request and replaces the route with the current language's sign-in page.
- Added shared CardMedia for gallery/profile cards. Pointer interactions no longer qualify for keyboard focus-within overlays, and leaving a pointer-reacted card blurs its focused control. Keyboard interactions keep focus-driven accessibility. Removed the earlier hover-reset suppression so closed cards follow normal hover rules.
- Artwork preview is an accessible file-picker button showing the selected image/video preview and a localized Change the file option. Native file control is visually hidden. Replacement revokes old object URLs; cancelling retains the previous selection. Existing publishing validation and image-only backend capability remain unchanged; video remains preview-only.
- Profile tabs show 28px posts/saved/likes icons with existing counts and localized accessible names/tooltips. Camera badge is available on desktop without the hover overlay, preserving crop/upload/removal actions. Desktop logout expands on hover or keyboard focus; reduced-motion preferences are respected.
- Slightly enlarged desktop rail and phone header logos. Added shared SiteFooter at the router level, replacing the homepage-only footer. Compact fixed footer reserves content space, clears the desktop rail and sits above phone navigation; authentication pages use full-width footer positioning.

### Repositories and files

All three repositories checked clean and synchronized with main. Frontend only: AppRouter, AuthContext, CardMedia, PostCard, HomePage, ProfilePage, UploadWorkPage, SiteFooter, translations, styles, foundation/gallery/profile tests, new logout-footer/shared-controls tests and this log. Both backends unchanged.

### API

Existing logout, artwork, avatar and profile endpoints retained; no API contract changes.

### Database

No migration required.

### Permissions and scope

Existing authentication, artwork ownership, save/like permissions and backend authorization remain unchanged. No credentials, configuration or backend/SnapStart changes.

### Frontend

Arabic/English labels and directions, mobile card overlay suppression, desktop hover interactions, natural media proportions, fixed phone navigation and existing smooth dialogs remain supported. Actual branded homepage footer is now shared across all routes; the bottom navigation itself remains separate.

### Verification

136 tests passed (69 foundation/layout, 67 component/feed), including real logout session/cache clearing and localized routing, file-picker replacement/cancel/URL cleanup, pointer versus keyboard focus, icon counters, camera operations, shared footer route clearance and desktop control styling. Strict TypeScript and Vite production build passed; git diff --check passed. Updated the source assertion for profile cards to verify shared CardMedia. Live browser/physical-device visual inspection not performed.

### Deployment

Frontend only through the existing Cloudflare main deployment workflow; no backend deployment or migration. Deployment result reported in handoff.

### Git

Branch: feature/artwork-profile-controls. Exact commit hash and push outcome reported in handoff. Fetch/rebase before branch push and authorized fast-forward main merge/push. Earlier feature-log entries preserved.

## 2026-10-15 - Correct homepage footer and smooth expandable controls

### Request

Show a larger, theme-relative footer only at the bottom of the homepage, not fixed across pages. Smooth web controls opening/closing and page navigation, including recent searches and profile menus. Expand the report-user button like logout/save controls.

### Changes

- Footer renders only on English/Arabic home routes, follows normal document flow, and uses pale cream/deep olive surfaces for light/dark themes. Increased its size and removed global reserved footer spacing; phone footer still clears fixed navigation.
- Added reusable AnimatedPresence to retain dropdown/dialog content through 180ms exit transitions, block closing content interaction, cancel stale closes on reopening and respect reduced motion. Applied to recent searches, account suggestions, profile connections/crop/edit/report dialogs and artwork moderation/report dialogs.
- Added SmoothDetails for profile, camera and post menus. Native summary and outside/programmatic dismissal retain content through exit, Escape closes the menu, closing contents are inert and reopening cancels the timer. Observers/listeners/timers are cleaned up on unmount.
- Added gentle page-entry fades on pathname changes without animating every search query update; profile tab content remounts its existing entry animation when switching sections. Existing notifications/Find users/artwork animations remain intact.
- Report-user control shows an icon and expands its localized label on hover or keyboard focus, with responsive sizing and reduced-motion support.

### Repositories and files

All three repositories checked clean and pulled main before implementation. Frontend only: AppRouter, HomePage, ArtworkDetailModal, ProfilePage, SiteFooter, new AnimatedPresence/SmoothDetails helpers, styles and corresponding tests/log. Both backends unchanged.

### API and database

No API changes or database migration required.

### Permissions and scope

Existing authentication, reporting, artwork/profile permissions and backend enforcement unchanged. No secrets, environment configuration or backend/SnapStart changes. Native operating-system file pickers are not animated by the website.

### Frontend

Existing Arabic/English directions, light/dark themes, keyboard accessibility, mobile navigation, artwork proportions, upload and account functionality preserved. Footer is homepage-only; general web navigation gains entry transitions, while expandable controls gain entrance/exit transitions.

### Verification

140 tests passed (69 foundation/layout and 71 component/feed), covering homepage-only footer routes, theme/flow styling, exit retention, outside/summary/Escape dismissal, rapid reopening and reduced-motion timing. Strict TypeScript/Vite production build and git diff --check passed. Vite reports its non-blocking 500kB chunk warning; no limits or checks bypassed. Live browser/physical-device visual inspection not performed.

### Deployment

Frontend only via the existing Cloudflare main workflow; no backend deployment or migration. Deployment outcome reported in handoff.

### Git

Branch: fix/footer-smooth-controls. Commit hash and push outcome reported in handoff. Fetch/rebase before branch push and authorized fast-forward main merge/push. Previous log entries preserved.

## 2026-10-15 - Activate the full search surface and link selected profiles

### Request

Make clicks anywhere in the search bar, including top/bottom padding, functional. Let the selected account's picture and name open its profile.

### Changes

Search form background and icon clicks now focus the input and open recent history, including reopening it while the input is already focused. Input stretches through the bar height. Interactive buttons, links, suggestion lists and history controls are excluded from the surface handler so their existing actions remain independent. Selected account picture/initial and name share a localized-route profile Link; the removal control remains a separate button. Link styling preserves theme colors, chip sizing/truncation, RTL and keyboard focus indication.

### Repositories and files

All three repositories checked clean and synchronized with main. Frontend only: HomePage, styles, gallery-interactions tests and this log. Both backends unchanged.

### API and database

No API changes or database migration.

### Permissions and scope

Existing profile authorization, search/history behavior, authentication and permissions unchanged. No secrets, configuration or backend/SnapStart changes.

### Frontend

Existing smooth dropdown transitions, mobile/desktop layouts and Arabic/English routing preserved. Actual hover alone does not steal focus; clicking the full visible search surface activates it.

### Verification

145 tests passed (69 foundation/layout and 76 component/feed), including top/bottom/icon activation, reopening focused history and navigation from both selected picture and name. Existing search clearing/chip removal tests remain passing. Strict TypeScript/Vite production build and git diff --check passed. Existing non-blocking Vite 500kB bundle warning remains; no checks bypassed. Live browser/physical-device visual inspection not performed.

### Deployment

Frontend-only existing Cloudflare main workflow; no backend deployment or migration. Deployment result reported in handoff.

### Git

Branch: fix/search-surface-profile-link. Commit hash and push outcome reported in handoff. Fetch/rebase before branch push, then authorized fast-forward main merge/push. Previous log entries preserved.

## 2026-10-15 - Mobile glass navigation, scrolling header and profile swipes

### Request and implementation

Mobile bottom navigation now contains only Home, Upload and Profile, in that physical left-to-right order in both languages. Profile navigates directly to the profile (sign-in for guests). Rounded cream/dark-green translucent glass, blur, safe-area spacing and consistent icon sizing support both themes. Desktop navigation and profile menu remain unchanged.

Replaced the mobile home logo with a hamburger and the search-side avatar with the existing unread-count notification bell. A smoothly entering/exiting icon drawer contains Exhibition, Find users, Saved, Settings, permission-gated administration/reports, theme, language and signed-in logout. Drawer actions wait for closing before navigation; keyboard focus is trapped/restored, Escape/backdrop dismiss, background scrolling is locked and timers cleaned up. Other pages retain access through a compact menu/bell row. Existing notification API, live updates and panel-closing navigation are reused.

Home header hides smoothly on downward mobile scrolling and returns on upward scrolling or near the top, without hiding an actively used search input or open drawer. Own-profile artwork sections support left/right Posts/Saved/Likes swipes, clamped at the ends; vertical/multi-touch gestures are ignored and swipe-generated clicks suppressed. Reduced-motion preferences respected.

### Repositories and files

All three repositories checked clean and synchronized with main before implementation. Frontend only: HomePage, AppSidebar, ProfilePage, new mobile navigation/viewport/scroll/swipe modules, styles, mobile and regression tests, and this log. Both backend repositories unchanged.

### API, database and permissions

No API changes, migration, storage changes or backend/SnapStart changes. Existing authentication and permission checks preserved; administration icons remain permission-gated. No secrets, dependencies or generated build files committed.

### Verification

155 tests passed (69 foundation/layout and 86 component/feed). New coverage includes fixed English/Arabic link order, direct profile routing, header notification slots and unread badge, animated drawer dismissals, deferred language/Find users actions, scroll direction, bidirectional/clamped swipes, vertical/multi-touch rejection, desktop isolation and accidental-click suppression. Strict TypeScript/Vite production build and git diff --check passed. Existing non-blocking 500kB bundle warning remains. No failed checks bypassed. Live browser/physical-device visual verification was not performed.

### Deployment

Frontend-only existing Cloudflare main workflow; no backend deployment or migration. Deployment result reported in handoff.

### Git

Branch: feature/mobile-glass-navigation. Commit hash and push outcome reported in handoff. Fetch/rebase before branch push, then authorized fast-forward main merge/push. Previous log entries preserved; no unrelated work modified.

## 2026-10-15 - Refine mobile drawer, compact glass navigation and dismiss-only taps

### Request and changes

- Mobile hamburger and unread-notification controls render only in home header slots; removed the tools row from other pages. Notification-open header remains above the backdrop so tapping the same bell closes the panel.
- Drawer now presents localized icon-and-name rows with consistent spacing and thin theme-relative separators. Restored the existing masked Find users asset. Permission-gated entries remain intact; Settings is immediately before the final signed-in Logout action. Theme/language controls optionally render their existing accessible action labels without changing other placements.
- Drawer fixes the body/root to lock background scrolling, preserves/restores page position, retains focus trapping and smooth closing, and allows its own content to scroll. Cleanup restores original styles.
- Bottom bar is centered, 48% wide (maximum 220px), 54px tall, and more translucent in both cream and dark-green themes while preserving 44px touch targets. Profile uses the fetched user avatar with initial fallback on missing/failed images. Arabic reverses the bottom navigation and mirrors mobile profile avatar, identity/stats, logout and camera-menu anchoring.
- Home header follows scroll distance progressively across 160px with a slower 320ms easing rather than snapping after an 8px direction change. Drawer scroll locking/restoration is excluded from gesture tracking; active search/panels stay available. Reduced motion remains supported.
- Shared dismiss-only gesture handling consumes outside pointer and click events for search/history/account suggestions, hamburger drawer, notifications and Find users. The first outside tap closes the layer without activating underlying artwork, search or navigation; subsequent intentional taps work normally. Inside controls and repeated bell toggling remain functional.

### Repositories and files

All three repositories checked clean and main pulled before implementation. Frontend only: HomePage/scroll hook, AppSidebar/MobileNavigation, shared dismiss/scroll-lock hooks, optional theme/language labels, styles, mobile/gallery tests and this log. Both backend repositories unchanged.

### API, database, permissions and scope

Existing public-profile lookup supplies navigation avatars. No API contracts, migration, database, storage, authentication, authorization or backend/SnapStart changes. Existing permission gates preserved. Visual navigation/profile changes remain mobile-only; shared search/panel dismiss-only behavior also protects desktop interactions. No secrets, dependencies or generated build output committed.

### Verification

164 tests passed (69 foundation/layout and 95 component/feed). Coverage includes home-only controls, avatar and failed-image fallback, RTL direction/compact translucent styling, labeled drawer order/original Find users icon, locked-body scroll restoration, gradual bidirectional header movement and restoration immunity, same-bell notification closing, and search/drawer/panel outside taps that do not activate underlying controls. Updated the previous navigation-on-outside-tap expectation to the explicitly requested dismiss-only behavior. Strict TypeScript/Vite production build and git diff --check passed. Existing non-blocking 500kB bundle warning remains; no checks bypassed. Live browser/physical-phone visual verification not performed.

### Deployment

Frontend only through the existing Cloudflare main workflow; no backend deployment or migration. Deployment outcome reported in handoff.

### Git

Branch: fix/mobile-drawer-glass-behavior. Commit hash and push outcome reported in handoff. Fetch/rebase before feature-branch push, then authorized fast-forward main merge/push. Prior log entries preserved; conflicts and merge/deployment status reported in handoff.

## 2026-10-18 - Exhibition discovery, participation and management

### Request

Enable exhibitions created/edited by supervisors, admins and system administrators, with banners, participation dates, owned-work submissions, approval/rejection reasons and participant blocking. User confirmed all supervisors manage all exhibitions.

### Changes

- Replaced the Exhibition placeholder with a public paginated exhibition list and details pages.
- Added management forms for required name, description, event date, participation opening/closing dates and optional banner upload.
- Added approved works, my submissions and management review sections.
- Added required-reason rejection/blocking dialogs, blocked-participant list and unblock controls.
- Added existing-work selection with continuation loading and an upload-new-work route that publishes once then submits for review.
- Retains the newly uploaded work identifier when submission fails, so retry does not publish a duplicate work.
- Added bilingual, responsive theme-aware cards, natural image proportions, status chips, loading/error/empty feedback and safe scroll locking for decision dialogs.
- Existing artwork publication and profile visibility remain unchanged; approval gates exhibition membership.

### Repositories

- `inkfig-user-FE`: exhibition pages, API client, routes, localized labels and upload integration.
- `inkfig-main-system`: protected exhibition workflow, schema, image storage and validation.
- `inkfig-user-system`: no code change; new permissions are assigned in the shared database by the main migration.

### Files

- `src/features/exhibitions/ExhibitionsPage.tsx`: public discovery/detail and management/participation experience.
- `src/features/exhibitions/exhibitionApi.ts`: existing request-helper integration and signed banner uploads.
- `src/app/AppRouter.tsx`: exhibition list/detail routes.
- `src/features/works/UploadWorkPage.tsx`: upload-and-submit flow with retained publication ID for retry.
- `src/features/works/worksApi.ts`: returns the published work ID to the exhibition submission flow.
- `src/i18n/resources.ts`: English/Arabic exhibition labels.
- `src/styles.css`: responsive themed exhibition layouts and controls.
- `tests/exhibitions.test.tsx`: student submission, supervisor-wide management, hidden student manager controls, closed windows and rejection reason flow.

### API

- Consumes main-backend `/api/v1/exhibitions` list/create/details/edit, submission list/create/review, banner signing/completion, blocked lists and block/unblock endpoints.
- Uses public, mine and manage visibility scopes; follows bounded continuation cursors for every collection.
- Reuses existing authenticated upload/publish and own-works endpoints.

### Database

- Migration: `20261018_013_create_exhibitions.sql` in main backend, applied successfully before release.
- New exhibition tables, role permissions and banner bucket; no frontend-owned schema.

### Permissions and scope

- Supervisor, admin and system-administrator roles see management UI for all exhibitions.
- Students submit their own published works; guests can discover exhibitions and approved works.
- Pending/rejected entries appear only for their owner and managers.
- Backend independently checks current database permissions, active verified account state, ownership, dates and exhibition blocks on every protected operation.

### Frontend

- Routes: `/:language/exhibition`, `/:language/exhibition/:exhibitionId` and `/:language/upload?exhibition={id}`.
- Reuses existing desktop/mobile navigation and authentication helpers.
- Forms use local datetime inputs converted to UTC; all dates must satisfy open < close <= event.
- English/Arabic, RTL/LTR, light/dark, responsive grids, paginated works and blocked lists, pending/rejected states and failure feedback are supported.

### Verification

- `[passed] npm.cmd test` — 69 foundation/layout and 99 component tests before the final added rejection test.
- `[passed] npm.cmd run test:feed -- tests/exhibitions.test.tsx` — all 5 exhibition workflow tests after the final addition.
- `[passed] npm.cmd run build` — strict TypeScript and production build.
- `[passed] git diff --check`
- `[passed] companion backend tests, typing and rolled-back real Supabase lifecycle verification`
- `[not run] physical-device/browser visual inspection — verified via component workflows and responsive CSS checks only`

### Deployment

- Apply the main-backend migration, deploy main backend, then deploy frontend through existing main workflows.
- Main API public exhibition listing verified live before frontend release.
- No new environment variables, secrets, dependencies or IAM privileges.

### Git

- Branch: `main`
- Commit: `37e8979`
- Push: final synchronization and workflow deployment verified in handoff.

### Notes

Newly uploaded works are ordinary public profile works; pending approval controls their exhibition membership only. A rejected entry is retained and can be reconsidered by managers. Blocking is exhibition-specific and hides approved membership until unblocked. Existing non-blocking Vite 500kB chunk warning remains. Exhibition WebSocket updates are not included in this release.

## 2026-10-18 - Live countdown on exhibition cards

### Request

Display a countdown on exhibition cards.

### Changes

- Shows days, hours, minutes and seconds until the exhibition event date.
- Updates every second, recalculates after tab visibility changes and stops when the event begins.
- Displays Exhibition started after reaching zero; cleans up timers and listeners on unmount.
- Preserves participation windows and existing exhibition workflows.

### Repositories

- `inkfig-user-FE`: live localized exhibition countdowns.

### Files

- `src/features/exhibitions/ExhibitionCountdown.tsx`: countdown component.
- `src/features/exhibitions/ExhibitionsPage.tsx`: renders countdown on exhibition cards.
- `src/i18n/resources.ts`: Arabic/English time units and status labels.
- `src/styles.css`: compact themed countdown layout.

### API

No API changes.

### Database

No migration required.

### Permissions and scope

- Countdown is public alongside exhibition cards.
- Existing backend authorization is unchanged and remains authoritative.

### Frontend

- Exhibition list cards display four time units with localized numbers, RTL support, light/dark styling and stable-width digits.
- Timer uses existing event_at; no additional network requests.

### Verification

- `[passed] npm.cmd run build` — TypeScript and Vite build.
- `[passed] npm.cmd run test:feed -- tests/exhibitions.test.tsx` — 5 tests.
- `[passed] git diff --check`

### Deployment

- Deploy frontend through the existing Cloudflare workflow.
- No configuration changes or backend deployment required.

### Git

- Branch: `main`
- Commit: `2e18798`
- Push: included in final synchronization and reported in handoff.

### Notes

Countdown targets the exhibition start, not the participation deadline. Browser clock drives the display; backend database time continues to enforce participation windows.

## 2026-10-18 - Upcoming and Past Exhibitions with viewport-sized cards

### Request

Separate exhibitions into Upcoming Exhibitions and Past Exhibitions and decorate cards while keeping each within the visible screen height.

### Changes

- Added independently paginated upcoming/past sections with localized headings and empty states.
- Upcoming cards retain live countdowns; past cards use a Past exhibition badge.
- Added reusable overview cards with uncropped contained banners, two-line name/description previews, date and a View exhibition action.
- Bounded overview-card height by the small viewport unit svh, with vh fallback; on unusually short screens the card's bounded content can scroll without enlarging the card.
- Cards update classification when the scheduled event starts; duplicate-safe continuation keeps each section independently loadable.
- Preserved submission artwork cards, exhibition detail information, moderation, uploads and participation rules.

### Repositories

- `inkfig-user-FE`: section layout, period requests and bounded overview cards.
- `inkfig-main-system`: period filters with independent ordering/pagination.

### Files

- `src/features/exhibitions/ExhibitionsPage.tsx`: separate sections, cursors, date classification and empty states.
- `src/features/exhibitions/ExhibitionCard.tsx`: themed reusable exhibition overview card.
- `src/features/exhibitions/exhibitionApi.ts`: sends optional period query.
- `src/i18n/resources.ts`: English/Arabic headings, badges and descriptions.
- `src/styles.css`: viewport card dimensions, banner containment, limited text, themed hover/focus, RTL and reduced motion.
- `tests/exhibitions.test.tsx`: section separation, countdown visibility, independent continuation and empty states.

### API

- Consumes `GET /api/v1/exhibitions?period=upcoming|past&cursor={cursor}` independently for each section.
- Existing response fields and limit defaults retained.

### Database

No migration required.

### Permissions and scope

- Exhibition sections remain public.
- Existing management and participation UI rules remain; backend continues enforcing authorization.

### Frontend

- Route `/:language/exhibition` shows Upcoming Exhibitions followed by Past Exhibitions.
- Upcoming sorts soonest first; past sorts most recent first.
- Cards fit desktop/mobile viewport height, preserve banner proportions, and link to complete details.
- Arabic/English, RTL, both themes, loading/error/empty states and reduced-motion preferences supported.

### Verification

- `[passed] npm.cmd run test:feed -- tests/exhibitions.test.tsx` — 7 tests.
- `[passed] npm.cmd run build` — TypeScript and production build.
- `[passed] git diff --check`
- `[passed] companion backend tests/type checks and rolled-back Supabase period verification`
- `[not run] real-browser viewport measurement — bounded geometry verified in CSS; no browser tool available in this session`

### Deployment

- Deploy main backend first, then frontend. No migration or configuration change.

### Git

- Branch: `main`
- Commit: `ea027ca`
- Push: final synchronization and push reported in handoff.

### Notes

Past is based on scheduled start because no end date exists. Very short viewports allow internal preview scrolling; full descriptions remain on exhibition details. Existing Vite large-chunk warning is non-blocking.

## 2026-10-18 - Countdown on exhibition details

### Request

Show the live countdown inside an exhibition's details page and confirm participation is blocked outside its configured window.

### Changes

- Reused the existing localized live countdown above the exhibition description.
- Added bounded summary styling for desktop/mobile.
- Verified existing backend date enforcement; no participation logic changed.

### Repositories

- `inkfig-user-FE`: details-page countdown.
- `inkfig-main-system`: inspected only; existing database-time participation checks remain authoritative.

### Files

- `src/features/exhibitions/ExhibitionsPage.tsx`: renders the countdown in details.
- `src/styles.css`: sizes and spaces the details countdown.

### API

No API changes.

### Database

No migration required.

### Permissions and scope

- Countdown remains public with exhibition details.
- Backend continues enforcing participation_opens_at <= database now() < participation_closes_at on every submission, returning 409 outside that window.
- Existing ownership, block and active-account checks remain enforced by the backend.

### Frontend

- Exhibition details now show days/hours/minutes/seconds until the event, or Exhibition started afterward, in both languages/themes.

### Verification

- `[passed] npm.cmd run test:feed -- tests/exhibitions.test.tsx` — 7 tests.
- `[passed] npm.cmd run build` — TypeScript and production build.
- `[passed] git diff --check`
- `[passed] inspected backend submit date predicate and 409 handling`

### Deployment

- Frontend-only deployment through existing workflow. No configuration changes.

### Git

- Branch: `main`
- Commit: `41124e7`
- Push: final synchronization and push reported in handoff.

### Notes

Countdown targets event start, while participation eligibility uses the separate opening/closing dates and is enforced server-side.

## 2026-10-18 - Horizontal two-column exhibition cards

### Request

Apply the approved horizontal exhibition-card preview with banner beside details and countdown.

### Changes

- Desktop overview cards use 45% banner / 55% details and one card per row.
- Moved participation/past badge into the information column, refined typography and added an olive View exhibition action.
- Mobile stacks banner above details; card height remains bounded by the visible viewport.
- Preserved uncropped banners, countdowns, date sorting, independent pagination and exhibition workflows.

### Repositories

- `inkfig-user-FE`: horizontal overview-card layout.

### Files

- `src/features/exhibitions/ExhibitionCard.tsx`: badge placement beside banner.
- `src/styles.css`: responsive two-column cards, spacing, typography and action styling.

### API

No API changes.

### Database

No migration required.

### Permissions and scope

- Public exhibition cards remain visible to all visitors.
- Existing permissions and backend authorization remain unchanged.

### Frontend

- Exhibition overview uses horizontal cards on desktop and stacked cards at the existing 720px mobile breakpoint.
- English/Arabic layout mirrors naturally through direction-aware CSS.
- Light/dark, keyboard focus and reduced-motion behavior retained.

### Verification

- `[passed] npm.cmd run test:feed -- tests/exhibitions.test.tsx` — 7 tests.
- `[passed] npm.cmd run build` — TypeScript and production build.
- `[passed] git diff --check`

### Deployment

- Frontend-only deployment through existing Cloudflare workflow.
- No configuration changes.

### Git

- Branch: `main`
- Commit: `65f8247`
- Push: final synchronization and push reported in handoff.

### Notes

Matches the approved layout concept using existing website typography and controls. Very short screens retain internal content scrolling so cards stay within viewport height.

## 2026-10-18 - Blurred banner fill and exhibition hover transitions

### Request

Fill unused banner-column space with blurred image colors and add exhibition-card hover transitions.

### Changes

- Layered a decorative blurred cover image behind the original contained banner, filling side/top gaps without cropping the foreground.
- Preserved card lift and added subtle brightness/action-arrow transitions with keyboard-focus parity and reduced-motion handling.
- Left exhibition workflows, dimensions, pagination and original storage assets unchanged.

### Repositories

- `inkfig-user-FE`: banner presentation, hover styling and tests.

### Files

- `src/features/exhibitions/ExhibitionCard.tsx`: decorative image layer and original banner class.
- `src/styles.css`: clipped blur, brightness and direction-aware arrow transitions.
- `tests/exhibitions.test.tsx`: banner layering and no-banner fallback regression tests.
- `AGENT_FEATURE_LOG.md`: appended this entry.

### API

No API changes.

### Database

No migration required.

### Permissions and scope

- No permissions or scope changes; public exhibition cards retain existing visibility.
- Backend authorization remains unchanged and authoritative.

### Frontend

- Existing exhibition overview route retains mobile stacking, RTL/LTR, both themes, empty/error/loading states and viewport bounds.
- Original banner stays uncropped; background derives its colors directly from the same image.
- Hover and keyboard-focus transitions honor reduced-motion preferences.

### Verification

- `[passed] npm.cmd run test:feed -- tests/exhibitions.test.tsx` - 9 tests.
- `[passed] npm.cmd run build` - TypeScript and Vite production build.
- `[passed] git diff --check`
- `[not run] browser visual inspection - no browser session used for this ticket`

### Deployment

- Deploy frontend through the existing Cloudflare workflow; no environment changes.
- No special deployment steps.

### Git

- Branch: `main`
- Commit: `aa3282f`
- Push: pending final synchronization; outcome reported in handoff.

### Notes

Existing non-blocking Vite large-chunk warning remains. The blur is decorative only and never modifies the uploaded image.

## 2026-10-18 - Smoother exhibition-card hover animation

### Request

Make the exhibition card animate smoothly on hover.

### Changes

- Extended coordinated transitions to 420ms with eased lift and arrow movement.
- Increased lift to 6px and softened the expanded shadow for clearer hover feedback.
- Preserved uncropped banners, layout, keyboard focus and reduced-motion support.

### Repositories

- `inkfig-user-FE`: hover styling only.

### Files

- `src/styles.css`: refined transition duration, easing, lift and shadow.
- `AGENT_FEATURE_LOG.md`: appended ticket record.

### API

No API changes.

### Database

No migration required.

### Permissions and scope

- No permissions or visibility changes. Backend authorization remains unchanged.

### Frontend

- Exhibition overview cards animate smoothly both entering and leaving hover or keyboard focus.
- Existing responsive layout, localization, forms, pagination and states remain unchanged.

### Verification

- `[passed] npm.cmd run test:feed -- tests/exhibitions.test.tsx` - 9 tests.
- `[passed] npm.cmd run build`
- `[passed] git diff --check`
- `[not run] manual browser inspection - no browser session used`

### Deployment

- Frontend deployment via existing Cloudflare workflow. No special deployment steps.

### Git

- Branch: `main`
- Commit: `2ad747a`
- Push: pending synchronization; actual outcome reported in handoff.

### Notes

Existing non-blocking Vite large-chunk warning remains.
## 2026-10-18 - Consistent 500ms live-search debounce

### Request

Wait until the user stops editing for 500ms before processing character-driven searches.

### Changes

- Standardized account mention suggestions and sidebar account-search requests to a shared 500ms delay.
- Added the same debounce to the administrator's local name/email filter; typing remains immediate.
- Clears obsolete account suggestions/cursors when input changes, cancels scheduled requests on cleanup and ignores superseded responses.
- Protected sidebar pagination against responses from a previous query.
- Explicit artwork submissions, history selection, pagination clicks and backend endpoints remain unchanged.

### Repositories

- `inkfig-user-FE`: live-search timing and response protection.

### Files

- `src/lib/useDebouncedSearch.ts`: shared delay and debounced local search hook.
- `src/features/home/HomePage.tsx`: 500ms account suggestions.
- `src/features/navigation/AppSidebar.tsx`: 500ms discovery requests and stale-pagination guard.
- `src/features/admin/AdminUsersPage.tsx`: debounced local directory filtering.
- `tests/gallery-interactions.test.tsx`: fake-clock tests for delay, timer reset, clearing and unmount cancellation.
- `AGENT_FEATURE_LOG.md`: appended ticket entry.

### API

No API changes. Existing account search endpoints receive fewer requests while typing.

### Database

No migration required.

### Permissions and scope

- Existing roles, profile visibility and administrator directory permissions unchanged.
- Backend authorization remains authoritative and unchanged; debounce is not a security rate limiter.

### Frontend

- Home account mentions, desktop/mobile account discovery and administrator directory use 500ms quiet-time processing.
- Existing localized loading, empty/error feedback, keyboard selection and pagination retained.
- Enter/search-button artwork searches remain explicit immediate actions, not character-driven requests.

### Verification

- `[passed] npm.cmd test` - 69 source/layout checks and 106 component tests before final pagination guard.
- `[passed] npm.cmd run test:feed -- tests/gallery-interactions.test.tsx` - 43 tests after final guard.
- `[passed] npm.cmd run build` - TypeScript and Vite build after final guard.
- `[passed] git diff --check`
- `[not run] manual browser verification - component tests used`

### Deployment

- Frontend-only deployment through existing Cloudflare workflow. No special deployment steps.

### Git

- Branch: `main`
- Commit: `ff454a7`
- Push: pending final synchronization; outcome reported in handoff.

### Notes

Already-dispatched requests may complete on the server, but obsolete results are ignored. Existing non-blocking Vite chunk-size warning remains.

## 2026-10-18 - Shared two-column exhibition details card

### Request

Show the overview-style card at the top of exhibition details, with additional details in its second column and no View exhibition action.

### Changes

- Added a non-linked detail variant to the existing exhibition card, preserving its banner, blur, countdown and responsive layout.
- Placed the complete description, event/participation dates, manager edit action and existing participation controls in the information column.
- Removed the separate hero banner/summary presentation and the detail variant's View exhibition action; listing cards retain that action.
- Preserved viewport bounds through internal information-column scrolling, with untruncated full descriptions.
- Submission/review tabs, approved works, blocking controls and all backend rules remain unchanged.

### Repositories

- `inkfig-user-FE`: shared detail presentation only.

### Files

- `src/features/exhibitions/ExhibitionCard.tsx`: non-linked detail mode with additional information content.
- `src/features/exhibitions/ExhibitionsPage.tsx`: dates, editing and participation inside shared card.
- `src/styles.css`: full-description and grouped date/control styling.
- `tests/exhibitions.test.tsx`: information-column and manager edit-placement checks.
- `AGENT_FEATURE_LOG.md`: appended this entry.

### API

No API changes.

### Database

No migration required.

### Permissions and scope

- Public exhibition details remain visible to visitors; participation and management retain existing role visibility.
- Backend continues validating current permissions, ownership, participation dates and blocks; authorization unchanged.

### Frontend

- Exhibition details use banner/information columns on desktop and stacked layout on mobile.
- Full description and all dates appear alongside countdown, status and existing available controls.
- Detail wrapper is a section, not a link, avoiding nested interactive links/buttons.
- Existing localization, themes, hover/reduced-motion styles, forms and loading/error states remain.

### Verification

- `[passed] npm.cmd run test:feed -- tests/exhibitions.test.tsx` - 11 tests.
- `[passed] npm.cmd run build` - TypeScript and Vite production build.
- `[passed] git diff --check`
- `[not run] browser visual inspection - component workflows and CSS verification used`

### Deployment

- Frontend-only deployment through existing Cloudflare workflow; no special deployment steps.

### Git

- Branch: `main`
- Commit: `62e7e79`
- Push: pending synchronization; outcome reported in handoff.

### Notes

Long descriptions and controls scroll inside the bounded second column rather than increasing card height. Existing non-blocking Vite chunk-size warning remains.

## 2026-10-18 - Restore controls outside exhibition details card

### Request

Keep only exhibition information in the two-column card; restore Edit exhibition and everything below it to original positions.

### Changes

- Returned manager editing to the page header and participation/upload/login controls below the card.
- Retained banner, blur, name, full description, countdown, status and dates inside the card.
- Removed unused in-card participation styling; listing cards, submission tabs and moderation workflows unchanged.

### Repositories

- `inkfig-user-FE`: exhibition layout correction.

### Files

- `src/features/exhibitions/ExhibitionsPage.tsx`: restored control locations.
- `src/styles.css`: removed obsolete nested participation rules.
- `tests/exhibitions.test.tsx`: asserts participation follows card and edit stays in header.
- `AGENT_FEATURE_LOG.md`: appended this ticket.

### API

No API changes.

### Database

No migration required.

### Permissions and scope

- Existing public visibility and management/participation permissions unchanged.
- Backend authorization remains authoritative and unchanged.

### Frontend

- Exhibition detail card contains information only, without a View exhibition action.
- Original participation section and manager header action restored; mobile stacking, themes and localization retained.

### Verification

- `[passed] npm.cmd run test:feed -- tests/exhibitions.test.tsx` - 11 tests.
- `[passed] npm.cmd run build` - TypeScript and Vite build before unused-CSS cleanup.
- `[passed] git diff --check`
- `[not run] browser visual inspection - component tests used`

### Deployment

- Frontend-only deployment via existing Cloudflare workflow. No special deployment steps.

### Git

- Branch: `main`
- Commit: `643541b`
- Push: pending synchronization; outcome reported in handoff.

### Notes

Existing non-blocking Vite chunk-size warning remains.
## 2026-10-18 - Profile exhibition assignment and personal submissions

### Request

Remove the edit plus and detail-card hover movement; add profile-based work assignment, exhibition upload participation, ten-work limit and blurred action navbar with a My submissions page.

### Changes

- Exhibition details now have a responsive blurred toolbar with icon/text Edit exhibition, eligible Participate upload link and My submissions navigation.
- Removed the old existing-work selector from exhibition details. Profile own-post three-dot menus now offer Assign to an exhibition, including mobile menus.
- Added a paginated accessible dialog showing only backend-eligible exhibitions, one selection, loading/empty/error/success states, Escape/backdrop close, keyboard focus containment and scroll lock.
- Exhibition uploads accept one file, show exhibition context, check eligibility before upload and reuse the published work ID if membership submission needs retry.
- Personal page separates approved and pending works with independent server-filtered cursors; collapsed rejection history retains reasons.
- Detail card no longer translates on hover. Listing-card motion, uncropped banners, blur, details, countdown, public approved gallery and management review workflow unchanged.

### Repositories

- `inkfig-user-FE`: toolbar, assignment/upload workflow and personal status page.
- `inkfig-main-system`: eligible listing, server-authoritative active quota and status filtering.

### Files

- `src/features/exhibitions/ExhibitionToolbar.tsx`: blurred action navbar.
- `src/features/exhibitions/AssignExhibitionDialog.tsx`: paginated selection and single-work assignment.
- `src/features/exhibitions/MyExhibitionSubmissionsPage.tsx`: independent approved/pending pages and rejected history.
- `src/features/exhibitions/ExhibitionsPage.tsx`: new toolbar and removal of obsolete participation selector.
- `src/features/exhibitions/exhibitionApi.ts`: eligible lookup and status query client helpers.
- `src/features/profile/ProfilePage.tsx`: owner-menu assignment dialog entry.
- `src/features/works/UploadWorkPage.tsx`: contextual single-work upload and preflight/retry behavior.
- `src/app/AppRouter.tsx`: personal submissions route.
- `src/i18n/resources.ts`: English/Arabic labels, quota and eligibility explanations.
- `src/styles.css`: glass toolbar, stationary detail card, responsive dialog/status grids and mobile owner menu.
- `tests/exhibitions.test.tsx`, `tests/gallery-interactions.test.tsx`, `tests/mobile-profile.test.tsx`: updated workflow, eligibility, paging, owner-menu and upload-retry coverage.

### API

- Consumes `GET /api/v1/exhibitions/eligible` with optional owned work_id/exhibition_id and bounded cursors.
- Consumes `GET /api/v1/exhibitions/{id}/submissions?scope=mine&status=approved|pending|rejected` using separate cursors.
- Reuses single-work `POST /api/v1/exhibitions/{id}/submissions`, upload/publish and existing management APIs.
- Handles backend permission, block, closed-window, duplicate and quota failures without bypassing review.

### Database

- Migration: `20261018_014_index_active_exhibition_submissions.sql` in main backend, applied successfully to Supabase.
- No frontend-owned schema. Partial index supports backend quota/eligibility; no data removed or rewritten.

### Permissions and scope

- Profile assignment only appears for own posts with exhibitions.participate, inside existing owner controls.
- Edit/review UI remains supervisor/admin/system-administrator scoped across exhibitions.
- Eligible participation requires current backend permission, verified active account, owned published work, open window, no block and fewer than ten pending/approved memberships.
- Backend validates permissions/scope, limits and moderation; frontend eligibility is only a UX aid.

### Frontend

- Route `/:language/exhibition/:exhibitionId/submissions` requires sign-in and shows private status sections with independent loading/errors/empty states/load-more.
- Route `/:language/upload?exhibition={id}` shows exhibition context, one-file input and Submit for approval action.
- Profile three-dot menu opens selection dialog; invalid/full/blocked/closed/already-assigned exhibitions are absent.
- Existing Arabic/English, RTL/LTR, light/dark, reduced motion and responsive gallery navigation preserved.

### Verification

- `[passed] npm.cmd test` - 69 source/layout checks and 114 component tests.
- `[passed] npm.cmd run build` - strict TypeScript and Vite build.
- `[passed] companion backend tests, mypy and rolled-back real Supabase quota/eligibility verification`
- `[passed] git diff --check`
- `[failed] initial updated workflow test - obsolete selector expectation; corrected to toolbar participation action.
- `[failed] first upload-retry regression - unstable dependency could reset retained publication; changed to stable actor/language dependencies and final full rerun passed.
- `[not run] real browser visual inspection - component workflows and responsive CSS verified`

### Deployment

- Main backend/migration first, then frontend via existing Cloudflare workflow. No configuration or secret changes.

### Git

- Branch: `main`
- Commit: `651188a`
- Push: pending final synchronization; verified outcome reported in handoff.

### Notes

Active quota is ten pending plus approved works per user per exhibition; rejections free capacity. Profile publication remains public independent of exhibition review. If membership fails after publication, retry submits the same profile work rather than uploading another. Available exhibitions have an open participation window and future start; no event-end field exists. Existing non-blocking Vite large-chunk warning remains.
## 2026-10-18 - Sticky exhibition action navbar

### Request

Keep the exhibition page navbar visible while scrolling.

### Changes

- Made the exhibition toolbar sticky with a 12px top gap plus device safe-area inset.
- Added stacking above exhibition cards while preserving blurred surfaces, wrapping and existing controls.
- Shared toolbar styling also keeps personal-submissions back navigation sticky.
- All workflows and unrelated navigation intentionally unchanged.

### Repositories

- `inkfig-user-FE`: exhibition toolbar positioning.

### Files

- `src/styles.css`: sticky positioning, safe-area offset and stacking.
- `tests/exhibition-layout.test.mjs`: regression coverage for sticky/blur/wrapping rules.
- `AGENT_FEATURE_LOG.md`: appended ticket entry.

### API

No API changes.

### Database

No migration required.

### Permissions and scope

- No permissions or visibility changes; backend authorization remains unchanged.

### Frontend

- Exhibition detail and personal-submissions toolbars remain visible as their pages scroll.
- Mobile/desktop, RTL/LTR, themes and existing action states preserved.

### Verification

- `[passed] node --test tests/exhibition-layout.test.mjs` - 1 test.
- `[passed] npm.cmd run test:feed -- tests/exhibitions.test.tsx` - 15 tests.
- `[passed] npm.cmd run build`
- `[passed] git diff --check`
- `[not run] real browser scroll inspection - CSS and component tests used`

### Deployment

- Frontend deployment via existing Cloudflare workflow. No special deployment steps.

### Git

- Branch: `main`
- Commit: `cb64f12`
- Push: pending synchronization; outcome reported in handoff.

### Notes

Existing non-blocking Vite chunk-size warning remains.
## 2026-10-18 - Exhibition back arrows and title hierarchy

### Request

Replace Back to exhibition text with an arrow control and improve exhibition title presentation.

### Changes

- Added reusable icon-only back links with accessible labels, native tooltips, keyboard focus styling and RTL-mirrored arrows.
- Detail toolbar points back to exhibition discovery; personal submissions points back to its exhibition. Explicit destinations remain safe for direct visits.
- Removed the duplicate outside title and promoted the card title to the page's single h1 with balanced responsive typography.
- Preserved sticky blur, actions, details, viewport bounds and all participation/moderation behavior.

### Repositories

- `inkfig-user-FE`: navigation and title presentation.

### Files

- `src/features/exhibitions/ExhibitionBackButton.tsx`: accessible shared arrow link.
- `src/features/exhibitions/ExhibitionToolbar.tsx`: discovery back arrow.
- `src/features/exhibitions/MyExhibitionSubmissionsPage.tsx`: exhibition back arrow.
- `src/features/exhibitions/ExhibitionCard.tsx`: semantic main detail heading.
- `src/features/exhibitions/ExhibitionsPage.tsx`: removes duplicate heading/back text.
- `src/styles.css`: responsive title typography and arrow control states.
- `tests/exhibitions.test.tsx`: icon-only destinations, labels and single-h1 regression coverage.
- `AGENT_FEATURE_LOG.md`: appended ticket record.

### API

No API changes.

### Database

No migration required.

### Permissions and scope

- No permission, role or visibility changes; backend authorization remains unchanged.

### Frontend

- Exhibition detail title appears once prominently beside its banner.
- Both exhibition and personal-submission sticky toolbars use accessible arrow navigation instead of visible back text.
- Existing English/Arabic strings reused; mobile touch target, RTL direction, both themes and focus feedback supported.

### Verification

- `[passed] npm.cmd run test:feed -- tests/exhibitions.test.tsx` - 16 tests.
- `[passed] node --test tests/exhibition-layout.test.mjs` - sticky regression test.
- `[passed] npm.cmd run build`
- `[passed] git diff --check`
- `[failed] initial build - removed-header condition narrowed selected to null; simplified listing heading and final build passed.
- `[not run] real-browser visual inspection - component tests and responsive CSS used`

### Deployment

- Frontend-only deployment through existing Cloudflare workflow. No special deployment steps.

### Git

- Branch: `main`
- Commit: `f258aff`
- Push: pending synchronization; outcome reported in handoff.

### Notes

Back controls use known parent routes rather than browser history, avoiding accidental navigation outside InkFig after direct links. Existing non-blocking Vite chunk warning remains.
## 2026-10-18 - Fixed exhibition navigation and unified submission records

### Request

Fix the action navbar, move review into it, hide content below the banner before launch and modernize owner/admin submissions as one filtered record list with reviewed deletion behavior.

### Changes

- Replaced sticky with fixed navigation aligned to the page container by measured bounds; resize observation reserves wrapped toolbar height and supports RTL/mobile safe areas.
- Added navbar Review submissions link and dedicated manager review route, moving approval/rejection/block/unblock controls out of exhibition details.
- Exhibition details show no public works/empty state before start; loaded pages update at launch and then fetch the public gallery.
- Replaced separated personal sections with one thumbnail/title/status record list, All plus Approved/Rejected/Pending dropdown and bounded server-filtered pagination. Manager review uses the same layout.
- Record clicks load the full artwork modal; added optional contextual content to show submission rejection and deletion-request reasons without changing other modal consumers.
- Added confirmed pending withdrawal, required-reason approved-deletion request, manager deletion decisions and pending-request badges. Original profile works remain intact.
- Retained manager block/unblock pagination, original artwork interactions, upload workflow, quota and existing backend authorization rules.

### Repositories

- `inkfig-user-FE`: navigation, records, filters, modals and decisions.
- `inkfig-main-system`: launch gating, withdrawal APIs, audit history and owner-deletion bypass guard.

### Files

- `src/features/exhibitions/ExhibitionNavbar.tsx`: fixed geometry/height alignment and resize cleanup.
- `src/features/exhibitions/ExhibitionToolbar.tsx`: review navigation in fixed bar.
- `src/features/exhibitions/ExhibitionsPage.tsx`: launch-only public content and removed inline review controls.
- `src/features/exhibitions/MyExhibitionSubmissionsPage.tsx`: shared owner/manager record view and action dialogs.
- `src/features/exhibitions/exhibitionApi.ts`: withdrawal response fields and mutation helpers.
- `src/features/home/ArtworkDetailModal.tsx`: optional submission context inside standard full artwork card.
- `src/app/AppRouter.tsx`: manager review route.
- `src/i18n/resources.ts`: bilingual status/filter/deletion/reason labels.
- `src/styles.css`: fixed bar, responsive records, thumbnails and context presentation.
- `tests/exhibitions.test.tsx`, `tests/exhibition-layout.test.mjs`: launch visibility, geometry resize, filters, opening rejected cards and withdrawal/decision checks.

### API

- Consumes owner `POST /api/v1/exhibitions/{id}/submissions/{submission_id}/withdrawal` and manager `PATCH` on the same path.
- Uses existing mine/manage status-filtered submission pagination, full work details, likes/saves and block/unblock APIs.
- Approved withdrawal requires reason and does not remove the record while waiting. Backend errors preserve data and show feedback.

### Database

- Migration: `20261018_015_exhibition_withdrawal_requests.sql` in main backend, applied successfully.
- Adds nullable request metadata and protected decision audit history. No frontend-owned schema or deletion of original works/storage.

### Permissions and scope

- Personal page requires sign-in and backend checks current owner participation permission.
- Review route/UI is supervisor/admin/system-administrator scoped; backend independently verifies current management permission.
- Pending own entries may be withdrawn immediately; approved membership removal needs management approval and a user-entered reason.
- Owner profile deletion is backend-blocked while approved exhibition memberships remain, preventing bypass.

### Frontend

- Routes `/:language/exhibition/:exhibitionId/submissions` and new `/:language/exhibition/:exhibitionId/review` show shared records with status dropdown, independent continuation, loading/error/empty/success states.
- Thumbnail/title/status open the artwork card, including explicit rejection reason and private deletion context.
- Fixed toolbar remains at top regardless of scroll; container width/offset and placeholder height update with responsive wrapping.
- Reason dialogs support confirmation, disabled busy actions, focus containment, Escape, backdrop close and scroll lock.
- Arabic/English, RTL arrows/layout, light/dark, uncropped thumbnails and existing interactions preserved.

### Verification

- `[passed] npm.cmd test` - 70 source/layout checks and 120 component tests before final added resize-geometry regression.
- `[passed] npm.cmd run test:feed -- tests/exhibitions.test.tsx` - 22 tests after final additions.
- `[passed] npm.cmd run build` - strict TypeScript and Vite production build.
- `[passed] companion backend tests, mypy and real rolled-back Supabase lifecycle`
- `[passed] git diff --check`
- `[failed] initial updated UI tests - obsolete detail label and synchronous filter-list lookup; corrected expectations and awaited loading, reruns passed.
- `[not run] physical browser visual verification - mocked geometry and component behavior tested`

### Deployment

- Deploy main backend after migration015, then frontend through existing Cloudflare workflow. No environment changes.

### Git

- Branch: `main`
- Commit: `df4790b`
- Push: pending final synchronization; outcome reported in handoff.

### Notes

Deletion removes only exhibition membership. Approved entries stay visible after launch while deletion awaits review; rejected deletion requests leave membership approved. Pending approved-deletion requests are included with approved records and visibly badged. Existing non-blocking Vite chunk warning and no exhibition realtime updates remain.

## 2026-10-18 - Mobile profile pager, clean artwork taps and header recovery

### Request and changes

- Mobile own-profile Posts/Saved/Likes now use a finger-following three-panel pager with eased settling and edge resistance. Horizontal intent is distinguished from vertical scrolling; short/cancelled gestures settle back, multi-touch is ignored, swipe-generated clicks are suppressed and a new deliberate tap remains usable. Inactive panels are inert/aria-hidden; contents are memoized during dragging. Desktop and public-profile grids retain single-section rendering. Existing pagination, ownership controls and exhibition assignment remain intact.
- Corrected a shared mobile CSS selector whose display:block rule for owner menus also exposed card metadata. Metadata/reaction controls are hidden and noninteractive on unopened phone cards; profile owner menus remain available. Touch movement/cancellation suppresses incidental clicks without intercepting vertical scrolling, while a stationary tap opens the card once. Removed mobile artwork hover zoom.
- Drawer header now places the InkFig logo at physical top-left and close control at physical top-right. Theme/language are icon-only, side-by-side below Logout, aligned right with a gap and no divider. Deferred language switching, labeled navigation rows, logout order, permissions, focus containment and background scroll locking are preserved.
- Mobile search uses a 16px input and bounded widths to prevent input-triggered zoom/overflow; profile tracks are clipped rather than creating horizontal page scroll. Search submission/recent execution and Escape release mobile input focus, and leaving the mobile search form dismisses account suggestions. Browser pinch zoom/accessibility remains enabled; browser zoom is not forcibly changed.
- Audited header behavior after search dismissal/submission, retained header-button focus, notifications, Find users, drawer/artwork body locking/restoration, keyboard/viewport resizing and page restoration. Replaced broad focus-within pinning with actual search-input focus, and rebase tracking on window/visual-viewport resize and pageshow. Existing scroll-lock restoration handling and gradual motion remain.

### Repositories and files

All three repositories checked clean, switched to main and pulled before changes. New exhibition commits in frontend/main backend were retained. Frontend-only changes: CardMedia, HomePage/scroll hook, MobileNavigation, ProfilePage/swipe hook/new ProfilePager, mobile CSS, associated tests and this log. Both backends unchanged by this ticket.

### API, database, permissions and scope

No API, migration, database, storage, authorization, dependency or backend/SnapStart changes. Existing owner/edit/delete/exhibition-assignment permissions preserved. Runtime and visual changes are scoped to the existing 720px phone breakpoint; desktop hover, keyboard behavior and layouts remain unchanged. No generated assets, secrets or unrelated changes committed.

### Verification

197 tests passed (71 foundation/layout and 126 component/feed), including exhibition workflows. New checks cover finger-following/settling/inactive pager content, next-tap availability after scrolling, one-tap mobile card opening versus drag rejection, search focus release (including native keyboard dismissal), drawer logo/close/preferences layout, zoom-safe input sizing, clipped horizontal tracks, and header recovery after panels, restored button focus, keyboard resize, viewport resize and pageshow. Strict TypeScript/Vite production build and git diff --check passed. Updated source assertions for per-page ownership and separated metadata/owner-menu selectors. Existing non-blocking Vite bundle-size warning and jsdom unimplemented scrollTo notices remain; no checks bypassed. Live browser/physical-phone visual verification not performed.

### Deployment

Frontend-only existing Cloudflare main workflow; no backend deployment or migration. Deployment outcome reported in handoff.

### Git

Branch: fix/mobile-swipe-card-header. Exact commit/push/deployment results reported in handoff. Fetch/rebase before feature-branch push, then authorized fast-forward main merge/push. Earlier log entries and other agents' exhibition work preserved; conflicts reported in handoff.
## 2026-10-18 - Read-only manager exhibition artwork popup and synchronization

### Request

Finish the exhibition workflow and ensure manager record clicks open the artwork on the same page without likes count, save or other interactive options.

### Changes

- Added an opt-in read-only artwork modal mode for exhibition review only.
- Manager previews retain full artwork details, status, rejection/deletion context and close control; remove social/moderation/owner controls, profile navigation and external-link actions.
- External work URLs remain visible as plain text; video controls are suppressed in read-only mode.
- Home/profile/personal artwork previews retain their existing behavior by default.
- Merged incoming mobile fixes from origin/main, preserving all source changes and both appended feature-log entries. Only the append location in the log conflicted; resolved by retaining both entries.

### Repositories

- `inkfig-user-FE`: read-only manager preview and integration verification.
- `inkfig-main-system`: previously completed withdrawal release verified deployed; no additional backend edits in this follow-up.

### Files

- `src/features/home/ArtworkDetailModal.tsx`: opt-in read-only content/actions behavior.
- `src/features/exhibitions/MyExhibitionSubmissionsPage.tsx`: manager preview selects read-only mode.
- `src/styles.css`: readable wrapped noninteractive work URLs.
- `tests/exhibitions.test.tsx`: ensures review preview stays in the record page with one close button and no navigation/action links.
- `AGENT_FEATURE_LOG.md`: retains both concurrent entries and appends this follow-up.

### API

No API changes in this follow-up. The companion withdrawal POST/PATCH routes are confirmed present in production OpenAPI.

### Database

No migration required for the read-only popup. Companion migration `20261018_015_exhibition_withdrawal_requests.sql` was applied and tested earlier in this release.

### Permissions and scope

- Read-only mode is used in the supervisor/admin/system-administrator review route, not ordinary home/profile browsing.
- Backend management/ownership/withdrawal authorization remains authoritative and unchanged.

### Frontend

- Review record clicks fetch and display the standard artwork card inline as a modal on the same route.
- No likes count, save, profile/external navigation, edit/delete/report/moderation controls appear inside that preview; management remains on the underlying records.
- Close/Escape/backdrop behavior, rejection reasons, natural image proportions, localization and mobile fixes remain intact.

### Verification

- `[passed] npm.cmd test` - 71 source/layout checks and 133 component tests after integrating remote mobile changes.
- `[passed] npm.cmd run build` - TypeScript and Vite build.
- `[passed] git diff --check`
- `[passed] main-backend GitHub deployment` - successful, health200 and withdrawal routes present in production schema.
- `[not run] physical browser visual inspection - component behavior and geometry regression checks used`

### Deployment

- Main backend already deployed successfully. Publish combined frontend through existing Cloudflare workflow.
- No additional configuration, secrets or migrations.

### Git

- Branch: `main`
- Commit: `a5f4dcb`; integration merge: `1942d30`.
- Push: pending final synchronization; outcome reported in handoff.

### Notes

Preserved incoming commit `2c02204` mobile improvements and all prior exhibition work. Existing non-blocking Vite chunk warning and jsdom scrollTo notices remain.

## 2026-10-18 - Watercolor authentication themes and centered artwork blur

### Request and changes

- Applied the supplied watercolor/glass direction across sign-in, sign-up/create-account, forgot/reset-password stages and email verification on desktop, tablet and phone. Cream/light and deep-green/dark surfaces use readable theme-specific text, inputs and buttons, thin olive borders, subtle blur and no multicolor top stripe. Kept theme/language controls physically top-right with existing RTL forms and reduced-motion behavior. Long registration flows scroll with the page, and full-name/date rows align with paired password fields.
- Created two background-only watercolor assets using the built-in image-generation skill. No text/forms/logo baked into assets. Optimized final JPEGs total 608,642 bytes without resizing; existing scenic assets and canonical logo were not overwritten. Saved prompts, provenance and paths in docs/auth-watercolor-design.md.
- Shared AuthLogo renders only the trusted bundled official SVG, preserving geometry and fig. Auth-scoped CSS gives the pen nib deep-olive/cream theme contrast and adjusts the dark leaf tint. No user-provided markup is injected. Verification now shares the same logo/background/header controls and removes redundant branding/language controls.
- Shared ArtworkMedia centers the sharp original horizontally and vertically within the full available media column, preserving natural proportions and contain sizing. A decorative, clipped, image-derived 24px blur at low opacity fills only spare space behind the foreground. Originals are bounded by the actual column on desktop/tablet/mobile; no cropping/stretching or file/storage changes. Transparent foregrounds retain a neutral theme surface. Image failures show existing localized feedback; videos retain a single player and read-only controls behavior.

### Repositories and files

All three repositories checked clean and main pulled before implementation; incoming exhibition/read-only preview work retained. Frontend only: auth pages/new AuthLogo, ArtworkDetailModal/new ArtworkMedia, styles, two JPEG assets, asset documentation, auth/media tests, updated branding checks and this log. Both backend repositories unchanged.

### API, database, permissions and scope

No API, migration, database, storage, embedding, authentication/authorization, dependency or backend/SnapStart changes. Registration fields (including optional avatar), validation, verification/reset stages, resend limits, role/owner permissions and manager read-only preview semantics preserved. No credentials, generated build output or unrelated local configuration committed.

### Verification

213 tests passed (73 foundation/layout and 140 component/feed), including exhibition review and read-only previews. New checks cover all auth page shells in English/Arabic, trusted logo theme hooks, input/registration semantics, decorative versus accessible foreground images, failed-image recovery, single-player/read-only video behavior, centered contain layout and responsive bounds. Strict TypeScript/Vite production build and git diff --check passed. Existing non-blocking large-bundle warning and jsdom scrollTo notices remain; no failed checks bypassed.

Headless Edge visual review completed for desktop light/dark login, Arabic registration, true 390px iframe login/reset layouts and a wide-image/taller-info artwork fixture showing equal top/bottom blur margins. Interactive browser helper failed with the Windows sandbox lock error; headless rendering used instead. Physical devices and live authenticated artwork were not visually tested. Temporary fixtures/server stopped and excluded from production/commit.

### Deployment

Frontend-only existing Cloudflare main workflow; no backend deployment or migration. Deployment outcome reported in handoff.

### Git

Branch: feature/auth-watercolor-artwork-framing. Commit/push/deployment outcomes reported in handoff. Fetch/rebase before branch push, then authorized fast-forward main merge/push. Earlier log entries and concurrent exhibition work preserved; conflicts reported in handoff.

## 2026-10-18 - Sign-in surface corrections and four-sided artwork framing

### Request and changes

- Added a sign-in-only class and root scrollbar override: no forced/reserved scrollbar track on sign-in, while short-screen content remains vertically scrollable. Other routes retain their existing scrollbar behavior.
- Restored the original cream pen nib in light authentication styling, matching dark mode; retained deep-olive nib details and canonical logo geometry. Updated the design note accordingly.
- Sign-in email/password inputs and password wrapper now use transparent backgrounds matching the glass form in normal/hover/focus states. Scoped light/dark autofill inset surfaces and text colors cover browser blue autofill coloring, including the focused password-input specificity case. Existing validation, password visibility and authentication behavior unchanged.
- Increased artwork backdrop opacity to .7 with restrained saturation (1.15) and brightness (.85), retaining the soft 24px blur and sharp unchanged original. Added 20–36px padding on every edge and a bounded desktop minimum media width so small square images have visible left/right breathing room as well as centered top/bottom space. Mobile removes the minimum-width constraint; contain bounds, read-only previews and video behavior preserved.

### Repositories and files

All three repositories checked clean and pulled main before edits. Frontend only: LoginPage, styles, design notes, related layout/branding tests and this log. Both backends unchanged.

### API, database, permissions and scope

No API, migration, database, storage, embedding, authentication/authorization, dependency or backend/SnapStart changes. No original images modified, no secrets/configuration/build output committed.

### Verification

214 tests passed (74 foundation/layout and 140 component/feed). Added scoped sign-in scroll/autofill/password-wrapper assertions and updated cream-nib/richer-blur/four-sided-spacing checks. Strict TypeScript/Vite production build and git diff --check passed. Existing non-blocking Vite bundle warning and jsdom scrollTo notices remain; no failed checks bypassed.

Headless Edge sign-in render reviewed without hiding browser scrollbars; confirmed no visible sign-in track and cream nib. A 225px square-artwork fixture confirmed sharp original centered with visible space on all four sides and stronger image-derived color. Physical devices, live saved-credential autofill and the user's actual uploaded artwork were not exercised. Temporary fixtures and preview server removed/stopped before handoff.

### Deployment and Git

Frontend-only existing Cloudflare main workflow; no backend deployment or migration. Branch: fix/signin-fields-artwork-spacing. Fetch/rebase before branch push, followed by authorized fast-forward main merge/push. Exact commit, conflicts, push and deployment outcomes reported in handoff. Previous feature-log entries preserved.

## 2026-10-18 - Creator identity below masonry artwork cards

### Request and changes

Added an always-visible circular creator avatar and artist name beneath each homepage gallery card using the supplied visual concept. The identity row links through the existing creator-profile/login route and uses initials only when no avatar is available or its image fails. Theme colors and RTL alignment follow existing conventions. Infinite scrolling and incremental shortest-column masonry remain intact: the precomputed layout reserves 40px per creator row, preserving image aspect ratios and preventing card overlap or batch repositioning.

### Repositories and deployment

Matching feature/gallery-creator-rows branches in main-system and user-FE. Deploy main-system first to provide optional artist_avatar_url in feed, work and search responses, then frontend. No database migration, new permissions, environment variables or SnapStart state.

### Verification

216 tests passed (74 foundation, 142 component), including creator profile/avatar rendering, image-failure fallback and unchanged masonry positions after appending a batch with creator-row height. Strict TypeScript and Vite production build passed with its existing chunk-size warning; git diff --check passed. Backend Python tests/mypy could not execute locally because Python is unavailable. Live browser visual verification not performed.

### Git

Branch: feature/gallery-creator-rows. Fetch/rebase before branch push and authorized fast-forward main merge/push. Commit hashes and push results reported in handoff; previous entries preserved.

## 2026-10-18 - Apply artwork blur only when the layout has unused space

### Request and changes

Opened images now receive the existing richer decorative blur only when their unframed rendered size leaves more than two pixels of horizontal or vertical unused space. Removed unconditional media padding/minimum width. Fitting images retain their natural contain size with no blur or extra framing. Images with gaps keep centered four-sided breathing room through a visual-only scale; measuring untransformed dimensions prevents framing from manufacturing its own permanent gap. Rechecks on image load, container/image resize and viewport resize, with observer/listener cleanup and fresh image elements when switching URLs. Videos, failed-image feedback and read-only previews retain existing behavior. No uploaded files or actual image pixels are changed.

### Repositories and files

All three repositories checked clean and pulled main; incoming creator-row work preserved. Only inkfig-user-FE changed: ArtworkMedia.tsx, styles.css, auth/media component and layout tests, and this log. Both backends unchanged.

### API, database, permissions and scope

No API, migration, database, storage, embeddings, authentication/authorization, dependencies, configuration or backend/SnapStart changes. Applies to shared opened artwork previews on desktop and mobile, with existing themes/localization unchanged.

### Verification

219 tests passed (74 source/layout and 145 component/feed). Checks cover fitting images, subpixel tolerance, vertical and horizontal gaps, resize removal/reapplication without a feedback loop, work switching, image failure and single-player/read-only video behavior. Initial new regression exposed retained mocked image dimensions across URL changes; keying the image by URL fixed fresh-element behavior and the full rerun passed. Strict TypeScript/Vite production build and git diff --check passed. Existing non-blocking bundle-size warning and jsdom scrollTo notices remain.

Headless Edge checked the actual component with production CSS: a 400x650 image in a 400x650 column had no backdrop/framing, while a 225x225 image in a 225x650 column had conditional framing and blur. Physical devices/live authenticated artwork were not exercised. Temporary fixture files removed and no-hot-refresh preview stopped; no generated output committed.

### Deployment and Git

Frontend-only existing Cloudflare main workflow; no backend deployment or migration. Branch: fix/conditional-artwork-blur. Fetch/rebase before branch push, followed by authorized fast-forward main merge/push. Exact commit, push, conflicts and deployment results reported in handoff; all previous feature-log entries preserved.

## 2026-10-18 - Reveal creator names beside avatars on hover

### Request and changes

Creator identity rows below gallery cards show only the circular avatar at rest. Hovering the avatar/link or keyboard-focusing it expands a softly tinted name pill with a subtle fade and horizontal reveal. Names collapse when hover/focus ends. The fixed 40px row height and existing masonry geometry are unchanged; long names truncate within card width. Arabic reveal direction is mirrored and reduced-motion preferences disable transitions. Existing accessible creator labels and profile links retained.

### Verification and deployment

219 tests passed (74 source/layout and 145 component/feed). TypeScript/Vite production build passed with the existing chunk-size warning; git diff --check passed. CSS-only frontend deployment; no backend, database, API, permissions or SnapStart changes. Live browser visual verification not performed.

### Git

Branch: fix/creator-avatar-hover-name. Fetch/rebase before branch push and authorized fast-forward main merge/push. Commit/push outcomes reported in handoff; prior entries preserved.

## 2026-10-18 - Save-only gallery hover overlay

### Request and changes

Gallery card hover now exposes only the existing Save icon at the physical top-right in both reading directions. Scoped CSS hides the card's like control, category tag and duplicate creator overlay. Creator avatar/name reveal below each card and detail-view interactions remain unchanged. Existing Save authorization, hover/keyboard interaction and mobile presentation retained. Masonry sizing and appending are untouched.

### Verification and deployment

219 existing tests and TypeScript/Vite production build passed, with the existing bundle-size warning; git diff --check passed. Frontend-only CSS deployment, no database, API, permission, backend or SnapStart changes. Live visual verification not performed.

### Git

Branch: fix/card-save-only-hover. Fetch/rebase before push and authorized fast-forward main merge/push. Commit/push results reported in handoff; earlier entries preserved.

## 2026-10-18 - Match profile card Save-only hover

### Request and changes

Applied gallery Save-only hover presentation to profile artwork grids, including posts, likes and saved collections. Hides like/category/creator overlays and positions the existing authorized Save control at the physical top-right. Post-management menus, detail controls, masonry and mobile behavior remain unchanged.

### Verification and deployment

219 existing tests, strict TypeScript/Vite build and git diff --check passed; existing bundle-size warning remains. CSS-only frontend deployment; no backend, database, API, permission or SnapStart changes. Live browser visual verification not performed.

### Git

Branch: fix/profile-save-only-hover. Fetch/rebase before push and authorized fast-forward main merge/push. Commit and push results reported in handoff; prior entries preserved.

## 2026-10-18 - Stationary sign-in, formal registration and rotating search hints

### Request

Keep sign-in from moving vertically, substantially enlarge and reorganize signup without profile-picture upload, and alternate two relevant search placeholders smoothly following the supplied recording.

### Changes

- Scoped sign-in to the dynamic viewport with root/body scrolling disabled only on that route. Compact short-screen typography/logo/spacing fits ordinary phones. The stationary card retains internal overflow only when its content cannot fit (landscape, keyboard or enlarged content), keeping all controls reachable.
- Expanded desktop signup from 820px to a bounded 1120px form, with a logo/title header, semantic personal-details and account-security fieldsets, aligned fields, restrained dividers and one centered submission action. Stacks sections/fields for narrow screens and follows RTL layout. Existing cream/deep-green watercolor glass themes remain intact.
- Removed signup's avatar picker, file validation/upload and avatar request/navigation metadata. Existing required fields, university-email/phone/password checks, backend registration, verification and resend-limit state remain. Existing profile avatar changes/default initials and optional backend contract were not removed.
- Added decorative, localized search hints: Search art and Search @artist's work. Eight-second two-hint cycle gently slides/fades, pauses/hides on focus or typed content, and becomes a static artwork hint after selecting an artist. Stable accessible search label/native fallback, selected-user chips, actual search/filtering, history, suggestions, keyboard behavior and mobile focus/dismissal stay unchanged. Overlay cannot intercept taps; reduced-motion users get a static hint.

### Repositories

All three repositories checked clean and main pulled before edits. Only inkfig-user-FE changed. Incoming creator-hover and save-only card styling retained; both backends unchanged.

### Files

SignupPage.tsx, HomePage.tsx, new SearchHints.tsx, resources.ts, styles.css, auth/media design and layout tests, foundation tests, gallery interaction tests, and this log.

### API

No endpoint/contract changes. Signup submits existing required registration data without optional avatar fields; no upload preparation/storage request is made by this form.

### Database

No migration, database, storage, embedding or backend/SnapStart changes.

### Permissions and scope

No authentication/authorization, roles or access-scope changes. Backend validation remains authoritative. No credentials, dependencies, configuration, generated build output or supplied recording committed.

### Frontend

English/Arabic, light/dark, desktop/tablet/phone supported. Recovery/verification behavior, profile picture management and gallery/detail functionality unchanged.

### Verification

- Passed 228 tests (76 source/layout, 152 component/feed), including required signup payload without avatar, verification navigation, email/phone/password failures before requests, named sections, localized hints, search hit area/value behavior, all existing search/history/mobile and artwork regressions.
- Strict TypeScript and Vite production build and git diff --check passed. Existing non-blocking chunk-size warning and jsdom scrollTo notices remain. Initial source assertion prohibited old signup helper text; updated to require the new accessible email/phone descriptions, then full verification passed.
- Reviewed recording frames at multiple timestamps in an isolated headless browser. Headless Edge checked actual built routes: desktop signup 1118px inner width; 390x667 sign-in had identical card position before/after attempted page scroll and no horizontal overflow; 844x390 sign-in stayed stationary with a bounded internally scrollable card; 390px Arabic/dark signup stacked without horizontal overflow. Checked mobile home hint phases at 0/4000ms: exactly one visible hint each, no width shift. Local gallery API unavailable in preview, so authenticated/live search results and physical device keyboards were not tested.
- Temporary reference copy/review pages excluded and removed through the final build; preview servers stopped. Original user recording untouched.

### Deployment

Frontend-only existing Cloudflare main workflow; no backend deployment, migration or configuration needed. Deployment outcome reported in handoff.

### Git

Branch: feature/auth-layout-search-hints. Fetch/rebase before branch push, followed by the authorized fast-forward main merge/push. Commit hash, push/merge status, conflicts and deployment outcome reported in handoff. All previous feature-log entries preserved.

## 2026-10-18 - Add Other artwork category filter

### Request and changes

Added Other / أخرى to the existing homepage category filters with code other. Preserved search, masonry, pagination, styling, permissions and existing category behavior. Upload categories already load dynamically from the main API.

### Repositories and files

inkfig-user-FE: HomePage.tsx, resources.ts, foundation.test.mjs and this log. Matching main-system branch seeds the new database category. No user-system changes.

### Verification

228 tests passed (76 source/layout and 152 component). Strict TypeScript/Vite production build and git diff --check passed; existing non-blocking bundle warning remains. Initial sandboxed test/build could not load esbuild configuration; identical commands passed with required permissions. Live browser not exercised.

### Deployment

Apply main-system migration 20261018_016_add_other_work_category.sql before frontend deployment through the existing Cloudflare workflow. No API contract, authorization, environment or SnapStart changes. Deployment outcome reported in handoff.

### Git

Branch: feature/other-artwork-category. Focused commit, fetch/rebase, branch push and authorized fast-forward main merge/push; exact hashes and outcomes reported in handoff. Earlier entries preserved.

## 2026-10-18 - Polish auth sizing and redesign shared upload forms

### Request

Slightly enlarge sign-in, compact/reorder signup and lower its heading text, restyle normal/exhibition uploads using the supplied icon-led layout and work-type tiles without tips/art/background, and replace sliding search hints with quick fades.

### Changes

- Sign-in form grows from 620px to 660px maximum width; normal logo grows to 224px and short-screen logo to 140px. Existing stationary viewport and accessible short-screen overflow remain.
- Signup uses a smaller 1040px maximum width, tighter padding/gaps and header, with heading text lowered 12px relative to its logo. Account-security fields precede personal details in DOM/keyboard order, placing security left and personal details right in English; Arabic follows the existing mirrored reading direction. Signup scrollbar track is hidden without blocking necessary scrolling on phones/short screens.
- Normal artwork upload and exhibition participation upload share the same redesigned component: icon-led heading/title/description/links, real character counts retaining 160/2000 limits, separate dashed file picker/preview panel, contextual Cancel and upload/submit actions. No reference background, tips or decorative drawings added; flat surfaces use existing cream/deep-green theme tokens.
- New WorkTypePicker renders every API-provided category, including Other, as an icon tile with a native required radio and visible selected/keyboard-focus states. English/Arabic names, RTL logical spacing and busy-disabled controls preserved. Responsive panels stack on small screens and category tiles adapt between two/three columns.
- File panel supports actual drag/drop and click/change-file selection using shared validation, preserves previews/object-URL cleanup, and clearly states the existing image-only publishing/video-preview-only contract. Existing exhibition eligibility, approval/limit hints and retry-without-republishing behavior remain. Hidden file input is bounded to 1px inside its panel to prevent horizontal overflow. Desktop layout is compact; phone/extra-link content remains reachable by scrolling without a visible page track.
- Search hints now use opacity-only 120ms fade-out/in phases in a four-second cycle, without translation. Existing focus/typing pause, reduced-motion fallback, stable accessible label and search/history/artist semantics retained.

### Repositories

All three repositories checked clean and main pulled before changes. Only inkfig-user-FE changed; incoming Other category work retained. Both backends unchanged.

### Files

SignupPage.tsx, UploadWorkPage.tsx, new WorkTypePicker.tsx, resources.ts, styles.css, auth/media tests, gallery interaction tests, new work-type-picker and upload-layout tests, and this log.

### API

No API contract changes. Work categories still load from the backend; upload and exhibition submission use existing endpoints and payloads.

### Database

No migration, database, storage, embedding or backend/SnapStart changes in this ticket.

### Permissions and scope

Existing works.upload and exhibition/backend authorization remain authoritative. No role/access changes, new dependencies, configuration, credentials or generated output committed. Preview identity/API responses were mocked only in temporary local review files, never production code.

### Frontend

Both upload routes support light/dark, English/Arabic and desktop/mobile through one shared layout. No navigation/header redesign or unrelated gallery/profile changes. Cancel returns to the relevant home/exhibition route and cannot interrupt an active upload.

### Verification

- 236 tests passed (78 source/layout and 158 component/feed), strict TypeScript/Vite production build and git diff --check passed. New coverage includes localized required radio selection, disabled group, drag/drop validation with retained valid preview, both cancel destinations, shared panel structure, hidden-input width, theme/rail/mobile styles and security-first order. Existing exhibition membership retry and file/image/video lifecycle tests passed.
- Updated an exact CSS assertion for the expanded login width and changed the upload-title test to its stable accessible role/name after adding decorative counters/stars. Initial failures were corrected and complete checks rerun; no failed checks bypassed. Existing non-blocking bundle warning and jsdom scrollTo notices remain.
- Headless Edge checked actual built auth routes: 1440x800 signup page has no overflow, 1038px inner card, security left/personal right; 1440x900 login has 658px inner card and 224px logo. Read-only local fixtures of the actual upload component/production CSS confirmed 1440x900 desktop page fits with actions visible and no page overflow, and 390px Arabic/light exhibition upload has no horizontal overflow. Initial visual review exposed hidden-input overflow; fixed and rechecked. Browser fixtures mocked identity/API reads and blocked writes; no live artwork published. Physical devices/live authenticated uploads not exercised.
- Temporary review source/bundles/pages removed, isolated headless helpers and preview stopped. Final build contains only production assets.

### Deployment

Frontend-only existing Cloudflare main workflow; no backend deployment, migration or new configuration required. Deployment outcome reported in handoff.

### Git

Branch: feature/upload-form-polish. Fetch/rebase before branch push, then authorized fast-forward main merge/push. Exact commit, push, conflicts and deployment outcome reported in handoff. Prior feature-log entries preserved.

## 2026-10-18 - Backup email Security settings and reset destination choice

### Request and changes

Added Security / الأمان to Settings with optional Backup email / البريد الإلكتروني الاحتياطي. Matching Gmail fields plus current-password proof support save/change/removal without mailbox verification. A warning icon/reminder persists while the saved address is empty, disappears only after successful save and returns immediately after removal. Loading does not flash a missing-email warning. Clear unverified-address/no-login notices, normalized validation, error/success states and explicit removal confirmation included.

### Repositories and files

inkfig-user-FE: new BackupEmailSettings and ResetDestinationFields, SettingsPage/settingsApi, PasswordResetPage/passwordResetApi, Arabic/English resources, scoped styles, backup-email component tests and this log. Matching user-system branch owns private persistence and authoritative security; main-system unchanged.

### API, database, permissions and scope

GET /settings/profile consumes optional backup_email; PUT /settings/backup-email sends matching fields and current_password. Existing password-reset request accepts primary/backup destination and returns destination_required. Both public and Settings forgot-password flows wait for explicit unselected radio choice when required, then send once; resends retain that choice and reopening clears it. No backup retains automatic university delivery. No private recipient address is exposed in public recovery UI. University login, signup verification, existing limits, suspension rules, masonry and unrelated styling remain unchanged. No new permissions, secrets, dependencies or SnapStart changes.

### Verification

234 tests passed (76 source/layout, 158 component); strict TypeScript/Vite production build and git diff --check passed. New tests cover choice/no-preselection, no-backup behavior, selected-destination resends, fresh Settings choices, matching Gmail entries/no-verification stage, loading warning suppression and save/removal warning updates, plus Arabic labels. Initial test fixtures lacked ThemeProvider and used incorrect translated labels; corrected fixtures and full rerun passed. Backend 109 tests and mypy on 120 files passed. Existing non-blocking bundle-size warning and jsdom notices remain. Live browser/email delivery not exercised.

### Deployment

Apply user-system migration 20261018_021_add_backup_email.sql and deploy user-system first, then deploy this frontend through existing Cloudflare workflow. No frontend environment changes. Production outcomes reported separately.

### Git

Branch: feature/backup-email in both repositories. Focused commits, fetch/rebase before branch push and authorized fast-forward main merge/push; exact hashes/conflicts/push outcomes in handoff. Previous entries preserved.

### Post-synchronization verification

Rebased over concurrent upload-form polish e53aa4f. Only the append-only feature log conflicted; preserved the complete incoming entry followed by this ticket, without dropping either agent's work. Resources and scoped styles merged automatically. Full combined verification passed: 242 tests (78 source/layout, 164 component) and strict TypeScript/Vite build. Backend remains 109 passing tests with clean mypy. Branch/main push results reported in handoff.

## 2026-10-18 - First-login backup email popup

### Request and changes

Added a small centered native modal after the first successful sign-in and homepage initial feed load. Title: Keep access after graduation; body reuses Add a backup email to help keep access after graduation. Add backup email closes and navigates directly to /settings?section=security; Later, Escape and backdrop click dismiss permanently for that login. Native modal provides focus containment and inert background, with initial Later focus and focus restoration. No new animation; shared theme colors, responsive width, English/Arabic supported. Existing Security warning unchanged.

### Repositories and files

inkfig-user-FE: LoginPage/authenticationApi, new FirstLoginBackupPrompt, HomePage, SettingsPage query-selected section, localized strings, scoped dialog styles, popup/deep-link tests and this log. Matching user-system branch provides persistent first-login eligibility; main-system unchanged.

### API, state and scope

Consumes optional show_backup_email_prompt from successful login only. Transports it through replace-navigation state, immediately removes that state on home mount, and never adds it to persisted AuthSession. Refresh/ordinary navigation/returning sign-ins therefore do not replay it. Rechecks owner settings before showing, suppressing users who already saved a backup; errors fail closed without blocking browsing. No account/permission changes, new dependencies, secrets or SnapStart effects. A user who leaves before seeing the first-login prompt does not receive a later-login reminder, as requested.

### Verification

252 tests passed (78 source/layout and 174 component); strict TypeScript/Vite build and git diff --check passed. New tests cover login-to-home flag delivery without session persistence, homepage readiness, state consumption, Add destination and actual Security deep link, Later/Escape/outside dismissal, guest/restored-session suppression, saved-backup suppression and Arabic content. Initial jsdom tests required explicit native-dialog method shims; corrected and complete suite passed. Backend 115 tests and mypy on 121 files passed. Existing non-blocking Vite chunk warning/jsdom notices remain. Native-browser visual/real-user testing not performed.

### Deployment and Git

Apply user-system migration 20261018_022_track_first_login.sql and deploy backend first, then existing Cloudflare frontend workflow. Matching branch: feature/first-login-backup-reminder. Fetch/rebase before branch push and authorized fast-forward main merge/push; exact hashes, conflict and deployment outcomes reported in handoff. All previous entries preserved.

## 2026-10-18 - Refine layouts, focused sliders and exhibition review identities

### Request and changes

- Lifted signup by reducing its top page padding 20px, preserving reachable content on genuinely small/short screens. Existing registration fields, backup-email recovery work and authentication behavior unchanged.
- Moved related links beneath the artwork file picker in the upload side panel; the shared normal/exhibition form still owns the same link state, validation, ten-link bound, previews and publication/submission retry behavior. Reduced Share your work heading size to align with its icon.
- Extracted canonical work-category order into shared workCategories.ts for home filters and non-mutating upload tile sorting: digital, hand art, video, audio, animation, games, interactive, VR/AR, Other. Unknown future API categories remain visible after these, rather than being dropped.
- Notifications/Find users are modal slider dialogs with keyboard focus containment/restoration, Escape/outside-dismiss behavior and page scroll lock retained through their closing animation. Navigation rail, mobile bottom bar and home header blur while either slider is mounted. Shared usePageScrollLock now counts nested owners so mobile-menu/slider transitions cannot prematurely unlock or lose the original scroll position.
- Search hints retain fading but use a ten-second two-hint cycle, approximately five seconds per hint. Existing typing/focus pause, accessible label and reduced-motion behavior retained.
- Home feed creator avatar and username now show together without hover, with long-name truncation and existing profile links/avatar fallbacks. Kept the 40px identity row height, masonry geometry and card hover behavior unchanged.
- Exhibition manager records display thumbnail, title, artist avatar/name and status horizontally on desktop, with responsive wrapping on phones. Conditional image-derived colorful blur fills only non-square thumbnails' contain margins; square photos have no backdrop, originals are unchanged, failures show an icon. Approve/reject/block controls use accessible green/yellow/red light/dark palettes while retaining labels/icons and all existing reason/confirmation/authorization behavior. Read-only detail previews and owner withdrawal flows preserved. Corrected record-page rail spacing and narrow-screen min-width bounds exposed during visual review.

### Repositories and files

All three repositories checked clean and main pulled before edits; incoming backup-email work preserved. Matching feature/layout-review-refinements branches in main-system and user-FE; user-system unchanged. Frontend changes: shared categories/WorkTypePicker/HomePage, UploadWorkPage, AppSidebar/usePageScrollLock, submission API/record page/new SubmissionIdentity, scoped styles and related tests, plus this log.

### API

Consumes optional artist_avatar_url on exhibition submissions from companion main-system commit 6f3a9ba. Missing/broken avatars fall back to initials, so older responses remain compatible. Existing query scopes, category IDs, actions and payloads unchanged; no per-card profile request added.

### Database, permissions and scope

No frontend migration, dependency, configuration, credential, storage, embedding or backend/SnapStart changes. Backend remains authoritative for manager/owner permissions and status transitions. No real submissions/reviews/uploads performed during visual checks.

### Verification

- 252 frontend tests passed (79 source/layout, 173 component/feed), strict TypeScript/Vite build and git diff --check passed. New checks cover canonical order without API-array mutation, both sliders' focus containment/Tab wrapping/scroll lock through close, nested lock restoration, links placement, review action hooks/avatar, non-square versus square blur and failed-image/avatar fallbacks. Existing review read-only, withdrawal, upload retry, mobile navigation and backup-email tests passed.
- Initial focus test exposed selector-list control ordering; the focus trap now explicitly sorts by DOM order and complete checks passed. Existing non-blocking Vite chunk-size warning and jsdom scrollTo notices remain. No failed checks bypassed.
- Headless Edge reviewed actual built signup at 1440x768 without overflow and isolated read-only fixtures of actual upload/review/sidebar components with production CSS. Upload at 1440x900 fits all controls with links below the file picker. Desktop dark review showed horizontal metadata and green/yellow/red controls with colorful contain margins; 390px Arabic/light review fits without horizontal overflow. Initial visual rail overlap/min-width clipping corrected and rechecked: desktop record starts after rail, phone record stays within content width. Slider check confirmed body fixed, nav filter blur(3px), focus inside dialog. Physical devices/live authenticated moderation not exercised.
- Companion backend: 85 tests passed, one opt-in database integration skipped; mypy on 71 files passed. Backend deployment 39145283911 succeeded before frontend publication. No migration needed.
- Temporary fixture source/pages/bundles removed, preview stopped and final build regenerated; no test identity or generated output committed.

### Deployment

Main-system avatar metadata deployed first, then frontend through existing Cloudflare main workflow. No user-system deployment, new migration/configuration/IAM required. Frontend deployment outcome reported in handoff.

### Git

Branch: feature/layout-review-refinements in both affected repositories. Fetch/rebase before branch push and authorized fast-forward main merge/push; exact hashes, push/conflict and deployment outcomes reported in handoff. Previous log entries preserved.

### Post-synchronization verification

Rebased over 5e50a6d first-login reminder. Resolved only the adjacent HomePage imports and log append-point conflicts by retaining both imports/features and both complete log entries. Scoped incoming native-dialog styles preserved. Slider focus/Tab/Escape/outside-dismiss now yield to an open native dialog above them, with a regression ensuring the first-login popup cannot lose focus to a lower slider. Final combined checks: 263 tests passed (79 source/layout, 184 component), TypeScript/Vite build and git diff --check passed. Backend deployment remains successful; no prior feature-log text rewritten.

## 2026-10-18 - Lightweight artwork image interaction protection

### Request and changes

Disable default context menus and image dragging on published artwork images. Added shared stable artworkImageProtection props with draggable=false, onContextMenu.preventDefault and onDragStart.preventDefault. Applied to homepage feed images, profile posts/likes/saved cards and existing-post edit previews, shared full-size artwork media including exhibition/review detail previews, exhibition public artwork/submission thumbnails and moderation artwork thumbnails/previews. Decorative copies derived from artwork receive the same handlers. Reported-user avatars remain unmodified through conditional thumbnail props. No document-wide listeners, overlays, new rendering wrappers or CSS changes.

### Repositories and files

Frontend only: shared works/artworkImageProtection.ts, feed/LazyImage, home/ArtworkMedia, profile/ProfilePage, exhibitions/ExhibitionsPage and SubmissionIdentity, admin/AdminReportsPage, interaction regression tests and this log. Both backend repositories unchanged.

### API, database, permissions and scope

No API, migration, authorization, permissions, storage, dependencies, configuration, credentials or SnapStart changes. Avatars, logos, exhibition banners/backgrounds and local upload/crop previews excluded. Normal clicks, previews, controls, touch scrolling, lazy/responsive images, videos and masonry preserved. This is a lightweight browser-interaction deterrent, not protection against screenshots, developer tools or direct downloads.

### Verification

267 tests passed (79 source/layout, 188 component); strict TypeScript/Vite production build and git diff --check passed. New tests verify canceled contextmenu/dragstart events, draggable=false, preserved card clicks, unchanged avatars/video controls, thumbnail blur-layer protection and coverage/exclusions across profile/exhibition/moderation/upload paths. Initial source-coverage test path resolution failed; corrected to the project-relative source path and full suite rerun successfully. Existing non-blocking bundle warning and jsdom scrollTo notices remain. No live browser verification or production content mutation performed.

### Deployment and Git

Frontend-only existing Cloudflare main workflow; no backend deployment or migration. Branch: feature/artwork-image-protection. Fetch/rebase before branch push and authorized fast-forward main merge/push. Commit, conflicts and deployment outcomes reported in handoff. Earlier entries and concurrent layout/review changes preserved.

## 2026-10-19 - Exhibition interactions, focused sliders and stationary signup

### Request and changes

- Shared administrator/owner submission rows now have restrained desktop card elevation, thumbnail zoom/tint, colored action-button hover/focus states, and consistent artist/title/status presentation. Only the thumbnail opens artwork details; artist avatar/name are separate profile links with an avatar/name preview on hover or keyboard focus. Touch devices avoid sticky card hover. Existing image context-menu/drag protection, contain-only margin blur, manager read-only preview, owner withdrawals, filtering and pagination preserved.
- Added reusable ThemedSelect for submission status and signup gender. Themed/RTL listbox has quick fade/slide opening and closing, selection indicator, keyboard arrows/Home/End/Enter/Escape/Tab/type-ahead, outside dismissal, disabled states and retained native required form values. Menu opens upward when space below is constrained and respects the signup card's clipping bounds. Reduced-motion supported.
- Signup page uses a stationary dynamic viewport; compact desktop spacing fits all required fields/actions without page scrolling. Internal form overflow remains only as a small-screen/keyboard/enlarged-content accessibility fallback; no required fields are hidden or removed. Existing authentication/validation, cream logo nib and watercolor glass themes preserved.
- Moved exhibition participation information to its own full-width themed box immediately beneath the Share your work details box, outside the file/links panel. Existing eligibility, previews and upload/submission retry behavior retained. Home creator names gain a subtle hover highlight/underline without changing masonry row geometry or visibility.
- Slider backdrop now covers the navigation rail, header and mobile bottom bar through closing. Background pointer hovering/clicks are blocked, with existing blur, first-gesture dismissal, focus trap, page scroll lock and native-dialog precedence preserved. Mobile notification header is kept below the modal backdrop.
- Administrator/system-administrator exhibition toolbar includes Delete exhibition with a native modal confirmation, initial Cancel focus, explicit irreversible/kept-original-post warning, busy/error/retry states and return to exhibition listing after success. Supervisors/ordinary users receive no delete option; companion backend enforces authorization independently.

### Repositories and files

All three repositories checked clean and main pulled. Matching feature/exhibition-interaction-polish branches in user-FE and main-system; user-system unchanged. New components/ThemedSelect and exhibitions/DeleteExhibitionDialog; signup, submission records/identity, exhibition toolbar/page/API, upload page, localized resources, scoped styles, interaction/layout tests and this log. Incoming artwork-image protection retained.

### API, database, permissions and scope

Consumes companion main-system DELETE /exhibitions/{id}. Existing submission avatar metadata reused without per-card profile requests. No frontend migration, dependencies, secrets or configuration changes. No authorization solely entrusted to the frontend. Exhibition deletion preserves original posts; backend handles exhibition-owned cascades/banner cleanup. No backend/SnapStart effects from visual changes.

### Verification

280 tests passed (82 source/layout and 198 component/feed); strict TypeScript/Vite production build and git diff --check passed. Added dropdown semantics/form values/keyboard/dismissal/disabled tests, both owner/manager image-only detail and separate profile-link tests, administrator visibility/confirmation and failure/cancel tests, independent upload context placement and modal/sign-up/reduced-motion layout regressions. Updated exact old class/native-select assumptions after the intended structure change; initial failures corrected and complete checks rerun. Existing non-blocking Vite chunk warning and jsdom scrollTo notices remain.

Headless Edge read-only fixtures of actual components/current CSS checked cream signup, dark review dropdown/actions, dark exhibition upload, 390px Arabic owner records and modal slider. Desktop signup had pageHeight equal viewport height and cardScroll equal cardHeight; upload context below details, mobile records within width. Slider hit-test on rail returned backdrop with z-index52 and rail pointer-events none, with page scroll locked. Fixed preview-discovered context-box width. Fixture APIs blocked writes; no real reviews/uploads/deletions performed. Physical devices not exercised. Temporary preview source removed, production build cleared generated fixtures and no-refresh preview stopped.

### Deployment

Deploy companion main-system first, then existing Cloudflare main workflow. No migration, new environment variables or user-system deployment. Exact production workflow outcomes reported in final handoff.

### Git

Branch: feature/exhibition-interaction-polish. Commit message: Polish exhibition interactions and account form controls. Fetch/rebase before branch push and explicitly authorized fast-forward main merge/push. Exact hashes, push/merge/conflict and deployment outcomes reported in final handoff. Prior feature-log entries preserved.

## 2026-10-19 - Reduce homepage scroll rendering work

### Request and repository scope

Fix homepage lag diagnosed during scrolling. Frontend owns the fix; main-system and user-system were pulled from main, clean and unchanged. Preserve current gallery, mobile header, interactions and natural artwork proportions.

### Changes and files

- `src/features/feed/Feed.tsx`: memoize the feed and refresh the virtual window in half-screen buckets (minimum 128px), rounding the rendered bounds outward. Keep the two-screen overscan, exact scroll-memory sampling, focused-card retention, hidden-tab pause and resize handling. Recompute the window after layout/data changes; avoid per-pixel rectangle reads and state updates.
- `src/features/feed/PostCard.tsx`: memoize unchanged cards using normal shallow comparison; changed work, dimensions, priority, callbacks, auth and localization still update.
- `src/features/home/HomePage.tsx`: stabilize detail/like/save handlers with explicit dependencies and the card renderer, so header/search state does not invalidate otherwise unchanged feed props. No ignored callback comparisons or stale-handler escape hatches.
- `tests/feed.test.tsx`, `tests/feed-card-performance.test.tsx`: sub-window scroll suppression, large jumps, focused-card retention, frame cleanup, unrelated parent renders, changed artwork/priority/callback behavior.
- `AGENT_FEATURE_LOG.md`: append implementation record.

### API, database, permissions and SnapStart

No API changes. No migration required. No backend, permissions, data-scope, dependencies, secrets or environment-file changes; browser-only changes have no Lambda SnapStart impact. Pagination remains IntersectionObserver-driven.

### Verification

- 283 frontend tests passed (82 source/layout and 201 component/feed), strict TypeScript checks and Vite production builds passed. Existing non-blocking bundle-size warning and jsdom scrollTo notices remain.
- Playwright isolated Chromium profile, same four-second mobile-width scroll with 4x CPU slowdown: instrumented feed render observations fell from 236 to 13; combined card observations from 7059 to 166. These are synthetic measurements, not a physical-phone FPS certification.
- Read-only production API checks with the optimized local production bundle: English desktop 1440px and Arabic mobile 390px, top/middle/large-jump/back scrolling, no card overlap/horizontal overflow/blank viewport, working detail and history navigation, no page errors.
- Initial comparison used localhost API build defaults and could not load the feed; rebuilt with production API URLs supplied only to the build process. No .env was edited. Temporary browser-only asset interception did not change deployment or backend data.
- git diff --check passed; no real user likes/saves/reports/uploads/deletions were submitted. Automated interaction tests cover those behaviors.

### Deployment and limitations

Frontend-only deployment through the existing main workflow. Commit focused files, pull/rebase main immediately before pushing, verify deployment. Both backends require no push/tests/deployment. User's personal Chrome could not be attached because its Playwright extension is absent; measurements use an isolated browser, and device/extension-specific lag may still need a follow-up. Diagnostic scripts stay ignored under output/playwright.

## 2026-10-19 - Open-only live lists, student notifications and exhibition badges

### Request and scope

Implement exhibition WebSocket updates with saved student decisions, no saved admin request notifications, and manager pending counters. Full list requests must not run while the associated page/panel is closed. All three repositories synchronized before work; frontend owns UI/event subscriptions only.

### Changes and files

- src/features/notifications/useNotificationInbox.ts fetches unread counts with the panel closed and list pages only when open. Adds event burst coalescing, account/panel response guards, stale-pagination protection, preserved loaded pages, hidden-tab deferral and read marking.
- notificationApi.ts adds unread summary and decision metadata/links; AppSidebar.tsx dispatches exhibition/notification/report invalidations and resyncs on reconnect. Removes background list fetches/toasts that required closed-list data.
- src/features/exhibitions/useExhibitionLive.ts refreshes only matching mounted lists and defers hidden-tab refreshes. MyExhibitionSubmissionsPage.tsx silently updates already-loaded pages and selected status/reasons while preserving filters; public exhibition work lists refresh when open.
- useExhibitionCounts.ts shares summary cache and one debounced live subscription per query client/account; no manager counter requests for students. AppSidebar/MobileNavigation show the aggregate badge on the trophy/exhibition entry; ExhibitionToolbar shows the selected exhibition's Review submissions count. Student My submissions has no misleading pending-action badge.
- exhibitionApi.ts, resources.ts and styles.css add contracts, English/Arabic decision messages and count styling.
- Tests cover closed/open request behavior, account changes, matching and hidden lists, shared counters, student exclusion, navigation links, review/mobile badges and live student status/unmount cleanup.

### API, database and permissions

Consumes new /notifications/unread-count and /exhibitions/pending-counts plus additive notification metadata and exhibitions.changed signals. No frontend migration. Requires user-system 20261019_023_exhibition_notifications.sql and both backend deployments first. Backend permissions remain authoritative; no new credentials, dependencies or environment-file changes. Browser-only changes have no SnapStart impact.

### Verification

294 tests passed (82 source/layout and 212 component/feed); strict TypeScript checks and Vite production build passed. Existing non-blocking bundle-size warning/jsdom scrollTo notices remain. Updated tests that intentionally expected old background list/toast behavior; corrected new test setup/selector assumptions and reran. Backend SQL/atomicity/notification dedupe verified separately in rolled-back transactions, with no real user decisions sent. git diff --check passed.

### Deployment and limitations

Deploy user-system migration/API, main-system, then frontend via main workflows. Badge counts represent pending submissions plus pending withdrawals and clear through decisions, not merely viewing. Bell count represents unread saved student decisions and existing social notifications. WebSocket receipt triggers lightweight summaries on other pages but full list reloads only while the corresponding view is open. No periodic list polling. Transport remains best effort with reconnect/open recovery; closed tabs do not get a new permanent browser notification. No personal-browser or real two-account production decision exercise was performed.

## 2026-10-19 - Google Search discovery foundation

### Request and repository scope

Prepare InkFig to appear in Google searches for its name, including the website-side setup. All three clean main repositories pulled/rebased successfully before changes; both backends unchanged. Search Console ownership requires the owner's Google session and verification record; neither ownership nor indexing is claimed.

### Changes and files

- scripts/build-seo.mjs and src/seo/pages.json generate localized initial HTML heads for the English/Arabic homepage and exhibition listing, real robots.txt and a four-URL multilingual sitemap.xml. Adds descriptive brand titles/descriptions, reciprocal hreflang/self-canonical links, social metadata and WebSite structured data on homepages/root, without new dependencies.
- src/seo/PageMetadata.tsx and AppRouter update metadata during client navigation, discard stale alternatives/schema on account routes, and exclude query/filter, account, moderation and individual-record URLs from indexing for this initial discovery rollout. Generated Cloudflare _headers additionally mark account/admin/submission entry requests noindex before JavaScript. Crawler access remains allowed so noindex is readable; no authorization relies on robots rules.
- index.html/package.json integrate head generation into the existing build/deployment. README.md and docs/search-indexing.md document ownership TXT verification, sitemap submission, request indexing, limitations and safe owner handoff. tests/seo-build.test.mjs and tests/seo.test.tsx cover generated artifacts and SPA metadata transitions.

### API, database, permissions and frontend

No API changes. No migration required. No backend, authentication, permissions, secrets, environment-file or SnapStart runtime changes. No visual/feed behavior changes or new analytics/cookies. Existing public content is not duplicated into build-time database exports. Only four public discovery pages are included initially, not every artwork/profile/exhibition record.

### Verification

307 tests passed (83 Node/source checks, 224 Vitest checks); strict TypeScript and Vite production build passed. Inspected generated localized HTML, canonical/hreflang/schema, robots.txt, sitemap and private-route headers. git diff --check passed. Existing non-blocking Vite large-bundle warning and jsdom scrollTo notices remain. Before changes, live robots.txt and sitemap.xml incorrectly returned SPA HTML. Browser/live post-deployment outcomes reported in handoff.

### Deployment and limitations

Frontend-only deployment through existing Cloudflare main workflow; no backend push/deployment or migration required. Pull/rebase again immediately before pushing. Google Search Console still requires owner sign-in and its exact verification value; no DNS records, Google account settings or indexing requests fabricated. Google controls crawl timing, indexing and rank. Gallery content still uses JavaScript (not full SSR); individual-record metadata, missing-record HTTP handling and dynamic artwork sitemap remain follow-up work. Earlier feature-log entries preserved.

## 2026-10-19 - Pending-report badges, open-only updates and reporter blocking

### Request and repository scope

Add a pending-report counter to the Reports icon and update it via WebSocket. User clarified reporting remains enabled, duplicate reports are prevented and administrators can restrict an individual reporter. All three clean main repositories pulled/rebased first. Frontend and user-system affected; main-system unchanged.

### Changes and files

- reports/useReportCount.ts fetches only a protected pending summary off the reports page, keyed by account, cancels stale in-flight counts and refreshes on existing reports.changed/reconnect signals. Coalesces bursts, defers hidden-tab updates, cleans subscriptions and excludes students/non-managers.
- navigation/AppSidebar.tsx and MobileNavigation.tsx show the pending user/post total on the desktop flag and mobile Reports menu entry. Zero hides the badge, counts above 99 show 99+. Viewing does not resolve reports.
- reports/useReportsLive.ts and admin/AdminReportsPage.tsx refresh full lists only while mounted, preserve loaded pages/filters on live updates and guard stale responses. Reporter controls confirm block/restore of reporting access, update all loaded reports by that reporter and leave account suspension/target-user actions separate.
- reports/reportsApi.ts adds summary/eligibility/restriction contracts and dispatches local invalidations after successful admin actions. ReportDialog checks eligibility on open with abort/retry states, blocks form access when restricted and handles a server-side block after opening. Existing reasons, required Other details and duplicate messaging remain. i18n/resources.ts adds English/Arabic copy.
- Tests cover manager-only summary requests, signals/reconnect/racing first fetch, hidden/unmounted listeners, desktop/mobile badges, correct reporter versus target restriction, blocked/failed/retried eligibility, late restriction and duplicate errors. docs/report-moderation.md documents APIs/behavior/deployment.

### API, database and scope

Consumes new user-system /reports/pending-count, /reports/eligibility and /reports/reporters/{id}/restriction and additive moderation list fields. No frontend migration; requires user-system migration 20261019_024_reporter_restrictions.sql/backend first. No new permissions, dependencies, environment variables, credentials or analytics. Backend enforces restrictions and unique-index duplicate protection, including older clients. No SnapStart effects from browser-only code. No global reporting pause remains.

### Verification

319 frontend tests passed (83 source/Node checks plus 236 Vitest tests); strict TypeScript/Vite production build and git diff --check passed. Updated old source-level listener expectation to the new open-only hook; no failed checks bypassed. Existing bundle-size/jsdom scrollTo warnings remain; one Vitest worker emitted a termination timeout after all test files passed and process returned success. Companion backend: 140 tests, mypy on 123 files and targeted Ruff passed; additive migration/actual count-list SQL verified in a rolled-back DB transaction. No real user was blocked or real report created for verification. No physical-device or real two-admin production interaction was exercised.

### Deployment and limitations

User-system migration/API first, frontend second via existing main workflows. Main-system unchanged/no deployment. Pull/rebase again immediately before push and verify workflows. WebSocket is an invalidation, not a notification-table write or arithmetic counter increment: protected REST provides authoritative counts; lists load only while open. Transport is best effort with reconnect/open recovery; report pagination remains offset-based. Exact commits/deployment results reported in handoff. Previous feature-log entries preserved.

## 2026-10-19 - Exhibition scroll chaining and home hover timing

### Request and changes

- Fixed scrolling over exhibition cards: the shared overview/detail content panel used overscroll-behavior:contain, trapping wheel/touch scroll at its boundaries. Changed it to auto so scrolling continues to the page for upcoming, current and past exhibitions. Kept overflow:auto so genuinely long content remains accessible; modal slider scroll locks are unchanged.
- Search placeholders now use a six-second two-hint cycle (approximately three seconds each), retaining opacity fades, focus/typing pause, stable accessible labels and reduced-motion fallback.
- Home creator avatar/name link now gently scales together on desktop hover and keyboard focus instead of underlining/highlighting the name. Logical reading-edge origin supports English/Arabic, transform-only sizing preserves feed geometry/memoization, touch-only devices do not acquire hover zoom and reduced-motion disables scaling/transitions.

### Repositories and files

All three repositories checked clean and main pulled first, retaining incoming live-notification/report, SEO and feed-performance changes. Only inkfig-user-FE changed: src/styles.css, tests/auth-media-layout.test.mjs, tests/exhibition-layout.test.mjs and this log. Both backends unchanged.

### API, database, permissions and scope

No API, migration, authorization, data/storage, dependencies, environment, credential or SnapStart changes. Existing exhibition routes, artwork actions, profile navigation and sidebar modal behavior remain intact.

### Verification

321 tests passed (85 Node/source checks and 236 Vitest tests), strict TypeScript/Vite/SEO production build and git diff --check passed. Added regressions for shared exhibition scroll chaining, preserved inner overflow, creator no-underline/zoom/RTL/reduced-motion, and updated hint-cycle expectation. Initial unconstrained test run encountered worker startup timeouts; full npm test -- --maxWorkers=2 rerun passed, without skipping checks or changing test configuration. Existing bundle-size warning and jsdom scrollTo notices remain.

Windows Computer Use initialization could not start because of helper_sandbox_lock_failed / SetNamedSecurityInfoW error 5; no interactive-browser/physical-device scroll verification is claimed. No user data or app settings changed while attempting browser checks; no refresh server or temporary browser fixtures started for this ticket.

### Deployment and Git

Frontend-only existing main deployment workflow; no backend deployment/migration. Branch: fix/exhibition-scroll-and-hover. Commit message: Fix exhibition scroll chaining and refine home hover. Fetch/rebase before branch push, then explicitly authorized fast-forward main merge/push. Exact hash, push/merge/conflict and deployment outcomes reported in final handoff. Prior feature-log entries preserved.

## 2026-10-19 - Routed artwork details and related masonry

### Request, baseline and rollback record

Replace public artwork popups with a reference-inspired dedicated page and homepage-format related artwork, with a complete reversible record. Clean main was pulled before editing. Frontend baseline c925263f8ec2bdc74a911c52bff1e9dc62c22c08; main backend baseline b11e077f0e60abb25a6a044ce5f63df3de1fb58c. Added docs/artwork-detail-page-rollback.md in both repositories with scope, commit subjects, deployment/reversal order and safe revert-only instructions. Do not reset to these baselines or discard later work.

### Changes and files

New ArtworkPage.tsx/artworkPage.css implement localized /:language/artwork/:workId, responsive contain media, creator/follow, actual creation date, category/description/links, existing authorized like/save/report/edit/delete/moderation, copy/share and loading/unavailable states. ArtworkMedia retains right-click/drag protection. Added relatedArtworksApi/useRelatedArtworks, artworkNavigation and updateArtworkCache. Related cards reuse Feed/PostCard and masonry, infinite pagination and cache; no related-feed mount scroll reset. Cache updates synchronize interactions/deletions and own liked/saved snapshots. Moderation dialog supports focus containment, Escape/backdrop dismissal and shared scroll locking.

AppRouter, HomePage, ProfilePage, PostCard, ExhibitionsPage and notificationApi route public card opens to the standalone page, including legacy ?work= links. Native links retain modified-click/new-tab behavior. Home query/cache restoration retained; profile snapshots retain loaded pages/cursors/tab/scroll and existing edit form supports an owned-work deep link. Administrative/review previews remain modals. Feed adds optional restoreScroll=false without changing its default or layout algorithm. Added English/Arabic strings. Updated foundation/feed-card-performance/mobile-profile tests and added artwork-page.test.tsx; rollback document and this log complete the inventory.

### API, data, permissions and compatibility

Requires companion main-system GET /works/{id}/related. Stored compatible vectors rank visual matches first, with same-category fallback; excludes current/unpublished/inactive-owner works. No user-system changes, migration, credentials, dependencies or configuration changes. Existing backend remains authoritative for actions and ownership. No fabricated handles/checkmarks or artwork data. Browser-only state adds no backend SnapStart initialization.

### Verification and limitations

330 frontend checks passed (85 Node/source and 245 Vitest), strict TypeScript/Vite/SEO build and git diff --check passed. Backend companion: 118 passed, two opt-in DB checks skipped, mypy 77 files passed. Added coverage for full-page metadata, related pagination/navigation, like/save rollback, follow/copy, unavailable source, Arabic/owner editing, own collection cache updates and moderator Escape. Corrected test label assumptions and reran all checks. Existing large-chunk and jsdom scrollTo warnings remain.

Computer-use skill attempted a local fixture preview; browser URL could not be verified safely, so Computer Use stopped and no further UI actions were issued. Temporary preview files/server removed before the clean production build. No successful interactive visual/physical-device review is claimed. Live SQL verification unavailable because DATABASE_URL is not configured; no real artwork/user/storage writes made during tests.

### Git and deployment

Matching feature/artwork-detail-page branches in frontend and main-system. Frontend subject: Add routed artwork details and related masonry feed. Backend subject: Add stored-vector related artwork feed. Fetch/rebase before branch push, then previously authorized fast-forward main merge/push. Deploy backend first, frontend second using existing workflows; no migration/user-system deployment. Exact hashes, push/conflict/merge and workflow outcomes reported in final handoff. Previous log entries preserved.

## 2026-10-20 - Opened artwork like and save icon colors

### Request and changes

Give the opened-post heart a red like color and bookmark a yellow save color. Added three icon-only selectors scoped to artwork-page-actions: heart uses the existing theme-aware red --danger token; bookmark uses existing gold #a98100 in light and yellow #f4c430 in dark. Colors apply before and after selection; existing outline versus currentColor fill continues to communicate selected state. Labels, counts, layout, interaction handlers, permissions, related/home/profile cards and other icons are unchanged.

### Repositories and files

Only inkfig-user-FE changed: src/features/works/artworkPage.css, tests/artwork-action-colors.test.mjs and this log. Main pulled from clean worktree and complete feature log read before editing. Both backends unchanged.

### API, database, permissions and SnapStart

No API, database migration, data, authorization, dependency, configuration, environment, credential or backend SnapStart changes. CSS-only runtime adjustment preserves English/Arabic and responsive geometry.

### Verification

331 frontend tests passed (86 Node/source and 245 Vitest); strict TypeScript/Vite/SEO production build and git diff --check passed. Added scoped light/dark icon color regression. Existing non-blocking bundle-size warning and jsdom scrollTo notices remain. No interactive visual review claimed and no production like/save requests used for testing.

### Deployment and rollback

Frontend-only existing main workflow; no backend deployment or migration. To undo this ticket only, revert the commit titled Fix opened artwork like and save icon colors and redeploy frontend. Pre-change baseline c92f533f70909aa136ccfa26c9a8c68a82029e8f is a reference, not a reset target; retain unrelated later changes and historical log entries.

### Git

Branch: fix/artwork-action-colors. Commit subject: Fix opened artwork like and save icon colors. Fetch/rebase before branch push and previously authorized fast-forward main merge/push. Exact hash, push/merge/conflict and deployment results reported in final handoff.

## 2026-10-20 - Isolated full-image viewer on artwork pages

### Request and rollback baseline

Fix clipped/oversized portrait artwork and excessive artificial landscape framing, while preserving unrelated UI and a safe route back to the current state. Clean main pulled first; baseline 43d1a8886aa528327cd9bb41d987b2a83db97f61. Complete root feature log read. Dedicated fix/artwork-page-image-fit branch and single focused commit; docs/artwork-detail-page-rollback.md records inventory, baseline and revert-only instructions. No reset/force push or historical-log deletion.

### Changes, repositories and files

Frontend only. New src/features/works/ArtworkPageMedia.tsx replaces shared popup media usage only in ArtworkPage.tsx. Distinct page-only classes avoid inherited artwork-modal CSS and popup framing logic. artworkPage.css gives the viewer definite responsive bounds, border-box sizing and no forced minimum height; absolutely positioned width/height 100% image/video uses object-fit:contain and centered positioning. This prevents intrinsic media/grid minimum sizes escaping the frame, preserves proportions and uses the theme surface for unavoidable letterboxing. Removes blur-copy/extra transform shrinking on this page without editing ArtworkMedia.tsx or global popup CSS. Video controls/preload and localized failures retained; source-keyed remount clears failures when navigating. Original artwork right-click/drag deterrents remain.

Updated tests/artwork-page.test.tsx for dedicated class and unambiguous main-action selectors; added artwork-page-media.test.tsx and artwork-page-media-layout.test.mjs. This log and rollback document complete the changed-file inventory. Cards, masonry, related-artwork API/rules, sidebar, metadata, icon colors, editing/moderation and shared popup behavior unchanged. Both backends untouched.

### API, database, permissions and compatibility

No API, migration, data/storage mutation, permission, dependency, configuration, credential or backend SnapStart changes. Viewer uses the existing original media URL; no image processing or resizing of stored files. Existing English/Arabic and light/dark tokens retained. Remaining spare space for differing aspect ratios is intentional to avoid cropping/stretching.

### Verification and limitations

339 frontend tests passed (87 Node/source, 252 Vitest), strict TypeScript/Vite/SEO production build and git diff --check passed. New component checks cover portrait/landscape/square/panoramic/tall natural dimensions without transform/backdrop, one accessible original, drag/context-menu protection, failed-source recovery and video controls/error handling. Source/CSS regressions verify definite mobile/desktop bounds, contain/centering and no popup selectors/scaling. Existing shared popup framing, feed/masonry and page interaction suites passed. Initial full suite found an ambiguous 12 likes test selector shared by main/related cards; scoped it to main actions and reran all checks, without changing runtime actions. Existing Vite large-chunk and jsdom scrollTo warnings remain.

Computer-use skill/browser inventory returned no apps or browsers, so interactive visual verification was unavailable; no screenshot/physical-device layout certification claimed. DOM/source tests do not perform real browser pixel-layout measurement. No production likes/saves/uploads or artwork mutations used for tests.

### Deployment, Git and reversal

Frontend-only existing main deployment workflow; no backend deployment/migration. Subject: Fix artwork page image fitting with isolated viewer. Fetch/rebase before branch push, then previously authorized fast-forward main merge/push. Exact hash, push/merge/conflict and deployment result reported in final handoff. Revert only this ticket commit and redeploy to restore prior viewer behavior, keeping earlier red/yellow icons, related logic and unrelated work. Historical entries preserved.

## 2026-10-20 - Strengthen InkFig brand recognition

### Request

Improve the website's association with the InkFig brand, rather than only its inkfig-hu domain, without promising Google ranking or timing.

### Changes

- Added one shared preferred brand name, InkFig, with InkFig-HU, inkfig-hu and InkFig Hebron University alternatives. Build-time and client WebSite structured data now use the same names and stable website ID.
- Added a compact, expandable About InkFig introduction in English and Arabic with an honest graduation-project description and public gallery/exhibition links. The same introduction exists in initial homepage HTML and React; no crawler-only or fabricated content.
- Preserved gallery cards, search, public indexing rules, canonicals, hreflang, sitemap scope, private routes and all backend behavior. This is not full SSR or artwork-level indexing.

### Repositories

- `inkfig-user-FE`: public homepage brand signals, tests and indexing documentation. Both backend repositories unchanged.

### Files

- `src/seo/brand.json`: shared brand names and localized introduction.
- `src/seo/BrandIntroduction.tsx`: expandable, keyboard-accessible homepage introduction.
- `src/features/home/HomePage.tsx`: mounts the introduction before gallery filters.
- `src/seo/PageMetadata.tsx`: consistent client WebSite identity.
- `scripts/build-seo.mjs`: initial localized introduction and matching structured data.
- `src/styles.css`: compact responsive, theme-aware introduction styling.
- `tests/seo-build.test.mjs`, `tests/seo.test.tsx`: generated/client brand identity, localization and disclosure regressions.
- `docs/search-indexing.md`: brand configuration, owner recrawl and query-monitoring handoff.
- `AGENT_FEATURE_LOG.md`: appended ticket record; earlier entries retained.

### API

No API changes.

### Database

No migration required. No database, storage, data or vector changes.

### Permissions and scope

- Introduction contains public, non-personal information, available to all visitors.
- No permissions, roles or access scopes changed. Backend authorization remains authoritative and unchanged.

### Frontend

- English/Arabic homepage has a native collapsed About InkFig disclosure, heading, description and public links. Logical spacing, wrapping and existing light/dark tokens retained.
- No form, modal, loading, error, feed pagination or navigation behavior changed. Static initial content is replaced by the normal React root, not duplicated.

### Verification

- `[passed] npm.cmd test -- --pool=threads --maxWorkers=2` - 87 Node/source checks and 254 component tests (341 total).
- `[passed] npm.cmd run build` - strict TypeScript checks, Vite and SEO generation.
- `[passed] node --test tests/seo-build.test.mjs`
- `[passed] vitest run tests/seo.test.tsx --pool=threads --maxWorkers=1` - 14 SEO tests.
- `[passed] generated root/en/ar HTML inspection` - introduction and brand aliases present; exhibition listing does not inherit the introduction.
- `[passed] git diff --check`
- `[failed] initial forks-worker verification` - worker startup timeout; complete suite passed with thread workers without changing test configuration.
- `[failed] initial inline Node artifact inspection` - PowerShell quote handling; repeated successfully with native PowerShell inspection.
- `[not run] interactive browser and signed-in Search Console checks` - browser controls/account session unavailable; no ranking outcome claimed.

### Deployment

- Existing main-branch frontend Cloudflare workflow; no backend deployment, migration, environment or dependency changes.
- Owner can inspect root/localized homepages and request recrawling in Search Console after deployment. External social/university links require owner coordination and were not created.

### Git

- Branch: `main`
- Commit: `406def6cdd954312ce00e777d55208e358307599` (implementation; log recorded separately).
- Push: `successful` - implementation synchronized and pushed to origin/main without conflicts.

### Notes

Google controls indexing, site-name selection and ranking. No guarantee of appearing equally high for inkfig and inkfig-hu. No Search Console settings, DNS, analytics, social profiles or external endorsements changed. Existing non-blocking Vite bundle warning and jsdom scrollTo notices remain. No backend/SnapStart changes.

## 2026-10-20 - Remove homepage About InkFig disclosure

### Request

Remove the About InkFig control from the homepage while retaining the brand SEO metadata.

### Changes

- Removed the React disclosure, build-time initial HTML introduction, unused localized introduction copy and scoped styling. No hidden replacement content.
- Retained InkFig names, alternate names, stable WebSite ID, titles, descriptions, canonical/hreflang, robots rules and sitemap.
- Gallery behavior, search, account routes and both backends intentionally unchanged.

### Repositories

- `inkfig-user-FE`: homepage disclosure removal, regressions and documentation.

### Files

- `src/features/home/HomePage.tsx`: removed component import and mount.
- `src/seo/BrandIntroduction.tsx`: deleted unused component (recoverable in Git).
- `src/seo/brand.json`: retained brand identity; removed unused introduction copy.
- `scripts/build-seo.mjs`: removed initial-body introduction generation.
- `src/styles.css`: removed disclosure-only rules.
- `tests/seo-build.test.mjs`, `tests/seo.test.tsx`: removal checks and retained metadata coverage.
- `docs/search-indexing.md`: reflects removal, no SSR claim.
- `AGENT_FEATURE_LOG.md`: appended this record without deleting prior entries.

### API

No API changes.

### Database

No migration required. No database/storage/data changes.

### Permissions and scope

No permissions or roles changed. Backend authorization remains unchanged and authoritative.

### Frontend

No About InkFig disclosure on English/Arabic homepages, including pre-JavaScript HTML. Existing themes, responsive gallery, navigation, forms, loading and error states unchanged.

### Verification

- `[passed] node --test tests/seo-build.test.mjs` - two tests including absence of component/style/build markup and preservation of metadata.
- `[passed] npm.cmd test -- --pool=threads --maxWorkers=2` - 87 Node/source checks and 252 component tests; additional removal regression added afterward and both SEO build tests rerun successfully.
- `[passed] npm.cmd run build` - strict TypeScript, Vite and SEO generation. Existing non-blocking bundle-size warning and jsdom scrollTo notices remain.
- `[passed] git diff --check`
- `[not run] interactive browser review` - browser controls unavailable; source and generated-artifact regressions used.

### Deployment

Frontend-only existing Cloudflare main workflow. No backend deployment, migration or configuration changes.

### Git

- Branch: `main`
- Commit: identified by subject `Remove homepage About InkFig disclosure`; exact hash in final handoff.
- Push: pending final synchronization at entry creation; final result reported in handoff.

### Notes

No guarantee or claim of a ranking change. Historical implementation record preserved. Deleted component remains recoverable from Git; no user content deleted. No backend/SnapStart changes.

## 2026-10-20 - Hide upload category warning during loading

### Request and changes

Remove the brief Work types have not been configured message while category data is still loading. UploadWorkPage now distinguishes loading, successful readiness and failure. Loading renders neither warning nor error; a successful empty list alone shows the existing no-types message. Failure shows the existing localized load error with Retry, which clears the error immediately and restarts loading. Publish remains disabled until types are ready. Request completion is ignored after effect cleanup/unmount. Category data is already bilingual, so changing translation-function identity no longer refetches categories or restarts loading.

### Repositories and files

Frontend only: src/features/works/UploadWorkPage.tsx, new tests/upload-types-loading.test.tsx and this log. Clean main pulled and complete feature log read before changes. Baseline a91123177d1169bcc95906006b4503f572eaa647; retained incoming SEO/disclosure changes. Both backends unchanged. No upload styles/layout, file handling, category selection, publication or exhibition flow changes.

### API, database, permissions and SnapStart

No API contract, migration, storage/data, permissions, dependencies, configuration, credential or backend SnapStart changes. Uses the existing categories GET and English/Arabic message/retry strings. Existing backend remains authoritative for upload validation and authorization.

### Verification

345 frontend tests passed (88 Node/source checks and 257 Vitest), strict TypeScript/Vite/SEO production build and git diff --check passed. Five new cases cover pending English/Arabic requests without warnings, successful empty data, failure/retry/recovery and stale completion after unmount. Existing upload/file preview/exhibition interaction regressions passed (60 targeted checks including new cases). Existing non-blocking bundle-size and jsdom scrollTo warnings remain. No real upload or production data mutations performed; no interactive browser review claimed.

### Deployment and rollback

Frontend-only existing main deployment workflow; no backend deployment or migration required. Revert this ticket's focused commit to restore the previous behavior, preserving unrelated changes and historical logs. Baseline is for reference, not a reset target.

### Git

Branch: fix/upload-types-loading. Commit subject: Hide upload category warning while loading. Fetch/rebase origin/main before branch push, then previously authorized fast-forward main merge/push. Exact commit hash, push/merge/conflict and workflow results reported in handoff.

## 2026-10-20 - Report details in a centered popup

### Request and changes

Replace the selected report side panel with a centered popup while retaining existing information/actions and queue state. Added ReportDetailsDialog using native showModal/top-layer focus containment and background inertness, shared page scroll lock/restoration, focus on X and restoration to the opening report button. X, native Escape cancellation and backdrop clicks dismiss; clicks inside content/padding do not. Closing is blocked while a moderation action is pending. Dialog height is content-fit and viewport-bounded with internal scrolling, responsive width, theme colors and logical direction support.

AdminReportsPage keeps the queue full-width instead of adding has-selection; selected report content/action handlers remain in place inside the dialog. Row activation focuses the opening button and exposes aria-haspopup=dialog. Existing filters, loaded pages, sort and pagination stay mounted. Errors/notices render inside the popup while selected, otherwise on the page. Existing filtering still removes resolved rows and closes their details when no longer visible. Reporter restriction, review/dismiss, deletion and suspension authorization and confirmation logic unchanged.

### Repositories and files

Frontend only: src/features/admin/AdminReportsPage.tsx, new src/features/reports/ReportDetailsDialog.tsx, scoped popup rules in src/styles.css, tests/report-live.test.tsx, new tests/report-details-layout.test.mjs, docs/report-moderation.md and this log. Clean main pulled; complete feature log read. Baseline 63a18865e1c9169dca50359c704be399d19df5f6. Both backends unchanged.

### API, database, permissions and SnapStart

No API contract, migration, data/storage mutation, permissions, dependencies, configuration, secrets or backend SnapStart changes. Backend remains authoritative for administration. English/Arabic strings, report preview image protection, list/live-update behavior and existing moderation controls retained; no public artwork or other popup changes.

### Verification and limitations

353 frontend tests passed (89 Node/source checks and 264 Vitest); strict TypeScript/Vite/SEO production build and git diff --check passed. Seven added interaction cases cover modal/table behavior, focus/scroll-lock restoration, native cancel, backdrop versus inside clicks, pending-action dismissal guard, action errors, permission-gated controls and preserved loaded pages/filters. Existing reporter block/restore test passes inside popup. Layout regression checks bounded/theme-aware dialog, scroll lock/showModal and absence of side-panel activation. Native dialog APIs mocked in jsdom; no real-browser focus trap/pixel-layout or physical-device review claimed. No production moderation action or data mutation used for testing. Existing non-blocking bundle-size and jsdom scrollTo warnings remain.

### Deployment, rollback and Git

Frontend-only existing main deployment workflow; no backend deployment/migration. Branch: fix/report-details-popup. Commit subject: Open report details in a modal popup. Fetch/rebase before branch push, then previously authorized fast-forward main merge/push. Exact hash, push/merge/conflict and workflow outcome reported in final handoff. Revert only this ticket commit and redeploy frontend to restore the side panel, preserving other work; rollback scope/baseline recorded in docs/report-moderation.md. Historical entries preserved.

## 2026-10-20 - Backend-scoped filtering, counts and pagination

### Request and changes

Correct Reports loaded-only type/reason/order and Admin Users fetch-all/client pagination, and audit similar issues. Reports sends status/type/reason/order on every initial, continuation and live request, resets scope when a filter changes, retains server ordering and ignores stale results via existing generation guards. Server metadata supplies matching total/tab counts. Adds repeated/non-advancing cursor protection. Local status recheck only removes a just-reviewed row immediately; it is not eligibility filtering for unloaded records. Popup, moderation permissions and actions retained. Legacy stored sexual-content reason available in the filter with existing translations. Errors do not falsely claim no matches.

Admin Users requests one ten-user server page with debounced literal search/role/status; removes fetch-all helper and local filtering/slicing. Query scope includes viewer/filters/page and resets to page1 on scope change without an old-page query. Existing React Query cancellation/cache isolation guards stale requests. Server filtered total drives page count/results, global summary drives overview cards; old overview can remain during loading while rows are hidden. Mutations invalidate pages/summaries and shrinking counts clamp out-of-range pages. Search maxLength matches backend200. Existing control styling/role/status authorization preserved.

Exhibitions preserves backend upcoming/past groups/order in separate state/cursors rather than reclassifying loaded rows with the browser clock. Remaining query filtering audited: homepage category/artist/search, profile/connection scope, find-users, exhibition status/eligibility, related eligibility and notification continuation already backend-scoped. Bounded option/history visibility, deduplication, virtualization and immediate mutation state cleanup remain frontend presentation work.

### Repositories and files

Clean main pulled and complete feature log read. Frontend baseline 398ea79706d0df068f1f3ced98465bd60006de9f; backend baseline 7262b4c0bc2034cda0d75ae48f501317840972b3. Matching fix/server-filtered-pagination branches in user-FE and user-system; main-system unchanged. Files: AdminReportsPage.tsx, AdminUsersPage.tsx, administrationApi.ts, reportsApi.ts, ExhibitionsPage.tsx, resources.ts, foundation/report-live/exhibitions tests, new admin-user-pagination/server-pagination-api tests, new docs/server-filtered-pagination.md and this log.

### API, database, permissions and scope

Consumes additive user-system filter parameters/page totals and summaries. No frontend schema/migration, dependency, environment, credential, permission or SnapStart changes. Backend remains authoritative. No CSS redesign; Arabic/English counts/scope explanatory strings updated to reflect all matching database rows. Main-system API unchanged.

### Verification

365 frontend tests passed (89 Node/source checks, 276 Vitest); strict TypeScript/Vite/SEO production build and git diff --check passed. New tests cover backend-filtered batch parameters and continuation, remote matches, stable server group/order despite skewed browser time, scope resets, old-response races, server totals, user page navigation, mutation refresh, permissions, reduced page counts and fetch errors versus empty data. Updated source expectations that explicitly required removed fetch-all behavior and report popup test to set filters before loading pages; no checks bypassed. Corrected a heading-level test assumption and explicit React Query placeholder typing; complete checks rerun. Companion backend149 tests/mypy124 passed with isolated relational SQL fixtures. No real moderation/upload/user mutations or physical-device/browser rendering review. Existing bundle-size/jsdom warnings remain.

### Deployment, limitations and rollback

Deploy user-system first, frontend next through existing main workflows. No migration or main-system deployment. Existing numeric offset bounds and timestamp/keyset designs remain; concurrent inserts/deletions can shift offset pages, and separate aggregate/list reads may briefly disagree. This fixes filtering/order-before-pagination, not every possible snapshot/pagination redesign. Audit and limitations in docs/server-filtered-pagination.md; real PostgreSQL credentials unavailable locally, no production-query-plan claim. Revert frontend ticket commit first, then backend if requested, preserving unrelated work and historical entries; no data rollback/reset/force push.

### Git

Branch: fix/server-filtered-pagination. Subject: Use server-filtered pagination for administration lists. Fetch/rebase before branch push, then previously authorized fast-forward main merge/push. Exact hashes, push/merge/conflict and deployment results reported in handoff.

## 2026-10-20 - Current exhibitions wall, home labels and fixed reporting

### Request and changes

- User chose an administrator-set exhibition end time. Added required end control to create/edit, using backend event_ends_at with legacy 24-hour fallback. Listing now has Current/Upcoming/Past with separate backend-filtered groups and cursors; current metadata includes end date. Start-inclusive/end-exclusive boundaries match backend. Incoming server-filtered pagination intent retained: loaded list rows are not reclassified/sorted by browser time.
- Started exhibitions open with their name as page heading and no banner. Approved works appear in a distinct editorial grid: two large cards per desktop row, each with contain-fit artwork beside title, localized category, creator/avatar, description and publishing age. Whole-card links preserve dedicated artwork-page navigation/return origin and image interaction protection. Narrow screens adapt to one column/stacked sections. Subtle home-like hover/focus feedback, both themes, RTL and reduced-motion supported. Upcoming exhibition banner/details and all management/live/withdrawal behavior retained. Public list loading does not flash a false empty result.
- Desktop home rail shows each icon's label below it instead of a tooltip; other routes and mobile three-button navigation unchanged. Badges, accessibility names, icon size and rail width retained; short-screen rail scrolling keeps all roles' controls reachable.
- Shared ProfileAvatar shows a real picture or first initial for absent/failed pictures on artwork pages, existing modal previews and exhibition wall cards. Detail buttons gain restrained hover feedback with reduced-motion fallback. Existing feed performance, image sizing and heart/bookmark colors preserved.
- ReportDialog now portals a native modal to document.body, independent of page transforms/navigation rail. Background is inert and scroll-locked from loading through allowed/blocked/error/success states; Cancel/Escape/backdrop, focus restoration and nested preview precedence retained. Compact two-column reasons and bounded textarea fit standard desktop/phone viewports without scrollbar/page movement. Safe internal overflow fallback on genuinely short/enlarged-content screens keeps fields reachable. Existing eligibility, duplicate/Other validation and server submission contracts retained.

### Repositories and files

All three repositories checked clean and pulled, retaining incoming artwork-page, media/color, reports and SEO changes. Matching feature/current-exhibition-gallery branches in frontend/main-system; user-system unchanged. Exhibition page/card/API, new ExhibitionArtworkCard/exhibitionPeriod, navigation, new profile/ProfileAvatar, artwork page/modal/CSS, report dialog, resources/styles, focused tests and this log.

### API, database, permissions and scope

Consumes companion main-system event_ends_at/current period and public description/category summary fields. Deploy migration 20261020_017_exhibition_end_time.sql/API first. No frontend dependencies, environment files, secrets, permission or SnapStart changes. Backend remains authoritative for management, approved public content and reporting. No live uploads/reviews/reports/deletions performed for verification.

### Verification

Pre-synchronization: 363 tests passed (91 Node/source and 272 component checks), strict TypeScript/Vite/SEO production build and git diff --check passed. New coverage includes date boundaries/legacy end, current pagination and no-banner wall, card navigation/metadata/initials, missing/broken detail avatars, home labels/no tooltips, native report portal/focus/scroll restoration and responsive bounds. Updated original-image coverage to its extracted card component and report tests to submit the inner form rather than the dialog wrapper; initial failures corrected. Final combined checks after synchronization recorded below/in handoff. Existing non-blocking bundle-size/jsdom notices remain.

Headless Edge read-only fixtures of actual components/CSS checked light/dark desktop split-card wall, Arabic 390px stacked wall, desktop labels and native report modal. Desktop report measured 550px client/scroll height with page/body locked; Arabic phone dialog visibly fits all controls without scrolling. Visual review exposed generic exhibition rail overlap; corrected logical padding and rechecked. Fixture network blocked writes, used synthetic artwork/identities only; no physical-device certification. Temporary preview sources removed, no-refresh preview stopped, final build clears generated fixtures.

### Deployment and Git

Backend migration/API first, frontend existing Cloudflare workflow next. Branch: feature/current-exhibition-gallery. Commit subject: Build current exhibition gallery and refine artwork reporting. Fetch/rebase immediately before branch push, preserve concurrent server-pagination changes and both complete log entries, then previously authorized fast-forward main merge/push. Exact hashes, conflicts, final tests and production outcomes reported in handoff. Prior feature-log entries preserved.

### Post-synchronization verification

Rebased over 4840a3b server-filtered administration pagination. Resolved exhibition-page conflicts by extending the incoming separate server-owned groups/cursors with Current, retaining backend order and no browser-clock filtering. Preserved both entire feature-log entries in append order; resources/tests merged automatically. Complete combined verification passed: 375 tests (91 Node/source, 284 Vitest), strict TypeScript/Vite/SEO build and git diff --check. Companion backend migration/deployment run 39473166722 succeeded before frontend main publication. No failed checks bypassed; generated fixtures absent and preview stopped.

## 2026-10-20 - Two-column report details popup

### Request and changes

Keep the report details popup and place the artwork/account image in the left column and report information/actions in the right. AdminReportsPage now groups existing preview content and existing details/actions into distinct columns. Popup width increased to a bounded1100px. Desktop media is bounded and sticky within the scrollable dialog; artwork uses contain-fit without cropping, avatars retain circular profile presentation and missing previews retain placeholders. At760px and below media stacks above details. Physical left/right positions retained in Arabic through LTR grid direction with localized RTL inner content. Existing popup close/focus/busy/scroll-lock behavior and all moderation handlers unchanged.

### Repositories and files

Frontend only: src/features/admin/AdminReportsPage.tsx, scoped report popup rules in src/styles.css, tests/report-details-layout.test.mjs, tests/report-live.test.tsx, docs/report-moderation.md and this log. Main pulled from clean worktree and complete feature log read before editing. Baseline afa1b7b8d39e02cb5c8a049e8b70b3c89e174e70 includes incoming Current exhibition/gallery/reporting refinements, all preserved. Both backends unchanged.

### API, database, permissions and scope

No API, migration, storage/data mutation, role/permission, dependency, environment, credential or backend SnapStart changes. Server-side report filters/pagination/counts, preview fetching, image right-click/drag protection and authorized moderation actions remain intact. No queue/sidebar/public artwork layout changes.

### Verification

377 frontend checks passed (91 Node/source, 286 Vitest); strict TypeScript/Vite/SEO production build and git diff --check passed. New interaction cases verify artwork/avatar in the media column, report headings/actions only in content column, Arabic text direction, image interaction protection and dismissal. Updated layout regression verifies width, equal bounded columns, contain-fit and mobile stacking. Existing popup/filter/pagination/permission/action suites pass. Follow-up targeted report suite18 passed after resetting profile mock defaults for isolation. Native dialogs are mocked in jsdom; no real-browser pixel-layout/focus or physical-device review claimed. No production moderation/upload/user mutations performed. Existing non-blocking Vite bundle-size and jsdom scrollTo warnings remain.

### Deployment, rollback and Git

Frontend-only existing main deployment workflow; no backend deployment/migration. Branch fix/report-popup-columns; subject Arrange report popup preview and details in two columns. Fetch/rebase before branch push, then previously authorized fast-forward main merge/push. Exact hash, push/merge/conflict and deployment results reported in handoff. Revert only this ticket commit and redeploy frontend to restore the single-column popup, preserving current exhibition changes, server filtering and other work. Baseline/reversal scope in docs/report-moderation.md; no reset/force push or historical log removal.

## 2026-10-20 - Fixed report preview while details scroll

### Request and changes

Keep the left report image fixed. Desktop popup now keeps its close button and left preview stationary while only the bounded right details column scrolls. Viewport limits include short windows; stable scrollbar gutter avoids width movement. Existing mobile stacked popup scrolling, contain-fit images, themes, Arabic direction, handlers and moderation behavior unchanged.

### Repositories and files

Frontend only: src/styles.css, tests/report-details-layout.test.mjs, docs/report-moderation.md and this log. Clean main pulled and complete log read before changes; baseline e8fe34d7c94a6af2f6f027e39f86d64a840f580d. Both backend repositories unchanged.

### API, database, permissions and scope

No API, migration, permissions, dependency, credential, environment or SnapStart changes. No production data mutations. Prior log entries preserved.

### Verification

378 checks passed (92 Node/source and 286 Vitest). Strict TypeScript/Vite/SEO build and git diff --check passed. Added scoped desktop overflow/viewport regression assertions; existing mobile and popup interaction coverage retained. No real-browser visual certification; existing non-blocking bundle-size/jsdom warnings remain.

### Deployment, rollback and Git

Frontend main workflow only. Branch fix/report-fixed-preview; commit subject Keep report preview fixed while details scroll. Fetch/rebase before branch push and previously authorized fast-forward merge/push to main; exact commit and outcome in handoff. Revert only this ticket commit and redeploy to restore previous popup scrolling without undoing the two-column layout or unrelated work. No reset, force push or historical log removal.

## 2026-10-20 - Consistent type-scoped report reason filters

### Request and changes

All Reports now offers the deduplicated union of post/account reason codes; User Reports only offers the five reasons accepted by backend profile-report validation. Post Reports includes historical sexual-content reasons for moderation without reintroducing them in new-report submission. Shared current reason definitions keep submission and moderation options aligned. Type changes preserve compatible reasons and atomically reset incompatible selections to All Reasons. Existing server filtering, pagination reset/generation guards, counts, sorting, status and popup behavior retained. Reason options represent supported classifications, not loaded-only records.

### Repositories and files

Frontend only: AdminReportsPage.tsx, ReportDialog.tsx, new reportReasons.ts, report-live and foundation tests, docs/report-moderation.md and this log. Clean main pulled and complete log read; baseline de2e217c5900a73f08cb1d4c7a8f31e69b2d2c8a. Backend reports.py inspected: type/reason/status predicates and ordering run before limit/offset and aggregate counts use full database scope. No backend changes needed; main-system unchanged.

### API, database, permissions and scope

No API, migration, permission, dependency, secret, environment or SnapStart changes. Backend authorization remains authoritative. No production data mutations or visual redesign.

### Verification

380 checks passed (92 Node/source, 288 Vitest), strict TypeScript/Vite/SEO build and git diff --check passed. Added English/Arabic interaction coverage for union uniqueness, exact profile options, incompatible-reason reset, compatible-reason preservation and first-page backend request scope. Existing continuation/status/sort/stale-response tests pass. Updated source assertion to inspect extracted reason definition rather than duplicated literals. No real-browser visual certification; existing non-blocking bundle-size/jsdom notices remain.

### Deployment, rollback and Git

Frontend existing main workflow only; no backend deployment/migration. Branch fix/report-reason-filters; subject Align report reason filters with selected report type. Fetch/rebase before branch push, then previously authorized fast-forward main merge/push. Exact commit, push/conflict and workflow outcomes in handoff. Revert only this ticket commit to undo, preserving fixed preview and unrelated work. Historical log entries unchanged.

## 2026-10-20 - Center report popup preview column

### Request and changes

Vertically center the left artwork/profile preview within the desktop popup row using align-self:center. Existing inner horizontal/vertical image centering, bounded contain-fit preview, stationary left column, independent right-column scrolling, Arabic physical column placement and mobile stacking retained. No other styling or functionality changed.

### Repositories and files

inkfig-user-FE only: src/styles.css, tests/report-details-layout.test.mjs and this log. Clean main pulled and complete feature log read before editing; baseline a82be901381705e76d57089e9e3377ec88955ed7. Both backends unchanged.

### API, database, permissions and scope

No API, migration, permission, dependency, credential, environment or SnapStart changes. No production data mutations.

### Verification

380 checks passed (92 Node/source, 288 Vitest); strict TypeScript/Vite/SEO build and git diff --check passed. Regression assertions cover desktop preview self-centering and inner image centering alongside existing scroll bounds/mobile rules. No real-browser pixel certification; existing non-blocking bundle-size/jsdom warnings remain.

### Deployment, rollback and Git

Frontend main workflow only. Branch fix/report-preview-center; subject Center the report popup preview column. Fetch/rebase before branch push, then previously authorized fast-forward main merge/push. Exact hash, push/conflict and deployment outcome in handoff. Revert only this ticket commit to restore top alignment, preserving prior scrolling/filter changes. Historical entries untouched.

## 2026-10-20 - Exterior exhibition glow and persistent rail labels

### Request and changes

Added a soft theme-relative blurred outer box shadow to unopened exhibition overview and artwork cards, excluding opened detail cards. Sharp artwork/text and existing interactions preserved; no image filters or backdrop layers added. Desktop navigation now retains labels on every route and omits hover tooltips, preserving mobile navigation, rail width, badges, localization and short-screen rail reachability. Artwork Follow/Unfollow hover swaps outline colors to the primary fill/ink palette while keeping the existing pill radius, with no hover lift, shape change or added shadow. Other action-button styles unchanged.

### Repositories, files and scope

All three repositories checked clean and main pulled. Only inkfig-user-FE changed: AppSidebar.tsx, artworkPage.css, styles.css, gallery interaction tests, new exhibition-glow-follow.test.mjs and this log. Both backends unchanged. No API, migration, permissions, data/storage, dependency, environment, credentials or SnapStart effects. Incoming report-popup refinements preserved.

### Verification

383 tests passed (94 Node/source and 289 component), strict TypeScript/Vite/SEO build and git diff --check passed before final synchronization. Coverage includes persistent labels/no tooltips on home/exhibition/artwork/settings, external-only shadow and stable pill/color swap. Existing non-blocking bundle-size/jsdom scrollTo notices remain. No interactive browser review or production mutations performed. Final combined checks after any rebase reported in handoff.

### Deployment and Git

Frontend-only existing main workflow. Branch fix/exhibition-glow-and-sidebar-labels; commit subject Add exhibition glow and persistent navigation labels. Fetch/rebase before branch push, preserve concurrent work/log entries, then previously authorized fast-forward main merge/push. Exact hash, tests, conflicts and deployment outcome in final handoff. Historical entries preserved.

### Post-synchronization verification

Rebased over a82be90 report reason filtering. Only the feature-log append point conflicted; preserved both complete entries without altering previous history. Combined verification: 385 tests (94 Node/source, 291 Vitest), strict TypeScript/Vite/SEO build and git diff --check passed. No application conflict or unrelated change.

## 2026-10-20 - Report details button hover feedback

### Request and changes

Added subtle 160ms theme-aware background/shadow feedback for report-detail action buttons, view links and close button. Destructive actions retain their red identity with tinted hover backgrounds/borders. Keyboard focus gets equivalent feedback and a visible outline; disabled buttons excluded and reduced-motion disables transitions. No movement/layout shift, handler, permission, preview, filter, mobile or localization changes.

### Repositories and files

inkfig-user-FE only: src/styles.css, tests/report-details-layout.test.mjs and this log. Clean main pulled and complete log read; baseline 34cb6ab984a45e4c9f905fa6a05b435c9cd3b158 includes incoming exhibition/navigation updates, preserved unchanged. Both backends unaffected.

### API, database, permissions and scope

No API, migration, dependency, permission, secret, environment or SnapStart changes. No production data mutations.

### Verification

386 checks passed (95 Node/source, 291 Vitest), strict TypeScript/Vite/SEO build and git diff --check passed. Added regression checks for popup-scoped hover/focus, destructive treatment, disabled exclusion and reduced-motion support. Existing button-action/popup interaction tests pass. No real-browser pixel certification; existing non-blocking bundle-size/jsdom warnings remain.

### Deployment, rollback and Git

Frontend main workflow only. Branch fix/report-details-hover; subject Add hover feedback to report details controls. Fetch/rebase before branch push, then previously authorized fast-forward main merge/push. Exact commit/push/conflict and deployment outcomes in handoff. Revert only this ticket commit to remove these hover styles without undoing prior changes. Historical entries preserved.

## 2026-10-20 - Minimum artwork upload dimensions

### Request

Require at least 200 pixels width and 300 pixels height for new artwork uploads, accepting exactly 200 x 300.

### Changes

- Decode selected images before uploadWork creates any backend draft/storage upload. Both minimum dimensions are inclusive and independent; unreadable images/timeouts fail with cleanup of object URLs/handlers/timers.
- Normal and exhibition upload pages show the minimum hint and localized errors; rejected uploads release busy state and never submit exhibition membership.
- Retained file-size/type/link validation, video-preview-only behavior, previews, signed uploads, successful publication flow and exhibition membership retry. Existing images, banners and avatars unchanged.
- No changes to card widths, responsive feed, search, metadata or other UI.

### Repositories

- `inkfig-user-FE`: preflight validation, messages and tests.
- `inkfig-main-system`: matching authoritative publication validation.

### Files

- `src/features/works/workImageDimensions.ts`: actual-image check, inclusive constants, typed errors, timeout/URL cleanup.
- `src/features/works/worksApi.ts`: validates before creating drafts or uploading bytes.
- `src/features/works/UploadWorkPage.tsx`: translates dimension/read failures and displays minimum hint.
- `src/i18n/resources.ts`: English/Arabic width/height hints and errors.
- `tests/work-image-dimensions.test.ts`: boundary, either-dimension failure, no orientation swap, decode failure/timeout, cleanup and no backend request on rejection.
- `tests/gallery-interactions.test.tsx`: normal/exhibition error, retry-state and no submission regressions.
- `AGENT_FEATURE_LOG.md`: appended ticket entry.

### API

No request/response shape changes. Companion `POST /api/v1/works/{id}/publish` returns dedicated 422 for undersized actual images. Backend validation remains mandatory for older/bypassing clients.

### Database

No migration required. No schema, indexes, data, storage deletion or backfill changes.

### Permissions and scope

Existing signed-in works.upload permission, ownership and exhibition-eligibility checks unchanged and enforced by backend. No role/scope changes. Minimum applies to newly uploaded artwork only, not existing assignments, profile images or banners.

### Frontend

Shared upload page shows width >=200 and height >=300 in English/Arabic. Submit checks before backend draft/storage creation and preserves chosen image/form on failure. Read timeout is 15 seconds to prevent stuck loading. Exactly 200 x 300 passes; 300 x 200 fails.

### Verification

- `[passed] final npm.cmd test -- --pool=threads --maxWorkers=2` - 95 Node/source checks and 303 component checks (398 total), including both final UI regressions.
- `[passed] targeted minimum-dimensions test` - 10 checks.
- `[passed] npm.cmd run build` - strict TypeScript, Vite and SEO generation after the expanded suite.
- `[passed] git diff --check`
- `[not run] interactive browser/real upload` - no real storage, account or provider writes. Existing non-blocking bundle warning/jsdom scrollTo notices remain.

### Deployment

Deploy companion main backend then frontend via existing main workflows. No migration, user-system deployment, dependencies, environment or configuration changes.

### Git

- Branch: `main`
- Commit: ticket subject `Validate minimum artwork image size before upload` (hash in handoff).
- Push: pending final synchronization at entry creation; result reported in handoff.

### Notes

Followed backend architecture skill for companion changes; shared pure domain rule and existing HTTP/service/processor boundaries retained. No backend SnapStart effects from browser validation. Original uploaded files and prior feature-log history preserved.

## 2026-10-20 - Stable exhibition gallery loading and background updates

### Request

Fix the repeated rendering/loading appearance when opening or refreshing an exhibition's public artwork wall.

### Changes and files

- Added useExhibitionGallery.ts using the existing TanStack Query provider: viewer/exhibition-scoped in-memory detail and public-page caches, 30-second freshness, shared in-flight requests, cached return navigation and background updates without clearing visible cards. Loaded pages refresh sequentially using current backend cursors, preserving pagination.
- ExhibitionsPage.tsx now shows one initial loading stage, no temporary listing heading on detail routes, retained cards on refresh failures and localized retry controls. Participation eligibility waits for metadata and depends on stable account identity/role rather than object-reference changes.
- Replaced the page-wide one-second interval with a cleaned-up start/end-boundary timer plus visible-tab resynchronization. Existing self-contained countdowns remain unchanged. Memoized ExhibitionArtworkCard skips unchanged props during background query transitions.
- Added hook regressions and expanded exhibitions.test.tsx for Strict Mode request sharing, cached remount, loaded-page live refresh, failures, route/viewer isolation, delayed responses, upcoming guards, schedule boundaries, single initial loading and retained card/image DOM identity.

### Repositories, API and database

All three repositories checked clean, switched to main and pulled ff-only before implementation. Frontend only; both backends unchanged. Existing API contracts and server-owned visibility, moderation, participation and pagination preserved. No migration, dependencies, credentials, storage/data mutation, permissions, environment or backend/SnapStart changes. Cache is memory-only and cleared by existing authentication transitions; no private submission lists or browser-persisted artwork cache introduced.

### Verification

Focused hook/component checks passed (43 tests). Full suite passed: 405 checks (95 Node/source and 310 Vitest). Strict TypeScript/Vite/SEO production build and git diff --check passed. Initial new assertions needed asynchronous query-notification waits; a slow-loading test also exposed unstable eligibility-effect dependencies, corrected and rerun. No failed checks bypassed. No interactive browser/physical-device certification or production data mutations; existing non-blocking bundle-size/jsdom scrollTo notices remain.

### Deployment and Git

Frontend existing main deployment workflow only. Branch: fix/exhibition-gallery-loading. Commit subject: Stabilize exhibition gallery loading and live refresh. Fetch/rebase before branch push, then previously authorized fast-forward main merge/push. Exact commit, push/conflict and deployment results in handoff. No previous log entries modified. A full browser refresh still necessarily reloads the application and performs one initial data load; this removes avoidable staged loading and periodic gallery rerenders, not the browser refresh itself. Revert only this ticket commit to restore previous loading without undoing unrelated work.

## 2026-10-20 - No-upscale opened artwork images

### Request

Try displaying opened artwork without automatically enlarging small original images, while shrinking larger images to fit and preserving proportions/centering.

### Changes

- Applied object-fit:scale-down only to image elements in the dedicated artwork-page viewer. The browser selects intrinsic CSS dimensions or a smaller contain-fit size; existing object-position:center retained.
- Preserved bounded responsive viewer, original image URL/file, proportional sizing, image protection, errors, actions and all other layouts. No JavaScript measurement loop, observers, transforms or dependencies introduced.
- Videos retain contain behavior; feed/profile/related cards and moderation/shared popup media intentionally unchanged. No zoom feature added in this focused trial.

### Repositories

- `inkfig-user-FE`: page-only image fit, tests and rollback documentation. Both backends unchanged.

### Files

- `src/features/works/artworkPage.css`: image-only scale-down rule.
- `src/features/works/ArtworkPageMedia.tsx`: updated viewer documentation comment.
- `tests/artwork-page-media-layout.test.mjs`: scoped no-upscale rule and unchanged video/base containment regression.
- `tests/artwork-page-media.test.tsx`: added small portrait/landscape/square cases alongside existing aspect-ratio, interaction, error and video checks.
- `docs/artwork-detail-page-rollback.md`: baseline, scope, limitations and revert-only instructions.
- `AGENT_FEATURE_LOG.md`: appended this record, preserving history.

### API

No API changes.

### Database

No migration required. No schema, index, storage, image-processing or existing-data changes.

### Permissions and scope

No permissions, roles or account scopes changed. Backend authorization remains unchanged and authoritative. Only public opened artwork-page images receive the styling.

### Frontend

Desktop/mobile, English/Arabic and light/dark viewer bounds unchanged. Small images remain at intrinsic CSS size with centered surrounding surface space; large images shrink to available bounds. No cropping/stretching added. Existing loading, error, playback, feed and navigation behavior retained.

### Verification

- `[passed] npm.cmd test -- --pool=threads --maxWorkers=2` - 96 Node/source and 313 component tests (409 total).
- `[passed] npm.cmd run build` - strict TypeScript, Vite and SEO generation. Existing non-blocking large-bundle warning and jsdom scrollTo notices remain.
- `[passed] git diff --check`
- `[not run] interactive browser/pixel-layout certification` - unavailable browser controls; DOM/source regressions do not certify actual device rendering. No production uploads or data mutations used for testing.

### Deployment

Frontend-only existing main Cloudflare deployment workflow. No backend deployment, migration or configuration changes.

### Git

- Branch: `main`
- Commit: subject `Prevent upscaling small images on artwork pages`; hash reported in handoff.
- Push: pending synchronization at entry creation; final result in handoff.

### Notes

Baseline 1265206 is a reference, not a reset target. Revert only this focused commit and redeploy to restore enlargement. Natural CSS size does not guarantee physical-pixel sharpness on high-density screens, improve a low-quality source or remove compression artifacts. No backend/SnapStart changes. Previous log entries preserved.

## 2026-11-01 - Remove Users and Reports hero sections

### Request and changes

Removed the first heading/description/Refresh section from both admin Users and Reports pages, including the System administrator and Content safety labels. Removed unused RefreshCw imports. Users now starts with account statistics; Reports starts with existing filters. Sidebar, remaining sections, permission checks, API requests, pagination, report live updates, mutation invalidation and Users error retry remain unchanged. Shared hero styles/translations retained for other consumers; no CSS changes.

### Repositories and files

inkfig-user-FE only: src/features/admin/AdminUsersPage.tsx, src/features/admin/AdminReportsPage.tsx, tests/admin-page-headers.test.mjs, tests/admin-user-pagination.test.tsx and this log. Clean main pulled and complete feature log read; baseline f9923f5d781015d31a3e07f14abb0c8704a4dca4. Both backend repositories unchanged.

### API, database, permissions and scope

No API, migration, authorization, dependency, credential, environment or SnapStart changes. No production data mutations. English/Arabic render the same section removal.

### Verification

410 checks passed (97 Node/source, 313 Vitest) and strict TypeScript/Vite/SEO production build passed; git diff --check passed. Added absence/preserved-content regression. Existing pagination test refreshed through query invalidation instead of the intentionally removed Refresh button, retaining the shrinking-total page-clamp check. Initial test failed only on that removed control; corrected and full default suite rerun successfully. A slower two-worker run was stopped; isolated pagination seven tests also passed. No real-browser pixel certification; existing non-blocking bundle-size/jsdom notices remain.

### Deployment and Git

Frontend existing main deployment workflow only; no backend or migration. Branch chore/remove-admin-page-headers; subject Remove top sections from admin Users and Reports pages. Fetch/rebase before branch push, then previously authorized fast-forward main merge/push. Exact commit, push/conflict and deployment outcome in handoff. Revert only this ticket commit to restore both headers without undoing other work; previous log entries preserved.

## 2026-11-01 - Center Users administration beside navigation rail

### Request and changes

Added a Users-only page class and scoped equal gutter rules. Navigation-side padding includes the current rail width plus the same gutter used at the outer viewport edge. Existing 1380px maximum-width shell stays centered in the remaining space. Arabic mirrors the rail side; mobile uses the existing responsive page-gutter token and zero-width rail. Content, typography, filters, account cards, pagination, actions and Reports layout unchanged.

### Repositories and files

inkfig-user-FE only: src/features/admin/AdminUsersPage.tsx, src/styles.css, tests/admin-page-headers.test.mjs and this log. Clean main pulled and complete log read; baseline 0fd74f9e5f1c3e37574530956598daec595694c1. Both backend repositories unchanged.

### API, database, permissions and scope

No API, migration, permission, dependency, credential, environment or SnapStart changes. No production data mutations. Only Users page horizontal spacing changed.

### Verification

411 checks passed (98 Node/source, 313 Vitest), strict TypeScript/Vite/SEO production build and git diff --check passed. Added scoped LTR/RTL rail-plus-gutter, preserved centered max-width and mobile-gutter regression checks. Existing administration interaction/pagination suites pass. No real-browser pixel certification; existing non-blocking bundle-size/jsdom notices remain.

### Deployment and Git

Frontend main workflow only. Branch fix/admin-users-centered-spacing; subject Center admin Users content beside the navigation rail. Fetch/rebase before branch push, then previously authorized fast-forward main merge/push. Exact commit, push/conflict and deployment outcome in handoff. Revert only this ticket commit to restore previous spacing without undoing other work. Historical entries preserved.

## 2026-11-01 - Simplify vertical exhibition listing

### Request and changes

Removed visible Current/Upcoming/Past section headings, hints and empty-period messages. Empty groups no longer occupy space. Existing exhibition cards stack one per row in server-owned current, upcoming, past order; original card dimensions, internal design and status badges unchanged. Added list-scoped even spacing across period boundaries without altering overview-card sizing. Accessible period labels and separate continuation controls/cursors remain. Existing general page title/introduction and management controls retained; exhibition detail/gallery pages unchanged.

### Repositories and files

inkfig-user-FE only: ExhibitionsPage.tsx, src/styles.css, tests/exhibitions.test.tsx, new tests/exhibition-list-layout.test.mjs and this log. Clean main pulled and complete log read; baseline 88606893543f4caa4d3f20480736f4065a792c2a. Both backends unchanged.

### API, database, permissions and scope

No API, migration, permissions, dependencies, credentials, environment or SnapStart changes. Server filtering/order and separate period pagination retained; no browser-clock reclassification or production data mutations. English/Arabic and both themes share the listing rules.

### Verification

413 checks passed (99 Node/source, 314 Vitest), strict TypeScript/Vite/SEO build and git diff --check passed. Added card-order/badge/no-period-text interaction and single-column/original-size/equal-gap source regressions. Updated empty-group and heading expectations to match requested removals while retaining backend-order, continuation and detail/gallery coverage. No real-browser pixel certification; existing non-blocking bundle-size/jsdom warnings remain.

### Deployment and Git

Frontend main workflow only. Branch fix/vertical-exhibition-list; subject Simplify exhibition listing into ordered vertical cards. Fetch/rebase before branch push, then previously authorized fast-forward main merge/push. Exact commit/push/conflict and deployment outcome in handoff. Revert only this ticket commit to restore period text/spacing without undoing previous changes. Historical log entries preserved.
## 2026-11-01 - Artwork exhibition year badges

### Request and changes

Implemented approved exhibition badge proposal with user-requested top-left card placement. Shared WorkExhibitionBadge displays latest event year and +N for additional distinct exhibitions, deduplicated by exhibition ID. Hover anywhere on home/related/profile/exhibition artwork cards reveals badge; keyboard media focus and touch/no-hover supported. Absolute non-intercepting overlay preserves masonry dimensions/save/navigation; reduced-motion disables fade. Opened artwork shows names/year badges with exhibition links beneath category; existing preview modal also supports metadata. Existing theme tokens, physical top-left in Arabic/English, and artwork design retained. No generated mockup asset integrated.

### Repositories and files

Companion main-system backend and user-FE only; user-system unchanged. Clean main pulled and complete log read; baseline aab22953bc3288d5da9ccb4214d8175b01a38c85. Files: new WorkExhibitionBadge.tsx, worksApi/exhibitionApi types, PostCard, ProfilePage, ExhibitionArtworkCard, ArtworkPage, ArtworkDetailModal, resources/styles, new badge interaction/layout tests, artwork-page test, docs/artwork-exhibition-badges.md and this log.

### API, database, permissions and scope

Consumes additive exhibitions array from backend page responses, with optional-field fallback for older API/caches. No per-card fetch, schema migration, dependency, permission, secret, environment or SnapStart change. Approved, started, unblocked membership eligibility and event year are backend-owned. Existing caches refresh normally; no new realtime invalidation promise. Opening details fetches fresh data. No production uploads/reviews/data mutations.

### Verification

419 frontend checks passed (100 Node/source,319 Vitest); strict TypeScript/Vite/SEO production build and git diff --check passed. Coverage includes no membership/no markup, multiple/deduplicated exhibitions, English/Arabic links/years, actual opened-detail placement, top-left/whole-card hover, keyboard/touch/reduced-motion and shared consumer wiring. Existing masonry, image protection, navigation, pagination and interaction suites pass. Companion backend145 tests/mypy82 passed. No real-browser pixel/device certification; existing bundle-size/jsdom warnings remain.

### Deployment and Git

Backend first, frontend existing Cloudflare main workflow second; no migration/user-system change. Matching branch feature/artwork-exhibition-badges; frontend subject Show exhibition year badges on artwork cards and details. Fetch/rebase before branch push, then previously authorized fast-forward main merge/push. Exact commits, conflicts/push/merge and deployment outcomes in handoff. Revert only frontend ticket commit first, backend companion afterward if needed. Baseline/scope in docs; previous log entries preserved.

## 2026-11-01 - Icon-only exhibition cards and arranged detail badges

### Request and changes

Cards now show only a trophy, no visible word/year/count/name. Trophy SVG21px and42px circular frame match save size/top12 alignment on the opposite side;38px below600px matches existing save dimensions. Existing hover/keyboard/touch behavior and masonry geometry retained. Removed trophy component and metadata type from exhibition-page artwork cards. Other cards consume has_exhibition with fallback for older cached arrays.

Opened artwork/preview details use separated bordered entries with localized Exhibition/معرض label and year link, wrapping custom name on its own line with automatic direction. Generic names such as معرض2026/Exhibition2026 omitted as redundant, avoiding the reported joined duplicate label. Accessible link name separates label/year. User-authored custom titles remain unmodified rather than machine-translated; badge interface follows selected language. Theme tokens/responsive/reduced-motion behavior retained.

### Repositories and files

Main-system companion and user-FE only; user-system unchanged. Clean main pulled and complete log read; frontend baselinef91fa72f17488ebf061285e13d93a34b6e9c0ced. Files: WorkExhibitionBadge, worksApi/exhibitionApi, PostCard/ProfilePage/ExhibitionArtworkCard, styles, badge interaction/layout and artwork-page tests, docs/artwork-exhibition-badges.md and this log.

### API, database, permissions and scope

Cards use lightweight boolean; full metadata only loaded by existing single-artwork request. No per-card fetch or new API route. No migration, dependency, permission, credential, environment or SnapStart changes. No production data mutation or new realtime channel. Existing caching and backend eligibility retained.

### Verification

422 checks passed (100 Node/source,322 Vitest), strict TypeScript/Vite/SEO production build and git diff --check passed. Tests cover icon-only empty text,21px size, boolean without metadata, absent badge, English/Arabic localized separated details and redundant generic name omission,38/42px matching frames, no exhibition-wall trophy, and preserved opened-detail link. Companion backend147 tests/mypy82 passed. No real-browser pixel certification; existing bundle-size/jsdom notices remain.

### Deployment and Git

Backend first, frontend next through existing main workflows; no migration. Matching branch fix/lightweight-exhibition-badges; subject Simplify exhibition trophies and arrange artwork details. Fetch/rebase before branch push then previously authorized fast-forward main merge/push. Exact hash/push/conflict/deployment outcome in handoff. Revert only paired revision commits to restore previous full card badges, preserving earlier work; rollback notes in docs. Historical log entries untouched.

## 2026-11-01 - Gallery-only exhibition artwork ratings

### Request and changes

Added native keyboard-accessible1–5 star selection with explicit Submit, Change and Remove controls only on public exhibition gallery artwork cards. Authoritative backend average/count/my vote/eligibility drive UI; no optimistic fake totals or keystroke auto-votes. Own/organizer/restricted/ended views are read-only, guests get sign-in prompt. Existing exhibition clock disables voting at end; backend rechecks eligibility/time. Busy/ref guards prevent repeat requests; failures retain confirmed scores, eligibility errors refresh scope, and unmount aborts stale UI updates. Card image/title/View links remain navigable with rating form outside anchors.

Home/search/related and profile posts/likes/saved show read-only latest-exhibition summaries on hover/focus/touch without layout shifts. Opened artwork/preview membership entries show each event's own totals/link and no voting controls, regardless of opening origin. Shared RatingSummary handles empty scores, localized counts and display-only stars. Current viewer/exhibition/work cache updates preserve other scopes and cursors/pages. No new voter lists, notices, polling/broadcasts, leaderboard or winner selection. Themes, Arabic/English, reduced-motion and existing trophy/save/media protections preserved.

### Repositories and files

Companion main-system backend and user-FE; user-system unchanged. Clean main pulled and complete log read; frontend baselineca57072dacb3a5465b777de07b3db66daa1a423c. New ExhibitionRatingControls/RatingSummary/types/API/cache helper and interaction/layout/API tests; ExhibitionArtworkCard/ExhibitionsPage/API integration, PostCard/ProfilePage/worksApi/WorkExhibitionBadge, resources/styles, exhibition card test assertion update, docs/exhibition-artwork-ratings.md and this log.

### API, database, permissions and scope

Consumes companion main-system migration20261101_018_create_exhibition_ratings.sql and gallery-scoped PUT/DELETE. Session identity never comes from request body. Only gallery state includes private own vote/can_rate; other responses only public aggregates. New optional fields retain older API compatibility. No frontend dependency, environment, secret, role bypass or SnapStart changes. Gallery-only is UI placement, not unprovable HTTP page-origin authorization. Backend owns all eligibility and uniqueness. No production voting/data mutations used for verification.

### Verification

438 checks passed (101 Node/source,337 Vitest), strict TypeScript/Vite/SEO build and git diff --check passed. New tests cover explicit vote/no accidental navigation, repeat/busy prevention, change/remove confirmed totals, read-only restricted/guest/closed and non-gallery displays, Arabic, API methods/body/credentials, failed requests/retry/boundary refresh, abort and viewer/event cache isolation with pagination preservation. Updated wall test to inspect article details after separating navigation links from form. An unrelated first-login timing assertion failed once; targeted test and complete suite passed unchanged afterward. No checks skipped/bypassed. Backend176 tests/mypy89 passed; two existing optional DB checks skipped. No real-browser pixel/physical-device or production vote certification. Existing bundle-size/jsdom warnings remain.

### Deployment and Git

Backend migration/API first, frontend main workflow next; no user-system changes. Matching feature/exhibition-artwork-ratings branch; subject Add gallery-only artwork voting and read-only rating summaries. Fetch/rebase before branch push, then previously authorized fast-forward main merge/push. Exact commits/push/conflict/merge and deployment outcomes in handoff. Revert frontend commit first, backend application if needed, keeping/exporting live rating data rather than destructive automatic schema rollback. Baselines/policies in docs; historical entries retained.

## 2026-11-01 - Remove ratings from card hover

### Request and changes

Removed RatingSummary rendering/imports from shared PostCard and profile artwork cards, covering home/search/related and profile posts/likes/saved including hover/focus/touch. Exhibition trophy/save icons and masonry dimensions unchanged. Gallery voting/results and opened-artwork/preview detail summaries retained. No backend/API/data changes or removal of stored votes.

### Repositories and files

inkfig-user-FE only: src/features/feed/PostCard.tsx, src/features/profile/ProfilePage.tsx, tests/exhibition-ratings-layout.test.mjs, docs/exhibition-artwork-ratings.md and this log. Clean main pulled and complete log read; baseline18d525aa0d9b7198c70f1c3399e03828f35b8a6c. Both backends unchanged.

### API, database, permissions and scope

No API, migration, authorization, dependency, credential, environment or SnapStart changes. No production data mutations. Only card rating presentation removed; rating functionality elsewhere intact.

### Verification

438 checks passed (101 Node/source,337 Vitest), strict TypeScript/Vite/SEO build and git diff --check passed. Regression asserts no RatingSummary in card consumers while trophy and detail summaries/gallery controls remain. An existing first-login timing assertion failed once; targeted unchanged test and complete suite subsequently passed. No unrelated test/application edits or bypasses. No real-browser pixel certification; existing bundle-size/jsdom notices remain.

### Deployment and Git

Frontend main workflow only. Branch fix/remove-card-hover-ratings; subject Remove rating summaries from artwork card hover. Fetch/rebase before branch push then previously authorized fast-forward main merge/push. Exact hash/push/conflict/deployment outcome in handoff. Revert only this removal commit to restore card summaries; no schema/data rollback. Previous log entries preserved.

## 2026-11-01 - Exhibition-only artwork details popup

### Request and changes

Public exhibition gallery artwork image/title/View and non-interactive card content now open an in-place popup, not the artwork route. Rating forms/inputs excluded. Home/search/related/profile and exhibition overview navigation unchanged. Stable callback retains memoized gallery cards. Popup scoped to viewer/exhibition; native body portal supports one dialog, inert background, focus restoration and shared scroll locking through loading/error/retry/full detail. Abortable viewer/work query ignores closed requests. X/Escape/outside dismissal retains URL, gallery pages/ratings and scroll.

Reuses ArtworkDetailModal through optional native-containment mode, avoiding duplicate dialog semantics/manual body locks while default consumers remain unchanged. Optional interactionBusy disables like/save without hiding Save; permitted mutations refetch confirmed data and update existing caches with unmount guards. Existing report eligibility, image protection, responsive media/themes/Arabic retained. Gallery rating controls unchanged; popup ratings are read-only. No added moderation/edit/delete authority.

### Repositories and files

inkfig-user-FE only; both backends unchanged. Clean main pulled and complete log read; baseline02f45fd82d9704dee4363bfbcf959d14efc324d2. Files: new ExhibitionArtworkPopup.tsx; ExhibitionArtworkCard/ExhibitionsPage; shared ArtworkDetailModal optional props; scoped styles; new popup interaction/layout tests, existing exhibition/rating/foundation assertions updated; docs/exhibition-artwork-popup.md, ratings doc and this log.

### API, database, permissions and scope

No API, migration, dependency, role/permission, environment, credential or SnapStart change. Existing work detail/like/save/report APIs and backend authorization reused. No production artwork/vote/report mutations for verification. Popup does not enable voting or change gallery voting windows.

### Verification

445 checks passed (102 Node/source,343 Vitest), strict TypeScript/Vite/SEO build and git diff --check passed. New coverage verifies single native portal dialog, unchanged route, read-only ratings, scroll/focus/continuation preservation, canceled loading/late responses, retry/backdrop/Escape/X, like/save refresh, noninteractive-card versus radio clicks, permissions, image protection and Arabic. Existing navigation/modal/voting/pagination suites pass. Updated literal-role foundation assertion to cover optional containment/default dialog; no checks bypassed. Native dialog methods mocked in jsdom; no real-browser pixel/focus trap or physical-device certification. Existing bundle-size/jsdom warnings remain.

### Deployment and Git

Frontend main workflow only; no backend or migration. Branch fix/exhibition-artwork-popup; subject Open exhibition artworks in an in-place details popup. Fetch/rebase before branch push then previously authorized fast-forward main merge/push. Exact hash/push/conflict/merge/deployment outcome in handoff. Revert only this ticket commit to restore exhibition artwork routing without touching ratings data, prior features or historical logs. Rollback scope/baseline in docs.

## 2026-11-01 - Restore icon-only sidebar hover labels

### Request and changes

Removed persistent captions under desktop sidebar icons for all account roles/routes. Removed labeled-rail rendering flag/spans/class and its CSS layout/tooltip-suppression overrides. Every existing desktop navigation control now uses its localized data-tooltip and retains accessible aria-label; existing hover/focus-visible tooltip CSS including RTL placement reused. Compact pre-caption rail layout restored. Permission-based administrator/report icons, badges, links, notifications/find-users behavior, branding and MobileNavigation unchanged.

### Repositories and files

inkfig-user-FE only: src/features/navigation/AppSidebar.tsx, src/styles.css, tests/gallery-interactions.test.tsx, tests/current-exhibition-layout.test.mjs, tests/report-live.test.tsx and this log. Clean main pulled and complete log read; baselinece52a77f8f7b1065642f9f229366f15bbe20f509. Both backend repositories unchanged.

### API, database, permissions and scope

No API, migration, role/permission, dependency, credential, environment or SnapStart changes. No production data mutations. Only desktop sidebar labels/layout treatment changed; mobile bottom navigation remains intact.

### Verification

447 checks passed (102 Node/source,345 Vitest), strict TypeScript/Vite/SEO production build and git diff --check passed. Tests verify absent caption nodes, localized tooltip/accessibility parity across user routes and English/Arabic administrator Reports navigation; CSS asserts old tooltip suppression absent and hover/focus rules present. Existing role/panel/badge/navigation tests pass. An unrelated first-login timing assertion failed once; targeted unchanged test and complete suite passed afterward, without skipping checks or unrelated edits. No real-browser pixel certification; existing non-blocking bundle-size/jsdom notices remain.

### Deployment and Git

Frontend existing main workflow only. Branch fix/sidebar-hover-labels; subject Restore sidebar icon hover tooltips for all roles. Fetch/rebase before branch push then previously authorized fast-forward main merge/push. Exact hash/push/conflict/merge/deployment outcomes in handoff. Revert only this ticket commit to restore captions; no data/schema rollback or destructive reset. Earlier log entries preserved.

## 2026-11-01 - Exhibition and community interface polish

### Request and changes

- Restored desktop icon-only rail with existing rounded delayed hover/keyboard names on all routes; mobile navigation/drawer and permission gates unchanged.
- Opened exhibition pages use administration-sized logical gutters and an1800px bounded shell, larger title and evenly spaced large split cards with a soft external theme-relative glow. Artist/avatar now share a profile Link, pointer cursor and restrained hover feedback without opening the artwork.
- Rating stars preview all values up to the hovered star, restore selection on exit and retain explicit Submit/Change/Remove behavior. Keyboard-only circular focus replaces the pointer green rectangle; star targets flex within narrow detail columns. Existing busy/error/abort and backend eligibility retained.
- Exhibition popup shows the same scoped rating controls below the image, sharing gallery/cache state. Added optional media-footer slot to shared modal; other consumers unchanged. Bounded popup image height leaves room for stars; mobile stacks with whole-overlay scrolling, native inertness and page locking preserved.
- Home/search/related and profile cards display smaller22px avatar/name overlays on pointer hover or keyboard media focus, not permanent outside rows. Touch scrolling does not reveal creator overlays. Virtual masonry reserves zero creator-row height, preserving natural image geometry. Exhibition badge now includes its name in a bounded dark translucent rounded rectangle, using existing summary name/cached-array/localized fallback without extra per-card requests.
- Homepage footer uses a small centered logo/platform/copyright line below an inset thin divider, theme-relative colors, translated copy and dynamic year; normal document flow/home-only placement retained. Profile Report swaps colors without width animation; opened like/save actions now have stable padded rounded shapes, visible labels and subtle red/gold hover/focus surfaces without icon-shaped squeezing or expansion.

### Repositories and files

All three repositories checked clean and main pulled ff-only. Main-system provides additive summary name; user-system unchanged. Frontend affected exhibition card/popup/rating/page/types, sidebar, feed card/layout, profile cards, shared detail modal, badge, artwork action CSS, SiteFooter, styles/resources, focused tests and exhibition docs. No unrelated files, dependencies, credentials, generated output or configuration committed; previous logs preserved.

### API, database, permissions and scope

Consumes additive exhibition_rating.name from companion backend; existing gallery-scoped rating APIs unchanged. No migration, new role/permission, user-system changes, private data persistence or backend/SnapStart effects. Public summaries never supply another user's private vote; popup uses current viewer/exhibition gallery state. Existing backend eligibility remains mandatory, including closed/own/organizer/blocked restrictions. No production mutation testing.

### Verification

453 checks passed (106 Node/source and347 Vitest), strict TypeScript/Vite/SEO build and git diff --check passed before final synchronization. Coverage includes hover preview/no mutation, artist navigation without popup, below-image popup voting/cache synchronization, retained gallery pages/scroll/permissions, icon-only rail, named badge/backward fallback, zero creator row and responsive themed controls. Old source assertions and popup read-only expectations updated to requested behavior; initial footer alt failure corrected by retaining accessible logo text. No checks bypassed. Companion backend177 tests and mypy89 passed, two optional DB tests skipped.

Headless Edge synthetic read-only fixtures visually checked light desktop exhibition wall, dark popup and Arabic390px popup. Found tall image hiding stars, reduced scoped image bound and rechecked all rating controls visible on desktop; phone stacks correctly. No horizontal overflow in measured desktop walls. First fixture lacked Vite env definitions; corrected fixture only. Animations disabled for final-state screenshots; no animation/physical-phone certification. Temporary sources removed and no-refresh preview stopped; final production build clears fixture assets. Existing non-blocking bundle-size/jsdom notices remain.

### Deployment and Git

Backend first, frontend existing main workflow next; no migration/user-system deployment. Matching branch fix/exhibition-community-polish. Frontend subject Refine exhibition ratings and community presentation. Fetch/rebase before branch push, then previously authorized fast-forward main merge/push. Exact hashes, conflicts/push/merge and workflows in handoff. Revert frontend ticket commit first and additive backend companion if required; preserve prior popup/votes and unrelated features. Historical entries untouched.

### Synchronization

Rebased over concurrent0f72634 sidebar tooltip restoration. Preserved its cleaner flag/span removal, caption-CSS removal, localized tooltip parity and administrator coverage; retained this ticket's creator-overlay test changes. Kept both complete feature-log entries in append order. Only sidebar/test/log overlap required resolution; remaining application changes merged automatically. Combined verification rerun before publication; exact final counts and deployment in handoff.


## 2026-11-01 - Per-exhibition read-only leaderboard

### Request and changes

Add a leaderboard for each exhibition; omit artworks without counted votes entirely. Exhibition toolbar links to a dedicated localized leaderboard page. Responsive themed rows show rank, contained image, creator/avatar, category, two-decimal rating and votes. Twenty-row pagination appends/deduplicates server order; manual refresh starts page one. Loading/error/retry/upcoming/no-votes states and server last-fetched time. Existing details popup opens read-only for star voting, preserving list and scroll; gallery voting unchanged.

### Repositories and scope

Affected main-system and user-FE, matching feature/exhibition-leaderboard branches from updated clean main; baselines backend3162130 and frontend7d0f78a. Complete root feature logs read before changes. User-system unchanged. No credentials, generated assets, dependencies, unrelated files or historical log edits. Implementation and rollback notes in docs/exhibition-leaderboard.md.

### API, database, permissions and SnapStart

No migration or new write permission. Reuse existing rating/submission indexes. Backend filters and ranks complete eligible set before pagination. Public summaries contain no personal vote or voter identity. No startup connections/clock/state changes. Live offset pagination is not a frozen snapshot; moved rows may be skipped across requests, duplicates are hidden and Refresh restarts. Past results remain subject to moderation/account status; no winner declaration.

### Verification

106 Node checks and349 existing Vitest tests passed; two new leaderboard interaction tests passed for append/deduplication, read-only popup, refresh restart and no-vote empty state. Strict TypeScript/Vite/SEO production build passed. git diff --check passed. Initial sandbox access errors resolved by running authorized checks with required filesystem access. Existing non-blocking Vite bundle-size/jsdom notices remain. No browser visual/physical-device certification claimed. No production votes or data mutations used for testing.

### Deployment and Git

Deploy backend first, frontend second through existing main workflows; no user-system deployment. Commit subject: Add read-only exhibition leaderboard pages. Fetch/rebase before branch push; previously authorized fast-forward merge/push main. Exact commit hashes, conflicts, push/merge and workflow results in final handoff. Revert frontend ticket commit first, then backend ticket commit if requested, preserving historical logs, votes/schema and unrelated work; no reset or destructive rollback.

## 2026-11-01 - Simplify leaderboard heading copy

### Request and changes

Remove ranking explanation and last-fetched line from leaderboard pages in both languages. Replace open-voting message with "It becomes more exciting" / "تزداد الإثارة". Remove unused latest-page variable and update leaderboard documentation. Upcoming/closed states, ranking, votes, pagination, refresh, popup and API behavior preserved.

### Scope and verification

Only user-FE affected. Clean main pulled ff-only and complete feature log read before dedicated fix/leaderboard-copy branch. Strict TypeScript/Vite/SEO build and two existing leaderboard interaction tests passed; git diff --check passed. Existing bundle-size warning only. No backend, migration, permissions, dependencies or SnapStart changes.

### Deployment and Git

Commit subject: Simplify exhibition leaderboard heading copy. Fetch/rebase, push feature branch, then previously authorized fast-forward merge/push main through existing frontend deployment. Exact hash, push and deployment status reported in handoff. Preserve historical entries; revert this focused ticket commit to restore prior copy.

## 2026-11-01 - Reference-style exhibition leaderboard

### Request and changes

Frontend presentation only: trophy heading, aligned artwork/artist/category/rating/vote columns, contained thumbnails, creator avatars, category pills, decorative read-only stars and gold/silver/bronze highlights using server rank (including ties). Theme-relative surfaces, Arabic logical alignment, responsive stacked rows and reduced-motion support. No category dropdown or added filtering. Existing copy retained.

### Scope and verification

Only user-FE affected. Clean main pulled ff-only and complete feature log read before style/exhibition-leaderboard branch. Query, pagination, deduplication, refresh, ranks, vote counts, popup callback and voting restrictions unchanged. No backend, migration, API, permission or SnapStart changes. Strict TypeScript/Vite/SEO build and two existing leaderboard pagination/popup/empty-state tests passed; git diff --check passed. Existing bundle-size warning remains. No browser visual certification claimed.

### Deployment and Git

Commit subject: Style exhibition leaderboard with ranked artwork columns. Fetch/rebase then branch push and authorized fast-forward main merge/push through existing deployment. Exact hash, conflicts, push and deployment status in handoff. Revert this isolated ticket commit to restore previous presentation; preserve historical entries and unrelated changes.


## 2026-11-01 - Leaderboard category and navigation improvements

### Request and changes

Remove leaderboard Refresh and reuse shared exhibition toolbar. Always show Exhibitions (labeled back arrow), Leaderboard, Participate and My submissions; guests link to sign-in and existing participation restrictions remain. Fetch existing public work types for themed category selector; category-specific query keys/requests prevent mixing pages. Expand leaderboard shell with balanced18px desktop/12px mobile gutters. Replace rounded decorative stars with proportional clipped fills (2.5 = two full plus half), keeping exact numeric score and Arabic/light/dark support.

### Repositories and verification

Matching fix/leaderboard-controls branches in main-system and user-FE, clean main pulled ff-only and complete logs read first. User-system unchanged. 106 Node checks and352 Vitest tests passed; production TypeScript/Vite/SEO build passed. Tests cover category selection restarting at cursor0, retained pagination/deduplication/popup, precise half-star widths and all navigation links for guests. Old icon-only back label/title assertions updated to requested labeled button. Existing jsdom/bundle warnings remain; no visual browser certification claimed. git diff --check passed. No credentials, generated output, dependencies, schema migration, permission bypass or import-time/SnapStart resource changes.

### Deployment and Git

Backend first, frontend second through existing main deployments. Commit subject: Improve leaderboard navigation width filters and fractional stars. Fetch/rebase before branch push and authorized fast-forward main merge/push. Exact hashes, conflicts, push and deployment results in handoff. Revert frontend ticket commit first then backend if requested; preserve votes/schema, logs and unrelated work. Live offset pagination limitations unchanged.

## 2026-11-01 - Hide leaderboard category filter heading

### Request and changes

Hide the visible Category/الفئة label above the leaderboard dropdown using scoped screen-reader-only CSS. Retain the existing aria-labelledby target, category options, keyboard interaction, filtering and pagination. Other selects unchanged.

### Verification and scope

Only user-FE affected. Clean main pulled ff-only, complete feature log read, branch fix/leaderboard-filter-label. Production TypeScript/Vite/SEO build and git diff --check verified before publication. No backend/schema/API/SnapStart changes or generated output committed.

### Deployment and Git

Commit subject: Hide leaderboard category heading accessibly. Fetch/rebase before branch push, then authorized fast-forward main merge/push. Hash, conflicts, push and deployment status in handoff. Revert this focused commit to restore the visible label; preserve historical logs.

## 2026-11-02 - Simplify leaderboard trophy heading

### Request and changes

Replace the trophy-adjacent Leaderboard, exhibition name and event status text with Top Rated Artworks and Ranked by community rating, with Arabic equivalents. Adjust trophy grid span to two rows and subtitle spacing/contrast. Existing visually hidden Category label retained for accessibility; no visible category heading. Toolbar, filter, ranking, pagination, stars and popup unchanged.

### Verification and scope

User-FE only. Clean main pulled ff-only, complete feature log read, branch fix/leaderboard-heading. Production TypeScript/Vite/SEO build and git diff --check verified before publication. No backend, API, database, permissions or SnapStart changes. Existing bundle-size notice only.

### Deployment and Git

Commit subject: Update leaderboard trophy heading and subtitle. Fetch/rebase before branch push and authorized fast-forward main merge/push. Exact hash, conflicts, push and deployment status in handoff. Revert this focused commit to restore previous heading, preserving historical log entries.

## 2026-11-02 - Profile controls, exhibition framing and visible artwork footers

### Request and changes

- Profile Report and Logout stay icon-only,44px and fixed-width on hover/focus, with theme-aware danger color/shadow feedback rather than expanding labels. Existing accessible names/actions remain. All three collection tabs align at column centers, with counters positioned separately so the icon and56px underline share a center in both directions; outer tabs move inward.
- Exhibition gallery image panels layer a decorative blurred/saturated original behind the sharp contained image, filling aspect-ratio gaps without obscuring artwork. Hover targets only the sharp original; reduced-motion remains effective. Detail route resets window scroll to top when exhibition ID changes, not on live refreshes or popup dismissal.
- Restored visible creator/avatar beneath shared home/search/related cards and placed a permission-gated heart/count action opposite it. Footer44px is included in virtual layout calculations independently of natural image proportions. Long names/counts are bounded; reactions do not open artwork. Shared localized likeCountLabel uses singular1 like across cards and opened views, preserving plural/Arabic labels.
- Public work-type metadata uses a validated five-minute per-tab cache and shared in-flight request. Upload initializes real cached options synchronously across navigation/refresh. First-time uncached loads reserve the category grid with noninteractive localized placeholders, retaining loading/error/empty/retry/disabled-submit distinctions and real server IDs. Malformed/duplicate/expired/future records ignored; storage-disabled browsers fall back to requests; failed requests release the pending promise for retry. No user/private/file/credential data cached; backend still validates types and publication.
- Fixed a related profile request race: late successes/failures/completions, including cached background refreshes, cannot overwrite a different viewed profile after route changes. Stable identity dependencies avoid repeated effects; previous error/scroll-restoration state resets for the new scope. Existing own-profile artwork return restoration retained.

### Repositories and files

All three repositories checked clean, main switched/pulled ff-only. Frontend only; both backends unchanged. Baseline09f4698 includes current leaderboard work, preserved. Changed scoped profile/exhibition/feed/upload components, feed geometry, work-type cache/API, like-label helper, localization/styles, focused tests and infinite-feed documentation. No unrelated files, dependencies, generated output or configuration committed. Historical log entries preserved.

### API, database, permissions and scope

No API contracts, migration, role/permission, auth, storage/image processing or backend/SnapStart changes. GET /works/types is public reference data; no private query cache persisted. Five-minute staleness is bounded and server validation remains authoritative. Profile/report/logout/likes/upload/exhibition eligibility and other users' access remain backend-enforced. No production writes/uploads/reports/votes used for verification.

### Verification

469 frontend checks passed (108 Node/source,361 Vitest); strict TypeScript/Vite/SEO production build and git diff --check passed. Added coverage for type-cache refresh/concurrency/TTL/retry/storage restrictions, first-frame cached options and nine placeholder tiles, stale profile response isolation, past exhibition top reset without live-update jumps, footer reactions/no navigation,0/1/2 like labels, centered tabs and independent blur. Existing popup, rating, leaderboard, upload, pagination, gesture, permissions and responsive regressions remain passing. Updated obsolete creator-overlay/read-only singular-label assertions to new behavior. No failed checks bypassed; existing non-blocking bundle-size/jsdom notices remain.

Headless Edge read-only synthetic fixtures checked light own-profile, dark other-profile, Arabic390px profile, exhibition framing, uncached picker grid and card footers. Tab/icon centers match numerically, Report44px and measured desktop content stays within viewport. Original image sharp over blurred gaps; actual mobile stacks and footer placement reviewed. Temporary fixture needed a React resolution alias, corrected fixture only; animations disabled for final-state screenshots. No physical-device/animation certification or real-account mutation claims. Temporary sources removed, no-refresh preview stopped and final build clears fixture assets.

### Deployment and Git

Frontend existing main workflow only; no migration/backend deployment. Branch fix/profile-gallery-upload-polish. Commit subject Refine profile controls and restore artwork card footers. Fetch/rebase before branch push, then previously authorized fast-forward main merge/push. Exact hash, conflict/push/merge and deployment results in handoff. Revert only this ticket commit to restore prior presentation/cache behavior while preserving leaderboard, rating data and other work; no reset, force push, branch deletion or historical log rewrite.

### Post-synchronization

Rebased over79b7bcc and its leaderboard navigation/filter/heading predecessors. Only the feature-log append point conflicted; preserved all three incoming complete entries and this ticket entry in order. Application/test changes merged automatically. Combined tests, type/build and whitespace checks rerun before publication; exact final counts and deployment reported in handoff.

## 2026-11-02 - Reduce home scrolling overhead on desktop and mobile

### Request

Fix the home gallery's scrolling delay on both desktop and phone without changing its presentation or interactions.

### Changes and frontend

- Replaced continuous feed animation-frame polling with a passive scroll listener and one coalesced frame per event burst. Initial layout, resize and visibility restoration still refresh the window; hidden tabs schedule no scrolling frames and unmount cancels pending work/removes listeners. Final sub-window gestures update scroll memory immediately.
- Memoized each positioned card so buffered, unchanged artwork subtrees do not rerender on virtual-window shifts or focus changes. Existing two-screen overscan, bounded DOM, responsive images, focus retention, incremental layout, pagination, reactions and scroll restoration remain intact.
- Isolated scroll-header state into ScrollHeader rather than HomePage; search/gallery children no longer rerender for header progress. Removed the continuously restarted320ms CSS transition so mobile movement tracks the gesture directly. Existing160px reveal/hide distance, overlay/search focus locks, themes, RTL and reduced-motion behavior remain.
- Updated feed documentation and regression tests for idle scheduling, burst coalescing, hidden-tab resumption, listener/frame cleanup, overlapping-card reuse and isolated header updates.

### Repositories and files

All three repositories checked clean and pulled main ff-only before work. Only inkfig-user-FE changed: Feed.tsx, ScrollHeader.tsx, HomePage.tsx, styles.css, focused feed/mobile tests, docs/infinite-feed.md and this append-only log. Both backend repositories unchanged; no unrelated files/dependencies/generated output committed.

### API, database, permissions and scope

No API, database migration, authentication, permissions, backend/SnapStart, media processing or deployment configuration changes. Existing backend authorization remains authoritative. No production data mutations used for verification.

### Verification

471 checks passed (108 Node/source and363 Vitest), including desktop-sized1000-item feed scrolling, large jumps, reverse/focus behavior, no idle frames, cached navigation restoration, unchanged child render avoidance and mobile navigation/focus/locks. Strict TypeScript/Vite/SEO production build and git diff --check passed. Existing non-blocking chunk-size/jsdom scrollTo notices remain. These verify eliminated scheduling/render work, not a physical-device60fps guarantee or a measured production frame-rate improvement; legacy original-image decoding/network costs can still depend on device and media.

### Deployment

Existing frontend main-branch Cloudflare workflow only; no migration/backend deployment or deployment-order dependency.

### Git

Branch: fix/home-scroll-performance. Commit subject: Reduce gallery scroll work and remove header animation lag. Fetch/rebase before feature-branch push, then standing-authorized fast-forward main merge/push. Exact commit, conflicts, push/merge and deployment status reported in handoff. Revert this focused commit if necessary; preserve all prior log entries and other agents' work.

## 2026-11-02 - Roll back only the scrolling-performance attempt

### Request

Roll back only the recent scrolling issue change, preserving unrelated work.

### Changes

Reversed the application, tests and documentation portion of83506c80128ec901904fefdd423f0e6b837bb873. Restored the earlier feed animation-frame monitor, card rendering and mobile header integration/transition; removed the ticket-only ScrollHeader wrapper and its associated regression assertion. No new optimization or visual redesign attempted. Both original feature-log entries remain unchanged; this rollback is recorded as a new append, not a history rewrite.

### Repositories and files

All three repos checked clean and pulled main ff-only. Only inkfig-user-FE affected: feed/home components, the one mobile header CSS rule, corresponding feed/mobile tests and infinite-feed documentation. Today's visible creator/like card footers,44px geometry, profile, exhibition, upload, cache and other agents' work remain intact. Backend repos unchanged.

### API

No API changes.

### Database

No migration required.

### Permissions and scope

No authentication, authorization, backend/SnapStart, storage, dependency or deployment-configuration changes. No production data mutations. Removing the ticket-only wrapper is recoverable from Git.

### Frontend

Restores scrolling implementation to56c0b8a, not the entire website to an older version. This is a requested rollback, not a claim that the original desktop heaviness has been diagnosed or eliminated.

### Verification

Exact Git comparison confirms reverted source/tests/docs match the pre-performance baseline; separate comparison confirms card footers/profile/exhibition/upload files remain untouched. Full frontend tests, strict TypeScript/Vite/SEO build and git diff --check run before publication; results reported in handoff. Existing non-blocking bundle-size/jsdom notices remain. No physical-device smoothness certification claimed.

### Deployment

Existing frontend main-branch Cloudflare workflow only. No backend deployment or migration dependency.

### Git

Branch: fix/rollback-home-scroll-performance. Commit subject: Roll back the home scrolling performance attempt. Fetch/rebase before branch push and standing-authorized fast-forward main merge/push. Exact commit, push/merge, conflict and deployment results in handoff. All historical log entries preserved; no reset, force push or branch deletion.

## 2026-11-02 - Isolate the home background to eliminate scroll-wide repainting

### Request

Investigate and fix desktop home scrolling heaviness compared with the profile gallery after the earlier optimization and rollback did not resolve it.

### Changes

Moved the home texture out of the scrolling element's fixed background into a viewport-sized, composited, pointer-transparent ::before layer. A separate absolute ::after tint retains the original full-page cream/dark-green gradient coverage. Scoped isolation contains both negative-z decorative layers behind content. Original texture, tint colors/opacities, page height, card geometry and interactions remain unchanged. No gallery/card JavaScript, virtualization, header movement, pagination or profile implementation changed. Added a source regression test for layer bounds, theme palettes, noninteractive stacking and absence of fixed-background painting on the main element.

### Repositories and files

All three repositories checked clean and main pulled ff-only first. Frontend only: src/styles.css, tests/home-scroll-background.test.mjs and this append-only log. Both backend repositories unchanged. Prior logs and all card/footer/profile/upload/exhibition changes preserved. No dependencies, generated artifacts, credentials or diagnostic files committed.

### API

No API changes. Diagnostics read public feed/media only; fixture actions were inert.

### Database

No migration required.

### Permissions and scope

No authentication, authorization, backend/SnapStart, storage, image processing or deployment configuration changes. Decorative layers cannot receive pointer events. No production account/data mutations performed.

### Frontend and diagnosis

Headless Edge traces with the same34 public artworks and identical1920x852 down/up gestures showed repeated document-wide painting from the home's background composition. Initial theories were tested rather than merged: removing per-card3D transforms/using flow increased compositor work; disabling small-feed scroll callbacks reduced JavaScript but did not eliminate the painting. Those experiments were discarded. The final implementation changes only background composition and retains the measured faster card positioning.

### Verification

471 checks passed (109 Node/source and362 Vitest), strict TypeScript/Vite/SEO build and git diff --check passed. Final updated background test and build rerun after preserving full-page gradient coverage. Existing non-blocking bundle-size/jsdom notices remain; no failed checks bypassed.

Repeated final A/B traces, including the actual background texture, reduced Paint events from699-701 to14, paint time from104-191ms to3.3-5.2ms, Layerize time from393-700ms to11-14ms and raster work from41-86ms to5-7ms. These are controlled headless measurements, not guaranteed physical-device FPS. Both variants retained34 mounted/loaded images, identical page height2557px and unchanged card layout. Final1920x852 screenshots were pixel-identical across all RGB channels (mean difference0).

Read-only production-page CSS injection checks at1920/en/light,1920/ar/dark,390/en/light and390/ar/dark preserved all measured card rectangles/page heights, produced no horizontal overflow, retained correct direction and left visible rail/header/search/mobile-menu/notification controls reachable by hit testing. Screenshots/traces and temporary diagnostic helpers remain outside the repos in the task's Temp directory; diagnostic browsers/servers closed. Logged-in panel workflows/physical phones were not newly exercised; existing navigation/overlay regressions passed.

### Deployment

Existing frontend main-branch Cloudflare workflow only; no backend deployment, migration or deployment-order dependency.

### Git

Branch: fix/home-background-scroll-repaint. Commit subject: Isolate home background to avoid full-page scroll repaints. Fetch/rebase before branch push, then standing-authorized fast-forward main merge/push. Exact commit, push/merge, conflicts and deployment results in handoff. Revert only this focused commit if needed, preserving all historical entries and unrelated work.

## 2026-11-06 - Numeric reactions, stronger card identities and matching personal exhibition cards

### Request

Remove visible like/likes wording beside reaction hearts, enlarge/bolden card identities and counts, use white unliked/red liked hearts, make the home footer opaque with a grey divider, remove profile-card creator hover labels, match My Submissions to exhibition browsing cards and place Participate before Leaderboard.

### Changes and frontend

- Shared feed footers show only numeric counts while retaining localized singular/plural aria-labels and pressed states. Enlarged creator text/counts to.85rem/750 weight, avatars to28px and hearts to20px without changing the reserved44px footer or masonry geometry. White outlined hearts become red/filled when liked; solid olive reaction surfaces retain contrast in light mode without blur/filter effects. Opened artwork page/popup labels are also numeric-only with accessible names; profile/page/popup hearts follow the same state colors. Like/save permissions, optimistic updates, fallback avatars, routing and reaction isolation retained.
- Home footer remains home-only and in document flow. Added an opaque theme-token surface in its own stacking context, a dark-grey top border and removed the previous generated inset divider. Existing home background composition/scroll repaint fix untouched.
- Removed redundant artist hover overlays from own/other profile artwork collections; image opening, exhibition/save/like overlays and owner management remain.
- Personal submission pages reuse ExhibitionArtworkCard rather than duplicating its wide image/details layout, blur framing, avatar fallback, author link, description/date, hover and responsive behavior. Additional details retain status, pending withdrawal and rejection feedback, and original remove/request-deletion actions. Status filtering, live refresh, pagination, dialogs and backend requests unchanged. Voting controls explicitly disabled in personal submissions; administrator review keeps its existing layout/actions. Added dedicated personal class rather than inheriting legacy review-card styling; withdrawal actions retain auto flex sizing inside the detail column.
- Shared exhibition toolbar begins Participate, then Leaderboard, followed by existing applicable controls and back navigation. Guest login destinations, closed participation disabled states, review counts and manager permissions preserved in both directions.

### Repositories and files

All three repositories checked clean and pulled main ff-only. Frontend only: feed/profile/opened-artwork components, shared exhibition card/toolbar/personal submission presentation, scoped CSS and regression tests. Both backends unchanged. Historical logs and all unrelated work preserved; no dependency, generated output, configuration or credentials committed.

### API

No API changes or new requests. Submission data already includes required image, artist, description and status fields.

### Database

No migration required.

### Permissions and scope

No backend/SnapStart, authentication, authorization, storage, voting eligibility, publication, moderation or deletion-rule changes. No production data mutations during verification. Visual fixture callbacks/API responses were inert and synthetic.

### Verification

474 checks passed (112 Node/source and362 Vitest), strict TypeScript/Vite/SEO build and git diff --check passed. After final scoped hover/dead-branch cleanup,59 artwork/popup/submission checks and production build rerun successfully. Coverage includes numeric0/1/2 counts with spoken singular/plural names, reaction isolation, white/red icon rules, unchanged44px geometry, footer opacity/divider, creator overlay removal, shared personal-card rendering without rating controls, separate artist navigation, live status/withdrawal flows, preserved administrator records and Participate/Leaderboard order. Initial source assertion required an exact constant article class; updated it to verify the shared base class/click handler with the new optional personal class, then complete checks passed. No failed checks bypassed. Existing non-blocking chunk-size/jsdom notices remain.

Headless Edge synthetic component fixtures checked1440px English/light and390px Arabic/dark home and personal-submission views. Confirmed numeric-only counts, computed white/red heart colors, opaque cream/dark footer colors and no horizontal page overflow. Shared cards measured628px split columns on desktop and366px stacked cards on phone; pending/approved/rejected actions/statuses reviewed. Long creator labels truncate without widening footers. Fixture-only SVG loader and viewport metadata omissions corrected before final QA; application unaffected. Screenshots/helper outside repos under Temp/inkfig-card-presentation-20261106; browser/server closed. No real-account workflow or physical-device certification claimed.

### Deployment

Existing frontend main Cloudflare workflow only; no backend deployment or migration dependency.

### Git

Branch: fix/community-card-presentation. Commit subject: Refine reactions and align personal exhibition cards. Fetch/rebase before feature push and standing-authorized fast-forward main merge/push. Exact commit, conflicts, push/merge and deployment outcomes in handoff. Revert this focused commit if required; preserve historical logs and unrelated work.

## 2026-11-06 - Back-first exhibition navigation and transparent like controls

### Request and changes

Place the labelled return-to-Exhibitions control first in the shared exhibition bar, followed by Participate and Leaderboard. Remove like-button background effects. Reordered only the existing back control; destinations, eligibility/disabled states, language direction and manager controls unchanged. Made feed/profile/opened-page/popup like surfaces transparent at rest and on hover/focus, removing their decorative shadows/container borders where applicable. Retained white unliked/red liked hearts, numeric counts, readable theme-relative text, accessible names, hit areas, keyboard focus outlines and existing click/state logic. Save-button styling, footer, personal submissions and home scroll-background fix untouched.

### Repositories and files

All three repos checked clean and main pulled ff-only before changes; frontend feature log read. Only inkfig-user-FE changed: ExhibitionToolbar.tsx, styles.css, artworkPage.css and two targeted regression tests. Both backends unchanged; no unrelated files or generated output committed. Prior log entries preserved.

### API, database, permissions and scope

No API, database migration, backend/SnapStart, auth/permissions, storage, dependency or deployment configuration changes. No production data mutations during verification.

### Verification

474 checks passed (112 Node/source and362 Vitest), strict TypeScript/Vite/SEO production build and git diff --check passed. Tests verify back/participate/leaderboard DOM order, transparent rest/hover like surfaces, retained white/red icon state rules and existing reaction/navigation/permissions regressions. Existing non-blocking bundle-size/jsdom notices remain; no checks bypassed. No new physical-device or browser visual certification claimed for this small order/CSS follow-up.

### Deployment and Git

Existing frontend Cloudflare main workflow; no backend deployment/migration dependency. Branch fix/exhibition-back-and-clear-likes. Commit subject: Restore back-first exhibition navigation and clear like backgrounds. Fetch/rebase before branch push, then standing-authorized fast-forward main merge/push. Exact hash, conflicts, push/merge and deployment results reported in handoff. Revert only this focused commit if required; no reset, force push, history rewrite or branch deletion.

## 2026-11-06 - Phone navigation continuity, stable artwork and compact presentation

### Request and frontend changes

- Phone-only sign-in spacing/logo/form reduction keeps the sign-up link visible at normal small-screen heights. Inputs retain16px text to prevent automatic input zoom and the card keeps accessible overflow for unusually short screens, keyboard use and validation errors.
- Phone feed/profile media hide exhibition and other informational overlays; home creator avatars shrink28 to24px and creator/count typography becomes smaller and regular weight. Desktop overlay/identity presentation unchanged. Ownership menus and detail-page information remain available.
- Removed the phone header scroll-offset state, animation-frame/scroll listeners, transforms and fading. Header stays sticky/visible. Kept the independent keyboard-dismiss focus cleanup.
- Opened phone artwork uses a smaller stable42svh media frame, tighter top spacing and slightly smaller creator/follow controls so its title is initially visible. Media dimensions do not respond to scrolling or toolbar-sized dynamic viewport changes. Opened phone likes use save-style framed controls with numeric-only counts, existing accessible localized labels, and existing white/red heart states. Desktop page/popup control styling unchanged.
- Phone artwork navigation retains one inert, hidden home/profile route instead of unmounting/reconstructing it. History state stores a bounded validated background location/scroll position, inherited through related artwork. Back restores the existing gallery before paint. Paused virtual feeds stop frame tracking/sentinel pagination; profile caches synchronize reactions before becoming visible again. Inactive sidebar sockets/count listeners stop, avoiding duplicate socket activity. Manual phone history scroll restoration prevents browser restoration from fighting application restoration. Direct links, safe fallback navigation, other route remount boundaries and desktop routing remain intact.
- Profile horizontal swipes now begin on actual artwork links/images and buttons, with axis thresholds/click suppression preserving vertical scroll and deliberate taps. Inputs, editable fields and controlled video gestures remain excluded.
- Phone panels lock root/body overflow without fixing/unfixing the body. Reference-counted nesting, contained internal touch scrolling, overscroll blocking, dismissal-only clicks, focus handling and close animations remain. Restore scroll only if it actually drifted; desktop fixed-body behavior unchanged.
- The apparent second footer was the legacy transparent bottom margin beneath the single existing footer. Removed that margin on phones and put floating-navigation clearance inside the opaque footer instead; kept its theme, divider, content and home-only placement.

### Repositories, API, database and permissions

All three repositories checked clean and main pulled ff-only before edits; complete frontend feature log read. Only inkfig-user-FE changed. No backend/SnapStart, API, database/migration, auth/authorization, storage, permissions, dependency or deployment configuration changes. No production data mutations. Historical logs and unrelated files preserved; no generated build output, local QA helpers or credentials committed.

### Verification

487 checks passed (114 Node/source and373 Vitest across37 files), strict TypeScript/Vite/SEO build and git diff --check passed. Targeted navigation/profile-isolation checks rerun after preserving normal cross-profile route remount boundaries. Coverage includes retained home/own/other-profile DOM identity and scroll on history/in-app Back, related history, desktop isolation, invalid background rejection, actual artwork-link swiping/tapping, stationary header/keyboard cleanup, suspended feed frame tracking, nested locks and phone internal scrolling/overscroll. Old hide-header/fixed-phone-body expectations were updated for the explicitly requested new behavior; no failed checks bypassed. Existing non-blocking chunk-size/jsdom notices remain.

Headless Edge synthetic fixtures checked360x640 English/light,390x844 Arabic/dark and1440px desktop. Sign-in card client/scroll heights matched478/478 and481/481; sign-up line bottom565/668px was within each viewport. Artwork titles initially ended419/505px; media heights269/354px stayed identical after scrolling. Mobile exhibition overlays computed display:none, reaction text weight400, header top0 while scrolled, footer bottom margin0, no horizontal page overflow. Desktop fixture retained exhibition overlay and750-weight identities. Fixture-only raw-SVG/theme-provider omissions corrected before final measurement. Browser/server closed; screenshots/helper under Temp/inkfig-mobile-polish-20261106, outside repositories. These checks are not physical iOS/Safari certification or a claim that legitimate React route rendering has been eliminated.

### Deployment and Git

Branch fix/mobile-navigation-and-artwork-polish. Commit subject: Stabilize phone navigation and refine mobile artwork layouts. Fetch/rebase before branch push; standing-authorized fast-forward main merge/push follows. Existing frontend main Cloudflare test/build/deploy workflow only; both backends need no deployment. Exact commit, push/merge, conflicts and deployment status are reported in the handoff. No forced push, reset, discarded work or branch deletion.

## 2026-11-06 - Phone browser-chrome media sizing, directional swipes and footer correction

### Request and frontend

Follow up on the supplied phone recording: stop opened artwork changing size during scrolling, make unliked hearts visible in light mode, prevent simultaneous horizontal/vertical profile movement, and correct the oversized footer/texture showing beyond the feed. All changes restricted to the existing720px phone breakpoint or phone-only hooks.

- Reviewed the13.5-second384x832 recording via locally decoded frames. The browser's toolbars visibly change the opened image frame despite svh sizing. ArtworkPageMedia now measures its initial phone frame once and stores pixel height, ignoring height-only viewport/toolbar changes. Recalculates only after a real container-width change (rotation/resizing), cleans up observers/listeners and removes the override outside phone mode. Retains scale-down/contain, original media URL, failure handling and video controls; desktop sizing unchanged.
- Phone light-theme unliked feed/detail/popup hearts use neutral grey#8c8c8c for contrast on cream. Liked hearts stay red and dark-theme unliked hearts stay white. Numeric counts, accessible labels, permissions and click logic unchanged.
- Phone profile gestures commit to one axis. A scoped non-passive native touch listener prevents vertical panning during horizontal drags; ambiguous/vertical gestures remain native page scrolling. Preserve the starting vertical position if it drifts, disable scroll anchoring only within the phone pager, retain swipe thresholds, inert inactive panels, deliberate taps, controlled-video/input exclusions and cleanup. No desktop gesture handler installed.
- Replaced the phone's fixed texture pseudo-element with a dedicated decorative clipping layer bounded by the home content, leaving the original desktop texture/tint composition intact. Only this decorative layer is clipped, not fixed navigation or sticky headers. The home/footer stacking order keeps the floating phone bar above the footer. Footer remains opaque and theme-relative, home-only, with its divider/content; compact single-row identity and reduced clearance restore an approximately106px footer rather than the previous oversized blank padding.

### Repositories, API, database and permissions

All three repos checked clean and main pulled ff-only before work; existing frontend log reviewed. Only inkfig-user-FE changed. No backend/SnapStart, API, database/migration, auth, permissions, storage, dependency or deployment configuration changes. Historical log entries preserved. No production mutations, generated build files, QA helpers or credentials committed.

### Verification

491 checks passed (115 Node/source and376 Vitest across37 files), strict TypeScript/Vite/SEO build and git diff --check passed. New tests cover pixel freezing across height changes, recalculation on width change, desktop non-measurement, non-passive horizontal cancellation, locked vertical diagonals, mobile-only grey states and compact/clipped footer rules. Existing navigation, reaction, profile, media and permission regressions retained. No failed checks bypassed; existing non-blocking bundle-size/jsdom notices remain.

Headless Edge synthetic fixtures checked360x640 English/light,390x844 Arabic/dark and1440px desktop. A120px viewport-height increase kept phone image heights identical (268.796875px and354.46875px); an80px width increase correctly recalculated them. Actual browser touch dispatch changed posts to saved with scrollY remaining0 for a horizontal diagonal, while a vertical gesture scrolled165px without changing the section. Footer measured105.97px with no bottom margin, opaque cream/dark backgrounds, visible floating navigation and no horizontal overflow. Screenshot review confirmed the texture ends above the footer and compact content clears navigation. Desktop fixture retained white unliked hearts, original weights,112px footer and original background. QA-only smooth programmatic scrolling was removed before final gesture measurements; application unchanged by this fixture correction. Temporary browser/server closed; helpers/frames/screenshots remain outside repos under Temp/inkfig-mobile-polish-20261106. No physical iOS certification claimed.

### Deployment and Git

Branch fix/mobile-media-gestures-and-footer. Commit subject: Fix phone media resizing, swipe axes and footer bleed. Fetch/rebase before feature branch push, then standing-authorized fast-forward main merge/push. Existing main Cloudflare workflow tests/builds/deploys frontend only; no backend or migration dependency. Exact hash, push/merge, conflict and deployment outcomes reported in handoff. No reset, discarded work, force push or branch deletion.

## 2026-11-06 - Phone filter, upload links and drawer control refinements

### Request and frontend

- Phone category buttons no longer acquire the hover appearance while swiping/touching inactive types. Selected category styling, keyboard focus, click/filter behavior and desktop hover remain intact in both themes.
- Shared normal/exhibition upload uses one controlled Related Links fieldset. On phones it renders after Description and before errors/actions inside Share your work; above720px it stays beneath the media chooser. Link validation,10-link limit, add/remove/edit state, upload payload, file handling and eligibility checks unchanged.
- Phone drawer is a flex column: header and preference controls do not shrink, middle menu rows scroll independently on short screens, and theme/language icons stay bottom-right with their existing gap and LTR preference direction in either language. Dismissal, focus handling, scroll locking and existing navigation unchanged.
- Phone floating glass bar has no outer border or inset border-like highlight in either theme. Retained glass fill/blur, soft exterior shadow, dimensions, icons, active selection and keyboard outlines.
- Phone related-artwork feed badges are hidden, matching existing home/profile closed-card rules. The opened artwork's own exhibition information remains available and desktop badges remain unchanged.

### Repositories, API, database and permissions

All three repos checked clean and main pulled ff-only; existing frontend feature log reviewed. Only inkfig-user-FE changed: UploadWorkPage, scoped CSS and regression tests. No API, database migration, backend/SnapStart, authorization, storage, dependency or deployment configuration changes. No production data mutations. Previous log entries and unrelated work preserved. The separately discussed scrolling-performance investigation is not implemented or claimed fixed by this ticket.

### Verification

497 checks passed (117 Node/source and380 Vitest across37 files), strict TypeScript/Vite/SEO build and git diff --check passed. Added English/Arabic phone/desktop tests for exactly one correctly positioned, editable links fieldset and add-link behavior. Scoped CSS checks cover inactive hover resets without removing active state, scrollable drawer middle/fixed preference region, borderless glass and related-only badge hiding. Existing non-blocking bundle-size/jsdom notices remain; no failed checks bypassed.

Headless Edge synthetic fixtures checked390x844 English/light,390x640 Arabic/dark and1440px desktop. Related Links computed inside details only on phones and inside media only on desktop. Phone bar border0px with no inset shadow, related badges display:none (desktop flex); forced CSS hover kept inactive phone backgrounds identical in both themes while desktop changed to green. Preferences stayed15px from drawer bottom/right in both phone sizes; short Arabic menu retained internal scrolling without pushing preference controls away. No horizontal overflow. Screenshot review completed. Fixture-only template-string escaping corrected before measurements; no application impact. Helpers/screenshots outside repos under Temp/inkfig-mobile-polish-20261106; browser/server closed. No physical-device certification claimed.

### Deployment and Git

Branch fix/phone-controls-and-upload-links. Commit subject: Refine phone controls and relocate mobile upload links. Fetch/rebase before branch push, then standing-authorized fast-forward main merge/push. Existing frontend Cloudflare main workflow only; no backend deployment or migration dependency. Exact hash, push/merge, conflicts and deployment status reported in handoff. No reset, discarded work, forced push or branch deletion.

## 2026-11-06 - Phone drawer focus backdrop and top-first upload entry

### Request and frontend

- Removed phone drawer-button hover backgrounds, transforms and shadows in both themes, including preference controls; retained keyboard focus outlines, row separators and all button actions.
- Added a1px backdrop blur behind the phone navigation drawer and3px blur/non-interaction for the background header/bottom bar, matching notification-slider focus treatment. Dark mode uses the notification backdrop dim level. The drawer-layer selector remains active throughout its closing animation; existing focus trapping, dismiss-only gestures and scroll locking retained.
- Phone normal/exhibition upload performs an instant top/left scroll reset in a layout effect on entry or exhibition-target changes, preventing inherited bottom-of-home positioning before paint. Does not reset on form edits; desktop behavior unchanged.

### Repositories, API, database and permissions

All three repositories checked clean and main pulled ff-only; existing frontend log reviewed. Only inkfig-user-FE changed: UploadWorkPage, scoped phone CSS and regression tests. No API, database migration, backend/SnapStart, authentication/authorization, storage, dependency or deployment configuration changes. Historical log entries and unrelated work preserved. No production data mutations or generated/configuration files committed.

### Verification

502 checks passed (118 Node/source and384 Vitest across37 files), strict TypeScript/Vite/SEO build and git diff --check passed. Added English/Arabic phone/desktop entry-scroll tests and checks that editing does not trigger further resets; CSS coverage verifies hover neutralization, blur strengths and focus treatment through closing. Existing non-blocking chunk-size/jsdom notices remain; no failed checks bypassed.

Headless Edge synthetic fixtures checked390x844 English/light and390x640 Arabic/dark: forced drawer-row hover computed transparent, backdrop blur1px, header and bottom-nav blur3px. Existing fixed-bottom preferences, short-menu scrolling, phone upload-link placement and no horizontal overflow preserved;1440px desktop control fixture unchanged. Temporary browser/server closed; helper/screenshots outside repositories under Temp/inkfig-mobile-polish-20261106. No physical-device certification claimed.

### Deployment and Git

Branch fix/phone-drawer-focus-and-upload-entry. Commit subject: Restore phone drawer focus and top-first upload entry. Fetch/rebase before feature push, followed by standing-authorized fast-forward main merge/push. Existing frontend Cloudflare main workflow only; no backend deployment/migration dependency. Exact hash, conflicts, push/merge and deployment outcome reported in handoff. No reset, forced push, discarded work or branch deletion.

## 2026-11-10 - Integrated artwork detail and recommendation masonry

### Request and frontend

Implement the approved Pinterest-inspired opened-artwork layout: recommendations alongside and below the opened post, natural image proportions with less artificial empty framing, responsive phone layout and a focused reversible change.

- Feed accepts an optional measured featured block. The existing masonry calculator reserves several logical-start columns for it; recommendations fill the remaining columns from the same top edge and flow across all columns below it. Under1000px available feed width, the featured block spans every column. RTL mirrors reservation/placement. Default home feeds have no reservation and retain their existing geometry, virtualization,44px creator row and pagination.
- The featured detail stays mounted while recommendation cards virtualize. One additional ResizeObserver tracks its actual height after media loading, metadata/orientation changes, wrapping or feedback messages. Positions replan without overlap, append remains incremental, and resizing while reading the featured block does not jump to a recommendation anchor.
- ArtworkPage embeds its existing creator/follow, title, category/exhibition information, description/date/links, numeric likes/save, share/copy and owner/report/moderation controls in that block. Existing query keys, APIs, ranking, permissions, optimistic cache updates, request locking, retry/empty states, direct URLs and Back/history behavior preserved.
- Removed the fixed-height letterboxed image frame. Images/videos use intrinsic aspect ratio, automatic dimensions and bounded contain sizing; small originals are not enlarged or automatically cropped. Portrait/square media can share a row with details in a shrink-to-fit image column; wide media stacks above details, detected from existing metadata or natural loaded dimensions for legacy media. Phone maximum image height is captured in pixels until width changes, preserving browser-toolbar stability without forcing every image into a fixed rectangle. Related heading becomes visible when recommendations start below the full-width detail block.
- Existing exhibition popup viewers and their shared media framing are separate and unchanged. Home/sidebar/header/footer/auth/upload/profile designs and the previously diagnosed home-scroll performance issue are not redesigned or claimed fixed.

### Repositories, API, database, permissions and rollback

All three repos checked clean and main pulled ff-only before work; existing frontend feature log reviewed. Baseline frontend79648c6; both backends unchanged. Only Feed/layout, opened-artwork components/styles, regression tests, docs/artwork-discovery-layout.md and this append changed. No API, database migration, stored-data changes, backend/SnapStart, permissions, dependencies, credentials or deployment configuration changes. No production account/content mutations.

Keep this ticket in one commit. The rollback guide identifies its subject and baseline: reverse only this ticket's code/tests/docs on a clean dedicated branch, preserve all feature-log history, append a rollback entry and reverify. Do not reset main or blindly overwrite subsequent overlapping work. No database/backend rollback is needed, and earlier phone fixes remain outside this commit.

### Verification

516 checks passed (119 Node/source and397 Vitest across37 files), strict TypeScript/Vite/SEO production build and git diff --check passed. New coverage includes side/below reservation without overlap in LTR/RTL, full-width layouts at200/360/768/950px, append/height reflow,10,000-card bounded lookup, retained featured input identity across loading/measurement, resize anchoring while reading, wide metadata and legacy natural-dimension detection, intrinsic dimension reservation and stable phone maximum size. Existing reaction/follow/share/owner/report/permissions, media failures/video controls, default feed virtualization and mobile Back/history tests passed. Updated obsolete fixed-frame assertions to the explicitly requested natural-size behavior. No failed checks bypassed; existing non-blocking bundle-size/jsdom notices remain.

Headless Edge synthetic fixtures checked1920 English/light portrait,1440 Arabic/dark landscape,1280 small original,1024 very tall,768 panorama,390 English/light portrait and360 Arabic/dark square views with45 related cards. Verified original aspect ratios, no horizontal overflow or post/card overlap before/after scrolling, one recommendation request per fixture, working optimistic likes and no browser exceptions. At wide widths, recommendations begin beside the detail block and fill beneath it; narrow layouts start below. Phone120px height-only viewport changes leave image dimensions identical. Resizing1920 to1024 while reading retained scrollY300 rather than jumping to recommendations. Visual review caught excess landscape-column space; wide media now stacks above details and small/tall originals use shrink-to-fit columns. Fixture data/callbacks inert; no live mutations or physical iOS/Safari certification. Helpers/screenshots outside repos under Temp/inkfig-artwork-discovery-20261110; browser/server closed.

### Deployment and Git

Branch feature/integrated-artwork-discovery. Commit subject: Integrate artwork detail into recommendation masonry. Fetch/rebase before feature push, then standing-authorized fast-forward main merge/push. Existing frontend Cloudflare main workflow only; no backend deployment or migration dependency. Exact hash, conflicts, push/merge and deployment outcome reported in handoff. No reset, forced push, discarded work, branch deletion or rewritten historical log entries.

## 2026-11-10 - Zoom-responsive artwork discovery and desktop like polish

### Request

Apply the approved zoom-responsive behavior demonstrated in the Pinterest recording, refine desktop likes and keep the follow-up independently reversible.

### Changes

- Opened-artwork masonry can add columns beyond six as available CSS width grows. Removed the detail page's 1800px outer cap; approximately 220px recommendation columns fill available side/below space instead of stretching six cards across the screen. The measured detail block is kept approximately 720-1280px wide when side-by-side placement is possible; narrow layouts still span all columns. RTL mirrors placement.
- Featured feeds update width directly from their existing container ResizeObserver instead of the ordinary feed's 80ms debounce. No new scroll listener, per-card observer or network request. Existing featured measurement, incremental append, virtualization and resize anchoring retained. Ordinary home/list geometry and scheduling remain unchanged.
- Desktop images keep intrinsic proportions and no-upscaling behavior while following the viewport-relative maximum height without the former 860px ceiling. Phone maximum-height locking, layout, navigation and interactions retained.
- Desktop feed/detail/popup unliked hearts are grey in light mode and white in dark mode. Liked heart/count and fine-pointer hover use red; numeric labels, transparent backgrounds, reaction authorization/cache behavior and saved colors retained. Detail likes have a balanced 88px minimum hit area, inherited type and stable shape. Keyboard focus has explicit outlines. Fixed a shared artwork-page hover rule that otherwise gave recommendation likes a background/moving shape.
- Documented this follow-up's baseline and separate rollback order. No change to recommendation ranking or stored content.

### Repositories and files

All three repositories checked clean on main and pulled ff-only before work. Only inkfig-user-FE changed: feedLayout.ts, Feed.tsx, artworkPage.css, styles.css, feed.test.tsx, artwork-page-media-layout.test.mjs, docs/artwork-discovery-layout.md and this append. Both backends unchanged. Historical log entries and unrelated work preserved.

### API, database, permissions and scope

No API, database/migration, backend/SnapStart, storage, authentication/authorization, dependency, environment or deployment configuration changes. No production content/account mutations. No credentials, generated build output or local QA helper files committed.

### Verification

522 checks passed: 121 Node/source checks and 401 Vitest checks across 37 files; strict TypeScript/Vite/SEO build and git diff --check passed. New coverage checks LTR/RTL widths through5760px, bounded detail/card dimensions, no overlap, append/zoom round trips, preserved home/list/phone columns, immediate featured resizing versus ordinary debounce, uncapped shell and desktop reaction styling. An initial hard-coded span expectation was corrected to the existing four-column result at1800px, preserving the 1280px bound; no failed checks bypassed. Existing non-blocking chunk-size/jsdom notices remain.

Headless Edge automated synthetic fixtures checked360/390/768/1024/1280/1440/1920/2560/3840/5760px in light/dark and English/Arabic. These are equivalent available-layout widths, not an assertion of automated browser toolbar zoom or physical iOS testing. Actual components and CSS retained intrinsic image ratios, no horizontal overflow/hero overlap, one recommendation request, working optimistic likes, stable phone images through120px height-only changes and scrollY300 on detail resize. Real pointer tests verified red detail/recommendation hearts with transparent hover backgrounds; initial QA caught and led to correction of the shared hover rule. Screenshots reviewed; browser/server closed. Helpers/screenshots remain under Temp outside repositories.

### Deployment

Frontend-only existing Cloudflare main workflow; no backend deployment or migration dependency. Main deployment runs tests/build before publishing. Exact workflow result reported in handoff.

### Git and rollback

Branch: fix/zoom-responsive-artwork-and-desktop-likes. Baseline: e3f4d07. One focused commit with subject Refine zoom-responsive artwork discovery and desktop likes; exact hash in handoff. Fetch/rebase before branch push, followed by the standing-authorized fast-forward main merge/push. Push/merge/conflicts/deployment outcomes reported after execution. No reset, forced push, discarded work or branch deletion.

Revert this follow-up commit alone to return to the previous integrated artwork layout. To undo that original layout too, reverse this follow-up first, then e3f4d07. Preserve every historical feature-log entry and append a rollback record; review any later overlapping work. No database/backend rollback required.

## 2026-11-15 - Establish collaboration and bounded project memory

### Request

Apply the owner's workflow to the existing three-repository InkFig project, preserving
code/work/history and enabling independent collaborators to recover actual current state.
Documentation-only setup; no application behavior changes.

### Changes

- Added current repository AGENTS, detailed workflow, related-repository map and per-task
  handoff INKFIG-COLLAB-001. Retained approved direct-main policy without new PR gates.
- Added six bounded source-backed memory files; distinguished implemented ratings/
  leaderboard/discovery features from proposed preferences/tags and unresolved SEO diagnosis.
- Documented independent checkouts, task claims (not locks), integration ownership,
  explicit manual operational authorization, checks and context recovery.
- Current bounded memory supersedes full historical-log rereads; all previous log entries
  retained. Corrected relevant stale README/architecture/migration prose, not runtime code.
- Workspace convenience index is not a fourth repository or sole handoff; tracked frontend
  map links every service's published memory. No assumed partner workstream assignment.

### Repositories

- `inkfig-main-system`: current artwork/exhibition/search/rating contracts and operational docs.
- `inkfig-user-system`: current identity/community/report/live contracts and auth/migration docs.
- `inkfig-user-FE`: actual screens/layout/contracts, bootstrap index and frontend conventions.

### Files

- `AGENTS.md`: startup, architecture, collaboration/Git, checks, permissions and recovery.
- `docs/collaboration/WORKFLOW.md`: three-person task/Git/verification/operational procedure.
- `docs/collaboration/RELATED_REPOS.md`: relative repository/contract/ownership index.
- `docs/collaboration/tasks/INKFIG-COLLAB-001.md`: claim, acceptance, scope, checkpoint and publication.
- `docs/agent/PROJECT_STATE.md`: current scope, implementation, blockers, baseline/checks/next action.
- `docs/agent/DECISIONS.md`: actual approved decisions and supersessions.
- `docs/agent/SCREENS.md`: implemented/partial UI surfaces or backend applicability.
- `docs/agent/API_OVERVIEW.md`: concise contracts linked to authoritative routes/DTOs.
- `docs/agent/DOMAIN_MODEL.md`: entities/relationships/invariants.
- `docs/agent/USER_FLOWS.md`: end-to-end roles, transitions, failures/recovery.
- `README.md`, `docs/ARCHITECTURE.md`: improved existing docs rather than competing specs.
- Backend `migrations/README.md`: existing runner, ledger and approval/dependency cautions.
- `AGENT_FEATURE_LOG.md`: this appended entry. Workspace root AGENTS/map are local indexes only.

### API

No API changes. Documentation links source contracts; no schemas/endpoints invented or modified.

### Database

No migration required. No schema/index/data/storage/backfill change or production migration run.

### Permissions and scope

No application role, authorization or tenant scope changed. Backend remains authoritative.
Manual deployments/migrations, destructive actions and production writes need explicit owner
approval. Local backend SAM edits and user-system untracked aws file were not read/copied/staged.

### Frontend

No frontend runtime/UI changes. Current screen/placeholder/loading/localization/layout state
documented; not certified as live behavior by this setup.

### Verification

- `[passed] git pull --ff-only` in all three repositories; existing files preserved.
- `[passed] source/docs/routes/workflow review and public GitHub issue queries` - no open
  issues returned; no authenticated issue created or private partner tasks assumed visible.
- `[passed] bounded memory/relative Markdown link/selected credential-machine-path checks`.
- `[passed] staged-diff review` - Markdown only, no application/config/migration code.
- `[passed] git diff --check`.
- `[not run] application tests, mypy, build, manual deployment and live verification` -
  documentation-only change; historical check results clearly labeled, not new test claims.
- Browser/Search Console remains unavailable here. No live ranking/deployment claim.

### Deployment

No deployment needed. Existing push workflows can deploy/migrate/backfill, so setup/checkpoint
commits explicitly use [skip ci] without changing triggers or assertions. No manual workflow,
database migration, public release or production write dispatched.

### Git

- Branch: `main`
- Commit: `dd424da0a051996ab538d9e19f3b28f6824c5a49` (initial setup, followed by separate append-only log/checkpoint commit).
- Push: `successful` - initial setup published on origin/main without force or conflicts.

### Notes

Partner-to-checkout/session/workstream mapping remains for the humans to choose; owner is
default integration decision-maker until delegated. Published handoffs are not technical
locks or automatic cross-agent context. Application source remains authoritative.

## 2026-11-16 - Simplify exhibition artwork card content

### Request / Changes
Remove card description, date, details CTA and redundant numeric personal rating.
Preserve image/title/card popup access, creator/category, aggregate totals and selected
voting stars/buttons. Optional showPersonalScore defaults true for existing popup controls.

### Repositories / Files
Frontend only; independent fix/exhibition-card-content checkout from8c5fc40.
Human a7mad.ishaq; agent /root a7mad-exhibition-card-2026-11-16.
Card/rating components, three relevant test files, current state/screens and task handoff.
No overlapping public issue; issue-writing tool unavailable. See INKFIG-EXHIBITION-CARD-001.

### API / Database / Permissions and scope / Frontend
No migration required. No API/auth/permission/SnapStart change; no dependency/config changes.
Popup details and voting authorization preserved; shared card consumers use simplified content.

### Verification
121 Node and401 Vitest passed; strict production build verified before publication.
Initial first-login failure passed baseline isolated run and full changed rerun unchanged;
no claim it was proven pre-existing. Relevant expectations now verify removed elements
and selected stars, retaining popup/rating tests. git diff --check passed.
Locked npm install reports3 high advisories; no unsolicited dependency modifications.
No real-browser/device or production data mutation testing. Existing bundle/jsdom notices.

### Deployment / Git / Notes
Commit: Simplify exhibition artwork card content. Fetch/integrate before authorized main push;
existing pipeline auto-tests/builds/deploys frontend. Exact hash/push/deployment in handoff.
No manual deployment or production writes. Revert focused ticket commit to restore.

## 2026-11-16 - Internal scrolling for exhibition leaderboard

### Request / Changes / Frontend
Keep leaderboard toolbar/title/filter stationary; scroll only ranking panel and narrow
its centered shell to max1280px. Viewport-bounded flex layout with min-height0,
theme scrollbar, contained overscroll, sticky columns, keyboard-focusable region,
mobile nav/safe-area clearance and compact short-screen heading.
Move loading/error/empty states and Load more into panel. Reset panel scroll on
category/event change; preserve on appended pages and popup open/close.
Reuse reference-counted page scroll lock so nested popup cleanup remains compatible.

### Repositories / Files / Scope
User-FE only; human a7mad.ishaq, agent /root a7mad-leaderboard-scroll-2026-11-16.
Independent fix/leaderboard-panel-scroll from463ca44; task INKFIG-LEADERBOARD-SCROLL-001.
TSX/CSS, existing regression test, current memory/screens/docs and handoff.
No migration required. No backend/API/auth/permission/SnapStart/dependency changes.
Current public issue list empty; authenticated issue creation unavailable.

### Verification
121 Node plus401 Vitest passed; production TypeScript/Vite/SEO build passed.
Additional targeted3 tests passed after assertions for panel-contained pagination,
scroll preservation on append and reset on category. git diff --check passed.
No actual browser/device visual verification claimed. Existing bundle/jsdom notices;
locked npm install reported3 high advisories, dependencies unchanged.

### Deployment / Git / Notes
Commit: Contain exhibition leaderboard scrolling in centered panel.
Fetch/integrate then authorized main push from independent checkout; existing frontend
CI automatically tests/builds/deploys Cloudflare. No manual migration/release/data writes.
Exact publication/deployment in handoff; revert this focused commit for rollback.

## 2026-11-17 - Expanded exhibition gallery artwork popup

### Request / Changes / Frontend
Exhibition gallery popup resembles enlarged artwork card: themed split image/details,
matching borders/radius/category, contained original media, full description/date/links.
Pass clicked card rectangle through scoped gallery popup state; optional shared-modal
WAAPI zoom from origin and reverse close. Native dialog/scroll lock/focus restoration,
Escape/outside close and reduced-motion/unavailable-animation fallback preserved.
Voting and Like/Save/Report retain existing permissions/state. Add Copy link/Share using
existing artwork-page canonical URL/native-share-or-clipboard behavior.
Existing owner edit/delete callbacks are not supplied by this popup; no destructive
actions invented. Homepage/profile routes and leaderboard popup variant unchanged.

### Repositories / Files / API / Database / Permissions and scope
Frontend only; independent feature/exhibition-expanded-card from92cd10d.
Human a7mad.ishaq; agent /root a7mad-expand-2026-11-17; task EXPAND-001.
Card/gallery/popup/shared-modal optional prop, scoped CSS, regression tests/current memory.
No migration required. No backend, permission, dependency, config or SnapStart change.
No public overlapping issue found; authenticated issue creation unavailable.

### Verification
Full Node/Vitest suite and TypeScript/Vite/SEO build run before publication;
exact final counts in task handoff. Tests assert gallery styling, passed rectangle,
zoom/reverse close and retained popup data/voting; leaderboard tests retained.
Source footer assertion updated to verify rating+sharing fragment (not removed).
git diff --check passed. No actual browser/device visual certification claimed.
Existing bundle/jsdom notices; locked install reported3 high advisories, no package changes.

### Deployment / Git / Notes
Commit: Expand exhibition artwork popup from gallery cards. Fetch/integrate before
authorized main push; existing frontend pipeline tests/builds/deploys Cloudflare.
No manual deployment, migration or production data writes. Exact hash/results in
handoff. Revert focused ticket commit to restore prior popup; keep logs/history.

## 2026-11-17 - Correct expanded exhibition popup columns

### Request / Changes / Frontend
Correct previous layout: artwork ONLY physically left, full details/actions/voting/
sharing right. Optional footerInDetails on shared modal defaults false; gallery opts
in, retaining leaderboard and other consumers. Right column has bounded desktop scroll,
nonshrinking spaced sections, normal-flow category, wrapped actions and long-text handling.
Definite minmax0 grid bounds contain images of varying proportions without cropping;
mobile stacks image then details with popup scrolling. Zoom/dismiss/focus retained.

### Repositories / Files / API / Database / Permissions and scope
User-FE only; independent fix/exhibition-popup-columns from5bc05b2.
Human a7mad.ishaq; agent /root a7mad-columns-2026-11-17. Task POPUP-COLUMNS-001.
Shared optional placement, gallery caller/scoped CSS, popup tests and current memory.
No migration required; no backend/API/permission/dependency/SnapStart change.
No active public overlapping issues; authenticated issue creation unavailable.

### Verification
121 Node +402 Vitest passed and TypeScript/Vite/SEO build passed; git diff --check.
Assertions verify no image-area buttons/ratings/share and right-column controls;
existing voting/popup/zoom tests retained. No assertion removed to hide failures.
Attempted local synthetic-component visual preview: computer native pipe and browser
host unavailable, so no actual visual/device certification. Preview sources removed.
Locked install reports3 high advisories, dependency files unchanged. Existing bundle/
jsdom notices remain. No production data mutations.

### Deployment / Git / Notes
Commit: Correct exhibition popup artwork and details columns. Review/fetch/integrate
then authorized main push triggers existing frontend tests/build/Cloudflare pipeline.
No manual deployment or migration. Exact hash/deploy status in task handoff.
Revert focused commit to restore previous implementation; preserve historical entries.

## 2026-11-17 - Enlarge exhibition popup artwork and simplify rating

### Request / Changes / Frontend
Hide gallery popup separate Your rating numeric text via existing optional prop;
selected voting stars, totals, success feedback and buttons retained. Increase
popup bounds to max1320x840 within viewport, favor media1.5:1 and reduce inset8px.
Original fills available box with contain (no cropping/distortion), overriding
decorative inline framing shrink. Mobile image allowance52dvh capped460.
When no links section exists, omit adjacent description/action divider; linked works
retain it. Left-only image/right details and non-gallery consumers preserved.

### Repositories / Files / API / Database / Permissions and scope
Frontend only; human a7mad.ishaq, agent /root a7mad-media-2026-11-17.
Independent fix/exhibition-popup-media from0b076d3; task POPUP-MEDIA-001.
Popup caller/scoped CSS/test, current state/screens/handoff. No migration required.
No API/auth/permission/dependency/SnapStart change; no active public claim found.

### Verification
121 Node +402 Vitest passed; production TypeScript/Vite/SEO build checked before push.
Popup test verifies saved feedback and selected star without duplicate numeric text.
git diff --check passed. No browser/device visual certification (bridges unavailable
in prior task). Existing bundle/jsdom notices; locked install3 high advisories with
dependency files unchanged. No production writes.

### Deployment / Git / Notes
Commit: Enlarge exhibition popup artwork and simplify rating details.
Review/fetch/integrate before authorized main push; existing CI deploys Cloudflare.
Exact hash/deployment in task handoff. No manual deployment/migration.
Revert focused commit for rollback while preserving historical log entries.

## 2026-11-17 - Administrator exhibition toolbar options

### Request / Changes / Frontend
Move admin/system-admin Edit/Delete into trailing MoreHorizontal options menu,
opposite other toolbar buttons in LTR/RTL. Gate on existing admin-only delete
callback; preserve supervisor edit, all links and existing delete confirmation.
Translated accessible trigger, focused first item, arrows/Home/End, Escape focus
restore, outside/tab/selection dismissal. Restore stable trigger focus before action
so cancellation of deletion returns correctly. Theme-relative scoped dropdown CSS.

### Repositories / Files / API / Database / Permissions and scope
User-FE only; independent fix/exhibition-admin-menu fromaec3933.
Human a7mad.ishaq; agent /root a7mad-menu-2026-11-17; task EXHIBITION-MENU-001.
Toolbar/CSS/existing exhibition tests/current memory/handoff. No migration required.
No API/backend/permission/dependency/SnapStart change. Public issue list empty;
authenticated issue-writing unavailable. Unpublished partner overlap unknown.

### Verification
Full121 Node +402 Vitest passed; TypeScript/Vite/SEO build passed. Added menu
keyboard/outside/permissions test afterward and targeted41 exhibition tests passed.
Delete confirmation/failure/cancel-focus assertions retained with menu selection step.
git diff --check passed; browser/device visual check not performed (bridges unavailable).
Existing jsdom/bundle notices; locked install3 high advisories, package files unchanged.

### Deployment / Git / Notes
Commit: Group administrator exhibition actions in toolbar menu.
Review/fetch/integrate before authorized main push; existing frontend CI auto-tests/
builds/deploys Cloudflare. Exact hash/status in handoff. No manual deployment,
migration or production data writes. Revert focused commit for rollback.

## 2026-11-17 - Contextual leaderboard back navigation

### Request / Changes / Frontend
Leaderboard toolbar now shows arrow Exhibition / المعرض and links directly to
its exhibition gallery. Optional backToGallery defaults false, preserving gallery
arrow Exhibitions / المعارض and listing destination. Other toolbar links/menu unchanged.

### Repositories / Files / API / Database / Permissions and scope
User-FE only, independent fix/leaderboard-back-link from3fcaf45; human a7mad.ishaq,
agent /root a7mad-back-2026-11-17; task LEADERBOARD-BACK-001. Toolbar prop, leaderboard
caller/test, current state/screens and handoff. Public issues empty; issue creation
unavailable. No migration required. No API/auth/backend/dependency/SnapStart change.

### Verification
121 Node +404 Vitest passed; TypeScript/Vite/SEO build checked before publication.
English/Arabic leaderboard href/arrow tests and existing gallery listing link test
retained. git diff --check passed. No live/device visual verification performed.
Existing bundle/jsdom notices and locked-install3 high advisories, packages unchanged.

### Deployment / Git / Notes
Commit: Return exhibition leaderboard back link to its gallery.
Review/fetch/integrate before authorized main push; existing CI tests/builds/deploys.
Exact commit/deployment in task handoff. No manual release/migration or production
writes. Revert focused commit for rollback; retain historical log entries.

## 2026-11-17 - Exhibition toolbar order and gold leaderboard

### Request / Changes / Frontend
Order toolbar Back, gold Leaderboard, authorized Review submissions, My submissions,
Participate. Keep admin options at trailing opposite end, supervisor Edit after main
navigation, contextual back destinations and all role/window restrictions unchanged.
Theme-specific readable gold foreground with subtle gold background/border/hover.

### Repositories / Files / API / Database / Permissions and scope
User-FE only; independent style/exhibition-toolbar-order from35dea55; human a7mad.ishaq,
agent /root a7mad-order-2026-11-17, task TOOLBAR-ORDER-001. Toolbar/scoped CSS, existing
order tests, state/screens/handoff. Public issues empty; issue-writing unavailable.
No migration required; no API/backend/auth/dependency/SnapStart changes.

### Verification
Full npm test and production TypeScript/Vite/SEO build before publication; final
results in task handoff. Initial run had first-login prompt assertion failure;
rerun without changing that test. Not classified as proven pre-existing.
Order tests cover full guest/administrator sequence, gold class and retained menu.
git diff --check. No actual browser/device verification. Existing jsdom/bundle notices
and locked-install3 high advisories; package files unchanged.

### Deployment / Git / Notes
Commit: Reorder exhibition toolbar and highlight leaderboard in gold.
Review/fetch/integrate before authorized main push; existing pipeline deploys frontend.
Exact hash/results in handoff; no manual release/migration or production writes.
Revert focused commit for rollback, preserving historical records.

## 2026-11-17 - Two-button leaderboard toolbar

### Request / Changes / Frontend
Leaderboard context (existing backToGallery) renders only Back Exhibition and
gold Leaderboard. Other shared toolbar children remain in default gallery context;
permissions, full gallery order/admin menu, filter/pages/popup and links unchanged.

### Repositories / Files / API / Database / Permissions and scope
Frontend only, independent fix/leaderboard-toolbar fromf594885; human a7mad.ishaq,
agent /root a7mad-lb-toolbar-2026-11-17; task LEADERBOARD-TOOLBAR-001.
Toolbar conditional, existing English/Arabic tests, memory/screens/handoff.
No migration required; no API/backend/auth/dependency/SnapStart changes.
Public issue list empty; issue-writing unavailable; no known active overlap.

### Verification
121 Node +404 Vitest passed; production TypeScript/Vite/SEO build checked before push.
Tests assert exact two-child toolbar and absent other links, Arabic two children;
existing full gallery/admin order checks retained. git diff --check passed.
No live/device visual verification. Existing jsdom/bundle notices and locked-install
3 high advisories, package files unchanged.

### Deployment / Git / Notes
Prior order task workflow44098410908 failed at Deploy Cloudflare Worker after tests/
build passed; not certified deployed. This ticket authorized main push uses existing
pipeline (not manual release). Exact hash/new workflow status in task handoff.
Commit: Limit exhibition leaderboard toolbar to two navigation buttons.
Review/fetch/integrate before push; no production data writes or manual migration.
Revert focused commit for rollback, retain historical logs.

## 2026-11-17 - Reference-style inline exhibition editor

### Request / Changes / Frontend
Restyle existing inline shared create/edit form: calendar/title/subtitle header,
banner preview/change-image left, full-width name/description5000 counter right,
four native date/time fields in pairs, Save/Cancel bottom. Theme-relative rounded
controls, responsive stacked image/fields and single-column small-phone dates.
Current banner shown until replacement; object URL preview cleaned on replace/
unmount/cancel. No upload until existing Save flow. File hint/selected filename retained.
Required fields/maxima, date/time conversion/hint/minimum and save/banner retry preserved.

### Repositories / Files / API / Database / Permissions and scope
User-FE only, independent style/exhibition-editor from930f685; human a7mad.ishaq,
agent /root a7mad-editor-2026-11-17; task EXHIBITION-EDITOR-001.
ExhibitionsPage/scoped CSS/existing tests/current state/screens/handoff.
No migration required. No API/backend/auth/dependency/SnapStart changes.
No public active overlapping issue; authenticated issue writing unavailable.

### Verification
Full npm test and TypeScript/Vite/SEO build before publication; final counts in handoff.
Initial121 Node +404 Vitest/build passed; targeted42 exhibition tests passed after
preview/field/cancel test. Final full verification rerun after all changes.
git diff --check passed. No live browser/device visual certification (bridges unavailable
in preceding tasks). Existing bundle/jsdom notices and locked-install3 high advisories,
package files unchanged. No production mutations.

### Deployment / Git / Notes
Commit: Restyle inline exhibition editor with banner preview.
Review/fetch/integrate before authorized main push triggers existing frontend pipeline.
Exact hash/status in handoff. No manual release/migration/data writes.
Revert focused ticket commit for rollback; preserve historical log entries.

## 2026-11-17 - Align editor banner and field rows

### Request / Changes / Frontend
Desktop preview starts at Exhibition name input and ends at participation date
inputs; banner/date hints share next grid row. Flatten desktop layout wrappers with
display:contents and explicit shared rows, remove desktop preview height cap and
constrain original inside assigned area. Filename groups with banner hint.
Existing mobile stacked layout, preview lifecycle, inputs/save/cancel preserved.

### Repositories / Files / API / Database / Permissions and scope
User-FE only, independent style/editor-banner-alignment from1ecd107.
Human a7mad.ishaq; agent /root a7mad-align-2026-11-17; task EDITOR-ALIGN-001.
Editor hint wrapper/scoped CSS/current memory/handoff. Public issues empty;
authenticated issue-writing unavailable. No migration required. No backend/API/
auth/dependency/SnapStart changes.

### Verification
121 Node +405 Vitest passed; TypeScript/Vite/SEO build passed; git diff --check passed.
Existing preview/cancel/field tests retained. No real browser/device visual check
(bridges unavailable in preceding tasks). Existing jsdom/bundle notices and
locked-install3 high advisories; dependencies unchanged. No production writes.

### Deployment / Git / Notes
Commit: Align exhibition editor banner with name and date fields.
Review/fetch/integrate before authorized main push triggers existing frontend CI.
Exact commit/deployment in handoff. No manual release/migration.
Revert focused commit for rollback, retain historical log entries.

## 2026-11-22 - Center Reports Type column

### Request / Changes / Frontend
Center only second-column header/cells in reports-admin-page moderation-table.
Use centered column flex stack for existing Type icon/label, preserving5px gap,
and block nonshrinking SVG. Table cells keep vertical middle alignment.
No widths, colors, padding, responsive breakpoints, other columns or behavior changed.

### Repositories / Files / API / Database / Permissions and scope
Frontend only, independent fix/report-type-alignment from1274385; human a7mad.ishaq,
agent /root a7mad-report-type-2026-11-22; task REPORT-TYPE-001. Three scoped CSS rules
plus state/screens/handoff/log. Public issues empty, authenticated issue-writing unavailable.
No migration required. No API/backend/auth/dependency/SnapStart change.

### Verification
121 Node +405 Vitest passed; production TypeScript/Vite/SEO build before publication.
git diff --check passed; full application diff reviewed for alignment-only scope.
No live browser/device visual certification. Existing jsdom/bundle notices and
locked-install3 high advisories; package files unchanged. No production mutations.

### Deployment / Git / Notes
Commit: Center Reports Type column header icons and labels.
Fetch/integrate before authorized main push; existing CI auto-deploys frontend.
Exact source hash/workflow status in handoff. No manual release/migration.
Revert focused commit for rollback; historical feature entries preserved.

## 2026-11-22 - Center Reports Status column

### Request / Changes / Frontend
One scoped sixth-column CSS rule centers Status header and inline badges horizontally,
with vertical-align middle in rows. Existing widths/padding/badge colors/design,
responsive breakpoints, Type alignment and other columns unchanged.

### Repositories / Files / API / Database / Permissions and scope
Frontend only, independent fix/report-status-alignment fromb10f29b; human a7mad.ishaq,
agent /root a7mad-report-status-2026-11-22; task REPORT-STATUS-001.
styles.css plus current memory/screens/handoff/log. Public issues empty; authenticated
issue-writing unavailable. No migration required; no API/backend/auth/dependency/
SnapStart changes.

### Verification
Full frontend tests and TypeScript/Vite/SEO build run before publication; final counts
in handoff. git diff --check and full alignment-only runtime diff reviewed.
No actual browser/device visual certification. Existing bundle/jsdom notices and
locked-install3 high advisories; dependencies unchanged. No production writes.

### Deployment / Git / Notes
Commit: Center Reports Status column header and badges.
Fetch/integrate before authorized main push; existing pipeline auto-deploys frontend.
Exact source/workflow outcome in handoff. No manual release/migration.
Revert focused commit for rollback; preserve feature-log history.

## 2026-11-22 - Align and refine Create exhibition button

### Request / Changes / Frontend
Listing-only Create button uses centered inline-flex icon/text,10px gap,12x20px
padding,14px radius and consistent inherited font/line height.20px plus icon is
nonshrinking/block and decorative to accessibility; text in span. Existing theme
colors/hover/disabled behavior, manager guard and edit/create handler retained.

### Repositories / Files / API / Database / Permissions and scope
User-FE only, independent style/create-exhibition-button fromcadfa33.
Human a7mad.ishaq; agent /root a7mad-create-button-2026-11-22; task CREATE-BUTTON-001.
ExhibitionsPage/scoped selectors/current memory/screens/handoff/log. Public issues
empty; authenticated writing unavailable. No migration required. No API/backend/
auth/dependency/SnapStart changes or unrelated button selectors changed.

### Verification
Full frontend tests and TypeScript/Vite/SEO build before publication; final results
in handoff. git diff --check and full runtime diff review. No live browser/device
visual certification. Existing jsdom/bundle notices and locked-install3 high
advisories; dependencies unchanged. No production data writes.

### Deployment / Git / Notes
Commit: Align Create exhibition button icon and text.
Fetch/integrate before authorized main push triggers existing frontend CI/deployment.
Exact hash/outcome in handoff. No manual release/migration; revert focused commit
for rollback and retain historical logs.

## 2026-11-22 — INKFIG-POPUP-FIT-001 — Exhibition popup artwork containment
### Request
Fix cropped square/portrait artwork in exhibition popup screenshots.
### Changes / Frontend
Bound original media absolutely inside the existing left stage with 8px inset,
proportional contain fitting and centered positioning. Intrinsic image sizes no
longer enlarge the internal grid track. Desktop/mobile stage sizes retained.
### Repositories / Files
inkfig-user-FE: exhibitionExpandedCard.css, SCREENS.md, PROJECT_STATE.md,
docs/collaboration/tasks/INKFIG-POPUP-FIT-001.md and this append-only log.
### API / Database / Permissions and scope
No API/auth/data changes. No migration required. Only exhibition gallery popup
media styling changes; existing voting/actions/cards and other viewers retained.
### Verification
121 Node checks +405 Vitest tests passed; strict TypeScript/Vite/SEO build passed;
git diff --check passed. Browser visual check unavailable: native pipe os error 2.
### Deployment / Git / Notes
Independent fix/exhibition-popup-image-fit from f52f086; human a7mad.ishaq,
agent /root a7mad-popup-fit-2026-11-22. Commit: Fix exhibition popup image cropping.
Authorized main push runs existing frontend tests/build/Cloudflare deployment.
Exact hash and actual deployment result recorded in task handoff. Revert focused
source commit for rollback; no manual deployment or migration performed.

## 2026-11-22 — INKFIG-LEADERBOARD-VOTE-001
### Request / Changes / Frontend
Allow rating when artwork is opened from an exhibition leaderboard. Pass exhibition
context to existing popup; load viewer-specific rating/eligibility, show loading/retry,
reuse submit/change/remove controls and refresh server rankings after successful votes.
### Repositories / Files
inkfig-user-FE: ExhibitionArtworkPopup, ExhibitionLeaderboardPage, exhibitionRatingsApi,
updateRatingCaches, popup/leaderboard tests, current memory/task and this log.
Dependency: inkfig-main-system15f56a3 adds scoped read endpoint, deploy backend first.
### API / Database / Permissions and scope
Consume GET /exhibitions/{id}/works/{workId}/rating, keyed by viewer/exhibition/work.
Existing backend voting authorization remains authoritative. No migration required.
Home/profile rating remains read-only; filters/pagination remain server controlled.
### Verification
121 Node checks +407 Vitest tests passed; strict TypeScript/Vite/SEO build passed.
Initial source-shape assertion updated to require new eligibility loading guard.
No production votes/browser visual certification performed.
### Deployment / Git / Notes
Independent feature/leaderboard-popup-rating; owner a7mad.ishaq, agent /root.
Commit Enable voting in leaderboard artwork popups. Authorized main push triggers
existing frontend tests/build/Cloudflare deployment; no manual releases or migrations.
Exact hashes/results in task handoff; revert focused source commits for rollback.

## 2026-11-22 — INKFIG-POPUP-DETAILS-001
### Request / Changes / Frontend
Improve artwork popup right-column alignment and spacing. Consistent section rhythm,
grouped exhibition/rating panels, wrapped names/links, aligned actions/rating/share
buttons with44px minimum targets and stable scroll gutter, using existing theme tokens.
### Repositories / Files
inkfig-user-FE: exhibitionExpandedCard.css, SCREENS.md, PROJECT_STATE.md,
docs/collaboration/tasks/INKFIG-POPUP-DETAILS-001.md and this append-only log.
### API / Database / Permissions and scope
No API/data/auth/behavior changes. No migration required. Scoped popup CSS only;
artwork fit, rating rules, details/data and other pages retained.
### Verification
121 Node +407 Vitest checks passed on full rerun; strict TS/Vite/SEO build passed.
First full run failed first-login-prompt assertion93; unchanged tests passed rerun.
No browser/device visual certification; preview bridge unavailable earlier.
### Deployment / Git / Notes
Independent style/exhibition-popup-details from4f97865; a7mad.ishaq integration owner,
agent /root a7mad-popup-details-2026-11-22. Commit Align exhibition popup details.
Authorized main push triggers existing frontend CI/Cloudflare deployment; exact
hash/result in handoff. No manual release/migration. Revert focused commit to undo.

## 2026-11-22 — INKFIG-POPUP-DIVIDER-001
### Request / Changes / Frontend
Show a line below the exhibition artwork popup description when related links
are absent. Restore one scoped1px border using existing theme border color.
### Repositories / Files
inkfig-user-FE: exhibitionExpandedCard.css, SCREENS.md, PROJECT_STATE.md,
docs/collaboration/tasks/INKFIG-POPUP-DIVIDER-001.md and this append-only log.
### API / Database / Permissions and scope
No API/auth/data/behavior changes. No migration required. Other styling retained.
### Verification
Required tests/build and actual results recorded in task handoff before publication.
No live browser visual certification; preview bridge unavailable earlier in session.
### Deployment / Git / Notes
Independent style/popup-description-divider from5772eb9; owner a7mad.ishaq,
agent /root a7mad-popup-divider-2026-11-22. Commit Restore popup description divider.
Authorized main push uses existing frontend CI/Cloudflare deployment. Exact hash
and workflow outcome in handoff; no manual release/migration. Revert focused commit.

## 2026-11-22 - INKFIG-ARTWORK-CONTROLS-001

### Request
Icon-only unframed saves across opened artworks; wider Back/report hover areas;
browser Back closes exhibition artwork rather than leaving its gallery; pointer
cursors across exhibition cards; regular-weight card creators/like counts; blurred,
inactive notification background without artwork-page hover effects.

### Changes
Added scoped same-URL React Router preview history for gallery, leaderboard and
submission/review viewers. Back closes and Forward restores previews while gallery
DOM/cache/filter state remains mounted. Profile navigation replaces the preview
entry instead of racing a simultaneous Back. Existing in-app close animations retained.
Sidebar panels/backdrops portal to body, isolating them from artwork button-hover
rules while retaining focus/scroll locking, outside-gesture consumption and closing.

### Repositories
All three clean main branches pulled ff-only before implementation. Frontend baseline
8ea0bff; main/user backends564bc38/1bb532d unchanged by this task. Recent partner popup
layout, media fitting, description divider, editor and rating work preserved.

### Files
Shared ArtworkDetailModal/ArtworkPage, artworkPage.css/styles.css, AppSidebar,
ExhibitionsPage/ExhibitionLeaderboardPage/MyExhibitionSubmissionsPage, new
useExhibitionArtworkNavigation, focused regression tests, four relevant memory files,
docs/collaboration/tasks/INKFIG-ARTWORK-CONTROLS-001.md and this append.

### API
No API changes. Existing fetch/save/like/rating/report contracts retained.

### Database
No migration required. No database/storage/embedding changes or production writes.

### Permissions and scope
Backend authorization remains authoritative; existing guards, disabled/busy states,
read-only reviewer behavior, query scope and voting eligibility retained. No dependencies,
credentials, generated output, environment/configuration or backend/SnapStart changes.

### Frontend
Saves show the bookmark only, no label rectangle; translated accessible name and
pressed state retained with44px-wide minimum hit area, gold saved state and keyboard
outline. Back/report use generous stable padding. Card creator/count sizes retained
with weight400; exhibition-card non-control areas inherit pointer. Both themes,
English/Arabic, phone/tablet/desktop layouts and reduced-motion behavior preserved.

### Verification
537 checks passed:123 Node/source plus414 Vitest across38 files. Strict TypeScript,
Vite/SEO build and git diff --check passed. Tests cover current/past browser Back,
Forward, repeated opens, viewer/query/hash scope, profile navigation, accessible
icon-only toggles, rating/cache preservation and portal closing/focus/dismissal.
Updated obsolete container/local-state assertions to enforce body portal/history
scope rather than weaken behavior. Existing non-blocking bundle/jsdom notices remain.

Headless Edge synthetic fixtures used actual components with inert mocked data at
1440 English/light,1180 Arabic/dark and390 phone. Checked transparent borderless
44px save controls including hover, weight400, pointer cursor, stable dim/blur on
backdrop hover, body portal and inactive sidebar. Native browser history Back left
the exhibition URL/gallery DOM intact and closed its popup. No browser exceptions;
screenshots reviewed; temporary browser/server closed. No production mutations or
physical Safari/device certification; local helpers/screenshots outside repositories.

### Deployment
Frontend-only existing main test/build/Cloudflare/health workflow. No manual release,
backend deployment, migration or data operation. Actual workflow outcome in handoff.

### Git
Independent branch fix/artwork-controls-history-and-overlay; integration decision-maker
is the user of this session, agent /root. Commit subject: Refine artwork controls,
popup history and slider isolation. Fetch/rebase unpublished commit before branch
push, then standing-authorized fast-forward main merge/push. Exact hash and actual
push/merge/conflict/deployment results reported after execution.

### Notes
Public issues empty; no authenticated issue-writing tool, no issue URL claimed.
Rollback by reverting this focused source commit while preserving all feature-log
history and later overlapping work. No reset, stash, forced push or branch deletion.

## 2026-11-24 - INKFIG-ARTWORK-FRAME-001

### Request
Consistent opened-card size independent of image ratio/metadata; desktop image and
details remain side by side. Preserve natural image size when it fits, shrink only
enough when necessary, balance blank space, compact multi-exhibition tags and add
an original-size image viewer. Owner explicitly approved replacing image-dependent
sizing/wide-image stacking; preserve recent controls/history/rating work.

### Changes
Page/shared popups use a viewport-relative fixed-height desktop frame and stable
column split. Intrinsic images fit with centered shrink-only contain sizing, no crop,
stretch, upscale or artificial padding/scale transform. Details scroll internally;
wide images no longer stack details on desktop/tablet. Phone frame/details pixel
limits are captured until width changes, avoiding toolbar-height resizing.

Added image-expand icon and native original-image dialog, actual pixels by default,
optional Fit to screen, localized close/error controls, focus restore and nested
scroll locks. A same-URL React Router entry makes Back close the original before
its parent card; Forward restores it. Video controls/read-only behavior retained.
Viewer exhibition memberships are small deduplicated clickable name/year tags with
compact per-event ratings; long/multiple tags wrap without growing the frame.

### Repositories
All three repositories checked clean and main pulled ff-only. Frontend baseline
b56d5b0; main/user backends564bc38/1bb532d unchanged. Prior partner popup/divider/
voting, icon-only saves, typography, sidebar isolation and Back fixes preserved.

### Files
ArtworkPage/ArtworkPageMedia/artworkPage.css, shared ArtworkDetailModal/ArtworkMedia,
WorkExhibitionBadge, new ArtworkImageExpand/artworkViewer.css, English/Arabic labels,
focused media/original-viewer/badge/layout tests, four relevant memory files,
docs/artwork-discovery-layout.md, active task handoff and this append.

### API
No API changes. Original viewer uses the existing original image URL; no embedding,
ranking, reaction, submission or voting contract/query changes.

### Database
No migration required. No database/storage/embedding changes or production writes.

### Permissions and scope
Existing backend authorization, frontend role/busy guards, read-only reviewer/video
controls and protected image behavior retained. No backend/SnapStart, dependency,
environment, credentials or deployment configuration changes. No generated build
output or local QA assets committed. Ordinary feed-card geometry/virtualization unchanged.

### Frontend
Same responsive box size per viewport regardless of image/description/event count;
balanced top/bottom for wide images and left/right for tall images. Original-size
button allows inspecting large artwork without enlarging the main card. Phones
stack stable regions; both themes, English/Arabic, keyboard controls and existing
reduced-motion behavior retained. Existing legacy framing remains separate from
the explicitly fixed-frame mode selected by artwork viewers.

### Verification
547 checks passed:125 Node/source and422 Vitest across39 files; strict TypeScript,
Vite/SEO build and git diff --check passed. New tests cover original source/actual-
size/Fit/failure/close/focus/history, video exclusion, compact event links/dedup/
ratings, fixed CSS sizing/centering and source-change recovery. Obsolete free-height/
wide-stack assertions were replaced with the approved contract, not bypassed. Three
minimal old matchMedia mocks gained standard listener methods used by the existing
responsive hook in shared media; targeted dismissal then full suite passed. Existing
non-blocking bundle-size/jsdom notices remain.

Headless Edge actual-component/inert-data fixtures checked13 combinations across
1440/1180/820/768/390px, English/light and Arabic/dark/light, portrait/wide/square/
tiny/very-tall/panorama images plus20 long tags and long description. Asserted exact
shrink-only dimensions, balanced space, invariant frame height, no horizontal
overflow, contained metadata scrolling and side-by-side tablets.200x300 stayed
200x300;3840x2160 original rendered at actual dimensions then fit its screen. Native
browser Back closed the nested original without closing parent, then parent Back
retained gallery DOM. Phone120px height-only changes did not alter frame/card sizes.
No browser exceptions; screenshots reviewed; browser/server closed. No physical
iOS/Safari certification or production mutations. QA helpers/assets remain in Temp.

### Deployment
Frontend-only existing main test/build/Cloudflare/health workflow; no backend release,
manual deployment, migration or data operation. Actual workflow result in handoff.

### Git
Branch fix/consistent-artwork-viewer. User is integration owner; agent /root.
Commit subject: Standardize artwork frames and add original image viewer.
Fetch/rebase unpublished commit before branch push, then standing-authorized
fast-forward main merge/push. Exact hash, conflicts and actual push/merge/deployment
status reported after execution. No reset/stash/forced push or branch deletion.

### Notes
Public issues empty; no authenticated issue writer, no issue URL claimed. Reverse
only this focused source commit to restore b56d5b0 presentation, retaining prior
controls/history fixes and all append-only feature-log history. Reconcile later work.

## 2026-11-24 — INKFIG-SUBMISSION-SPACING-001
### Request / Changes / Frontend
Arrange My Submissions artwork popup detail spacing and add a line below Related
Links. Scope to personal-submissions page marker; consistent16px gaps, reset stacked
margins, readable status/reason blocks, and theme-colored links bottom divider.
### Repositories / Files
inkfig-user-FE: MyExhibitionSubmissionsPage.tsx, mySubmissionPopup.css,
SCREENS.md, PROJECT_STATE.md, task handoff and this append-only log.
### API / Database / Permissions and scope
No API/auth/data/dependency changes. No migration required. Current artwork fitting,
original viewer/history/actions retained; gallery/leaderboard/review styles unchanged.
### Verification
Required frontend tests/build and actual results recorded in task handoff.
No production data writes or live authenticated interaction certification.
### Deployment / Git / Notes
Independent style/submission-popup-spacing fromfca8273; a7mad.ishaq integration owner,
agent /root submission-spacing-2026-11-24. Commit Align My Submissions popup details.
Main push triggers existing tests/build/Cloudflare deployment. Exact hash/outcome
in task handoff. No manual release/migration; revert focused source commit to undo.

## 2026-11-24 — INKFIG-ARTWORK-FIT-002 — Portrait fit and screen-fit popup

### Request
Enlarge portrait artwork, retain wide-image behavior, color remaining blank areas,
replace image expansion with a smooth screen-fitting popup without toolbar/modes,
support outside close, fix card-hover scrolling and keep search/profile visible.

### Changes
Portraits fill media-frame height; scaling preserves aspect ratio and centers side
clipping when wider than their column. Complete images remain available expanded.
Landscape/square sizing stays shrink-only contain. Only genuine remaining gaps
receive decorative image-colored24px blur at48% opacity. Image remains sharp.
Sizing uses untransformed client dimensions so opening-origin animation cannot
leave images incorrectly small. Existing stable phone limits retained.
Native expansion now fits complete image to screen, no header/size-mode choices;
inset44px close,18px blurred80% dim backdrop,180ms transitions, outside/Escape/Back
dismissal, reduced motion, focus restore and nested scroll locking retained.
Scrollable details chain at their ends. Artwork page/exhibition popup have search
and profile access. Keyword and @ selected-account searches reuse home contracts.

### Repositories
All three checked clean and pulled main ff-only. Frontend baseline fca8273;
main-system564bc38 and user-system1bb532d unchanged.

### Files
ArtworkPageMedia, ArtworkImageExpand, new ArtworkHeader, ArtworkPage,
ExhibitionArtworkPopup, artworkPage/artworkViewer CSS; lightbox/media/layout/header
tests; active handoff, current memory, discovery-layout guide and append-only log.

### API
No API changes. Existing original URL, profile lookup and home search query contracts.

### Database
No migration required. No storage/embedding/data changes or production writes.

### Permissions and scope
Frontend only. Existing authorization, read-only video controls, image protection,
ratings, actions, gallery history and notification isolation preserved. No new
library, secrets, environment, backend/SnapStart or deployment configuration changes.

### Frontend
Consistent frames/compact exhibition tags retained. Height-filled portraits may
clip horizontally; expansion shows complete image. Wide images remain centered.
Both themes/languages, tablets/phones, keyboard/reduced-motion states retained.
Ordinary home-feed geometry and virtualization unchanged.

### Verification
555 checks:125 source +430 Vitest/40 files; strict TS/Vite/SEO and diff whitespace.
Existing suite428 plus new header2 passed locally; automatic CI runs all together.
Tests cover full-height portrait/landscape/gap fitting, failures, popup dismissal,
focus/scroll locks/history and keyword/@-account searches. No checks bypassed.
Headless Edge actual components/inert data checked13 combinations of1440/1180/
820/768/390px, themes/languages, portrait/tiny/tall/wide/square/panorama/long metadata.
Verified stable frame/phone sizing, centered gaps, no overflow, native nested Back
retaining gallery DOM. Extra real-wheel check confirms scroll chaining; popup fit,
blur/outside close/header visibility verified. Screenshots reviewed, helpers closed.
Initial runs found a minimal session-fixture gap, wrong exact-fit gap expectation
and transformed bounds during popup origin zoom; corrected and rerun. Existing
non-blocking bundle/jsdom notices remain. No physical iOS/live mutation certification.

### Deployment
Frontend main push triggers existing tests/build/Cloudflare/health workflow.
No backend release, manual deploy, migration or production mutation. Actual CI
result reported after publication, separately from implementation/local checks.

### Git
Branch fix/artwork-fit-lightbox; owner is integration decision-maker, agent /root.
Commit subject: Refine portrait fitting and screen-fit artwork popup.
Fetch/rebase unpublished work before push, then authorized fast-forward main/push.
Exact hash/push/merge/conflict/deployment status reported after execution.

### Notes
No authenticated issue writer/issue URL claimed. Revert this focused commit to
restore fca8273 appearance, preserving append-only log history and later work.

## 2026-11-24 — INKFIG-ARTWORK-FIT-003 — Image Back overlay and side-gap fitting

### Request
Move Back to the image top-left reference mark, lift the card/recommendations by
removing its old row, and proportionally enlarge images that have side gaps.

### Changes
Loaded artwork Back is an absolute44px icon overlay inside the card image corner,
localized accessible label, contrast/focus and existing navigation retained.
Loading/error Back remains available. Removing its row lifts the feed56px desktop.
Images fit at least the frame width, retaining full-height portraits. Cropping is
centered; removing the max-height clamp prevents unwanted proportional distortion.
Wide images already filling width retain their sizing; vertical gap blur remains.
Expanded screen-fit popup still shows the complete image, no source asset changes.

### Repositories
All three clean/pulled ff-only; frontend dd31376, main564bc38/user1bb532d unchanged.

### Files
ArtworkPage, ArtworkPageMedia, artworkPage.css, media/page/layout tests,
four current memory files, task handoff, discovery guide and this append-only log.

### API
No API changes.

### Database
No migration required. No database/storage/embedding changes or production writes.

### Permissions and scope
Frontend only, no authorization/dependency/configuration changes. Prior partner
My Submissions styling, lightbox/history/actions, videos and feed geometry retained.

### Frontend
Both themes/languages and phone sizing retained. Back overlays the physical
top-left reference position, without growing the card. Crop overflow evenly;
remaining vertical gaps retain existing blur. Expansion displays the complete image.

### Verification
555 full-suite checks (125 source +430 Vitest/40 files); targeted media/page tests,
strict TypeScript/Vite/SEO build and whitespace. Browser fixtures13 cases across
1440/1180/820/768/390px, themes/languages and image shapes, no page overflow,
proportional fit, centered crop, stable frames/phone sizes, nested Back/gallery DOM.
Screenshots reviewed; helpers closed. Browser checks caught the height clamp and
it was corrected; fixture fitting uses rounded client dimensions as actual source.
No physical-device/live mutation certification. Existing bundle/jsdom notices remain.

### Deployment
Frontend main automatically tests/builds/deploys Cloudflare and checks production.
No backend release/manual deployment/migration. Actual CI outcome reported separately.

### Git
Branch fix/artwork-overlay-back. Commit subject: Move artwork Back into image and
fill side gaps. Fetch/rebase unpublished work, branch push then authorized ff main
merge/push; exact hash/conflicts/publication/deployment reported after execution.

### Notes
No authenticated issue writer/issue URL claimed. Revert this focused commit to
restore dd31376 appearance while preserving append-only logs and later work.

## 2026-11-24 — INKFIG-ARTWORK-FIT-003 — RTL overlay follow-up
### Request / Changes / Frontend
Preserve Arabic alignment: logical inline-start places Back over the image column
in both directions; English reference position unchanged.
### Repositories / Files
Frontend only: artworkPage.css, layout assertion, task handoff and this append.
### API / Database / Permissions and scope
No API/auth/backend/data changes. No migration required.
### Verification / Deployment
Scoped source/layout test, production build and browser position check repeated;
main publication triggers existing CI. No manual deployment or production writes.
### Git / Notes
Same fix/artwork-overlay-back branch; separate focused follow-up to85dad84,
without rewriting published history. Exact commit/deployment reported after push.

## 2026-11-24 — INKFIG-ARTWORK-FIT-004 — Restore sizing and clear Back
### Request
Undo latest image scale-up and make Back background clear.
### Changes
Restore ArtworkPageMedia exactly to dd31376, removing forced side-gap enlargement
and its max-height override. Preserve earlier portrait fitting/gap blur/lightbox.
Back keeps overlay/RTL position and lifted feed; transparent normal/hover, no border,
arrow-only contrast shadow and accessible focus outline retained.
### Repositories
All three clean/pulled ff-only; frontend d2e2c6f, backends unchanged.
### Files
ArtworkPageMedia, artworkPage.css, fitting/layout assertions, relevant memory,
discovery guide, task handoff and append-only feature log.
### API
No API changes.
### Database
No migration required. No storage/embedding/data changes or production writes.
### Permissions and scope
Frontend only; permissions, partner work, controls/history and unrelated designs retained.
### Frontend
Restores sizing from before side-gap scale-up; remaining gaps use previous blur.
Clear Back stays in image corner in English/Arabic; no separate feed row returns.
### Verification
Full tests/build/whitespace required before publication, results in task handoff.
Source diff versus dd31376 media empty. Native Edge actual-component checks pass
transparent normal/hover and mirrored placement at1440/390px, English/Arabic.
Browser/server closed; no physical-device/live mutation certification.
### Deployment
Existing frontend main workflow tests/builds/deploys Cloudflare/checks production.
No manual deployment, backend release, migration or production writes.
### Git
fix/restore-artwork-fit; subject Restore previous artwork fitting and clear Back background.
Fetch/rebase unpublished work, branch push then authorized ff main merge/push;
actual hash/conflicts/push/deployment reported after execution.
### Notes
No authenticated issue writer/issue URL claimed. Preserve append-only logs.

## 2026-11-25 — INKFIG-ARTWORK-WIDE-005 — Adaptive wide frames/header alignment
### Request
Reduce vertical blank space by shortening wide-image boxes, preserve tall-image
height/details layout; match home search/profile sizes and tighten marked margins.
### Changes
Shared media applies adaptive landscape-only frame heights from image/metadata
layout measurements,420–680px plus viewport cap. Image/details remain side by side,
long metadata scrolls. Phone wide-media height follows width/aspect, stable across
toolbar changes. Portrait/default sizing unchanged. Source transitions clear overrides.
Header uses home desktop52px search/34px avatar, responsive phone sizes and shared
page gutter; header/card/recommendations align with less outer dead space. Native
popup header/backdrop bounds remain coordinated. Prior image-scale rollback retained.
### Repositories
All three checked clean/pulled main ff-only. Frontend031dfce; backends unchanged.
### Files
ArtworkPageMedia, artworkPage/artworkViewer CSS, media tests, relevant memory,
discovery guide, task handoff and this append-only log.
### API
No API changes; existing search/profile/image/rating/history contracts retained.
### Database
No migration required. No storage/embedding/database changes or production writes.
### Permissions and scope
Frontend only; authorization/dependencies/config unchanged. Partner My Submissions
styles, transparent Back, fit-only lightbox, image protection and feed geometry retained.
### Frontend
Wide boxes shed excess height without stacking desktop details; portraits retain
baseline. Remaining gaps blur as before. Both themes/languages and phone stability retained.
### Verification
558 checks:125 source +433 Vitest/40 files; targeted21 media tests/build after final
border allowance. Strict TS/Vite/SEO/diff passed. New tests cover metadata bounds
and source cleanup. Native Edge actual-component/inert fixtures13 cases across
1440/1180/820/768/390px, image shapes/themes/languages, no overflow, two columns,
long metadata, nested Back/gallery DOM and phone toolbar stability passed.
Additional1440/1920/390 checks showed landscape820->576/545px, portrait820 unchanged;
phone wide777.6 vs portrait972.6px. Home style-reference search52/avatar34 matched
artwork controls exactly. Standard desktop details have no unwanted2px scrollbar.
Screenshots reviewed; helpers closed. No physical-device/live mutation certification.
Existing non-blocking bundle/jsdom notices retained.
### Deployment
Existing frontend main workflow tests/builds/deploys Cloudflare/checks production.
No backend release/manual deployment/migration/production writes.
### Git
fix/responsive-wide-artwork; subject Adapt wide artwork height and align discovery
header spacing. Fetch/rebase unpublished work, branch push, authorized ff main/push.
Exact hash/conflicts/publication/deployment reported after execution.
### Notes
No authenticated issue writer/issue URL claimed. Isolated revert preserves partner
work and append-only logs; reconcile later changes on rollback.

## 2026-11-25 — INKFIG-ARTWORK-GAPS-006 — Selective four-sided gap fill
### Request
Enlarge only images with blank space on all four sides to remove left/right gaps.
### Changes
Compute unchanged baseline fitting first; qualify only if both axes have >2px total
gap. Qualified images scale proportionally to frame width, centered height clipping
if needed; conditional max-height override avoids distortion. Resize eligibility
uses baseline, not enlarged result, preventing oscillation. Other images unchanged.
### Repositories
All three checked clean/pulled main ff-only; frontend042a61d, backends unchanged.
### Files
ArtworkPageMedia, fitting tests, relevant memory/discovery guide, task handoff/log.
### API
No API changes.
### Database
No migration required. No storage/database/embedding changes or production writes.
### Permissions and scope
Frontend only. Existing authorization, adaptive frames, header, transparent Back,
lightbox/history, videos, image protection, partner styles and ordinary feed retained.
### Frontend
Only four-sided blank-space previews enlarge; one-axis/no-gap previews retain
prior sizing. Gap blur and complete expanded image remain; responsive/theme/RTL retained.
### Verification
125 source +436 Vitest full run and final25 media tests (one added stability case)
=>562 distinct checks/437 Vitest; strict TS/Vite/SEO/whitespace passed. Cases include
small-wide/square eligibility, side-only/top-bottom-only/no gaps, threshold boundary,
repeated measurement and resize losing eligibility. Native Edge actual-component/
inert fixtures at1440 and390, English/Arabic, qualifying/non-qualifying images pass
proportional scale, centering/no page overflow; browser/server closed. Existing
bundle/jsdom notices retained. No physical-device/live mutation certification.
### Deployment
Previous main workflow blocked before starting by GitHub billing lock; new run must
be checked. Existing frontend workflow only; no bypass/manual release/backend deploy.
### Git
fix/four-side-image-gaps; subject Fill image side gaps only when all four sides are blank.
Fetch/rebase unpublished branch, push, authorized ff main/push; actual hash/conflicts/
deployment reported after execution. Published history preserved.
### Notes
No authenticated issue writer/issue URL claimed. Revert focused commit if requested,
preserving adaptive-frame work and append-only logs.

## 2026-11-25 — INKFIG-ARTWORK-DETAILS-007 — Artwork menu and metadata polish
### Request
Match home profile menu/header hover, add subtle Back hover, hide absent descriptions,
move relative date beside report/delete, and match edit/delete hover to report.
### Changes
ArtworkHeader reuses home menu classes/SmoothDetails: profile identity link,
theme/language and existing logout action. Avatar/search hover reuse home styles;
outside dismiss consumes background gesture, Escape/closing animation retained.
Search icon/padding focus input; open sidebar panels inactivate artwork header.
Page/shared modal omit empty/whitespace descriptions; existing localized relativeTime
renders beside management actions in muted readable text with full-date title.
Report/moderator/owner controls keep permission/callback guards; edit/delete hover
matches report without moving/changing shape. Back has a faint12% highlight.
### Repositories
All three clean/pulled main ff-only. Frontend04855fc; backends unchanged.
### Files
ArtworkHeader, ArtworkPage, ArtworkDetailModal, scoped CSS, header/page/layout tests,
relevant memory/discovery guide, task handoff and append-only log.
### API
No API changes. Existing profile/search/auth/relative-time helpers reused.
### Database
No migration required. No storage/embedding/data changes or production writes.
### Permissions and scope
Frontend only; authorization/busy/read-only guards and native popup history retained.
No dependency/config/backend changes; current fitting, frames and partner styles retained.
### Frontend
Home-equivalent profile preferences/identity/logout, smooth dismissal and hover;
empty descriptions hidden, understated relative date next to report/owner actions.
Both languages/themes, phone layout and prior image behaviors preserved.
### Verification
564 checks:125 source +439 Vitest/40 files; final3 header tests after icon-focus parity,
strict TS/Vite/SEO/whitespace passed. Assertions cover menu options/logout delegation,
non-navigation, search focus/results/account scope, blank description/date placement.
Native Edge actual-component/inert fixtures:1440 en own/other,390 ar dark, native
exhibition popup passed menu/Escape, hover, equal owner-button backgrounds, omitted
description/date row; no browser exceptions. Keyboard fixture focuses summary before
Escape, matching real input. Helpers closed. Existing bundle/jsdom notices retained.
No physical-device/live mutation or real sign-out certification.
### Deployment
Previous workflows blocked before starting by GitHub billing lock. Check new run;
existing frontend workflow only, no bypass/manual release/backend deployment.
### Git
fix/artwork-menu-metadata; subject Unify artwork profile menu and simplify post metadata.
Fetch/rebase unpublished work, push branch, authorized ff main merge/push; exact hash,
conflicts/publication/deployment reported after execution. No published-history rewrite.
### Notes
No authenticated issue writer/issue URL claimed. Isolated rollback preserves prior
fitting, partner work and append-only feature-log history.

## 2026-11-25 — INKFIG-ARTWORK-DIVIDER-008 — Empty-description divider spacing
### Request / Changes
Fix separator spacing without a description: page divider gains16px above;
shared popup renders one decorative theme-colored1px rule with balanced16px gaps.
Normalize adjacent spacing without doubled gallery/submission gaps or placeholder text.
### Repositories / Files
All three clean/pulled main ff-only; frontend9f2f2bb. ArtworkDetailModal, scoped
page/viewer CSS, current state/screens/guide, handoff and append-only log.
### API / Database
No API changes. No migration required. No storage/embedding/data writes.
### Permissions and scope / Frontend
Styling-only scope; preserve nonempty descriptions, phone action order, menus,
dates, image fitting, guards and partner styles. No dependencies/backend/config changes.
### Verification
564 checks (125 source +439 Vitest/40 files), strict TS/Vite/SEO/whitespace passed.
Native Edge actual-component/inert fixtures1440 en with/without links and390 ar
measure16px page gap,16px before/after popup1px line; no description section or
browser exceptions. Existing phone visual order retained. Helpers closed; no
physical-device/live mutation certification. Existing non-blocking notices retained.
### Deployment
Existing frontend workflow only; previous billing lock may block starting CI.
No bypass/manual deployment/backend release/migration; actual result reported separately.
### Git / Notes
fix/empty-description-divider; subject Balance artwork dividers when descriptions
are empty. Fetch/rebase unpublished work, push branch, authorized ff main/push;
exact hash/conflicts/deployment reported after execution. No issue URL claimed.

## 2026-11-27 — INKFIG-NAV-TOOLTIPS-009 — Immediate navigation labels
### Request / Changes
Show navigation button names immediately on hover. Remove shared rail/settings
tooltip300ms delay and120ms fade by setting transition:none; keyboard focus also immediate.
### Repositories / Files
All three clean/pulled main ff-only; frontendc910a7e. styles.css (one declaration),
current state/screens, task handoff and append-only feature log.
### API / Database
No API changes. No migration required. No storage/embedding/data writes.
### Permissions and scope / Frontend
Preserve labels, translations, theme/RTL styling, soft corners, keyboard behavior,
phone navigation, other tooltips and all artwork functionality. No backend/dependency changes.
### Verification
564 checks (125 source +439 Vitest/40 files), strict TS/Vite/SEO/whitespace passed.
Native Edge actual-component/inert fixtures:7 visible controls each in English/light
and Arabic/dark report opacity1, transition0s and delay0s immediately after hover.
Phone390px behavior retained. Helpers closed; no physical-device/live mutation claim.
Existing non-blocking bundle/jsdom notices retained.
### Deployment
Existing frontend workflow only; previous GitHub billing lock may still block CI.
No bypass/manual deployment/backend release/migration; actual result checked separately.
### Git / Notes
fix/instant-navigation-labels; subject Show navigation labels immediately on hover.
Fetch/rebase unpublished work, branch push, authorized ff main merge/push; report
exact hash/conflicts/push/deployment afterward. No issue URL claimed; preserve log history.

## 2026-11-28 - Add upload, edit, and artwork detail tags

### Request

Use InkFig's bilingual catalog for uploads and edits, expose model-generated tags on artwork, and report the results for existing works.

### Changes

- Added a searchable bilingual tag picker with a five-tag limit on upload and edit.
- Uploads with no manual selection use the backend's automatic tagging. Normal publication opens the artwork so the creator can see its tags.
- Displayed saved tags on artwork details and popups. Exhibition submission behavior and home-feed ranking remain unchanged.

### Repositories

- `inkfig-user-FE` — upload, edit, and artwork display.
- `inkfig-main-system` — catalog, validation, migration, model scoring, and backfill.

### Files

- `src/features/works/WorkTags.tsx`, `src/features/works/worksApi.ts` — tag picker, display, and API wiring.
- `src/features/works/UploadWorkPage.tsx`, `src/features/profile/ProfilePage.tsx` — creator controls.
- `src/features/works/ArtworkPage.tsx`, `src/features/home/ArtworkDetailModal.tsx` — localized detail tags.
- `src/i18n/resources.ts`, `src/styles.css` — bilingual text and shared visual styling.
- `tests/upload-types-loading.test.tsx`, `tests/gallery-interactions.test.tsx` — picker coverage and updated provider fixtures.

### API

Uses `GET /api/v1/works/tags`, optional `tag_keys` on upload and edit, and saved tags on work reads.

### Database

No frontend migration required. The main backend migration `20261128_019_add_artwork_tags.sql` was applied before this release.

### Permissions and scope

Guests can see public tags. Creators edit tags using existing upload and ownership rules validated by the backend.

### Frontend

Upload and edit forms search across Arabic and English labels. Loading, retry, empty search, selected, and disabled states are available. Artwork details use the interface language.

### Verification

- `[passed] npm run build` — type checks, production build, and SEO output.
- `[passed] node --test --test-concurrency=2 tests/*.test.mjs` — 125 checks.
- `[passed] vitest run --pool=threads --maxWorkers=2` — 440 checks.
- `[passed] live frontend release verification` — root, English, Arabic, artwork route, JavaScript, and CSS.

### Deployment

Published directly to Cloudflare after the approved backend release. Worker version `7ff52b72-7558-4c5e-a869-8ab2ddae623f`.

### Git

- Branch: `main`
- Commit: `bc36456`
- Push: `successful`

### Notes

Production backfill checked 34 published works and assigned tags to 21. Thirteen received no automatic tag above the cutoff.

## 2026-11-28 - Hide system-assigned artwork tags

### Request

Keep artwork tags internal and remove all user-facing tag selection and display.

### Changes

Removed the tag picker, detail chips, and public catalog request. Restored the previous post-upload navigation. Artwork type and edit controls remain available.

### Repositories

- `inkfig-user-FE` — removed artwork tag UI.
- `inkfig-main-system` — removed public tag fields and kept model assignment internal.

### Files

- `src/features/works/`, `src/features/profile/ProfilePage.tsx`, `src/features/home/ArtworkDetailModal.tsx` — removed tags from upload, edit, and artwork details.
- `src/i18n/resources.ts`, `src/styles.css`, `tests/` — removed tag-only styles, text, and picker tests.

### API

The web app no longer calls the tag catalog or submits tag selections.

### Database

No migration required.

### Permissions and scope

Users have no tag selection or visibility controls. The backend owns tag assignment.

### Frontend

Upload, edit, and artwork detail layouts use their previous presentation.

### Verification

- `[passed] npm run build`
- `[passed] node --test --test-concurrency=2 tests/*.test.mjs` — 125 checks.
- `[passed] vitest run --pool=threads --maxWorkers=2` — 439 checks.
- `[passed] live asset verification` — English and Arabic routes serve the build with no tag-picker code or catalog request.

### Deployment

Deployed directly to Cloudflare. Worker version `585e4209-cefb-42d8-ad52-bbeed13df107`.

### Git

- Branch: `main`
- Commit: `bb9af4a`
- Push: source and log published together as a direct-release record.

### Notes

Personalized feed ranking remains a future feature.

## 2026-11-30 - Implement personalized Home feed order

### Request

Apply the agreed order for Home cards using tag interests, followed artists, and recent discovery.

### Changes

- Restart an expired personalized feed through the current scoped infinite query.
- Reuse the existing card layout, feed response, search, optimistic reactions, and retry flow.

### Repositories

- `inkfig-main-system`: migration, private home ranking, ordering, snapshots, and API behavior.
- `inkfig-user-FE`: feed restart when a personalized cursor expires.

### Files

- `src/features/feed/useInfiniteFeed.ts`: reset only the current query on confirmed feed expiration.
- `tests/personalized-feed-expiry.test.tsx`: verifies fresh first-page loading after expiration.
- `docs/agent/PROJECT_STATE.md`, `docs/collaboration/tasks/INKFIG-PERSONALIZED-HOME-FEED-001.md` and `AGENT_FEATURE_LOG.md`: feature checkpoint.

### API

- `GET /api/v1/feed`: uses existing category, owner, cursor, and limit inputs. Authenticated Home viewers can receive personalized cards. Response fields stay the same. A scoped snapshot that has expired or cannot be found returns HTTP 409. Invalid cursors retain HTTP 400.

### Database

No migration required in this repository. The main backend requires migration 021 before release.

### Permissions and scope

- The backend authenticates the viewer and binds personalized snapshots to the account and category. Only eligible published artworks are returned. Guests retain the public chronological feed.
- Existing like, save, follow, and account permissions apply.

### Frontend

- The existing Home masonry and filters show the server order. An expired personalized cursor restarts the current query without changing the feed API schema.

### Verification

- [passed] `npm test -- --pool=threads --maxWorkers=2` — 125 source and 439 React tests before adding the expiry test.
- [passed] Focused expiry regression — one test.
- [passed] `npm run build` — strict TypeScript and Vite/SEO build. Vite emitted its chunk-size warning.
- [not run] Live verification — release pending.
- [passed] `git diff --cached --check`

### Deployment

Apply main backend migration 021, deploy the main backend, then publish the frontend. No new environment variables. Feature branch publication does not release to production.

### Git

- Branch: `feature/personalized-home-feed`
- Commit: `cbf83e6`
- Push: successful

### Notes

The initial ranked window contains up to 200 artworks. Likes, saves, follows, and Home ranking use no new Voyage calls.

## 2026-11-30 - Release the personalized Home feed

### Request

Build and deploy both InkFig backends to AWS and publish the web frontend to Cloudflare.

### Changes

- Published the personalized feed cursor-recovery bundle to the existing Cloudflare Worker.
- The release preserved configured production environments, domains, authorization, and stored artwork and user interactions.

### Repositories

- `inkfig-main-system`: migration 021 and personalized Home release.
- `inkfig-user-system`: in-place AWS user backend release.
- `inkfig-user-FE`: production frontend bundle.

### Files

- `AGENT_FEATURE_LOG.md`: release and verification record.
- `docs/agent/PROJECT_STATE.md`: live release checkpoint.
- `src/features/feed/useInfiniteFeed.ts`: deployed scoped cursor recovery.

### API

- `GET /api/v1/feed`: personalized signed-in pages and chronological guest fallback. The existing response contract is preserved. Expired snapshot cursors can return HTTP 409.

### Database

- Main migration: `20261130_021_add_personalized_home_feed.sql`.
- Applied once before application deployment. Verified 156 assignments had shares, all per-work totals were valid, and snapshot row-level security was enabled. The additive migration can be retained when reverting application code.
- No user backend migration was pending.

### Permissions and scope

- Existing cookie authentication and backend permissions apply.
- Live smoke test confirmed a guest could not reuse a signed-in feed cursor.

### Frontend

- The live web app renders the personalized order and can restart a feed when its snapshot expires.

### Verification

- [passed] Main `pytest` and type checks, SAM validation and build. 191 tests passed and two were skipped.
- [passed] User `pytest` and type checks, SAM validation and build. 149 tests passed.
- [passed] Web test suite and production build. 565 tests passed.
- [passed] Both AWS stack updates and production health checks.
- [passed] Live signed-in personalized feed and duplicate-free second page, with newest-first guest feed.
- [passed] Cloudflare production bundle and both API URLs verified.
- [passed] Production browser sign-in and rendered Home card order.

### Deployment

- Main and user deployments completed in AWS `eu-west-1` through reviewed in-place CloudFormation change sets.
- Main Actions run `46483400881` and frontend run `46484128185` ended before job steps. Published the web bundle directly to Cloudflare Worker `inkfig-user-fe`, version `1fedc845-34ca-4a0e-8daa-3861361e917e`.
- Production data and notification settings were preserved. No new environment variables were required.

### Git

- Branch: `main`
- Commit: `1e80e16`
- Push: successful

### Notes

The live checks read or rendered feeds. No test likes or saves were added.


## 2026-11-30 - Fix production network errors

### Request

Audit live InkFig in the browser Network panel, resolve the reproduced issues and verify the production release.

### Changes

- The moderation Reports page uses the availability flags to skip preview requests for unavailable work and shows its historical report. Eligible moderators can still delete published work whose owner is inactive.
- Authentication, role checks, and moderation scope were left unchanged.

### Repositories

- `inkfig-main-system`: release Lambda database connections promptly.
- `inkfig-user-system`: release Lambda database connections and expose moderation target availability.
- `inkfig-user-FE`: render historical reports without requesting unavailable artwork.

### Files

- `src/features/admin/AdminReportsPage.tsx`: avoid stale work preview requests and select actions from report availability.
- `src/features/reports/reportsApi.ts`: read optional availability flags for mixed-version compatibility.
- `tests/report-live.test.tsx`: cover deleted work in report review.

### API

No API changes in this repository. Consumes optional report availability flags from the user API.

### Database

No migration required

### Permissions and scope

Existing backend permission checks for moderation and existing signed-in WebSocket ticket validation still apply.

### Frontend

The Reports list and detail dialog show an unavailable-work state and omit the preview link when the target has been removed. Existing report review remains available.

### Verification

- [passed] `npm test` (566 checks)
- [passed] `npm run build` with production API URLs
- [passed] Public Cloudflare HTML and release bundle verified (200).
- [passed] Production browser Network and console diagnostic repeated twice across 28 visits each, with 19 successful WebSocket handshakes per run. The initial post-release run recorded intermittent CORS failures. They did not recur in the diagnostic pass.
- [passed] Post-release CloudWatch check for the original connection-limit and event-loop errors.

### Deployment

Cloudflare Worker version `3943503c-e76b-41e0-95da-664e13f7f4c4` is live. Direct deployment followed GitHub Actions run 46486799483, which ended before executing job steps.

### Git

- Branch: `main`
- Commit: `5eb2cc0`
- Push: successful

### Notes

The browser audit covered sign-in and read flows. It did not exercise account creation, uploads, deletion or sustained concurrent traffic.

## INKFIG-VIDEO-REVIEW-001 - Local integrated video preview

- Request: Review video uploads in the current InkFig views and workflow.
- Changes: Reused Share your work, home feed, and artwork details with local video fixtures, poster selection, and hover playback.
- Repositories: inkfig-user-FE. Fixture server lives outside the repository.
- Files: UploadWorkPage, works API types, feed media, artwork page and modal, local dev authentication and proxy.
- API: Local fixture adapter for upload, category, feed, and details. Production API unchanged at this checkpoint.
- Database: No migration required.
- Permissions and scope: Synthetic review session requires Vite development mode and the video-review mode.
- Frontend: Keeps existing routes, artwork details, and card layouts.
- Verification: Chrome published an MP4 from the existing form, found it in the home feed, observed muted hover playback, and verified paused details with a poster.
- Deployment: Localhost only.
- Git: Local worktree based on 814eee9. Unpushed pending owner review.
- Notes: Owner a7mad.ishaq, agent /root. Production video transcoding, R2, Voyage tagging, and semantic search remain separate integration work.

## INKFIG-VIDEO-REVIEW-002 - Test uploads with larger source files

- Request: Enable functional video file uploads for localhost review.
- Changes: Accept MP4 and WebM sources up to 100 MiB and 20 seconds. Compress files above 6 MiB with Mediabunny before local upload.
- Repositories: inkfig-user-FE.
- Files: UploadWorkPage, compressReviewVideo, npm manifests and Vite configuration.
- API: Existing local fixture upload endpoint.
- Database: No migration required.
- Permissions and scope: Local video-review mode only.
- Frontend: Existing upload form, thumbnail selection, feed and details.
- Verification: Chrome compressed and published a synthetic MP4 over 6 MiB, retained it after reload, and played it on demand. TypeScript passed.
- Deployment: Localhost only.
- Git: Local worktree, no commit or push.
- Notes: Production publishing, validation and indexing are outside this local checkpoint.

## INKFIG-VIDEO-REVIEW-003 - Local codec fallback

- Request: Fix browser conversion failures during localhost upload.
- Changes: Fall back to VP8/Opus WebM if H.264/AAC MP4 cannot be produced. Preserve the primary audio track when present.
- Repositories: inkfig-user-FE.
- Files: src/features/works/compressReviewVideo.ts.
- API: Local upload accepts both containers; no API change.
- Database: No migration required.
- Permissions and scope: Local video-review mode.
- Frontend: Existing upload flow retries with a different encoding format.
- Verification: TypeScript passed. Chrome with H.264 encoding disabled published an oversized synthetic MP4 as WebM.
- Deployment: Localhost only.
- Git: Local worktree. No commit or push.
- Notes: Browser decode support is still required. The user's original clip was not available for verification.

## INKFIG-VIDEO-REVIEW-004 - Local server compression fallback

- Request: Recover uploads when both browser encoders fail.
- Changes: Retry oversized clips on the localhost fixture server with FFmpeg and retain primary audio.
- Repositories: inkfig-user-FE. Local fixture server remains outside the repository.
- Files: UploadWorkPage.tsx and vite.config.ts.
- API: Local POST /api/videos/compress. No production endpoint.
- Database: No migration required.
- Permissions and scope: Local video-review mode and loopback server.
- Frontend: Keeps existing thumbnail and upload flow.
- Verification: Local endpoint returned HTTP 200 for an oversized audio clip. FFmpeg decoded the output audio track successfully.
- Deployment: Localhost only.
- Git: Local worktree. No commit or push.
- Notes: Production FFmpeg is not required by this preview change.

## Phone artwork, profile and exhibitions

- Request: Compact artwork details, single scrolling surface, less flash, responsive profile swipes and compact exhibitions.
- Changes: Phone-only artwork sizing and swipe dismissal, early themed background, reserved profile media sizing, responsive drag indicator, and content-sized exhibition listings with fixed controls.
- Repositories: Pulled all three. Frontend baseline 1badb42.
- Files: index.html, artwork modal, profile page and swipe hook, styles, mobile navigation tests and task handoff.
- API: Existing endpoints.
- Database: No migration required.
- Permissions and scope: Phone styles and gestures, with existing access checks.
- Frontend: One scrolling surface for exhibition artwork, smaller details and controls, filled active profile tabs, steady banners.
- Verification: Full frontend suite and production build, plus Edge artwork scroll and swipe fixtures at 280px, 390px, 568px and desktop.
- Deployment: Existing frontend workflow triggered by main publication.
- Git: fix/phone-artwork-profile-exhibitions. Publication status reported separately.
- Notes: Physical-device and Safari flash timing have not been measured.

## 2026-11-30 - Index localhost videos with Voyage

### Request

Use the same Voyage model and artwork tag catalog to index uploaded videos.

### Changes

- Local video review prepares a reduced MP4 for the existing Voyage multimodal adapter.
- Reuse the existing tag prototypes. Assign up to five tags above the 0.30 similarity cutoff and compute normalized shares.
- Save the embedding alongside local fixture media and use it for text-to-video search. The fixture retains the original playable video.
- Production publishing, database schema, and home feed ranking were left unchanged.

### Repositories

- `inkfig-main-system`: local CLI and app-level tag scoring.
- `inkfig-user-FE`: fixture upload and search adapter.

### Files

- `scripts/video-review-server.cjs`: indexes fixture uploads, persists vectors and tags and ranks video search results.
- `docs/VIDEO_REVIEW.md`: local enablement and credential configuration.

### API

- Local `POST /api/videos`: indexes a video before storing it when configured. Index failure returns 502.
- Local `GET /api/v1/local-preview/works/{id}/tags`: returns calculated video tags and shares.
- Local `GET /api/v1/works/search`: adds matching video embeddings to text-search results.

### Database

No migration required

### Permissions and scope

The fixture binds to loopback. The catalog is read in a read-only transaction. Voyage credentials stay server-side.

### Frontend

The existing video review upload, playback and details are reused. The workspace-only tag inspector displays the scores.

### Verification

- [passed] `node --check scripts/video-review-server.cjs`
- [passed] `npm run build`
- [passed] npm test (125 Node checks and 441 Vitest checks in the preview checkout).
- [passed] Real Voyage request for a public-domain test clip. Five catalog tags assigned with shares totaling 1.
- [passed] Edge loaded the indexed artwork and displayed the video tag table. A search for fruit and bread returned the clip with a cosine score of 0.404.

### Deployment

Local video review servers only. See `docs/VIDEO_REVIEW.md` in the frontend repo for environment settings.

### Git

- Branch: `main`
- Commit: `218d40c`
- Push: successful

### Notes

Production video upload and queued indexing still require a publishing integration.

## Exhibition artwork watermark

- Request: Show a subtle white InkFig logo at the bottom-left of opened exhibition artwork.
- Changes: Add a decorative media-frame overlay gated by exhibition membership and media availability.
- Repositories: All three pulled. Frontend baseline `2e805ff`.
- Files: Shared artwork media, artwork page and popup, scoped CSS, artwork-page assertions and task handoff.
- API: Existing exhibition membership fields.
- Database: No migration required.
- Permissions and scope: Existing visibility and authorization rules.
- Frontend: A translucent white brand logo with a contrast shadow and clearance above video controls.
- Verification: Frontend tests, production build, and phone and desktop browser fixtures.
- Deployment: Existing frontend workflow on main.
- Git: `feature/exhibition-watermark`. Publication status reported with the commit.
- Notes: The mark is a visual overlay on the opened card.


## 2026-11-30 - Publish the current InkFig builds

### Request

Push the Voyage video-preview work and deploy the current backend and frontend builds.

### Changes

- Published the current main backend and the latest frontend on GitHub main.
- The frontend release also includes the existing exhibition watermark commit.
- Kept the video review server and video indexing entry point scoped to the local preview.

### Repositories

- `inkfig-main-system`: AWS deployment.
- `inkfig-user-FE`: Cloudflare deployment.

### Files

- `AGENT_FEATURE_LOG.md`: record production verification.

### API

No API changes

### Database

No migration required

### Permissions and scope

The production release kept existing authentication and moderation rules.

### Frontend

The deployed frontend includes the exhibition artwork watermark and current GitHub main.

### Verification

- [passed] `npm run build` with production API URLs.
- [passed] Artwork page and mobile navigation tests (43 tests).
- [passed] Live HTML references `index-Dhv6dueZ.js`. Edge opened Home, artwork details, and exhibitions with no uncaught page errors.

### Deployment

Published Cloudflare Worker `inkfig-user-fe`, version `93d76efa-6398-4bea-b7f7-c9929b498a0a`. GitHub Actions stopped before any job step.

### Git

- Branch: `main`
- Commit: `31080b7`
- Push: successful

### Notes

Production still needs an authenticated video publishing flow connected to indexing.

## 2026-11-30 - Artwork card username descenders

### Request
Keep the bottoms of letters visible in artwork card usernames.

### Changes
Give username labels a 1.5 line height and symmetric block padding while preserving single-line ellipsis and the existing footer height.

### Repositories
inkfig-user-FE

### Files
src/styles.css

### API
No API changes.

### Database
No migration required.

### Permissions and scope
Presentation only.

### Frontend
Home card usernames and profile artwork identity overlays.

### Verification
566 frontend tests passed. Production build passed. Chrome confirmed the username box stays centered beside the avatar inside the footer and retains ellipsis.

### Deployment
Automatic workflow follows the main push. Live deployment must be verified separately.

### Git
Target: main. The commit and push are reported after publication.

### Notes
Parent revision c9a04ad. No change to card dimensions.


## 2026-11-30 - Publish and index videos in production

### Request

Push and deploy the video upload, playback, semantic search, and automatic tagging workflow.

### Changes

- Existing signed storage uploads accept MP4 and WebM plus a thumbnail.
- The backend validates clip duration and media, prepares a bounded Voyage input, and publishes the video with its embedding and catalog tag assignments in one database transaction.
- The feed and artwork details use a poster and a separate playable URL. Video tags remain internal.
- Existing image uploads and the user backend were left unchanged.

### Repositories

- `inkfig-main-system`: storage authorization, validation, indexing, feed and detail responses, and media cleanup.
- `inkfig-user-FE`: video selection, browser compression, thumbnails, publishing and playback.

### Files

- `src/features/works/UploadWorkPage.tsx`: live video upload and thumbnail controls.
- `src/features/works/worksApi.ts`: signed objects and publish retry.
- `src/i18n/resources.ts`: English and Arabic video upload copy.

### API

- `POST /api/v1/works/uploads`: video drafts can return a signed `poster_upload_url` in addition to the media upload URL.
- `POST /api/v1/works/{id}/publish`: validates and indexes authorized video drafts before publishing. Returns 422 for invalid media or 503 if indexing cannot complete.
- Feed, related, detail and search responses can include a `video_url` and use `image_url` for the poster.
- `DELETE /api/v1/works/{id}` and moderator deletion remove associated video and poster objects along with artwork rows.

### Database

- Migration: `20261130_022_allow_work_videos.sql`.
- Adds `video/mp4` and `video/webm` to the existing Supabase works bucket allowlist. No table or index changes. Roll back by disabling video uploads first and preserving existing objects.

### Permissions and scope

Upload and publish require backend-validated `works.upload` and ownership of the draft. Public reads continue to require published artwork from an active account. Owner and moderator deletion retain existing backend rules.

### Frontend

The existing upload page accepts up to 20 seconds, offers a frame or custom image thumbnail, and compresses larger sources in the browser. Artwork feed posters and click-to-play details use the existing responsive layouts and English and Arabic form copy.

### Verification

- [passed] `npm test` (125 Node checks and 441 Vitest checks).
- [passed] Production `npm run build` and deployed bundle verification.
- [passed] Live Edge upload and playback with a temporary clip. Supabase served the poster and video, Voyage assigned five tags with shares totaling 1, and a content-only query returned the work. Verified that cleanup removed the work and media.

### Deployment

Cloudflare Worker `inkfig-user-fe` version `7180f9a0-e713-402a-86a7-3a12ddfa39a2` is live. GitHub Actions run 46511554272 stopped before job steps, so Wrangler published the verified build directly.
The storage migration ran before the backend rollout.

### Git

- Branch: `main`
- Commit: `2a0fa22`
- Push: successful

### Notes

The production path uses the existing Supabase works bucket. Large source files depend on the browser encoder. The localhost fixture can use its optional FFmpeg fallback.

## 2026-11-30 - Video duration on artwork thumbnails

### Request
Show the actual video duration in MM:SS at the bottom-left of video thumbnails.

### Changes
Add a shared duration badge that reads browser video metadata when a card enters the viewport and releases the media immediately after reading it.

### Repositories
inkfig-user-FE

### Files
VideoDurationBadge.tsx, LazyImage.tsx, ProfilePage.tsx, and styles.css.

### API
Uses existing video URLs on feed and profile work records.

### Database
No migration required.

### Permissions and scope
Video cards in the feed and profile grids. Existing access rules apply.

### Frontend
Overlay uses white text on translucent black with rounded corners. It takes no space in the card layout.

### Verification
Chrome localhost showed 00:19 from real video metadata. All 566 frontend checks passed on rerun and the production build passed. The first run failed on the login prompt test.

### Deployment
Automatic pipeline follows publication.

### Git
Target: main. Parent: 3c96d12.

### Notes
A badge is omitted if duration metadata is unavailable.

## 2026-11-30 - Video card hover countdown

### Request
Count down while a video preview plays and reset when the pointer leaves. Add subtle emphasis.

### Changes
Use the preview's playback time for the countdown. Reset on pointer leave or playback error and scale the badge slightly while counting.

### Repositories
inkfig-user-FE

### Files
LazyImage.tsx, VideoDurationBadge.tsx, and styles.css.

### API
No API changes.

### Database
No migration required.

### Permissions and scope
Cards with existing hover playback. Reduced motion settings are respected.

### Frontend
The badge remains an overlay. Videos finish at 00:00 until the pointer leaves.

### Verification
Chrome verified 00:20 to 00:19 on hover, visible scaling, and restoration to 00:20 after leaving.

### Deployment
Automatic workflow follows the main push.

### Git
Target: main. Parent: e3b52c4.

### Notes
Countdown follows the video playhead, including pauses while buffering.

## 2026-11-30 - Video hover delay

### Request
Wait one second before starting a video preview.

### Changes
Schedule playback after 1,000 ms of continuous mouse hover and cancel the timer on pointer leave or cleanup.

### Repositories
inkfig-user-FE

### Files
src/features/feed/LazyImage.tsx

### API
No API changes.

### Database
No migration required.

### Permissions and scope
Existing desktop hover eligibility remains in effect.

### Frontend
The thumbnail and full duration remain visible during the delay. The countdown starts with playback.

### Verification
Chrome confirmed no immediate player, cancellation on quick exit, and player insertion after the delay.

### Deployment
Automatic workflow follows publication.

### Git
Target: main. Parent: 5de00dc.

### Notes
Browser buffering can add to the one-second delay.

## 2026-11-30 - Half-second video hover delay

- Request: Start video previews after half a second of continuous hover.
- Changes: Set the existing delay to 500 ms. Pointer exit still cancels the preview.
- Repositories: inkfig-user-FE.
- Files: src/features/feed/LazyImage.tsx.
- API: No change.
- Database: No migration required.
- Permissions and scope: Existing desktop video hover behavior.
- Frontend: Countdown still starts with playback.
- Verification: Production build passed.
- Deployment: Automatic workflow follows publication.
- Git: Target main, parent 73323c1.
- Notes: Buffering can add startup time.

## 2026-12-01 - Support direct R2 video uploads

- Request: Move new video storage to Cloudflare R2 while preserving existing behavior.
- Changes: Pass poster size and use raw PUT with the content type when the API requests it. Keep existing multipart upload for Supabase.
- Repositories: inkfig-user-FE, inkfig-main-system.
- Files: worksApi.ts and work-image-dimensions.test.ts.
- API: Supports optional upload_format response and poster_size request.
- Database: No migration required.
- Permissions and scope: Uses existing authenticated draft and publish flow.
- Frontend: Existing image uploads, hover playback and artwork details remain compatible.
- Verification: Automated raw transport and publish sequencing test.
- Deployment: Deploy this frontend before activating the R2 backend.
- Git: Target main, parent d70fcb4.
- Notes: The backend task INKFIG-R2-VIDEO-013 records activation and live verification.

## 2026-12-01 - Display rendered exhibition watermarks

- Request: Show the backend-rendered exhibition version with the InkFig logo and exhibition banner.
- Changes: Artwork requests from the gallery and submission views carry exhibition context. The existing overlay is skipped when the media already contains the watermark.
- Repositories: inkfig-user-FE and inkfig-main-system.
- Files: Exhibition artwork popup, submission page, shared artwork media and API helper, and coverage for exhibition navigation.
- API: Optional exhibition_id on artwork detail requests.
- Database: No migration required in this repository.
- Permissions and scope: Media selection and access remain backend-owned.
- Frontend: Legacy media keeps its existing fallback overlay during deployment.
- Verification: Node source tests, Vitest and Vite production build.
- Deployment: Compatible with the previous backend. Rendered media requires the new backend and worker.
- Git: feature/exhibition-media-watermarks, targeting main by fast-forward. Implementation commit includes this entry.
- Notes: Backend handoff INKFIG-EXHIBITION-MEDIA-014 tracks deployment and rollback.
## 2026-12-01 - Shared video card hover previews

- Request: Match the homepage video hover behavior throughout InkFig.
- Changes: Shared preview for feed, related, profile, liked, saved, exhibition, leaderboard, submission, and reported artwork thumbnails.
- Repositories: inkfig-user-FE and inkfig-main-system.
- Files: Shared preview, card consumers, and exhibition media contracts.
- API: Optional video_url for submissions and leaderboard entries.
- Database: No migration required.
- Permissions and scope: Existing artwork visibility and playback links.
- Frontend: 500 ms mouse hover, muted playback, animated countdown and reset on exit. Details still use manual playback.
- Verification: 568 frontend checks and build passed. Chrome verified delayed muted playback and duration reset on a profile card.
- Deployment: Normal release workflow; live behavior pending.
- Git: Target main, rebased onto b685c5b.
- Notes: The frontend can deploy before the backend. Exhibition cards show posters until video URLs are available.


## 2026-12-01 - Verify exhibition watermarks and R2 upload routing

### Request

Review watermark rendering and access logic, verify R2 video and thumbnail storage, build all repositories, and push fixes.

### Changes

- Preserve legacy artwork delivery and the existing detail overlay while R2 is disabled.
- Prefer a ready watermark in general views. A specific exhibition still uses its own approved derivative.
- Avoid scheduling work for inactive authors and return early when the worker has no R2 configuration.
- Require a thumbnail for R2 video drafts and return a clear validation error. The normal R2 path signs the video and thumbnail separately.
- Show a localized preparing status in artwork details while an approved derivative is pending.

### Repositories

- `inkfig-main-system`: delivery, worker and upload routing.
- `inkfig-user-FE`: watermark preparation UI.
- `inkfig-user-system`: built and verified without source changes.

### Files

- `src/features/works/ArtworkPageMedia.tsx` and callers: localized preparation status when private exhibition media is unavailable during rendering.
- `tests/artwork-page-media.test.tsx`: verify pending video does not create an invalid playback request.

### API

- `POST /api/v1/works/uploads`: requires `poster_size` for videos when R2 is active, returning 422 if missing. Upload permission and draft ownership rules remain backend-validated.

### Database

No migration required for these fixes. The existing watermark deployment still requires migration `20261201_023_exhibition_media.sql`.

### Permissions and scope

Only eligible approved exhibition media is signed for delivery. Pending derivatives stay private. The general feed can use a ready approved derivative from another exhibition while the newest exhibition is rendering.

### Frontend

Artwork details and popups show a status message in English and Arabic during preparation. The legacy overlay and controls remain available.

### Verification

- [passed] `npm test` (125 Node checks and 444 Vitest checks).
- [passed] `npm run build` with production API URLs.
- [passed] User API SAM build, 151 tests and mypy.
- [failed] Production R2 staging PUT returned AccessDenied with the saved token. The live video and poster still serve from Supabase.

### Deployment

Local builds only. R2 activation requires a token verified for object writes and cleanup in both buckets. Production watermark verification also needs migration 023 and the scheduled worker rollout.

### Git

- Branch: `main`
- Commit: `60abc9e`
- Push: successful

### Notes

Live private derivative delivery could not be verified while production R2 writes remain blocked.

## 2026-12-01 - Video thumbnails from frames only

- Request: Remove custom image selection for video thumbnails.
- Changes: Removed the custom image input and handler from the shared upload form. The frame slider still generates the poster.
- Repositories: inkfig-user-FE.
- Files: UploadWorkPage.tsx.
- API: No change.
- Database: No migration required.
- Permissions and scope: Video upload form.
- Frontend: The removal applies in English and Arabic.
- Verification: 17 targeted upload checks and production build passed.
- Deployment: Normal frontend pipeline follows push.
- Git: Target main. Parent 3be7917.
- Notes: Existing thumbnails remain accessible.

## 2026-12-01 - Search and profile bar in exhibition artwork dialogs

- Request: Show the artwork search and profile bar throughout Exhibitions.
- Changes: Gallery, leaderboard, My Submissions, and review use a shared native dialog with a dedicated header row. Personal submission styling follows the dialog portal.
- Repositories: inkfig-user-FE.
- Files: Exhibition artwork dialog and consumers, artwork viewer and submission styles, exhibition regression checks.
- API: No changes.
- Database: No migration required.
- Permissions and scope: Review artwork controls remain read-only.
- Frontend: Search and profile controls are inside the active dialog and above the scrollable viewer.
- Verification: 569 frontend checks and production build passed.
- Deployment: Normal frontend release flow.
- Git: Target main, parent 7dd28d6.
- Notes: Existing exhibition-specific media lookup and rating controls are preserved.

## 2026-12-01 - Hide the search and profile bar in exhibition artwork popups

- Request: Remove search and profile controls when opening any exhibition item.
- Changes: Removed the shared popup header and header spacing.
- Repositories: inkfig-user-FE.
- Files: ExhibitionArtworkDialog.tsx, artworkViewer.css, and exhibition tests.
- API: No changes.
- Database: No migration required.
- Permissions and scope: Exhibition artwork popups only.
- Frontend: Gallery, leaderboard, My Submissions and review use the full viewer area.
- Verification: 43 targeted exhibition checks and production build passed.
- Deployment: Standard frontend release flow.
- Git: Target main, parent 171adad.
- Notes: Standalone artwork pages retain their header.

## 2026-12-01 - Give homepage usernames the full footer text height

- Request: Fix clipped descenders in homepage artwork card usernames.
- Changes: Stretch the username box to its existing creator row and center the line inside it. Keep single-line ellipsis.
- Repositories: inkfig-user-FE.
- Files: src/styles.css.
- API: No changes.
- Database: No migration required.
- Permissions and scope: Homepage card typography only.
- Frontend: Existing avatar alignment and footer height are retained.
- Verification: Production build passed.
- Deployment: Standard frontend release flow.
- Git: Target main, parent 36b9ab4.
- Notes: The live stylesheet previously used a tight text overflow box even with the earlier line-height fix.


## 2026-12-01 - Deploy exhibition watermarks and backfill archives

### Request

Push and deploy the latest InkFig release and apply each past exhibition's watermark to its approved works.

### Changes

- Released exhibition-specific artwork watermark delivery and rendered 15 existing approved works across three exhibitions, including six works across two past exhibitions.
- Kept the original media objects intact. The worker stores derivatives in private R2.

### Repositories

- `inkfig-main-system`: production migration, API and scheduled rendering worker.
- `inkfig-user-FE`: production artwork viewer and exhibition release.

### Files

- `AGENT_FEATURE_LOG.md`: record the frontend release and production browser checks.

### API

- `GET /api/v1/exhibitions/{id}/works`: the exhibition gallery serves short-lived signed URLs for approved derivatives once the exhibition starts.
- Artwork details select the requested exhibition's eligible derivative in exhibition context and the newest eligible ready derivative in general context.

### Database

- Migration: `20261201_023_exhibition_media.sql` applied before backend deployment.
- The migration adds derivative tracking and enables RLS. The worker backfilled existing eligible approved submissions. Rolling back the application can retain the table and the original artwork media.

### Permissions and scope

- The backend checks approval, participation blocks and event start before serving a signed derivative. Unsigned R2 requests were verified to reject access.

### Frontend

- The live exhibition gallery and artwork popup open the exhibition-specific signed image without drawing a duplicate watermark.

### Verification

- [passed] npm frontend tests and Vitest, 569 checks total.
- [passed] Vite production build and live bundle check.
- [passed] Live browser checks of both archived galleries and their artwork popups.
- [not run] Historical video watermark delivery — the backfilled set contained only images.

### Deployment

- Main API and worker deployed through change set `inkfig-watermark-50bec17`. EventBridge invokes the worker every minute.
- Cloudflare frontend deployed as version `0252482e-7b55-49c0-a672-b83bd642480e`.

### Git

- Branch: `main`
- Commit: `8b2c2e6`
- Push: successful for the deployed source.

### Notes

The user backend's production app code already matched the latest source. Its newer commits contained documentation only.

## 2026-12-01 - Preserve watermarked artwork card proportions

### Request

Keep watermarked works the same size as their originals and remove the exhibition-name badge shown on artwork-card hover.

### Changes

- Preserve original image dimensions and dominant color when the API selects a signed watermark.
- Use the signed derivative as the media URL and omit unwatermarked responsive source URLs.
- Remove the exhibition-name overlay on feed, search, related and profile cards. Keep existing artwork type tags, exhibition links in details and gallery voting controls.
- All 15 live copies already match the originals' pixel dimensions, so this fix reuses them.

### Repositories

- `inkfig-main-system`: preserves geometry in signed artwork responses.
- `inkfig-user-FE`: removes the card hover overlay.

### Files

- `src/features/feed/PostCard.tsx`, `src/features/profile/ProfilePage.tsx` and `src/styles.css`: remove the card overlay and its styles.
- `src/features/works/WorkExhibitionBadge.tsx`: keep the details-only component.

### API

Artwork feed, detail, profile, search and related responses retain existing media width, height and color for signed copies. The original URL and variants stay out of the watermarked media payload.

### Database

No migration required

### Permissions and scope

Existing backend checks for watermark eligibility and signed access still apply. No changes to roles or access.

### Frontend

Home and profile cards use the original artwork proportions with the exhibition-name hover badge removed. Artwork details still link to exhibitions.

### Verification

- [passed] npm test — 125 Node and 442 Vitest checks.
- [passed] npm run build.

### Deployment

Deploy the main AWS API and the Cloudflare frontend. Existing derivatives and database schema are compatible.

### Git

- Branch: `main`
- Commit: this entry accompanies the source fix.
- Push: target `origin/main`.

### Notes

The feed had treated media with absent dimensions as square, changing how the same image was displayed.

## 2026-12-02 - Autoplay opened video artwork

- Request: Start video playback when an artwork card opens.
- Changes: Enable muted inline autoplay on interactive artwork players. Keep audio and pause controls available.
- Repositories: inkfig-user-FE.
- Files: ArtworkPageMedia.tsx, ArtworkMedia.tsx, artwork-page-media.test.tsx.
- API: No changes.
- Database: No migration required.
- Permissions and scope: Artwork details and interactive exhibition popups.
- Frontend: Read-only review previews retain their existing behavior.
- Verification: 68 targeted checks and production build passed.
- Deployment: Standard frontend release flow.
- Git: Target main, parent 24aaab7.
- Notes: The hover preview is unchanged.

## 2026-12-02 - Open videos with sound

- Request: Unmute video playback when the artwork opens.
- Changes: Opened interactive players request autoplay with audio enabled.
- Repositories: inkfig-user-FE.
- Files: ArtworkPageMedia.tsx, ArtworkMedia.tsx, and artwork-page-media.test.tsx.
- API: No changes.
- Database: No migration required.
- Permissions and scope: Interactive artwork players.
- Frontend: Hover previews remain muted. Native Play is available if autoplay is blocked.
- Verification: 27 targeted tests and production build passed.
- Deployment: Standard frontend release flow.
- Git: Target main, parent 3f91269.
- Notes: Browser autoplay policies still apply.

## 2026-12-02 - Artwork reactions and media navigation polish

- Request: Quicker unlike and unsave feedback, black unliked hearts in light theme, stable artwork navigation, video gap blur and neutral tag hover.
- Changes: Apply reaction changes optimistically in the exhibition popup and profile saves, preserve contextual media in reaction caches, reset scroll before paint, and reuse recent detail responses.
- Repositories: inkfig-user-FE and inkfig-main-system.
- Files: Artwork detail media, reaction cache and styles, exhibition popup, profile saves and layout tests.
- API: No contract changes.
- Database: No migration required.
- Permissions and scope: Existing reaction permissions and API calls retained.
- Frontend: Video gaps blur the poster and non-interactive tags use the default cursor.
- Verification: Frontend test suite and production build.
- Deployment: Standard frontend workflow. Watermark appearance updates on the backend worker.
- Git: fix/artwork-media-polish targeting main. Implementation commit includes this entry.
- Notes: A failed reaction restores its earlier value.

## 2026-12-02 - Film strip video trimming

- Request: Let users cut any segment up to 20 seconds from a longer selected video.
- Changes: Added a draggable film strip window, edge handles, editable times, bounded preview and an in-range cover pin. Export only the selected audio and video range before uploading.
- Repositories: inkfig-user-FE.
- Files: UploadWorkPage, VideoTrimEditor, videoTrim helpers and styles, Mediabunny converter, translations, and trim tests.
- API: Uses the existing upload and publish contract.
- Database: No migration required.
- Permissions and scope: Existing artwork upload permission and source size limits.
- Frontend: Longer clips open the editor. Short videos retain frame selection and existing upload behavior.
- Verification: Full suite passed on rerun; final production build passed. Chrome exported 17 seconds with AAC from a 38-second source. A 390 px viewport verified dragging a full selection without overflow and published a 19.93-second export with audio.
- Deployment: Standard frontend release flow.
- Git: Target main, parent 47b0f60.
- Notes: Browser encoding support is required. If frame or audio padding would exceed 20 seconds, the converter retries with a small adjustment at the end.

## 2026-12-02 - Allow larger local sources in the video trimmer

- Request: Let videos above 100 MiB enter the trim editor.
- Changes: Removed the browser source size check and updated both format messages. Final clip limits still apply.
- Repositories: inkfig-user-FE.
- Files: UploadWorkPage.tsx and i18n/resources.ts.
- API: No changes.
- Database: No migration required.
- Permissions and scope: The existing MP4 or WebM source selection and upload permissions.
- Frontend: Trimming and compression are local, and the selected output is uploaded.
- Verification: Chrome opened a 107,356,650-byte source and published a 1,005,319-byte cut locally. 16 targeted tests and the production build passed.
- Deployment: Standard frontend release flow.
- Git: Target main, parent 8ec5641.
- Notes: Export cap is 20 seconds and 6 MiB.

## 2026-12-02 - Clip artwork video blur to the gutters

- Request: Keep the video sharp, blur only the empty space around it, and slightly lighten the opened heart counter weight.
- Changes: Measure the contained video rectangle and cut it out of the poster blur layer. Use a semibold weight for the opened like control.
- Repositories: inkfig-user-FE. The existing smaller, lower-opacity watermark is already in inkfig-main-system at c1e535d.
- Files: Shared artwork media, viewer styles, and artwork media tests.
- API: No changes.
- Database: No migration required.
- Permissions and scope: Existing video playback and artwork reactions.
- Frontend: Wide and tall videos show blur only outside their fitted bounds. Full-fit videos omit the blur.
- Verification: Frontend suite and production build.
- Deployment: Standard frontend release. Production watermark refresh still requires the version 3 worker release.
- Git: fix/video-gap-blur targeting main. Implementation commit includes this entry.
- Notes: Image fitting, image blur, and playback controls retain their existing behavior.

## 2026-12-02 - Background video upload preview

- Request: Return home immediately while video preparation, transfer, and publishing run in the same tab. Show one temporary toast with real progress and retry.
- Changes: Added an app-level job, on-demand browser worker, and XHR byte progress. Retries retain the encoded clip and reuse the staged artwork ID after transfer. Author gallery and exhibition lists refresh on publication.
- Repositories: inkfig-user-FE.
- Files: AppProviders, video upload form/worker/manager/transport, gallery consumers, toast styles and translations, localhost fixture and focused retry test.
- API: Existing artwork draft, storage PUT, publish and submission APIs. The localhost fixture recognizes a retry key.
- Database: No migration required.
- Permissions and scope: Existing upload rights. Jobs cancel on logout/account change and are in memory.
- Frontend: One toast with preparation, processing, transfer and publishing states, then three seconds of success or a retry action.
- Verification: 573 frontend checks and production build passed. Chrome on localhost verified route changes, real progress events, a lost-response retry with one result, automatic feed refresh, and a 2,998 ms success toast.
- Deployment: Localhost only. Awaiting owner approval before pushing.
- Git: Local changes based on 1874a97. No push.
- Notes: Production signed storage and physical-device performance have not been verified. Refreshing or closing the tab ends the frontend job.

## 2026-12-03 - Apply selected Arabic language audit corrections

- Request: Implement the selected Arabic audit findings and correct self-deactivation wording in both languages.
- Changes: Updated reports, artwork and exhibition language, authentication and backup email, gallery counts, upload guidance, video duration and the footer brand.
- Repositories: inkfig-user-FE.
- Files: Translation resources, Arabic count formatter, affected frontend components, tests and task handoff.
- API: No changes.
- Database: No migration required.
- Permissions and scope: Copy and display formatting. Account transitions and authorization use existing behavior.
- Frontend: Arabic counts distinguish singular, dual and plural. Self-deactivation copy describes reactivation through sign-in.
- Verification: Production build, frontend suites and whitespace checked before publishing.
- Deployment: Standard GitHub Actions Cloudflare workflow on main. Live status tracked separately.
- Git: fix/arabic-audit-copy from afcbb54. This commit includes the entry and targets origin/main by fast-forward push.
- Notes: Handoff INKFIG-ARABIC-AUDIT-001. No manual deployment.

## 2026-12-03 - Fix rendered Arabic audit findings 35–37

- Request: Correct leaderboard score order, the artwork upload label, and Settings password headings.
- Changes: Arabic scores use localized digits and the word for “out of.” Upload uses Artwork file / ملف العمل. Settings distinguishes Change password from Reset password in both languages.
- Repositories: inkfig-user-FE.
- Files: Leaderboard, upload, Settings, translation resources, related tests and handoff.
- API: No changes.
- Database: No migration required.
- Permissions and scope: Frontend copy and score display.
- Frontend: Rating stars, file handling and password flows retain their existing behavior.
- Verification: Frontend suites, production build and whitespace checks gate publication.
- Deployment: Existing GitHub Actions Cloudflare workflow on main.
- Git: fix/arabic-rendered-audit from 6655448. This implementation commit targets origin/main.
- Notes: Handoff INKFIG-ARABIC-RENDERED-002. Production status is tracked separately.

## 2026-12-03 - Accept MOV video sources

- Request: Support iPhone MOV selection, trimming and publishing with browser conversion before upload.
- Changes: Recognize QuickTime MIME or the MOV extension. Always transcode recognized MOV sources, check primary codec decodability, enforce output limits, and show localized compatibility guidance when preview or conversion fails.
- Repositories: inkfig-user-FE.
- Files: Upload form, browser worker/conversion and upload manager, Arabic/English messages, regression checks and task handoff.
- API: Existing MP4/WebM artwork video upload.
- Database: No migration required.
- Permissions and scope: Existing video publishing permissions and storage paths.
- Frontend: MOV preview uses the existing trim and frame selector. Output is H.264/AAC MP4 or the existing VP8/Opus WebM fallback.
- Verification: Frontend suite and production build. Chrome converted a synthetic 20-second H.264 MOV and a trimmed segment to MP4 with audio.
- Deployment: Existing Cloudflare workflow on main.
- Git: feature/mov-video-upload, based on ea1b0a4. Implementation commit targets origin/main.
- Notes: HEVC success on a physical iPhone remains to be verified. INKFIG-MOV-UPLOAD-001.

## 2026-12-03 - Regular-weight artwork like count

- Request: Unbold the like button.
- Changes: Use regular-weight text in opened artwork pages and dialogs.
- Repositories: inkfig-user-FE.
- Files: Artwork page and viewer styles and layout assertion.
- API: No changes.
- Database: No migration required.
- Permissions and scope: Styling of opened artwork like controls.
- Frontend: Like count uses font weight 400.
- Verification: Frontend suite and production build.
- Deployment: Standard frontend release workflow.
- Git: fix/regular-like-count targets main.

## 2026-12-03 - Prepare video editor frames in a browser worker

- Request: Fix iPhone uploads that wait indefinitely for the native first frame.
- Changes: Mediabunny reads video metadata and generates the initial still, filmstrip, and selected cover. The native player remains available for explicit clip playback and as a fallback for unsupported worker environments.
- Repositories: inkfig-user-FE.
- Files: Upload form, trim editor, frame worker, translations, and regression test.
- API: Existing artwork upload API and conversion worker.
- Database: No migration required.
- Permissions and scope: Existing video publishing permissions and storage contract.
- Frontend: Preserve the 20-second and 6 MiB publish limits and creator-selected cover.
- Verification: 579 frontend checks and production build passed. Local Chrome used the original 218 MiB MOV with passive frame events suppressed. Initial frame, eight filmstrip frames, cover selection, native playback from 2 to 4 seconds, and Publish readiness passed.
- Deployment: Local HTTPS review only. No production upload was performed.
- Git: fix/iphone-video-preparation from 51784cc. Uncommitted and unpushed pending owner approval.
- Notes: Earlier prototype passed on the original iPhone. Handoff INKFIG-IPHONE-VIDEO-PREP-001.

## 2026-12-05 - Phone artwork and scrolling controls

- Request: Refine phone artwork buttons, exhibition navigation, expanded-image gestures, profile controls, and scroll interactions.
- Changes: Make opened like controls transparent, attach phone exhibition toolbars to the viewport, show the Exhibition back label, and isolate pinch and pan from card dismissal.
- Repositories: inkfig-user-FE.
- Files: Exhibition toolbar and label, artwork viewer and scroll lock, profile controls, styles, and exhibition regression coverage.
- API: No changes.
- Database: No migration required.
- Permissions and scope: Existing controls and phone behavior.
- Frontend: Selected posts show a filled grid. Post menus fit their cards. Touch scrolling avoids hover highlights in the requested lists, and recent searches suppress page panning.
- Verification: Mobile nested viewer regression, frontend test suite, and production build.
- Deployment: Standard frontend release workflow.
- Git: fix/mobile-artwork-controls targets main.
- Notes: Physical iPhone production verification follows deployment.

## 2026-12-05 - Phone profile menu and exhibition toolbar placement

- Request: Use four filled Posts squares, prevent top-row post menu clipping, and keep phone exhibition toolbars at the top of the page.
- Changes: Render the selected two-by-two grid, reserve space below an opened post menu, and let phone toolbars scroll in document flow.
- Repositories: inkfig-user-FE.
- Files: Profile, exhibition navbar, shared styles, and the toolbar regression check.
- API: No changes.
- Database: No migration required.
- Permissions and scope: Phone profile and exhibition layouts.
- Frontend: Desktop toolbar behavior is preserved.
- Verification: Frontend suite and production build.
- Deployment: Standard frontend release workflow.
- Git: fix/phone-profile-toolbar targets main.

## 2026-12-05 - Keep authentication drafts across language changes

- Request: Preserve entered sign-in, sign-up, and password reset fields when switching languages.
- Changes: Keep each auth form mounted across English and Arabic routes of the same form.
- Repositories: inkfig-user-FE.
- Files: App router and auth regressions.
- API: No changes.
- Database: No migration required.
- Permissions and scope: In-memory form state limited to the current auth page.
- Frontend: Labels and direction update while entered fields remain intact.
- Verification: Router regression tests, frontend suite, and production build.
- Deployment: Standard frontend release workflow.
- Git: fix/auth-language-drafts targets main.

## 2026-12-05 - Keep profile menu emails left-to-right

- Request: Display the student email address in its normal order in Arabic mode.
- Changes: Isolate the email text as left-to-right in the home and artwork profile menus.
- Repositories: inkfig-user-FE.
- Files: HomePage.tsx and ArtworkHeader.tsx.
- API: No changes.
- Database: No migration required.
- Permissions and scope: Signed-in profile menu display.
- Frontend: The surrounding Arabic menu retains its existing alignment.
- Verification: Frontend suite, production build and whitespace check.
- Deployment: Standard frontend release workflow.
- Git: fix/profile-email-direction targets main.

## 2026-12-05 - Improve homepage media readiness

### Request

Fix delayed card previews when scrolling and uneven wallpaper painting on the live homepage.

### Changes

- Home requests the next page up to 2,200 px ahead. Preview images in and near the viewport can start immediately, native lazy loading remains for farther cards, and only two receive high request priority. Video metadata waits for its poster. A 213,720-byte WebP wallpaper and its tint share a fixed viewport and the texture is shown once it decodes.

### Repositories

- `inkfig-user-FE`: home wallpaper and preview loading.
- `inkfig-main-system`: responsive watermarked still-image previews.

### Files

- `src/features/feed/` and `src/features/home/`: schedule and render home gallery media.
- `src/styles.css`, `src/assets/gallery-home-texture.webp`: stationary wallpaper and card presentation.
- `tests/`: cover scoped pagination, loading and wallpaper behavior.
- `docs/collaboration/tasks/INKFIG-FEED-MEDIA-20261205.md`: handoff and verification.

### API

No API changes

### Database

No migration required. The backend uses the existing media render-version field.

### Permissions and scope

The public feed keeps its existing eligibility checks. The backend signs previews only for eligible watermarked copies using the existing access rules.

### Frontend

The public homepage displays previews earlier and reveals the wallpaper after decoding. The fix retains virtual masonry, the existing artwork opening behavior, reduced-motion support, and the mobile clipping boundary.

### Verification

- [passed] `npm test` (584 checks)
- [passed] `npm run build` with production API URLs
- [passed] Playwright public-feed replay at 390 × 844. The next request started at scroll position 0 instead of 720 px on the same recorded first page. The wallpaper stayed hidden until ready and retained its position during scrolling.

### Deployment

Publish the frontend via the existing Cloudflare workflow. The smaller signed media previews arrive independently through the main backend. No environment changes.

### Git

- Branch: `main` (release target)
- Commit: `2fb44f0`
- Push: Pending at this checkpoint while preparing the release workflow.

### Notes

The browser audit used a public guest session. Deployment and production thumbnail generation require separate verification.

## 2026-12-05 - Fit reported artwork thumbnails within their frames

- Request: Show entire artwork thumbnails in the Reports table.
- Changes: Scale down and center artwork images inside the existing fixed frame.
- Repositories: inkfig-user-FE.
- Files: Reports thumbnail rules in styles.css.
- API: No changes.
- Database: No migration required.
- Permissions and scope: Reports table artwork thumbnail presentation.
- Frontend: Preserve avatar styling and table dimensions.
- Verification: Frontend suite, production build, and whitespace check.
- Deployment: Standard frontend release workflow.
- Git: fix/report-artwork-thumbnail targets main.

## 2026-12-05 - Play reported videos in the details popup

- Request: Let administrators play video posts from the Reports details popup.
- Changes: Show a native player with the existing cover and explicit playback controls when the work has a video URL.
- Repositories: inkfig-user-FE.
- Files: AdminReportsPage.tsx and report-live.test.tsx.
- API: Existing artwork detail video URL.
- Database: No migration required.
- Permissions and scope: Existing Reports access and artwork visibility checks.
- Frontend: Playback starts on demand inside the existing preview frame.
- Verification: Frontend suite and production build.
- Deployment: Standard frontend release workflow.
- Git: fix/report-video-playback targets main.

## 2026-12-05 - Recover and display artwork thumbnails across galleries

### Request

Investigate blank photo cards on the live site and correct shared artwork rendering.

### Changes

- Let downloaded feed previews paint without an opacity gate.
- Reuse a responsive thumbnail renderer across home, related works, profile and exhibition cards.
- Fall back once to the delivered artwork image, preserving any watermark, and show a localized failure state if both sources fail.

### Repositories

- `inkfig-user-FE`: artwork thumbnail display and recovery.

### Files

- `src/features/works/ArtworkThumbnail.tsx`: responsive source selection, recovery and feedback.
- `src/features/feed/LazyImage.tsx`, `src/features/profile/ProfilePage.tsx`, and `src/features/exhibitions/ExhibitionArtworkCard.tsx`: integrate the shared renderer.
- `src/styles.css` and `tests/`: native painting and verification.
- `docs/collaboration/tasks/INKFIG-ARTWORK-RENDER-20261205.md`: evidence and handoff.

### API

No API changes

### Database

No migration required

### Permissions and scope

The renderer uses the artwork URLs delivered under existing backend permissions. It retains the existing image interaction protection and signed watermark access.

### Frontend

Updated artwork image cards, including profile Posts, Likes and Saved. Full-size artwork viewing remains available through its existing route.

### Verification

- [passed] `npm test` (585 checks)
- [passed] `npm run build`
- [passed] Playwright desktop feed and simulated signed-in mobile profile fallback, including both-source failure.
- [passed] `git diff --check`

### Deployment

Publish the frontend using the existing Cloudflare release workflow. No backend or migration deployment is required.

### Git

- Branch: `main` (release target)
- Commit: `9eced4b`
- Push: Pending at the local checkpoint before publication.

### Notes

The measured live public load included feed and network delay. Browser recovery checks used controlled media failures and a simulated profile session.

## 2026-12-05 - Publish artwork thumbnail recovery directly to Cloudflare

### Request

Build and publish the frontend directly while bypassing GitHub Actions deployment.

### Changes

- Built production frontend assets locally and deployed them to the existing Cloudflare Worker.
- Verified normal public artwork rendering and recovery on the deployed frontend.

### Repositories

- `inkfig-user-FE`: frontend release and verification record.

### Files

- `docs/collaboration/tasks/INKFIG-ARTWORK-RENDER-20261205.md`: direct release notes.

### API

No API changes

### Database

No migration required

### Permissions and scope

Deployed to the existing Cloudflare account and Worker. Backend access controls continue to govern every artwork URL.

### Frontend

The home feed, related artwork, profile galleries and exhibition artwork cards use the deployed renderer.

### Verification

- [passed] `npm run build` with production API URLs
- [passed] `wrangler deploy` to `inkfig-user-fe`
- [passed] Live English, Arabic and exhibition routes delivered the new frontend bundle
- [passed] Playwright normal scroll and controlled failed-thumbnail recovery

### Deployment

Cloudflare Worker version `0a1d4ffe-d705-4a8e-a279-acb39906b1de` is live.

### Git

- Branch: `main` (implementation)
- Commit: `9eced4b`
- Push: successful

### Notes

Slow feed responses and image downloads can still produce temporary placeholders. The browser test did not use the project owner's signed-in session.

## 2026-12-05 - Rename the admin users heading

### Request

Use User Management in English and Arabic on the admin users page.

### Changes

Updated both values for the existing admin directory heading translation.

### Repositories

inkfig-user-FE

### Files

src/i18n/resources.ts

### API

No API changes.

### Database

No migration required.

### Permissions and scope

Heading text only.

### Frontend

The existing admin users heading uses the updated English and Arabic translations.

### Verification

Frontend tests and production build run locally before publication.

### Deployment

Standard Cloudflare workflow on main push.

### Git

Branch fix/admin-user-management-heading, targeting main. Commit and push recorded in Git history.

### Notes

Owner a7mad.ishaq. Session admin-user-management-heading.

## 2026-12-05 - Improve responsiveness across phones, tablets and desktops

### Request

Improve responsive behavior throughout InkFig and recover media requests that stall on some devices.

### Changes

- Keep three gallery columns at the tablet sidebar transition and add columns on wider screens.
- Make navigation scrollable at short desktop heights, and limit search panels to the viewport.
- Cap feed image requests for high-density displays and recover a visible stalled thumbnail with a bounded fallback.

### Repositories

- `inkfig-user-FE`: responsive gallery, navigation, search, and thumbnail handling.

### Files

- `src/features/feed/`: adaptive column geometry and responsive image sizing.
- `src/features/works/ArtworkThumbnail.tsx`: shared viewport-aware thumbnail recovery.
- `src/features/home/HomePage.tsx`, `src/styles.css`: responsive search and navigation.
- `tests/feed.test.tsx`: gallery geometry and image observer contract.
- `docs/collaboration/tasks/INKFIG-RESPONSIVE-20261205.md`: audit and deployment evidence.

### API

No API changes

### Database

No migration required

### Permissions and scope

Artwork URLs continue to come from the API under existing permissions. The layout applies in English and Arabic.

### Frontend

Mobile touch navigation, desktop navigation, search, and artwork grids respond to viewport geometry. Full-size artwork continues to use the original detail-view media.

### Verification

- [passed] `npm test` (585 checks)
- [passed] `npm run test:feed -- tests/feed.test.tsx tests/first-login-prompt.test.tsx` after final tuning
- [passed] `npm run build`
- [passed] Local and live Chromium Playwright viewport matrix, signed-in fixture route checks, and timed thumbnail fallback
- [passed] Live English, Arabic and exhibition pages served the new bundle

### Deployment

Published directly to the Cloudflare Worker, version `cfe6cf48-95f3-4830-b1ec-ecc9187aa531`. GitHub Actions was bypassed for deployment.

### Git

- Branch: `main` (release target)
- Commit: `8f94719`
- Push: Pending at the deployment checkpoint.

### Notes

The viewport audit used Chromium emulation. Some authenticated routes and controlled request failures used browser fixtures.

## 2026-12-05 — Exhibition editor watermark logo

- Request — Add a separate exhibition watermark logo to Create and Edit.
- Changes — Added a localized optional logo file control and existing-logo preview. The editor uses the signed logo upload flow.
- Repositories and files — inkfig-user-FE exhibitions editor, API and CSS. Companion backend in inkfig-main-system.
- API — Uses logo-uploads and completion endpoints and reads logo_url.
- Database — No frontend migration required. Backend migration 20261205_026 is required.
- Permissions and scope — The exhibition editor keeps its existing management controls. Backend enforces permission and file limits.
- Frontend — Accepts PNG and WebP up to 2 MiB.
- Verification — Production build passed. 125 Node tests and 460 Vitest tests passed.
- Deployment — Backend migration and API must be live for logo uploads. Frontend verification pending.
- Git — main, commit containing this entry. Push to origin/main through the project workflow.
- Notes — Existing exhibitions can keep their logo or upload a replacement.

## 2026-12-05 - Scope artwork suggestions to profile collections

### Request

Use the originating profile collection when opening artwork from a profile.

### Changes

Own-profile artwork uses the Posts, Likes or Saved collection that opened it. Other profiles use the profile owner's posts. Opening a suggestion preserves the collection.

### Repositories

inkfig-user-FE

### Files

ProfilePage.tsx, ArtworkPage.tsx, artworkNavigation.ts, useRelatedArtworks.ts, resources.ts and profile-artwork-suggestions.test.tsx.

### API

Reuse existing paginated user works, likes, saves and similarity endpoints.

### Database

No migration required.

### Permissions and scope

Likes and saves are requested for the signed-in viewer via existing authenticated endpoints. Public profile posts use existing visibility controls.

### Frontend

Keep the existing artwork layout. Exclude the opened work and retain homepage similarity suggestions.

### Verification

Frontend tests and production build before push.

### Deployment

Existing frontend workflow on main push.

### Git

fix/profile-artwork-suggestions targets main. Commit and push tracked in Git history.

### Notes

Owner a7mad.ishaq. Session profile-artwork-suggestions.


## 2026-12-05 - Revert all runtime changes pushed under the owner's account today

### Request

Revert the pushes under the owner's account for December 5, 2026, retaining teammate changes and published Git history.

### Changes

- Reverted the gallery, thumbnail renderer and device layout behavior introduced by 2fb44f0, 9eced4b and 8f94719.
- Restored the earlier homepage and authentication wallpapers, feed prefetch threshold, thumbnail rendering and previous feed column cap.

### Repositories

- `inkfig-user-FE`: restored the earlier web gallery behavior and wallpaper.
- `inkfig-main-system`: reverted small exhibition preview delivery and retained separate logo source changes.

### Files

- `src/features/feed/`, `src/features/home/`, and artwork card integrations: restored previous runtime behavior.
- `src/styles.css` and targeted tests: restored presentation and previous contracts.
- `docs/collaboration/tasks/INKFIG-ACCOUNT-REVERT-20261205.md`: push audit and rollback evidence.

### API

No API changes

### Database

No migration required. No data deletion was part of this rollback.

### Permissions and scope

The revert retains existing access rules. Changes authored by collaborators are outside the rollback scope.

### Frontend

Restored gallery and image behavior from before the account’s December 5 changes. Later teammate features remain in the branch.

### Verification

- [passed] `npm test` (590 checks)
- [passed] `npm run build` with production API URLs
- [passed] `git diff --check`

### Deployment

The verified local build is prepared for direct Cloudflare deployment.

### Git

- Branch: `main` (release target)
- Commit: `bbf196c`
- Push: Pending at the verification checkpoint.

### Notes

The original push events, commits, and feature-log entries remain historical evidence.

## 2026-12-05 - Preserve artwork proportions in profile cards

### Request

Fix the display of artwork cards in profiles while keeping the existing gallery design.

### Changes

- Reserve each profile card’s proportions from the existing media dimensions during image loading.
- Use the image’s natural aspect ratio after it loads and keep column sizing stable.
- Apply the same behavior across Posts, Saved, and Likes.

### Repositories

- `inkfig-user-FE`: profile card geometry.

### Files

- `src/features/profile/ProfilePage.tsx`: image dimensions and aspect-ratio fallback.
- `src/styles.css`: use actual dimensions when laying out profile columns.
- `docs/collaboration/tasks/INKFIG-PROFILE-CARD-PROPORTIONS-20261205.md`: verification and release record.

### API

No API changes

### Database

No migration required

### Permissions and scope

Existing backend permissions govern profile access and artwork availability.

### Frontend

The profile gallery retains the existing masonry layout, controls and image sources. This change is scoped to profile cards.

### Verification

- [passed] `npm test` (590 checks)
- [passed] `npm run build`
- [passed] Live Playwright checks for three image proportions and three tabs at desktop and mobile widths
- [passed] Production bundle and Cloudflare deployment checks

### Deployment

Published directly to Cloudflare Worker version `684cf865-d42e-48f0-99cf-c54d15145317`.

### Git

- Branch: `main` (release target)
- Commit: `b8faba8`
- Push: Pending at the deployment checkpoint.

### Notes

The signed-in browser checks used fixtures. The owner’s account session was outside this verification.

## 2026-12-05 - Enable playback when reviewing exhibition videos

- Request: Play video artwork in the Review submissions popup.
- Changes: Show native playback controls with the existing cover and manual start.
- Repositories: inkfig-user-FE.
- Files: ArtworkPageMedia.tsx and artwork-page-media.test.tsx.
- API: Existing video URL. No API changes.
- Database: No migration required.
- Permissions and scope: Keep review actions and artwork permissions as before.
- Frontend: Retain hover preview and normal opened artwork playback.
- Verification: Frontend tests, production build and diff check before publication.
- Deployment: Standard frontend release on main push.
- Git: fix/review-submission-video targets main.
- Notes: Owner a7mad.ishaq. Session review-submission-video.

## 2026-12-05 - Organize exhibition review popup details

- Request: Arrange the artwork information in the Review submissions popup.
- Changes: Group creator and date, then place submission status and notes before description and links. Apply consistent spacing and wrap long text.
- Repositories: inkfig-user-FE.
- Files: ExhibitionArtworkDialog.tsx, MyExhibitionSubmissionsPage.tsx, mySubmissionPopup.css and ArtworkDetailModal.tsx.
- API: No changes.
- Database: No migration required.
- Permissions and scope: Review presentation only.
- Frontend: Reuse submission detail styling and keep media playback and review actions.
- Verification: Frontend tests, production build and diff check.
- Deployment: Standard frontend workflow on main push.
- Git: fix/review-popup-details targets main.
- Notes: Owner a7mad.ishaq. Session review-popup-details.

## 2026-12-05 - Show clickable link labels in exhibition review

- Request: Display related link labels in the Review submissions popup and open clicked links in a new tab.
- Changes: Reuse the artwork link pill and external-link icon. Use a localized numbered label when the creator leaves it empty.
- Repositories: inkfig-user-FE.
- Files: ArtworkDetailModal.tsx, mySubmissionPopup.css and styles.css.
- API: No changes.
- Database: No migration required.
- Permissions and scope: Navigation only. Review interaction restrictions remain in place.
- Frontend: Hide raw URL text and provide visible keyboard focus.
- Verification: Frontend tests, production build and diff check.
- Deployment: Standard frontend workflow on main push.
- Git: fix/review-popup-link-labels targets main.
- Notes: Owner a7mad.ishaq. Session review-popup-link-labels.

## 2026-12-05 - Style the exhibition watermark logo picker

- Request: Match the logo picker to the banner upload in Create and Edit.
- Changes: Add a compact preview panel, a checkerboard for transparency, and localized Choose logo and Replace logo controls.
- Repositories: inkfig-user-FE.
- Files: ExhibitionsPage.tsx and exhibitionEditor.css.
- API: No changes.
- Database: No migration required.
- Permissions and scope: Exhibition editor logo picker only.
- Frontend: Show saved and newly selected logos and reuse the banner button styling.
- Verification: Production build passed. 125 Node tests and 466 Vitest tests passed.
- Deployment: Standard frontend workflow on main push. Live verification pending.
- Git: main, commit containing this entry. Push to origin/main.
- Notes: Existing file constraints and upload endpoint apply.

## 2026-12-05 - Replace the cover during video card hover playback

- Request: Hide all cover artwork behind active video previews throughout InkFig.
- Changes: Use the shared playback state to hide the thumbnail layers and fill unused preview space with black.
- Repositories: inkfig-user-FE.
- Files: styles.css and video-card-preview.test.tsx.
- API: No changes.
- Database: No migration required.
- Permissions and scope: Shared muted video card hover only.
- Frontend: Cover remains during loading and returns on exit or error. Keep original video proportions, timing and duration badge.
- Verification: Frontend suite, production build and diff check.
- Deployment: Standard frontend workflow on main push.
- Git: fix/video-hover-cover-layer targets main.
- Notes: Owner a7mad.ishaq. Session video-hover-cover-layer.

## 2026-12-05 - Cancel video hover loading on mouse exit

- Request: Stop ongoing preview loading immediately when leaving any video thumbnail.
- Changes: Pause the shared preview player, release its source, and reset its media load before removing it. Also release it when the card unmounts.
- Repositories: inkfig-user-FE.
- Files: VideoCardPreview.tsx and video-card-preview.test.tsx.
- API: No changes.
- Database: No migration required.
- Permissions and scope: Shared hover preview only.
- Frontend: Keep cover restoration, duration reset, muted playback and normal detail playback.
- Verification: Chromium with the updated component and a real R2 clip reported cancellation 3–6 ms after exit while loading and 1–2 ms after exit during playback. Disk cache was still usable.
- Deployment: Standard frontend workflow on main push.
- Git: fix/cancel-video-hover-download targets main.
- Notes: Owner a7mad.ishaq. Session cancel-video-hover-download. Browser timing is a measurement, not a guarantee for every network.

## 2026-12-06 - Restore exhibition watermark logo labels

- Request: Fix broken Arabic logo picker text and English file hint punctuation.
- Changes: Use the existing localization resources for the logo label, preview alternative text, choose and replace actions, and file hint.
- Repositories: inkfig-user-FE.
- Files: ExhibitionsPage.tsx and resources.ts.
- API: No changes.
- Database: No migration required.
- Permissions and scope: Exhibition editor text only.
- Frontend: Both English and Arabic labels use the existing translation provider.
- Verification: Build, frontend tests and diff check.
- Deployment: Existing frontend workflow on main push.
- Git: fix/exhibition-logo-labels targets main.
- Notes: Audit finding 17. Owner a7mad.ishaq.

## 2026-12-06 - Keep artwork cards visible on iPhone

- Request: Fix artwork cards disappearing after theme switches and Notifications interactions.
- Changes: Remove implicit card content skipping and its size fallback. Remove the now-redundant profile override.
- Repositories: inkfig-user-FE.
- Files: src/styles.css, tests/foundation.test.mjs, and the task handoff.
- API: No changes.
- Database: No migration required.
- Permissions and scope: Frontend artwork card CSS. No permission changes.
- Frontend: Preserve card spacing, virtualization, layout containment, and media loading.
- Verification: 126 foundation and 466 Vitest tests passed. TypeScript and production build passed. Chromium fixture scroll comparison showed equal median p95 frame intervals and peak mounted-card counts in desktop and phone-sized layouts. Physical iPhone candidate verification remains pending.
- Deployment: Local preview only pending device verification.
- Git: fix/iphone-feed-card-layout based on e0b9de4.
- Notes: Owner a7mad.ishaq. The physical-device production CSS toggle established the theme-switch trigger before implementation.

## 2026-12-07 - Polish desktop profile camera and suggestion save hover

- Request: Add a simple hover effect to the profile camera and keep suggested artwork save buttons circular.
- Changes: Add a warm tint and soft shadow to the camera badge. Exclude suggestion bookmarks from the artwork page's general rounded-square hover rule.
- Repositories and files: inkfig-user-FE, src/styles.css and src/features/works/artworkPage.css.
- API: No changes.
- Database: No migration required.
- Permissions and scope: Desktop hover presentation.
- Frontend: Existing camera menu and bookmark actions apply.
- Verification: Production build, 126 Node tests, 466 Vitest tests and diff check passed.
- Deployment: Standard frontend workflow on main push. Live verification pending.
- Git: main, commit containing this entry.
- Notes: Camera motion respects reduced-motion preference.

## 2026-12-07 - Update the phone Settings header

- Request: Apply the approved mobile Settings heading and section tabs.
- Changes: Add the back arrow beside Settings and four icon-label tabs with active underline.
- Repositories and files: inkfig-user-FE, SettingsPage.tsx and styles.css.
- API: No changes.
- Database: No migration required.
- Permissions and scope: Settings header at widths up to 720px.
- Frontend: RTL-aware arrow, router back with home fallback, existing settings sections and forms.
- Verification: Production build, 126 Node tests, 466 Vitest tests and diff check passed.
- Deployment: Standard frontend workflow on main push. Live verification pending.
- Git: main, commit containing this entry.
- Notes: Back opens localized home when Settings is opened directly.

## 2026-12-07 - Remove retired work categories from the interface

- Request: Remove Audio, Games, Interactive and VR/AR across artwork pages.
- Changes: Remove home filters, upload choices, icons and translations. Filter retired types from network and cached catalogs used by upload, editing and exhibition leaderboards.
- Repositories and files: inkfig-user-FE work catalog, picker, presentation, cache, API, i18n and category tests. Companion inkfig-main-system migration.
- API: Existing catalog endpoint.
- Database: Backend migration 20261207_027 reclassifies affected works as Other.
- Permissions and scope: Category selection and presentation only.
- Frontend: Five remaining categories in the existing order.
- Verification: Production build, 126 Node tests, 466 Vitest tests and diff check passed.
- Deployment: Backend migration and API before frontend. Live verification pending.
- Git: main, commit containing this entry.
- Notes: Both languages use the revised catalog.

## 2026-12-07 - Download original from the profile post menu

- Request: Let profile owners download their original stored work, including artwork with exhibition watermarks.
- Changes: Add Download original, a loading label, and an inline retry message in the owner's Posts menu. Request a signed attachment URL on click and let the browser download directly from storage.
- Repositories and files: ProfilePage, works API client, translations, menu styles and profile tests. Main-system owns source resolution and authorization.
- API: GET /api/v1/works/{work_id}/original-download.
- Database: No migration required.
- Permissions and scope: Show the action for the signed-in owner's Posts. The backend verifies ownership independently.
- Frontend: English and Arabic labels. Existing menu styles and touch layout reused.
- Verification: 126 Node tests and 467 Vitest tests passed in the full run. The final focused profile suite passed all 5 tests, including the added visitor check. Production build and diff check passed.
- Deployment: Main backend before frontend. Live download verification pending.
- Git: main. Task INKFIG-ORIGINAL-DOWNLOAD-001.
- Notes: Existing published display media remains available under its existing rules.

### 2026-12-07 deployment checkpoint

The backend is live and rejects anonymous requests. Frontend source `cf8449a` was pushed and the production build passed. GitHub deployment run `47915635873` failed. Direct Worker upload requires scoped Cloudflare authorization. Production still serves the prior frontend bundle.

## 2026-12-07 - Profile pictures in User Management

- Request: Show profile pictures in the admin user directory.
- Changes: Read the existing avatar path within the paginated admin query. Return its public URL and render it with the existing avatar component and initial fallback.
- Repositories: inkfig-user-system and inkfig-user-FE.
- Files: Administration DTO, repository, route, pagination test, admin page, frontend API type and card styles. See task INKFIG-ADMIN-AVATARS-001.
- API: Optional nullable avatar_url on the existing managed-user response.
- Database: No migration required.
- Permissions and scope: Existing admin authorization and listing filters remain in effect.
- Frontend: Preserve the existing avatar slot and row layout.
- Verification: Backend pagination coverage includes a stored avatar and missing avatars. Full checks run before publication.
- Deployment: Identity API first, then frontend. The frontend handles older API responses without avatar_url.
- Git: fix/admin-user-avatars targets main in both repositories.
- Notes: Owner a7mad.ishaq.

## 2026-12-07 - Fix phone exhibition controls and clarify editor validation

- Request: Hide the phone work-type scrollbar, fix Edit and Delete taps, clip popup media and improve logo and date validation.
- Changes: Keep horizontal swiping, preserve admin menu taps through touch blur, clip exhibition artwork at the rounded popup, and show localized editor errors beside Save.
- Repositories and files: inkfig-user-FE exhibition toolbar, page, editor CSS, API, shared CSS, translations and exhibition tests.
- API: Uses a signed creation-logo upload and includes its path in the create request.
- Database: No migration required.
- Permissions and scope: Existing admin permissions. Only new exhibitions require logos.
- Frontend: Phone menu, popup and scrollbar styles are scoped. Editor validation applies on all devices.
- Verification: Production build, full frontend suite and focused exhibition regression tests passed.
- Deployment: Backend before frontend. Live verification pending.
- Git: main, commit containing this entry.
- Notes: Existing exhibition dates and logos are preserved.

## 2026-12-07 - Keep Home selected after reload

- Request: Keep the Home button highlighted when refreshing the home page.
- Changes: Match the exact localized Home URL with or without a trailing slash in desktop and mobile navigation.
- Repositories and files: inkfig-user-FE navigation components and direct-load regression tests.
- API: No changes.
- Database: No migration required.
- Permissions and scope: Home navigation presentation.
- Frontend: Preserve the existing Home click action and expose the current page to assistive technology.
- Verification: Production build, 126 Node tests, 474 Vitest tests and diff check passed.
- Deployment: Standard frontend workflow on main push. Live verification pending.
- Git: main, commit containing this entry.

## 2026-12-07 - Restyle mobile exhibition leaderboard cards

- Request: Match the mobile thumbnail and details arrangement to the supplied reference and show vote counts.
- Changes: Portrait thumbnail beside stacked title, creator, category, rating and vote count. Direction-aware chevron.
- Repositories: inkfig-user-FE.
- Files: ExhibitionLeaderboardPage.tsx and exhibitionLeaderboard.css. See INKFIG-MOBILE-LEADERBOARD-CARD-001.
- API: No changes.
- Database: No migration required.
- Permissions and scope: Mobile leaderboard card presentation only.
- Frontend: Existing ranking, paging and artwork opening remain in effect.
- Verification: 600 automated tests, production build, Chromium layout and pagination fixture checks passed.
- Deployment: Existing frontend workflow on main.
- Git: fix/mobile-leaderboard-card targets main.
- Notes: Owner a7mad.ishaq.

## 2026-12-08 - Fit portrait artwork and organize opened post actions

- Request: Keep portrait artwork uncropped and place Edit and Delete in the opened card's three-dot menu with Download original and Assign visible.
- Changes: Bound portrait scale by frame width and height. Reuse the profile download action and existing assignment flow. Retain owner permissions and refresh submission lists after deletion.
- Repositories and files: inkfig-user-FE shared artwork media, opened page and popup owner controls, profile download and associated tests.
- API: Existing signed original-download, work deletion and exhibition assignment endpoints.
- Database: No migration required.
- Permissions and scope: Owner controls only on interactive views. Existing read-only review behavior applies.
- Frontend: Portrait fitting applies with or without an exhibition. Existing video, square and landscape sizing applies.
- Verification: Production build, 126 Node tests, 475 Vitest tests and diff check passed.
- Deployment: Standard frontend workflow on main push. Live verification pending.
- Git: main, commit containing this entry.

## 2026-12-08 - Simplify exhibition tags and move the opened artwork menu

- Request: Remove the separate year from all artwork exhibition tags and place the owner menu in the top-right corner with outside dismissal.
- Changes: Show exhibition titles without the appended year. Pin the owner menu to the top edge of opened artwork and dismiss it on outside gestures or Escape.
- Repositories and files: inkfig-user-FE opened artwork page, popup, owner controls, exhibition badge and tests.
- API: No changes.
- Database: No migration required.
- Permissions and scope: Existing artwork owner controls and exhibition membership links.
- Frontend: Keep existing ratings and the exhibition title as entered.
- Verification: Production build, 126 Node tests, 475 Vitest tests and diff check passed.
- Deployment: Standard frontend workflow on main push. Live verification pending.
- Git: main, commit containing this entry.

## 2026-12-08 - Refine opened artwork actions and exhibition ratings

- Request: Put Download and Assign side by side, move and animate the owner menu, and display rating scores inside exhibition tags.
- Changes: Group compact owner actions, animate menu opening and dismissal, and place the score or dash inside each wrapping tag in its own color.
- Repositories and files: inkfig-user-FE opened artwork owner controls, exhibition badges, styles and tests.
- API: No changes.
- Database: No migration required.
- Permissions and scope: Existing owner permissions and artwork exhibition tags.
- Frontend: Rating tags omit vote counts. Standalone rating summaries retain them.
- Verification: Production build, 126 Node tests, 475 Vitest tests and diff check passed.
- Deployment: Standard frontend workflow on main push. Live verification pending.
- Git: main, commit containing this entry.

## 2026-12-08 - Apply approved artwork action colors and tag alignment

- Request: Apply the approved sage and gold button fills, place the date under the title, move administrator deletion into the menu, and align colored exhibition tags.
- Changes: Use theme-specific sage and gold fills without changing button dimensions. Align work type and exhibition badges in a wrapping row. Keep the administrator confirmation behind the existing permission.
- Repositories and files: inkfig-user-FE artwork detail page and modal, owner actions, styles and artwork tests.
- API: No changes.
- Database: No migration required.
- Permissions and scope: Existing administrator deletion permission and confirmation. Regular owner and visitor actions are unchanged.
- Frontend: Opened cards and their shared exhibition badges.
- Verification: Production build, 126 Node tests, 476 Vitest tests and diff check passed.
- Deployment: Standard frontend workflow on main push. Live verification pending.
- Git: main, commit containing this entry.

## 2026-12-08 - Align opened artwork actions and creator metadata

- Request: Lighten exhibition badges, match Download and Assign to Copy link and Share, and show the date below the creator.
- Changes: Use one grid for the two action rows, lighten gold badge fills in both themes, and distribute spare desktop height between detail sections.
- Repositories and files: inkfig-user-FE artwork page, detail popup, exhibition popup, shared styles and artwork tests.
- API: No changes.
- Database: No migration required.
- Permissions and scope: Existing sharing, download and exhibition assignment rules.
- Frontend: Date is grouped with the creator in opened cards.
- Verification: Production build, 126 Node tests, 476 Vitest tests with regular thread pool, diff check and Chromium alignment fixture at 240, 320, 420 and 560 px passed.
- Deployment: Standard frontend workflow on main push. Live verification pending.
- Git: main, commit containing this entry.


## 2026-12-08 - Apply the approved exhibition leaderboard score pill

### Request

Apply the approved pill design to show the Bayesian score on each leaderboard row.

### Changes

- Center the score pill on the physical top-left corner and outline regular rows.
- Preserve the existing leaderboard order, raw average, vote count, and gold, silver, and bronze rank styling.

### Repositories

- `inkfig-main-system`: exposes the numeric score used to rank entries.
- `inkfig-user-FE`: displays the pill and outlines regular rows.

### Files

- `src/features/exhibitions/ExhibitionLeaderboardPage.tsx`: leaderboard score implementation.
- `src/features/exhibitions/exhibitionLeaderboard.css`: leaderboard score implementation.
- `src/i18n/resources.ts`: leaderboard score implementation.
- `tests/exhibition-leaderboard.test.tsx`: regression coverage.
- `docs/collaboration/tasks/INKFIG-LEADERBOARD-SCORE-PILL-001.md`: release handoff.

### API

- `GET /api/v1/exhibitions/{exhibition_id}/leaderboard`: adds numeric `leaderboard_score` to each ranked entry. Existing fields and filters retain their meaning.

### Database

No migration required. The result comes from the existing ranking calculation.

### Permissions and scope

Existing backend eligibility and authorization checks still govern leaderboard entries and votes.

### Frontend

The pill shows a star and a score to two decimal places. Its accessible label is localized. Older API responses display the original row without a score pill.

### Verification

- [passed] `npm test` — 126 Node tests and 476 Vitest tests.
- [passed] `npm run build`.
- [passed] Local browser checks at 1440, 390, and 320 px, including Arabic.
- [passed] `git diff --check`.

### Deployment

Release the main API before the web frontend. No migration or configuration change is required.

### Git

- Branch: `feature/leaderboard-score-badge`
- Commit: the commit containing this entry.
- Push: feature branch publication. Production release pending.

### Notes

Display rounding does not affect the rank.


## 2026-12-08 - Include the approved categories in the frontend release

### Request

Deploy the latest frontend and backend changes and apply pending migrations.

### Changes

- Include Photography and AI Art in the shared frontend catalog using the approved order.
- Use the catalog order for fresh and cached reference data. Update the upload picker skeleton and invalidate the previous reference cache.
- Retain the separately approved leaderboard score pill in the same frontend release.

### Repositories

- `inkfig-user-FE`: categories, translations, upload picker, cache, and regression tests.
- `inkfig-main-system`: API ordering, category migrations, and leaderboard scores.
- `inkfig-user-system`: management avatar response.

### Files

- `src/features/works/workCategories.ts`, `WorkTypePicker.tsx`, `worksApi.ts`, and `workTypesCache.ts`: use the approved category names and order.
- `src/i18n/resources.ts`: adds both labels in Arabic and English.
- `tests/`: updates the catalog, skeleton, and cache expectations.

### API

The frontend uses the existing `GET /api/v1/works/types` response and the new `leaderboard_score` on leaderboard entries.

### Database

Main migrations `20261207_027_remove_retired_work_types.sql` and `20261208_028_add_photography_and_ai_art.sql` are prerequisites for this release. No migration required in the frontend repository.

### Permissions and scope

Existing public category and leaderboard reads and backend upload permissions apply.

### Frontend

Photography, Digital Art, Hand Art, AI Art, Video, Animation, and Other appear in the approved order. The leaderboard pill shows the score in the top-left corner.

### Verification

- [passed] `npm test` — 126 Node tests and 476 Vitest tests.
- [passed] `npm run build`.
- [passed] `git diff --check`.

### Deployment

Release the frontend after the main and user APIs and the main migrations.

### Git

- Branch: `feature/leaderboard-score-badge`, for release to main.
- Commit: the commit containing this entry.
- Push: production publication uses the approved synced revision.

### Notes

The backend companion handoff documents the approved category order and rollout.


### 2026-12-08 production checkpoint

Both backend APIs and the scheduled media worker were deployed before the frontend. Main database migrations 027 and 028 were applied and their ledger entries verified. After a concurrent frontend update landed on main, merged the latest artwork layout into runtime source `ed60686` and re-ran the full frontend suite and production build.

Published directly on Cloudflare as Worker version `f04366b6-2656-4fa1-b0c9-6711051a4725`. The public site served `/assets/index-HxPzL6Gq.js`, which includes the leaderboard score pill and both new categories. GitHub's previous production workflow failed before building. The existing Cloudflare version history retains the rollback versions.

## 2026-12-08 - Refine artwork action and exhibition tag colors

- Request: Apply the approved greener Download button, warmer gold Assign button, and subtle gold exhibition tags.
- Changes: Remove native borders and shadows from the two owner buttons and restore surface-tinted exhibition tags.
- Repositories and files: inkfig-user-FE artworkViewer.css and openedArtworkOwnerActions.css.
- API: No changes.
- Database: No migration required.
- Permissions and scope: CSS only for the owner button pair and artwork exhibition tags.
- Frontend: Preserve action grid sizes, labels, focus indicators and card spacing.
- Verification: Production build, 126 Node tests, 476 Vitest tests with regular threads and extended test timeout, and Chromium checks for both themes at four widths passed.
- Deployment: Standard frontend workflow on main push. Live verification pending.
- Git: main, commit containing this entry.


## 2026-12-08 - Use the Bayesian score in web exhibition rating displays

### Request

Replace displayed raw averages with Bayesian scores across the web app. Label the leaderboard column Rating and retain the corner score pill. The user narrowed the change to web.

### Changes

- Use one backend Bayesian calculation for the leaderboard and exhibition rating summaries.
- Show the Bayesian score in the leaderboard stars and rating column, gallery summaries, artwork popup summaries, and artwork exhibition tags. Refresh matching cached summaries after rating changes.
- Keep real vote counts and personal votes. Unrated artworks continue to show the existing unrated state.

### Repositories

- `inkfig-main-system`: shared rating expression and additive response field for the web release.
- `inkfig-user-FE`: rating displays and cache reconciliation.

### Files

- `src/features/exhibitions/ExhibitionLeaderboardPage.tsx`: rating score implementation.
- `src/features/exhibitions/RatingSummary.tsx`: rating score implementation.
- `src/features/exhibitions/exhibitionRatingTypes.ts`: rating score implementation.
- `src/features/exhibitions/updateRatingCaches.ts`: rating score implementation.
- `src/features/works/WorkExhibitionBadge.tsx`: rating score implementation.
- `tests/exhibition-artwork-popup.test.tsx`: regression coverage.
- `tests/exhibition-leaderboard.test.tsx`: regression coverage.
- `tests/exhibition-ratings.test.tsx`: regression coverage.
- `tests/work-exhibition-badge.test.tsx`: regression coverage.

### API

- `GET /api/v1/exhibitions/{exhibition_id}/submissions`: public gallery rating summaries include `leaderboard_score`.
- `GET /api/v1/exhibitions/{exhibition_id}/works/{work_id}/rating`, `PUT`, and `DELETE`: returned rating state includes the Bayesian score or null for no eligible votes.
- Work responses containing exhibition rating summaries include the same score. The raw `average` field remains for existing clients. Leaderboard scores and ordering retain their existing semantics.

### Database

No migration required. The score is calculated from the existing eligible votes.

### Permissions and scope

Existing backend artwork and exhibition visibility, rating permissions, and eligible-vote checks remain in effect.

### Frontend

In English and Arabic, the leaderboard uses the existing star layout and shows the score to two decimal places. The corner pill remains. Web gallery and artwork rating summaries use the same score.

### Verification

- [passed] `npm test` — 126 Node tests and 476 Vitest tests.
- [passed] `npm run build`.
- [passed] `git diff --check`.

### Deployment

Release the main API before the web frontend. No migration or environment change is required.

### Git

- Branch: `feature/web-bayesian-ratings`
- Commit: the commit containing this entry.
- Push: feature branch publication. Production release pending.

### Notes

The Flutter source was left unchanged, as requested.


### 2026-12-08 production checkpoint

The owner authorized the web deployment. The integrated frontend runtime revision b04d8cb was deployed on Cloudflare after the main API passed production checks. Worker version 960cb0a1-a16f-40c0-9131-c0fa1a231b0d serves /assets/index-Bm6o-aFD.js. The release includes the concurrent artwork color update and passed the full web test suite and production build. The Rating column and the corner pill show matching Bayesian scores in English and Arabic. No Flutter changes or migrations were required.

## 2026-12-08 - Restore live notification toasts

- Request: Restore the temporary bottom-left notification toast for incoming likes and other live notifications.
- Changes: Reuse the WebSocket signal and existing toast styles. Fetch up to five recent notifications per debounced refresh, suppress previously seen items, and dismiss after six seconds.
- Repositories: inkfig-user-FE.
- Files: LiveNotificationToasts, AppSidebar, notification API client, and tests. See INKFIG-LIVE-TOASTS-001.
- API: Existing notification listing with a smaller limit for toasts. Inbox paging unchanged.
- Database: No migration required.
- Permissions and scope: Signed-in active routes. Existing inbox authorization applies.
- Frontend: Same in-app toast styling and notification destinations.
- Verification: Automated toast regression, full frontend tests and production build.
- Deployment: Existing frontend workflow on main.
- Git: fix/live-notification-toasts targets main.
- Notes: Owner a7mad.ishaq.

## 2026-12-08 - Fix Arabic artwork details and disclose long content

- Request: Move the owner menu to the correct side in Arabic, use Western digits for exhibition scores, and reveal overflow tags and descriptions on demand.
- Changes: Anchor the menu within the details panel. Render tag scores with Western digits. Collapse tags to two measured rows and descriptions to three measured lines with independent Show more and Show less controls.
- Repositories and files: inkfig-user-FE artwork viewers, ArtworkDisclosure, badge, menu styles, translations and tests.
- API: No changes.
- Database: No migration required.
- Permissions and scope: Existing owner and moderator permissions. Hidden tag links cannot receive focus until expanded.
- Frontend: Responsive overflow is measured when the content or width changes.
- Verification: Production build, 126 Node tests, 479 Vitest tests and diff check passed. Vitest rerun used regular worker threads.
- Deployment: Standard frontend workflow on main push. Live verification pending.
- Git: main, commit containing this entry.

## 2026-12-08 - Clarify declined exhibition delete notifications

- Request: Show who rejected the exhibition delete request, then artwork title, exhibition and reason.
- Changes: Localized the message and rendered labeled fields in the panel and live toast.
- Repositories: inkfig-user-FE.
- Files: Notification component, sidebar, toast, translations and styles.
- API: Existing notification fields and event type.
- Database: No migration required.
- Permissions and scope: Declined exhibition removal notifications only.
- Frontend: English and Arabic.
- Verification: 603 frontend tests and production build passed.
- Deployment: Existing frontend workflow on main.
- Git: fix/exhibition-delete-notification.
- Notes: INKFIG-EXHIBITION-DELETE-NOTIFICATION-001.

## 2026-12-08 - Refine artwork actions, related links and notification previews

- Request: Polish opened artwork controls and show expandable previews for wrapped links and long notifications.
- Changes: Added pointer cursors, kept the actions menu inside the details edge, and kept the administrator delete label on one line. Related links now use blue icons and share a faded Show more control with notification previews.
- Repositories: inkfig-user-FE.
- API and database: No changes.
- Verification: Production build, 126 Node tests, 481 Vitest tests across two runs, and diff check passed. The video preview test passed independently after its worker failed to start in the full run.
- Deployment: Standard frontend workflow on main push. Live verification pending.
- Git: main, commit containing this entry, pushed directly to origin/main per the project workflow.

## 2026-12-08 - Unify web artwork details

### Request

Make every opened artwork view follow the regular artwork page's visual style and loading behavior while preserving the details and actions each view needs.

### Changes

- Shared the media frame, artist and upload date, artwork type, exhibition badges, description and link disclosures across the regular page, exhibition and leaderboard popups, submission previews and artwork reports.
- Exhibition and leaderboard previews load related artwork on expansion and append additional pages using the existing cursor. Submission previews show status and decision reasons. Artwork reports show moderation details alongside the shared artwork presentation.
- Kept existing voting, owner actions, submission workflows, report actions, and regular artwork feed behavior.

### Repositories

- `inkfig-user-FE` (web viewer, exhibition and report integration, and regression coverage).

### Files

- `src/features/works/OpenedArtworkDetails.tsx` and `src/features/works/OpenedArtworkMedia.tsx` share the regular presentation.
- `src/features/works/OpenedArtworkRelated.tsx` and `src/features/feed/useFeedSentinel.ts` support popup pagination.
- `src/features/home/ArtworkDetailModal.tsx`, `src/features/exhibitions/ExhibitionArtworkPopup.tsx`, and `src/features/admin/AdminReportsPage.tsx` integrate the shared views.
- `tests/exhibition-artwork-popup.test.tsx` and `tests/report-live.test.tsx` cover pagination and report preview behavior.

### API

No API changes. Public exhibition artwork previews now consume the existing related artwork endpoint.

### Database

No migration required.

### Permissions and scope

Existing backend permissions for artwork reading, exhibition voting, submission review, and report management apply. Review and report previews use manual media playback. Existing moderation and ownership checks remain authoritative.

### Frontend

Shared InkFig theme tokens, desktop and stacked mobile frames, and English and Arabic metadata. Related artwork handles loading, empty results, retry and cursor pagination. The existing artwork and exhibition routes are used.

### Verification

- [passed] npm test (126 Node and 482 Vitest tests)
- [passed] npm run build
- [passed] git diff --check
- [not run] Browser and physical-device visual checks.

### Deployment

Standard Cloudflare frontend release after integration on main. No configuration change or migration.

### Git

- Branch: feature/unified-artwork-details
- Commit: the commit containing this entry
- Push: feature branch checkpoint. Production release awaits explicit approval.

### Notes

See INKFIG-OPENED-ARTWORK-DETAILS-001.

## 2026-12-08 - Show pending request counts on exhibition cards

- Request: Show which exhibitions have pending requests with a red top-right badge.
- Changes: Map the existing shared counts by exhibition ID and render positive totals using the sidebar badge styling.
- Repositories: inkfig-user-FE.
- Files: ExhibitionsPage, ExhibitionCard, styles, translations and exhibition tests.
- API: Existing pending-count endpoint and realtime invalidation.
- Database: No migration required.
- Permissions and scope: Existing exhibition-management permission.
- Frontend: English and Arabic labels and physical top-right layout.
- Verification: Combined count, zero omission, existing realtime subscription, frontend tests and build.
- Deployment: Standard frontend workflow on main.
- Git: fix/exhibition-card-pending-badges.
- Notes: Task INKFIG-EXHIBITION-CARD-PENDING-001.

### 2026-12-08 - Mirror exhibition pending badges in Arabic

- Request: Top-right in English and top-left in Arabic.
- Changes: Use logical inline-end positioning for the exhibition card badge.
- Repositories and files: inkfig-user-FE, src/styles.css.
- API and database: No changes. No migration required.
- Permissions and scope: Existing management-only card badge.
- Verification: 608 frontend tests, production build, and Chromium corner geometry at 320 and 1440 px passed.
- Deployment and Git: Approved frontend main publication with 503c1ba. Task INKFIG-EXHIBITION-CARD-PENDING-001.

## 2026-12-08 - Release unified web artwork details

### Request

Publish the verified web artwork detail updates to production.

### Changes

- Promoted frontend commit `8fd5241` to main and published its production build to the existing Cloudflare Worker.

### Repositories

- `inkfig-user-FE` (production release and release record).

### Files

- `AGENT_FEATURE_LOG.md` (append-only release record).

### API

No API changes.

### Database

No migration required.

### Permissions and scope

Web deployment only. Existing backend authorization applies.

### Frontend

Released the shared artwork details, media viewer and public exhibition related artwork pagination.

### Verification

- [passed] npm run build with production API URLs.
- [passed] Production GET requests for the English and Arabic home and exhibition routes returned HTTP 200 and referenced the new bundle.
- [failed] GitHub Actions run 48138409186 finished before executing job steps.
- [not run] Authenticated production user flow and physical-device visual checks.

### Deployment

Direct Wrangler deployment activated Cloudflare Worker version `0f71bd77-3692-48a6-9181-d5c5fd44a78a` at 100% traffic. Live routes served `/assets/index-t9j-dAei.js` at verification.

### Git

- Branch: main
- Commit: `8fd5241`
- Push: successful.

### Notes

The release was scoped to the artwork update. Subsequent commits by collaborators were outside this deployment.

## 2026-12-08 - Style artwork link pills and anchor notification avatars

- Request: Put link icons below their labels in blue pills and expand notifications after three lines without shifting the avatar.
- Changes: Added theme-aware blue link pills with the chain icon below the label. Increased the notification preview to three lines and top-aligned notification panel avatars.
- Repositories: inkfig-user-FE.
- API and database: No changes.
- Verification: Production build, 126 Node tests, 12 targeted Vitest tests, and diff check passed.
- Deployment: Standard frontend workflow on main push. Live verification pending.
- Git: main, commit containing this entry, direct push to origin/main.

## 2026-12-08 - Simplify exhibition artwork popups

### Request

Remove download, assignment, the three-dot menu, related works, and exhibition tags from the gallery, leaderboard, My Submissions and Review Submissions artwork popups.

### Changes

- Removed the owner controls and related works from the shared popup. Retained the artwork type and reduced desktop top padding while reserving room for the close button.
- Kept gallery voting and submission statuses and reasons. Review remains read-only. The regular artwork page and submission record actions retain their existing behavior.

### Repositories

- `inkfig-user-FE` (web exhibition popup presentation and tests).

### Files

- `src/features/home/ArtworkDetailModal.tsx` and `src/features/works/OpenedArtworkDetails.tsx` define the simplified popup.
- `src/features/works/OpenedArtworkRelated.tsx` was removed with its popup-specific styles and observer options.
- `tests/exhibition-artwork-popup.test.tsx` and `tests/exhibitions.test.tsx` verify the relevant views.

### API

No API changes.

### Database

No migration required.

### Permissions and scope

Existing backend permissions and exhibition management actions apply. The removal is limited to the artwork popup controls.

### Frontend

Web gallery, leaderboard, personal submission and review submission dialogs. Shared light and dark themes and Arabic and English display remain available.

### Verification

- [passed] npm test (126 Node and 483 Vitest tests)
- [passed] npm run build
- [passed] git diff --check
- [not run] Browser and physical-device visual checks.

### Deployment

Standard frontend deployment after release approval.

### Git

- Branch: feature/clean-exhibition-artwork-popups
- Commit: the commit containing this entry
- Push: feature branch checkpoint.

### Notes

See INKFIG-EXHIBITION-POPUP-CLEANUP-001.

## 2026-12-08 - Release exhibition artwork popup cleanup

### Request

Publish the simplified web exhibition artwork popups.

### Changes

- Released verified commit `1f7e9f4` to production. The exhibition, leaderboard, My Submissions and Review Submissions previews use the simplified layout.

### Repositories

- `inkfig-user-FE` (production release and release record).

### Files

- `AGENT_FEATURE_LOG.md` (release record).

### API

No API changes.

### Database

No migration required.

### Permissions and scope

Web deployment only. Existing backend permissions apply.

### Frontend

Gallery, leaderboard, personal submission and review submission artwork popups.

### Verification

- [passed] npm run build with production API URLs.
- [passed] English and Arabic home and exhibition routes served `/assets/index-DgWppYn5.js` with the cleanup.
- [failed] GitHub Actions run 48142419790 completed before executing any steps.
- [not run] Authenticated production and physical-device visual checks. Existing regression tests passed before release.

### Deployment

Cloudflare Worker version `a6343df6-0ca8-45ba-bf8b-96ba1ae7a0e6` was deployed at 100% traffic through Wrangler.

### Git

- Branch: main
- Commit: `1f7e9f4`
- Push: successful.

### Notes

None.

## 2026-12-08 - Widen artwork links and align the post menu

- Request: Put the icon to the left of each link label and align the three-dot button with Follow.
- Changes: Widened the blue link pills and placed the post menu in the same creator row as Follow, inside the scrollable details column.
- Repositories: inkfig-user-FE.
- API and database: No changes.
- Verification: Production build, 126 Node tests, 28 targeted Vitest tests, and diff check passed.
- Deployment: Standard frontend workflow on main push. Live verification pending.
- Git: main, commit containing this entry, direct push to origin/main.

## 2026-12-08 - Label artwork links

- Request: Show a Links heading in artwork details.
- Changes: Added a localized heading above artwork links. The section appears when links exist.
- Repositories: inkfig-user-FE.
- API and database: No changes.
- Verification: Production build, 126 Node tests, 28 targeted Vitest tests, and diff check passed.
- Deployment: Standard frontend workflow on main push. Live verification pending.
- Git: main, commit containing this entry, direct push to origin/main.

## 2026-12-08 - Use Western digits in the Arabic interface

- Request: Display 0-9 throughout the Arabic interface and preserve right-to-left alignment.
- Changes: Standardized Arabic formatting for dates, relative times, countdowns, ratings, counts and video duration. Updated numeric text in translations and set the numbering locale on native date fields.
- Repositories: inkfig-user-FE. Both backend repositories were synchronized.
- API and database: No changes.
- Verification: Production build, 126 Node tests, 170 targeted Vitest tests, source scan for Arabic-Indic digits, and diff check passed.
- Deployment: Standard frontend workflow on main push. Live verification pending.
- Git: main, commit containing this entry, direct push to origin/main.

## 2026-12-08 - Extend the live notification toast duration

- Request: Keep live notification toasts visible for 15 seconds.
- Changes: Set the automatic dismissal timer to 15 seconds and verify the expiry boundary.
- Repositories: inkfig-user-FE.
- Files: LiveNotificationToasts.tsx and live-notification-toasts.test.tsx.
- API: No changes.
- Database: No migration required.
- Permissions and scope: In-app live notification toasts only.
- Frontend: Existing five-toast limit remains.
- Verification: Frontend tests and build.
- Deployment: Existing frontend workflow on main.
- Git: fix/notification-toast-duration.
- Notes: INKFIG-NOTIFICATION-TOAST-DURATION-001.

## 2026-12-08 - Enable desktop wheel glide across gallery views

### Request

Enable the previewed smooth wheel motion on the home feed, the three profile sections, and exhibitions.

### Changes

- Reused one frame-based scroll hook for the specified desktop views.
- Applied the glide to the leaderboard's scroll panel and to the page scroll elsewhere.
- Preserved native input for touch, reduced motion, zoom, small precision deltas, dialogs, nested scrollers, and home search results.

### Repositories

- `inkfig-user-FE`: web scroll behavior.

### Files

- `src/features/layout/useWheelGlide.ts`: shared wheel handling, easing, and cleanup.
- Home, profile and exhibition page components: mounted the hook on their scroll surfaces.
- `tests/wheel-glide.test.tsx`: easing, cancellation, native bypass, and nested container coverage.

### API

No API changes.

### Database

No migration required.

### Permissions and scope

Existing frontend and backend access controls remain in place. The feature changes wheel motion only within the named views.

### Frontend

Home artwork feed; profile Posts, Saved, and Likes; exhibition directory, gallery, leaderboard, My Submissions, and Review Submissions.

### Verification

- [passed] npm test (126 Node and 489 Vitest tests)
- [passed] npm run build
- [passed] Chromium scroll check on nine route and tab states using local fixtures
- [passed] git diff --check

### Deployment

Standard frontend release when approved.

### Git

- Branch: feature/home-feed-wheel-glide
- Commit: the commit containing this entry
- Push: feature branch checkpoint.

### Notes

Some trackpads can emit large wheel deltas that resemble a mouse wheel. See INKFIG-DESKTOP-WHEEL-GLIDE-001.

## 2026-12-08 - Release desktop wheel glide

### Request

Publish the smooth-scrolling update to the live frontend.

### Changes

- Released the verified web build with wheel glide for home, profile, and exhibition views.

### Repositories

- `inkfig-user-FE`: frontend deployment and release record.

### Files

- `AGENT_FEATURE_LOG.md`: production release checkpoint.

### API

No API changes.

### Database

No migration required.

### Permissions and scope

Existing backend authorization applies. This is a frontend-only release.

### Frontend

Home feed, profile Posts, Saved, and Likes, exhibition directory, gallery, leaderboard, and submission pages.

### Verification

- [passed] Production build with live API URLs.
- [passed] English and Arabic home and exhibition routes served `/assets/index-ZQuWu0dn.js`.
- [passed] Chromium confirmed the wheel glide and small-delta native behavior in the live guest home feed.
- [failed] GitHub Actions run 48155314203 stopped before running any steps.
- [not run] Authenticated production checks. Profile and submissions were verified earlier in Chromium with local fixtures.

### Deployment

Wrangler activated Cloudflare Worker version `b221d1e2-40cc-4fc6-9f12-1b5061549688` at 100% traffic.

### Git

- Branch: main
- Commit: `d872a3f`
- Push: successful.

### Notes

None.

## 2026-12-08 - Open artwork details from the review row

### Request

Allow reviewers to open the artwork details by clicking the entire Review Submissions row.

### Changes

- Clicking the row surface, title, or status opens the existing read-only artwork preview.
- Preserved the keyboard-accessible preview button, artist profile navigation, individual review actions, and My Submissions cards.

### Repositories

- `inkfig-user-FE` (web review queue).

### Files

- `src/features/exhibitions/MyExhibitionSubmissionsPage.tsx` (row click and focus).
- `src/styles.css` (review row pointer).
- `tests/exhibitions.test.tsx` (row and review action coverage).

### API

No API changes.

### Database

No migration required.

### Permissions and scope

The Review Submissions route keeps its existing permissions and backend authorization.

### Frontend

The reviewer can click any non-control area of the row to open the existing artwork preview. Profile links and review buttons remain independently usable.

### Verification

- [passed] npm test (126 Node and 484 Vitest tests)
- [passed] npm run build
- [passed] git diff --check
- [not run] Manual browser check.

### Deployment

Standard frontend release when approved.

### Git

- Branch: feature/clickable-exhibition-review-rows
- Commit: the commit containing this entry
- Push: feature branch checkpoint.

### Notes

See INKFIG-EXHIBITION-REVIEW-ROW-001.

## 2026-12-08 - Show the vote count first in exhibition rating summaries

### Request

Show vote count, a vertical divider, and the star rating in exhibition artwork cards and both artwork popup entry points. Arabic uses Western digits and the label صوت.

### Changes

- The shared rating summary presents the count before the score, with a muted divider and score emphasis.
- English uses vote or votes as appropriate. Arabic keeps the same visual order, Western digits, and the slash out of five.
- Preserved the no-ratings state, vote controls, and leaderboard columns.

### Repositories

- `inkfig-user-FE`: web exhibition rating display.

### Files

- `src/features/exhibitions/RatingSummary.tsx`: shared display structure.
- `src/i18n/resources.ts` and `src/styles.css`: vote labels and divider styling.
- `tests/exhibition-ratings.test.tsx` and `tests/exhibition-artwork-popup.test.tsx`: wording, order, and existing voting behavior.

### API

No API changes.

### Database

No migration required.

### Permissions and scope

Existing backend voting eligibility and permissions apply. The change affects the three requested web views.

### Frontend

Exhibition gallery cards, gallery artwork popups, and leaderboard artwork popups.

### Verification

- [passed] npm test (126 Node and 484 Vitest tests)
- [passed] Four affected Vitest suites after sync with main (40 tests)
- [passed] npm run build
- [passed] git diff --check

### Deployment

Standard frontend release when approved.

### Git

- Branch: feature/exhibition-rating-vote-first
- Commit: the commit containing this entry
- Push: feature branch checkpoint.

### Notes

See INKFIG-EXHIBITION-RATING-FORMAT-001.

## 2026-12-08 - Release clickable review rows and vote-first ratings

### Request

Publish the clickable Review Submissions rows and the English and Arabic vote-first rating format.

### Changes

- Integrated the two approved frontend changes on current main and released them together.
- Retained existing review actions, rating eligibility and scrolling behavior.

### Repositories

- `inkfig-user-FE`: production release and release record.

### Files

- `AGENT_FEATURE_LOG.md`: append-only production checkpoint.

### API

No API changes.

### Database

No migration required.

### Permissions and scope

Existing backend review permissions and exhibition voting eligibility apply.

### Frontend

Review Submissions rows open the artwork preview. The shared exhibition rating summary shows vote count first with a vertical divider and a score out of five.

### Verification

- [passed] npm test (126 Node and 491 Vitest tests) and production build.
- [passed] Live English and Arabic routes served `/assets/index-DK43-mhi.js` with both frontend changes.
- [passed] Chromium confirmed visible count-divider-score order on gallery cards, gallery popups, and leaderboard popups in both languages.
- [failed] GitHub Actions run 48156655642 completed before running any steps.
- [not run] Signed-in production review flow. Row and action behavior passed automated tests.

### Deployment

Cloudflare Worker version `7b89d89b-877d-489b-9e5f-af80331a0d7f` was activated at 100% traffic through Wrangler.

### Git

- Branch: main
- Commit: `929c5b7`
- Push: successful.

### Notes

None.

## 2026-12-08 - Match rating typography and align Arabic summaries

### Request

Use the score typography for the vote count and divider and move the Arabic rating line to the right. Release the change.

### Changes

- Applied the shared rating typography and aligned Arabic summaries with the right edge while preserving the approved count-divider-score order.
- Kept Western digits and the slash score in both languages. English remains left-aligned.

### Repositories

- `inkfig-user-FE`: web rating styles and release record.

### Files

- `src/styles.css`: shared font weight and RTL placement.

### API

No API changes.

### Database

No migration required.

### Permissions and scope

Existing rating and review permissions apply. This is a presentation change.

### Frontend

Exhibition cards, gallery artwork popups, and leaderboard artwork popups.

### Verification

- [passed] npm test (126 Node and 491 Vitest tests), production build, and git diff --check.
- [passed] Chromium verified matching font family, size, weight, and correct left and right alignment in all three live views in English and Arabic.
- [failed] GitHub Actions run 48158060332 completed before any steps ran.

### Deployment

Cloudflare Worker version `e0f923ef-bc84-44cf-bbb2-aaee8f56990a` was activated at 100% through Wrangler. Verified live stylesheet `/assets/index-DkOcX4yE.css`.

### Git

- Branch: main
- Commit: `e5939ea`
- Push: successful.

### Notes

This follows INKFIG-EXHIBITION-RATING-FORMAT-001.

## 2026-12-08 - Use delete request in the English approval notification

- Request: Replace the English exhibition withdrawal approval message with the supplied wording.
- Changes: Updated the English string to “approved your exhibition delete request”.
- Repositories and files: inkfig-user-FE, src/i18n/resources.ts.
- API and database: No changes. No migration required.
- Permissions and scope: English copy for exhibition removal approval only.
- Frontend: Existing notification key and presentation.
- Verification: Frontend checks and production build.
- Deployment and Git: fix/exhibition-delete-approval-text. Task INKFIG-EXHIBITION-DELETE-APPROVAL-TEXT-001.

## 2026-12-08 - Standardize web confirmation dialogs and action feedback

### Request

Give web confirmation prompts a shared InkFig design, show success for two seconds after completed actions, and provide a localhost preview covering the affected flows.

### Changes

- Replaced native confirm prompts and dedicated confirmation layouts with a shared accessible dialog in English and Arabic.
- Preserved required passwords, reasons and exhibition selection. Pending confirmations guard against duplicate submissions. Errors stay in the dialog for retry.
- Added two-second success feedback for confirmed actions and existing direct moderation approval, unblock and report resolution actions.
- Backend behavior, permissions, and the notification inbox and WebSocket flows remain unchanged.

### Repositories

- `inkfig-user-FE`: shared web confirmation UI, integrations, translations and tests.

### Files

- `src/features/layout/ConfirmationDialog.tsx`, `confirmation.css`, `useConfirmAction.tsx`, `ActionSuccessFeedback.tsx`: shared dialog, async confirmation behavior and transient feedback.
- `src/features/{profile,works,settings,admin,exhibitions}`: use shared confirmation and success handling.
- `src/app/AppProviders.tsx`, `src/i18n/resources.ts`, `src/styles.css`: application-level feedback, translations and removal of superseded modal styles.
- `tests/confirmation.test.tsx`: dialog cancellation, failure and retry, and feedback timing.

### API

No API changes

### Database

No migration required

### Permissions and scope

- Existing owner, account, reviewer, administrator and system administrator action rules remain in effect. Backend authorization remains authoritative.

### Frontend

- Profile and artwork details cover owner deletion, moderated deletion and profile picture removal.
- Settings and user administration cover backup email removal, deactivation, role changes and activation or suspension.
- Reports cover artwork deletion, account suspension and reporter restrictions.
- Exhibitions cover event deletion, assignment, submission rejection, withdrawals, withdrawal decisions and participation blocks. Existing direct approvals and unblocks show success.
- The localhost gallery covers 24 examples with sample data, Arabic RTL, English LTR and both themes.

### Verification

- [passed] `npm test`
- [passed] `npm run build`
- [passed] `git diff --check`
- [passed] Chromium localhost preview, including Escape, error and retry, two-second toast expiry, and Arabic layout at 390 px.

### Deployment

No special deployment steps. Local preview only.

### Git

- Branch: `feature/shared-web-confirmations`
- Commit: `69accc0`
- Push: successful

### Notes

The local preview uses simulated actions. Live authenticated flows were outside this preview.

## 2026-12-08 - Release web confirmations and explain blocked actions

### Request

Publish the approved web confirmation dialogs. Explain why an approved exhibition artwork cannot be deleted and enforce the five-link limit on the web. Make common API failures readable.

### Changes

- Show a red toast for a blocked artwork deletion and direct the artist to My Submissions to request removal. Success feedback keeps its two-second duration.
- Cap link entry at five in Upload and Edit. Explain the limit at the fifth row and distinguish missing URLs, invalid URLs and duplicates.
- Convert API validation arrays to readable messages and classify connection, session, permissions and service failures for the shared confirmation and related action flows.
- Preserve existing backend restrictions, permissions and API limits for other clients.

### Repositories

- `inkfig-user-FE`: released web confirmations, error feedback and link validation.

### Files

- `src/api/httpClient.ts`, `src/api/describeActionError.ts`: normalize validation and HTTP errors.
- `src/features/layout/ActionSuccessFeedback.tsx`, `useConfirmAction.tsx`, `confirmation.css`: success and error toast behavior.
- `src/features/works/workLinkValidation.ts`, `ArtworkPage.tsx`, `UploadWorkPage.tsx`, `src/features/profile/ProfilePage.tsx`: blocked deletion and link guidance.
- `src/features/{admin,exhibitions,settings}`, `src/i18n/resources.ts`: propagate readable errors and localized feedback.
- `tests/confirmation.test.tsx`, `tests/gallery-interactions.test.tsx`: regression coverage.

### API

No API changes

### Database

No migration required

### Permissions and scope

Existing ownership, moderator and exhibition permissions remain enforced by the backend. The five-link limit is enforced by the web forms.

### Frontend

English and Arabic confirmations and notices. Artwork deletion and link errors provide an actionable next step. Retry remains available for failures that can be retried in the dialog.

### Verification

- [passed] `npm test` (126 source checks and 497 Vitest tests)
- [passed] `npm run build` with production API URLs
- [passed] `git diff --check`
- [passed] English and Arabic production pages plus upload and exhibition routes verified against the deployed build.
- [passed] Isolated Chromium against live assets with simulated API requests verified the exhibition block toast and the five-link upload limit.

### Deployment

Cloudflare Worker `inkfig-user-fe` activated version `dc134120-77d0-4262-bef6-8d14d328c1b9` at 100%. No backend release or migration required.

### Git

- Branch: `main`
- Commit: `1f0ca07`
- Push: successful

### Notes

Existing posts with more than five links can remove links before saving edits. API clients retain their current contract.

## 2026-12-09 - Enable User Management for Admins

### Request and changes

Expose the existing User Management page and navigation to users with users.read.
Limit Admin role and status controls to Viewer, User and Supervisor accounts.

### Repositories and files

inkfig-user-FE. AdminUsersPage, AppSidebar, directory regression tests and task handoff.

### API, database and permissions

Uses existing backend authorization, including the role ceiling and self-management restriction.
No migration required.

### Frontend and verification

Desktop and mobile navigation use the same permission. Directory regression tests cover both
administrative roles. TypeScript and the production build passed.

### Deployment and Git

Frontend-only release from fix/admin-user-management. Task INKFIG-ADMIN-USER-MANAGEMENT-001.

## 2026-12-09 - Restrict exhibition administration to administrator roles

### Request and changes

Supervisors retain submission review access. Only Admins and System Administrators can create, edit or delete exhibitions. The backend applies the same role check to banner and logo changes.

### Repositories and files

inkfig-main-system exhibition service and authorization tests. inkfig-user-FE exhibition page and regression tests.

### API, database and permissions

Uses the existing administrator role check and exhibitions.manage. No migration required.

### Verification

TypeScript checks, production build and 126 source checks passed. Added Supervisor UI and review regressions.

### Deployment and Git

Branch fix/restrict-exhibition-editing. Task INKFIG-SUPERVISOR-EXHIBITION-EDITING-001. Production publication pending.

## 2026-12-09 - Audit web rendering and duplicate requests

### Request

Inspect the InkFig web routes for extra renders and requests, distinguish Strict Mode behavior, fix reproduced issues, and report their locations and evidence.

### Changes

- Keep notification socket and recent-toast state mounted across route changes, scoped to the authenticated user. Preserve reconnect behavior and live update signals.
- Avoid repeated Find users searches when raw input changes without changing the normalized query.
- Skip the unnecessary Follow-state profile request on own artwork and share concurrent own-profile reads between page content and navigation.
- Gate profile gallery and edit effects by the existing profile permission before routing away.

### Repositories

- `inkfig-user-FE`: frontend performance fixes, tests and audit report.

### Files

- `src/features/notifications/LiveNotifications.tsx`, `src/app/AppProviders.tsx`, `src/features/navigation/AppSidebar.tsx`: persistent connection and normalized search.
- `src/features/profile/profileApi.ts`, `ProfilePage.tsx`, `src/features/navigation/MobileNavigation.tsx`, `src/features/home/HomePage.tsx`, `src/features/works/ArtworkHeader.tsx`, `ArtworkPage.tsx`: request scoping and deduplication.
- `docs/collaboration/tasks/INKFIG-REACT-PERFORMANCE-AUDIT-001.md`: findings, verification and coverage.
- `tests/`: regression checks for connection lifetime, normalized search, own-profile reads and denied profile access.

### API

No API changes

### Database

No migration required

### Permissions and scope

The frontend uses the existing `profile.read_own` permission before starting profile effects. Backend authorization remains authoritative.

### Frontend

Applies to signed-in notification connections, Find users, artwork details, profile and edit routes, and mobile avatar reads. Strict Mode remains enabled.

### Verification

- [passed] `npm test -- --maxWorkers=4` (126 source checks and 499 Vitest tests)
- [passed] `npm run build` with production API URLs
- [passed] `git diff --check`
- [passed] English desktop and Arabic mobile Chromium route matrix with simulated accounts and API responses

### Deployment

No special deployment steps. Verified locally and published to a feature branch for review.

### Git

- Branch: `fix/react-performance-audit`
- Commit: audit implementation and verification checkpoint
- Push: successful on feature branch

### Notes

React renderer commit counts are documented in the audit report. React DevTools Profiler extension recordings were unavailable.

## 2026-12-09 - Recover unavailable photos and defer hidden profile media

### Request

Fix the photo failures and offscreen image downloads reproduced in the web rendering audit. Provide a local preview.

### Changes

- Feed cards retry the approved artwork URL once when a responsive thumbnail fails. If both fail, the card displays its localized error.
- Profile, exhibition, leaderboard and edit cards keep a visible placeholder after image failures. Exhibition banners use the existing trophy fallback. Affected avatar views show initials when an image fails.
- On mobile, Posts, Saved and Likes retain their swipe layout. Artwork and video preview assets for a tab start loading when that tab first opens.
- Corrupt image previews show a localized error in upload and avatar crop flows. A valid replacement can be selected from the upload form.

### Repositories

- `inkfig-user-FE`: web photo rendering, profile loading behavior, tests and handoff.

### Files

- `src/features/feed/LazyImage.tsx`, `src/features/works/ArtworkThumbnail.tsx`: responsive-image retry and shared thumbnail placeholder.
- `src/features/profile/{ProfilePage,ProfilePager,ProfileAvatar,ProfileAvatarCropDialog}.tsx`: deferred profile media, avatar fallback, and crop error handling.
- `src/features/exhibitions/`, `src/features/admin/AdminReportsPage.tsx`, `src/features/notifications/LiveNotificationToasts.tsx`, `src/features/navigation/AppSidebar.tsx`, `src/features/home/HomePage.tsx`: fallbacks on audited surfaces.
- `src/features/works/UploadWorkPage.tsx`, `src/styles.css`, `tests/photo-recovery.test.tsx`: corrupt preview handling, styles and regression coverage.

### API

No API changes

### Database

No migration required

### Permissions and scope

The frontend uses the image URL supplied by the API, including approved watermarked URLs. Existing backend authorization remains authoritative.

### Frontend

The preview exercises the same built web application with local fixtures. Existing artwork layout and profile tab navigation continue to apply. Offscreen profile tab metadata remains available for tab counts and swipe navigation.

### Verification

- [passed] `npm test -- --maxWorkers=4` (126 source checks and 503 Vitest tests)
- [passed] `npm run build`
- [passed] `git diff --check`
- [passed] Chromium replay for 13 image recovery and upload checks and a mobile network trace confirming that Saved and Likes photos load after their tabs open.

### Deployment

Local preview only. No production deployment.

### Git

- Branch: `fix/photo-rendering-recovery`
- Commit: `f06c403`
- Push: successful on feature branch

### Notes

The preview uses sample data. The branch is based on current main `29ceffd`.

## 2026-12-09 - Reduce unnecessary React renders and idle feed work

### Request

Open the live exhibition page, investigate extra React renders across the web routes, and verify the causes with browser traces.

### Changes

- Keep gallery artwork callbacks stable across same-URL popup changes.
- Pause countdown work when its card is offscreen or the document is hidden. Resume from the actual deadline.
- Measure feed ranges when scroll, resize, or layout changes require it instead of polling while idle.
- Keep the shared sidebar from re-rendering on unrelated parent state changes.

### Repositories

- `inkfig-user-FE`: React render fixes, regression tests and audit report.

### Files

- `src/features/exhibitions/useExhibitionArtworkNavigation.ts`, `ExhibitionCountdown.tsx`: stable popup callbacks and visibility-aware timing.
- `src/features/feed/Feed.tsx`, `src/features/navigation/AppSidebar.tsx`: event-driven feed measurements and sidebar memoization.
- `tests/render-churn.test.tsx`, `tests/feed.test.tsx`: preserved popup history, countdown catch-up, focus and scroll restoration.
- `docs/collaboration/tasks/INKFIG-REACT-RENDER-CHURN-001.md`: measured results and coverage.

### API

No API changes

### Database

No migration required

### Permissions and scope

Existing backend authorization and WebSocket behavior remain authoritative. The changes apply to the web frontend.

### Frontend

Live Home and exhibition pages were observed read-only. The local browser matrix covered public, signed-in, exhibition, settings and administrative routes with fixture data.

### Verification

- [passed] `npm test -- --maxWorkers=4` (126 source checks and 501 Vitest tests)
- [passed] `npm run build`
- [passed] `git diff --check`
- [passed] Chromium before/after component render and idle animation frame traces

### Deployment

Local verification only. No production deployment.

### Git

- Branch: `fix/react-render-churn`
- Commit: `cfd97a9`
- Push: successful on feature branch

### Notes

The audit used the React renderer commit hook. It did not collect React DevTools extension flame charts or private live account data.

## 2026-12-09 - Prevent the web theme flash on reload

### Request

Fix the exhibition reload flash shown in the recording and prevent it across all web routes.

### Changes

- Apply the current theme, background, browser theme color and text direction before React runs at every viewport width.
- Keep the exhibition loading layout visible with accessible loading feedback.
- Preserve the existing exhibition query, pagination, permissions and artwork rendering.

### Repositories

- `inkfig-user-FE`: Shared first-paint theme and exhibition loading UI.

### Files

- `index.html`: Apply theme and locale direction during document startup.
- `src/theme/ThemeProvider.tsx`: Keep browser theme color synchronized and tolerate disabled storage.
- `src/features/exhibitions/ExhibitionsPage.tsx`: Add decorative placeholders for initial loading.
- `src/styles.css`: Style responsive placeholders with existing theme tokens.
- `docs/collaboration/tasks/INKFIG-RELOAD-APPEARANCE-001.md`: Record the diagnosis, validation and release state.

### API

No API changes

### Database

No migration required

### Permissions and scope

- The shared shell applies to every web visitor. Existing route permissions remain backend validated.

### Frontend

- Public and protected routes use the same early theme setup in Arabic and English. Exhibition loading uses responsive, accessible placeholders.

### Verification

- [passed] npm test -- --maxWorkers=4 (626 checks)
- [passed] TypeScript checks, Vite production build and SEO generation
- [passed] Chrome first-paint test (108 checks across 18 routes and three viewport widths in both themes)
- [passed] Chrome exhibition load, scroll and reload with a delayed fixture on desktop and phone
- [passed] git diff --check

### Deployment

No special deployment steps

### Git

- Branch: `fix/app-reload-flash`
- Commit: `1f1e256`
- Push: successful

### Notes

- The fix was verified locally. Production deployment was outside the requested local scope.

## 2026-12-09 - Release pending web reliability fixes

### Request

Deploy the local web reliability changes to production.

### Changes

- Centralize live notification handling and prevent duplicate profile requests.
- Recover failed photos, show fallbacks and defer inactive mobile profile media.
- Reduce repeated gallery and sidebar renders and idle feed work.
- Apply the theme before the first paint and show exhibition loading placeholders.
- Preserve admin navigation, supervisor review access and existing user data.

### Repositories

- `inkfig-user-FE`: Integrate and release the four web fixes.
- `inkfig-main-system`: Activate the synchronized exhibition authorization update.

### Files

- `docs/collaboration/tasks/INKFIG-WEB-RELIABILITY-RELEASE-001.md`: Release handoff and production version.
- `index.html` and `src/features/`: Combined theme, request, media and gallery changes.

### API

Existing routes and response formats are retained. The main API limits exhibition creation, editing, deletion and media management to administrative roles.

### Database

No migration required

### Permissions and scope

Backend authorization preserves supervisor submission review and reserves exhibition administration for Admin and System Administrator.

### Frontend

The fixes cover shared web routes and exhibition loading in English and Arabic.

### Verification

- [passed] npm test -- --maxWorkers=4 (634 checks)
- [passed] npm run build
- [passed] Browser first paint for 18 routes across three viewport widths and two themes
- [passed] Exhibition gallery load, scroll and reload on desktop and phone
- [passed] Production AWS health and public exhibitions
- [passed] Production Chromium first-paint checks and 11 unique exhibition cards before and after scrolling and reloading

### Deployment

Cloudflare Worker `inkfig-user-fe` runs version `90760ed3-3a45-476f-ae00-5ee392a3e00a`. Main API runs `217ce5b`. No migration or configuration change required.

### Git

- Branch: `main`
- Commit: `b901010`
- Push: successful with the direct production release checkpoint

### Notes

Local tests use simulated data for private routes. Cloudflare and AWS were deployed directly.

## 2026-12-09 - Release the My submissions rows and deletion history UI

### Request

Apply the reviewed My submissions design, including deletion reasons on Deleted and Deletion pending rows.

### Changes

Shared review-style clickable rows with fixed responsive columns, submission dates, and status badges. Long reasons show a two-line preview where applicable and expand inside the artwork details. Rejected deletion decisions are visible in details. Personal submission popups omit reactions.

### Repositories and files

inkfig-user-FE submission page, row styles, shared artwork modal, translations and regression tests. inkfig-main-system supplies the owner-only history.

### API, database, permissions and scope

Uses the existing owner-only submissions API. No migration required. Approved removals are read from the existing withdrawal audit.

### Frontend

English and Arabic layouts. The participant's existing removal and deletion-request actions remain available for eligible submissions.

### Verification

Production build, 126 Node checks, 508 Vitest checks, and the updated 46-test exhibition suite passed. Browser preview verified the status labels, reason placement, details and Arabic phone layout.

### Deployment and Git

Standard frontend workflow after the backend source push. Branch main, commits containing this entry and the approved layout. Live verification pending.

## 2026-12-09 - Require new uploads for exhibition participation

### Request

Remove assignment of existing profile artwork and keep participation through a new upload from the exhibition.

### Changes

- Replace the web assignment actions with the existing exhibition Participate entry point.
- Bind the exhibition at draft creation and create one pending submission during publication for images and videos.
- Validate participation and make repeat publication safe for the same exhibition draft.
- Preserve normal uploads, previous submissions, review decisions and gallery timing.

### Repositories

- `inkfig-main-system`: Add the migration and enforce upload-only submissions.
- `inkfig-user-FE`: Remove assignment and send exhibition context in image and video uploads.

### Files

- `src/features/profile/ProfilePage.tsx` and `src/features/works/ArtworkPage.tsx`: Remove assignment entry points.
- `src/features/works/UploadWorkPage.tsx`, `VideoUploadProvider.tsx` and `worksApi.ts`: Send the exhibition target and retry the same draft.
- `src/i18n/resources.ts`: Update participation copy and remove unused assignment text.
- `docs/collaboration/tasks/INKFIG-EXHIBITION-UPLOAD-ONLY-001.md`: Record contracts and release order.

### API

- `POST /api/v1/works/uploads` accepts optional `exhibition_id`.
- `POST /api/v1/works/{work_id}/publish` uses the stored draft target and atomically creates the pending submission. It returns 204 when that same draft was already published.
- `GET /api/v1/exhibitions/eligible` supports exhibition eligibility without a published work filter.
- Standalone `POST /api/v1/exhibitions/{exhibition_id}/submissions` is removed. The existing GET, review and withdrawal routes still apply.
- Database-backed checks reject missing exhibitions, closed participation, blocked or unauthorized users and full capacity.

### Database

- Migration: `20261209_029_exhibition_upload_target.sql` in `inkfig-main-system`.
- Adds nullable `works.upload_exhibition_id` without a backfill or new index. The original ID remains on an abandoned draft after exhibition deletion so the draft cannot publish as ordinary artwork.
- The existing unique exhibition/work submission constraint is retained. To roll back schema, restore compatible code before removing the column and account for drafts created on the new version.

### Permissions and scope

- `works.upload` plus the current database-backed `exhibitions.participate` permission is required for exhibition uploads.
- Each user finalizes only their own draft. The API verifies the window, block and 10-work limit. Review permissions are preserved.

### Frontend

- English and Arabic web artwork menus omit assignment. Participate opens the upload page, which submits one file and shows pending confirmation. Retries use the original draft.

### Verification

- [passed] npm test -- --maxWorkers=4 (633 checks)
- [passed] npm run build
- [passed] git diff --check

### Deployment

Apply the main SQL migration, then deploy the main API and web frontend. No production rollout in this ticket.

### Git

- Branch: `feature/exhibition-upload-only`
- Commit: `26f1dce`
- Push: successful

### Notes

The Flutter app still contains the retired assignment action. Coordinate older-client behavior before production rollout.

## 2026-12-09 - Gate exhibition artwork by approval and start time

### Request

Hide exhibition-uploaded artwork from public views until the submission is approved and the event has started.

### Changes

- Apply one visibility rule at read time in both backends.
- Keep a pending deletion request separate from approval. Completed removal hides the artwork.
- Keep owners and authorized reviewers able to preview pending and rejected submissions privately.
- Preserve legacy uploads without a verified exhibition origin marker.

### Repositories

- `inkfig-main-system`: Database view, public queries and private preview.
- `inkfig-user-system`: Profile likes, report targets and like notifications.
- `inkfig-user-FE`: Private submission previews, copy and public cache refresh.

### Files

- `MyExhibitionSubmissionsPage.tsx` uses the private preview and hides media for completed removal.
- `ArtworkVisibilityRefresh.tsx` refreshes public artwork lists and profile snapshots.
- `resources.ts` explains publication and removal in English and Arabic.
- `docs/collaboration/tasks/INKFIG-EXHIBITION-VISIBILITY-001.md`: Release handoff.

### API

- `GET /api/v1/exhibitions/{exhibition_id}/submissions/{submission_id}/artwork` returns a private preview using `scope=mine` or `scope=manage`.
- Public artwork endpoints retain response shapes while excluding ineligible artwork. Hidden direct detail returns 404. Submission lists add optional artwork availability and origin indicators for the web.

### Database

- Migration: `20261209_030_gate_exhibition_artwork_visibility.sql` in the main backend after migration 029.
- Adds an internal access-restricted view over works, submissions, events and blocks. Existing indexes support the joins. No backfill or data deletion. Roll back dependent code before removing the view.

### Permissions and scope

- Main backend enforces `exhibitions.participate` for the owner and `exhibitions.manage` for reviewers. The preview is restricted to the requested exhibition and submission.

### Frontend

- Pending and rejected uploads have private previews, status and decision reasons. Public query caches refresh at start and during exhibition or tab visibility events.

### Verification

- [passed] npm test -- --maxWorkers=4 (635 checks)
- [passed] npm run build
- [passed] git diff --check

### Deployment

Apply main migrations 029 and 030, deploy both Lambda APIs, then deploy the Cloudflare web frontend. Production rollout is pending.

### Git

- Branch: `feature/exhibition-public-visibility`
- Commit: `2977c5f`
- Push: successful

### Notes

Older work origin is retained as-is. This change governs application reads and does not revoke direct storage URLs.

## 2026-12-09 - Deploy exhibition upload and visibility changes

### Request

Synchronize all InkFig repositories, deploy the pending exhibition changes and apply pending migrations.

### Changes

- Activated upload-only exhibition participation and approved-and-started public visibility.
- Released private history and previews for owners and authorized reviewers.
- Deployed both AWS APIs and activated the web build directly in Cloudflare.

### Repositories

- `inkfig-main-system`: Main API source `464227a` and both SQL migrations.
- `inkfig-user-system`: User API source `766cecf` for profile counts, reports and like notifications.
- `inkfig-user-FE`: Web source `026e0ba` and Cloudflare version `f2da508d-4b86-44d5-a80b-31cb620c5399`.

### Files

- `docs/collaboration/tasks/INKFIG-EXHIBITION-VISIBILITY-RELEASE-001.md`: Record live versions and verification.
- `docs/agent/PROJECT_STATE.md`: Record production completion.

### API

Existing public artwork routes apply the visibility rule. The private exhibition artwork preview requires submission access. The old assignment POST is retired.

### Database

- Applied `20261209_029_exhibition_upload_target.sql` and `20261209_030_gate_exhibition_artwork_visibility.sql`.
- Main ledger 31/31 and user ledger 25/25. No pending migrations.

### Permissions and scope

Backend enforces owner and review scope. Public artwork requires approval and an exhibition that has started when the work has a recorded upload exhibition.

### Frontend

Exhibition participation uses a new upload. Public views and private previews use their corresponding APIs and preserve the submission history.

### Verification

- [passed] Frontend build and 635 checks
- [passed] Main backend tests, 222 passed and two skipped, and user backend tests, 151 passed
- [passed] Production API route and database ledger checks
- [passed] Production Chromium first-paint, scroll and reload checks

### Deployment

Both Lambda APIs and the Cloudflare web application are active. Migrations ran before API deployment.

### Git

- Branch: `main`
- Commit: `026e0ba`
- Push: direct production release checkpoint

### Notes

Database-backed visibility applies to works with a recorded origin. Older works without a recorded origin retain their previous behavior.

## 2026-12-09 - Improve Reviewed report status contrast

- Request and change: Set a dark olive text color for the Reviewed report status.
- Repository and file: inkfig-user-FE, src/styles.css.
- API, database and permissions: No changes. No migration required.
- Verification: 8.56:1 contrast, 126 source checks, 35 Reports tests, TypeScript and production build passed.
- Deployment and Git: fix/reviewed-report-contrast. See INKFIG-REVIEWED-REPORT-CONTRAST-001.

## 2026-12-09 - Reflect the exhibition participation grant in the UI

- Request and changes: Respect exhibitions.participate in exhibition toolbar, eligibility checks and the My submissions route.
- Repository and files: inkfig-user-FE exhibition page, toolbar, submissions and regression tests.
- API, database and permissions: Existing grant. Main-system migration 20261209_031 must run for the revocation to take effect. Review controls use separate authorization.
- Verification: 126 source checks, 512 Vitest tests, TypeScript and the production build passed.
- Deployment and Git: fix/restrict-exhibition-participation-rollout. See INKFIG-EXHIBITION-PARTICIPATION-ROLE-001.

## 2026-12-09 - Notify owners after moderator artwork deletion

### Request and changes

Record a private notification with the deleted artwork title and the moderator's reason. Send the existing WebSocket invalidation to the artwork owner after commit. The localized inbox and toast show both details. Reports requires a moderator-written reason.

### Repositories and files

Main-system work repository, user-system notification migration and reader, and frontend reports, confirmation and notification components.

### API, database and permissions

The work_deleted event stores a title snapshot and the existing decision reason without a foreign key to the deleted work. Existing moderation permissions and recipient-scoped reads apply. Apply user-system migration 20261209_025_moderated_artwork_notifications.sql before enabling the writer.

### Verification

126 source checks, 501 Vitest tests and 27 targeted tests (including report and toast coverage) passed. TypeScript and production build passed.

### Deployment and Git

Branch fix/moderated-artwork-notification. Release order: user-system migration and API, frontend, then main-system writer. Push and production rollout pending explicit migration approval.

## 2026-12-09 - Align requested InkFig input limits

### Request and changes

Apply the requested name, artwork, exhibition, moderation, search and video range constraints, and require a past date of birth in the browser. Report additional details retain their existing range because no replacement was specified.

### Repositories and files

inkfig-user-FE form, search and trim validation. inkfig-user-system profile and search request validation. inkfig-main-system artwork and exhibition request and video validation.

### API, database and permissions

The main-system audit migration changes the allowed length for new moderation reasons and preserves historical audit rows. Existing long exhibition records remain readable. No permission changes.

### Verification

See INKFIG-INPUT-LIMITS-001 for local checks and rollout status.

### Deployment and Git

Branch fix/requested-input-limits. Production publication pending explicit approval for the database migration.

## 2026-12-09 - Update report additional detail limits

### Request and changes

Preset artwork and user report reasons accept optional details up to 255 characters. Other requires 3 to 255 characters after whitespace normalization.

### Repositories and files

inkfig-user-system report request validation and migration. inkfig-user-FE report form, English and Arabic messages, and regression tests.

### API, database and permissions

Migration 20261209_026_adjust_report_detail_limits.sql validates new details and allows moderators to review historical reports. Report permissions and reviewer note limits are unchanged.

### Verification and deployment

Isolated PostgreSQL checks passed, including review of a historical report. See INKFIG-REPORT-DETAIL-LIMITS-001 for suite results. The migration and publication are pending approval.


## 2026-12-09 - Remove redundant WebSocket startup and exhibition tab requests

### Request

Fetch shared badges once on initial page load and stop resending exhibition artwork and schedule requests on routine tab switches.

### Changes

- The first successful WebSocket connection uses the existing initial count requests. Reconnects still refresh badges.
- The exhibition schedule refresh checks the known start timestamp and handles it once. The gallery uses its own clock to enable its query when the exhibition opens.
- Explicit exhibition edits recheck the schedule. Existing artwork actions, live badge messages, and queued notification toasts keep their normal behavior.

### Repositories

- `inkfig-user-FE` changes WebSocket lifecycle and exhibition cache refresh behavior.

### Files

- `src/features/notifications/LiveNotifications.tsx` skips the badge refresh on the first connection.
- `src/features/exhibitions/ArtworkVisibilityRefresh.tsx` gates automatic refresh on the known exhibition start.
- `src/features/exhibitions/exhibitionApi.ts` signals changes to the schedule after a successful edit, creation, or deletion.
- `tests/artwork-visibility-refresh.test.tsx` and `tests/report-live.test.tsx` cover ordinary tab switches, start-time catch-up, schedule edits, and socket reconnect.

### API

No API changes

### Database

No migration required

### Permissions and scope

- Existing backend permissions still control all counter and exhibition reads. This change applies to the web frontend across accounts.

### Frontend

No routine artwork-list or schedule refetch on tab return. A known exhibition start and queued notifications still update the relevant data.

### Verification

- [passed] `npm test -- --maxWorkers=4` ? 126 Node checks and 518 Vitest checks.
- [passed] `npm run build` ? TypeScript, Vite, and SEO build.
- [passed] Local Chrome trace with mocked HTTP and WebSocket ? one startup request per counter, zero requests on ordinary tab return, correct queued notification reads, and one catch-up request per counter after reconnect.
- [not run] Production smoke test ? deployment pending.

### Deployment

Deploy the frontend Worker only. No configuration changes or migrations.

### Git

- Branch: `fix/websocket-tab-refresh`
- Commit: `d661230`
- Push: automatic approval review requires specific authorization before private source can be sent to the existing GitHub remote.

### Notes

See `docs/collaboration/tasks/INKFIG-WEBSOCKET-TAB-REFRESH-001.md` for verification details. A routine tab return uses the known exhibition schedule rather than discovering schedule changes made from another browser.


## 2026-12-09 - Deploy the WebSocket startup and tab refresh fix

### Request

Make the verified frontend fix live on InkFig.

### Changes

- Activated Cloudflare Worker version `1bd5e61a-e2ad-45e8-bf27-f47014277f8c` at 100% traffic from implementation `d661230`.
- The live English and Arabic pages serve `index-Zuhr_O_R.js`.

### Repositories

- `inkfig-user-FE` deployed directly to Cloudflare.

### Files

- `docs/collaboration/tasks/INKFIG-WEBSOCKET-TAB-REFRESH-001.md` records the deployed version and evidence.

### API

No API changes

### Database

No migration required

### Permissions and scope

- The web behavior applies to the existing production routes and role permissions. Authorization is enforced by the APIs.

### Frontend

The first WebSocket connection reuses the initial badge reads. A normal tab return keeps the gallery in place.

### Verification

- [passed] Live Chrome trace ? one initial public artwork-list request, 11 gallery cards, and zero requests after a simulated tab return.
- [passed] Live Chrome trace ? zero artwork-list requests after a simulated exhibition signal.
- [passed] Both localized home pages serve the new bundle. Both backend health endpoints responded successfully.
- [not run] Signed-in production WebSocket test. Authenticated badge and reconnect behavior was verified with a mock socket before deployment.

### Deployment

Deployed directly to Cloudflare. The prior Worker version is `5d1f1e54-0d07-4ea9-b200-f13bed8c8ef8`.

### Git

- Branch: `fix/websocket-tab-refresh`
- Commit: `d661230`
- Push: automatic approval review previously required separate authorization to publish the changed source to GitHub. This release used Cloudflare.

### Notes

None


## 2026-12-09 - Complete the tab refresh fix across the web app

### Request

Verify startup counter and tab return behavior across the site and fix any remaining duplicate or unnecessary requests.

### Changes

- Disabled React Query refetch on focus by default in the shared web QueryClient and in the Reports badge.
- The verified frontend is live on Cloudflare Worker version `4f11db0e-dc72-4425-ba80-c8efc47a90ff` at 100% traffic.
- Initial loads, explicit actions, genuine socket updates and reconnects, and exhibition-start refresh retain their existing behavior.

### Repositories

- `inkfig-user-FE` changed and deployed.

### Files

- `src/app/AppProviders.tsx` sets the shared focus behavior.
- `src/features/reports/useReportCount.ts` removes the Reports focus refetch.
- `tests/report-live.test.tsx` covers tab return after the Reports badge becomes stale and subsequent refresh from a real signal.

### API

No API changes

### Database

No migration required

### Permissions and scope

- Existing roles and permissions still gate counter endpoints on the backend. This applies to all current web routes in both languages.

### Frontend

A routine tab return leaves the current view and count caches in place, even when a query is stale.

### Verification

- [passed] `npm test -- --maxWorkers=4` ? 126 Node and 519 Vitest checks.
- [passed] `npm run build` with production API URLs.
- [passed] Chrome verified 20 route and tab cases in both English desktop and Arabic mobile against live bundle `index-nOhL2e1K.js`. Data and socket events were mocked. No startup badge request was duplicated, and ordinary tab return caused zero API requests.
- [passed] Both production API health endpoints.
- [not run] Physical mobile devices and real signed-in production notification delivery.

### Deployment

Deployed directly to the existing frontend Worker. No backend, configuration, or database rollout.

### Git

- Branch: `fix/websocket-tab-refresh`
- Commit: `b5a7d54`
- Push: pending because earlier automatic approval review required separate authorization to publish private frontend source to GitHub.

### Notes

The prior Worker version `1bd5e61a-e2ad-45e8-bf27-f47014277f8c` can be restored if needed.


## 2026-12-09 - Reuse feed search on opened artworks

### Request

Use the feed search bar after opening a work from the feed.

### Changes

- Shared the feed search component between the home feed and artwork header.
- Opening a work from search results keeps the current search, selected artist, and category. Submitting from the artwork page returns to the filtered feed.
- Retained the existing artwork profile menu and gallery navigation.

### Repositories

- `inkfig-user-FE` shares the search component across both routes.

### Files

- `src/features/home/GallerySearch.tsx` contains keyword and @artist search, keyboard selection, recent searches, and the existing hint and clear controls.
- `src/features/home/HomePage.tsx` derives the feed filter from the URL and renders the shared search.
- `src/features/works/ArtworkHeader.tsx` uses the shared search.
- `src/features/home/RecentSearches.tsx` assigns per-instance IDs so a mobile artwork overlay and its background can coexist.
- `tests/artwork-header.test.tsx` and `tests/foundation.test.mjs` verify the shared search and navigation.

### API

No API changes

### Database

No migration required

### Permissions and scope

- The web search reuses existing search and history endpoints. Backend authorization remains authoritative. Guest history stays in local browser storage.

### Frontend

Text search, recent searches, and the artist selector use the same UI in the feed and opened artwork. Both languages are supported.

### Verification

- [passed] `npm test -- --maxWorkers=4` ? 126 Node checks and 520 Vitest checks.
- [passed] `npm run build`.
- [passed] Local Chrome with mocked data verified feed-to-artwork navigation, retention of the query, distinct IDs, and new search submission in English desktop and Arabic mobile layouts.
- [not run] Production smoke test ? local implementation only.

### Deployment

Frontend Worker only. No special deployment steps, migration, or configuration changes.

### Git

- Branch: `fix/shared-gallery-search`
- Commit: `458ebf4`
- Push: pending authorization to publish the local frontend changes. The branch includes previously unpublished rollout work.

### Notes

None


## 2026-12-10 - Deploy the shared artwork search bar

### Request

Release the shared search bar and make production deployment the default for future InkFig changes unless the owner asks for a local preview.

### Changes

- Deployed frontend implementation `458ebf4` to Cloudflare Worker version `1c2c8187-2856-4a42-bda5-e161f318a6a4` at 100 percent traffic.
- Recorded the owner's release preference in the workspace and web project handoff.

### Repositories

- `inkfig-user-FE` direct production release.

### Files

- `docs/collaboration/tasks/INKFIG-SHARED-GALLERY-SEARCH-001.md` records live evidence.
- `docs/agent/PROJECT_STATE.md` records the owner's production default.

### API

No API changes

### Database

No migration required

### Permissions and scope

- The web frontend uses existing backend authorization and authentication scopes.

### Frontend

The live artwork page uses the feed search bar and retains the previous search when opened from results.

### Verification

- [passed] Both live language routes serve `index-DQ30TFzU.js`.
- [passed] Chrome using mock API data on the live build verified the feed-card-to-artwork search and new submission on English desktop and Arabic mobile.

### Deployment

Direct frontend Worker release. Previous version `4f11db0e-dc72-4425-ba80-c8efc47a90ff` is available for rollback.

### Git

- Branch: `fix/shared-gallery-search`
- Commit: `458ebf4`
- Push: production deployed directly. GitHub publication is tracked separately.

### Notes

None
## 2026-12-11 - Return exhibition uploads to their exhibition

Accepted background uploads started through Participate navigate to the selected exhibition in the current language. Regular uploads retain the homepage destination. Covers video on main. The existing synchronous photo flow already returns to the exhibition after publication. Verified through localized submission route tests. No API or database changes.


## 2026-12-09 - Publish photos in the background

### Request and changes

Reuse the application-level artwork upload queue so photo and exhibition-photo uploads continue while users browse after submitting. Show transferred-byte progress, localized success or retry feedback, and refresh gallery data after publication. Keep the existing video conversion path.

### Repositories and contracts

inkfig-user-FE only. No API, database, storage, permission or notification changes.

### Verification and deployment

See INKFIG-BACKGROUND-PHOTO-UPLOAD-001 for interaction and regression checks. Branch feat/background-photo-uploads. The frontend main workflow handles deployment after publication.


## 2026-12-09 - Harden background photo upload retry

### Request and changes

Recover photo drafts with a stable key, skip reupload when storage received the bytes, and retry publication directly after an acknowledged transfer. Provide contextual recovery with form metadata preserved. Remove the redundant photo exhibition check and abort image decoding on cancellation. Existing video tests were rerun.

### Verification and deployment

See INKFIG-BACKGROUND-PHOTO-UPLOAD-001 for local verification and release order. Local branch feat/background-photo-uploads. Release order after separate approval: apply Main System migration 20261209_033_add_photo_upload_key.sql, deploy and verify Main System, then deploy the frontend. No production action taken.


## 2026-12-10 - Harden photo processing and same-tab retry

The photo client reuses a successful dimension check for the same File and waits with bounded, abortable backoff only when the same draft is already being published. Normal transfer and publication still use three application requests. Same-tab recovery retains the file only while the job is actionable. Refresh recovery and automated cleanup are deferred. Relevant frontend tests, type checks and Vite/SEO build passed. The full suite still has the nine dated exhibition failures reproduced on the unchanged baseline.

See INKFIG-BACKGROUND-PHOTO-UPLOAD-001 for verification and release order. Branch feat/background-photo-uploads. Local only.


## 2026-12-10 - Harden background video upload

Video retry keeps the encoded file and upload key, and skips uploads already accepted by storage. Worker validates passthrough and final output. The existing compression settings and thumbnail design remain. Tests cover cover-only retry, exhibition retry, MOV conversion and photo regressions. Local Edge worker runs compared the same fixtures with the original implementation. The full frontend suite retains the same nine baseline exhibition failures. The existing local photo candidate is the frontend parent.

See INKFIG-VIDEO-UPLOAD-RECOVERY-001. Changes remain on local feat/video-upload-recovery. Release requires the prior pending Main System migrations and migration 035, followed by the backend and the matching frontend. Browser-reopen recovery and storage cleanup are deferred.


## 2026-12-11 - Return exhibition uploads to their exhibition

Accepted background uploads started through Participate navigate to the selected exhibition in the current language. Regular uploads retain the homepage destination. Covers both queued images and videos in the pending background upload candidate. Verified through localized submission route tests. No API or database changes.

## 2026-12-12 - Integrate approved background upload changes

Merged the five approved photo and video upload commits with frontend main, retaining the existing exhibition video redirect and covering photo and video redirects in both languages. The production build and 126 source checks passed. Vitest passed 525 tests and reported nine exhibition-suite failures.

Release branch release/approved-background-uploads. The existing GitHub Actions workflow handles deployment after the main push. Production rollout requires the matching Main System backend and migrations.

## 2026-12-12 - Stabilize exhibition tests

Fixed nine exhibition tests by controlling the clock for schedule-dependent cases and checking the heading or controls appropriate to each layout. The back navigation test now covers both layouts. Application source and deployment configuration are untouched.

Verification: all 535 Vitest tests, 126 source checks, and the production build passed. Branch fix/exhibition-test-clock. Approved for direct publication to main. The existing frontend workflow will report deployment status.


## 2026-12-12 - Pull and deploy background upload recovery

### Request

Pull all three GitHub repositories and publish incoming changes to production.

### Changes

- Deployed the integrated photo and video upload frontend while retaining live shared search and WebSocket/tab fixes. Incorporated an upstream test-only change that triggered a competing deployment.

### Repositories

- `inkfig-main-system` integrated `2fce378` and deployed.
- `inkfig-user-FE` integrated `bb434c7` and deployed.
- `inkfig-user-system` fetched at `489cd73` and requires no release.

### Files

- `src/features/works/VideoUploadProvider.tsx`, `UploadWorkPage.tsx`, upload clients and tests.

### API

`POST /api/v1/works/uploads` and `POST /api/v1/works/{work_id}/publish` use the upstream retry and publication-claim behavior. Existing authorization remains in force.

### Database

No frontend migration. Main applied three migrations before matching frontend activation.

### Permissions and scope

- Upload ownership and exhibition participation remain backend-validated. The standard public exhibition visibility checks passed.

### Frontend

Photo and video background recovery is live. A completed exhibition upload returns to its exhibition.

### Verification

- [passed] 126 Node tests and 538 Vitest tests passed. Production build passed. Live browser verified shared feed search with fixture data and zero extra artwork requests on tab return or an exhibition signal.
- [passed] Both API health endpoints. User migration ledger 27/27.
- [not run] Signed-in production upload. No live test artwork was created.

### Deployment

Direct AWS Lambda and Cloudflare release. Cloudflare Worker `cf6da72f-3fc7-4939-9114-69f804bf0e37` serves `index-DQFUzfZQ.js`. The Main rollback package was retained.

### Git

- Branch: `release/2026-12-12-uploads`
- Commit: `4320fd8`
- Push: upstream is already on GitHub. Integration commits are local. Production was released directly.

### Notes

GitHub frontend deployment can replace the integrated bundle until the previously unpushed fixes are merged into GitHub main.

## 2026-12-12 - Add the Explicit Content artwork report reason

The artwork report flow and admin filters support explicit_content in English and Arabic. Existing reasons and historical sexual_content reports remain available in their existing contexts. Profile reports cannot use the new reason.

Verification passed locally across the frontend and backend suites, the frontend build, and an isolated PostgreSQL migration test. Branch feature/explicit-artwork-report-reason. Release order: apply the user-system migration and deploy its API before releasing the frontend.

## 2026-12-12 - Screen uploaded photos for content review

### Request

Implement the approved upload notice and content review UI. Show the same hint on work rows and in details without showing caption names or percentages.

### Changes

- Display the pending-review notice when a public photo upload receives the backend hold.
- Add Reports → Review Content with pending, approved, and rejected statuses, a paginated queue, signed thumbnails, work details, and administrator actions.
- Reuse the same hint for exhibition review rows and work details. Existing exhibition decisions clear it.
- Localize the new UI and uploader rejection notification in English and Arabic.

### Repositories

- `inkfig-user-FE`: web workflow, notifications, localization, and test coverage.
- `inkfig-main-system`: screening and review state.

### Files

- `src/features/reports/ContentReviewQueue.tsx`: review queue and moderator controls.
- `src/features/works/ContentReviewHint.tsx`, `ContentReviewNotice.tsx`: shared hint and upload popup.
- `src/features/works/VideoUploadProvider.tsx`, `worksApi.ts`: pending response handling for background photo uploads.
- `src/features/exhibitions/MyExhibitionSubmissionsPage.tsx`: exhibition row and popup hint.
- `src/features/notifications/ModeratedArtworkNotification.tsx`: localized content rejection notification.

### API

- Consumes the main backend's publish 202 response and content review GET and PATCH endpoints. Existing report endpoints retain their behavior.

### Database

No frontend migration required. Backend migration is `20261212_036_photo_content_review.sql`.

### Permissions and scope

- The Reports review section follows the existing `reports.manage` frontend gate. The backend independently validates both queue access and decisions.
- The exhibition reviewer sees the hint in the existing review scope.

### Frontend

- Existing Reports and exhibition styling, dialog controls, responsive shared components and RTL layout are reused. The queue provides loading, retry, empty, and pagination states.

### Verification

- [passed] `npm test` — 540 Vitest tests passed plus all Node source checks.
- [passed] `npm run build` — TypeScript, Vite, and SEO build.
- [passed] Chrome localhost preview of the popup and reviewer flows.
- [passed] Verified the deployed production HTML served the updated moderation bundle.
- [not run] Authenticated live upload and moderation decision — no production fixture was created.

### Deployment

- Cloudflare Worker version `0412ac56-5c1e-4988-82c5-a16f5179b2d9` serves `index-DCw1wFtO.js`.
- Backend rollout and migration completed before the web deployment.

### Git

- Branch: `main` in the isolated checkout.
- Commit: `facafe5`.
- Push: blocked by automatic approval review for writing to the default branches.

### Notes

The comparison categories and numeric scores are internal. The approved demo provided the visual reference for the notice and hint.


## 2026-12-12 - Review uploaded videos for explicit content

### Request

Screen original uploaded videos as part of upload processing. Hold flagged public videos for moderator review and show an advisory hint with a playable timestamp in exhibition review.

### Changes

- Sample frames at roughly two-second intervals and retain both the whole-video embedding and sampled frame embeddings. Hold a public video if a sampled frame scores at least 0.42 against the explicit sexual activity caption. The strongest match provides the timestamp.
- Keep flagged public videos private. The moderator previews the exact scanned copy. Approval publishes it. Rejection removes the held assets and sends the existing content-removal notification without requiring a written reason.
- Attach the same review hint and flagged timestamp to exhibition submissions. Existing exhibition approval controls visibility and clears the hint.
- Existing photo thresholds, watermarking, search, and tagging behavior are unchanged. Existing videos were not backfilled.

### Repositories

- `inkfig-main-system` — video screening, storage, and review API.
- `inkfig-user-FE` — web upload progress, video review preview, and timestamp control.

### Files

- `inkfig-main-system/migrations/20261212_037_video_content_screening.sql` — review timestamp, publication checkpoint, and frame vectors.
- `inkfig-main-system/src/app/services/video_content_screening.py` and `src/app/services/work_service.py` — caption scoring and upload decisions.
- `inkfig-main-system/src/infrastructure/integrations/work_video.py` and `r2_video_storage.py` — frame sampling and private review copies.
- `inkfig-user-FE/src/features/works/VideoUploadProvider.tsx`, `ContentReviewTimestamp.tsx`, and `src/features/reports/ContentReviewQueue.tsx` — upload feedback, video seeking, and moderator preview.

### API

- `POST /api/v1/works/{work_id}/publish` — returns 202 with `pending_review` for a held public video, and 204 on ordinary completion. Existing validation, permissions, and publication retry behavior apply.
- `GET /api/v1/works/content-review` — includes video media type, temporary signed preview, and nullable `video_timestamp_ms` under existing queue filters and pagination.
- `PATCH /api/v1/works/content-review/{work_id}` — handles approval and rejection for held video assets under the existing decision contract.
- Authorized exhibition review responses may include `content_flag_timestamp_ms`.

### Database

- Migration: `20261212_037_video_content_screening.sql`.
- Adds nullable timestamp and checkpoint columns, plus `work_video_frame_embeddings` with a work foreign key that cascades on delete, a work and timestamp primary key, a timestamp range check, model metadata, 1024-dimensional vectors, and row-level security. No existing rows are backfilled. Roll back application code first and preserve moderation records while held assets are pending.

### Permissions and scope

- Work upload permission and backend ownership validation are required for publication.
- The backend limits the public queue and decisions to authorized report moderators, including system administrators. Existing exhibition management permissions gate exhibition hints and timestamps.
- Signed private video previews are issued only within the authorized review flow.

### Frontend

- Public web upload progress includes Checking video content, followed by normal completion or the under-review popup.
- Exhibition upload retains the normal confirmation. Review rows and details show the shared hint. The Reports queue and exhibition details support seeking to the flagged frame.
- English and Arabic copy are included. Caption and similarity score remain internal.

### Verification

- [passed] `python -m mypy src tests` — 120 files.
- [passed] `python -m pytest -q` — 250 passed and 2 skipped.
- [passed] Frontend production build and `npm test` — 126 Node checks and 541 Vitest tests.
- [passed] Production migration ledger, private storage configuration, frame table protections, main API health HTTP 200, anonymous moderator queue HTTP 401, and new production web asset HTTP 200.
- [not run] Authenticated production upload and moderator decision — no production fixture was created.

### Deployment

- Migration 037 applied before the main API Lambda release. The web bundle was deployed directly to Cloudflare Worker `inkfig-user-fe`, version `71f37d5c-c4c3-48de-b377-801d8abcf046`. The production site serves `/assets/index-Y1x3OxNS.js`. No new environment variables are required.

### Git

- Branch: `main` in both isolated checkouts.
- Commit: `1468762` for Main System and `0c0151d` for the web frontend.
- Push: blocked by the automatic review of default-branch pushes that trigger deployment. Both components were released directly.

### Notes

A brief scene between sampled frames can go undetected. The live R2 bucket lifecycle policy could not be read with the available credentials. The review snapshot has a dedicated prefix.
## 2026-12-13 - Use minute and second timestamps for video trim inputs

The Start and End fields accept MM:SS and omit the units in both languages. Untouched timestamps preserve fractional positions selected through the timeline. Edited values use the existing numeric trim limits.

Branch fix/video-trim-timestamps. Regression coverage checks timestamps, invalid input, Arabic digits, and the clip limit. The frontend main workflow handles deployment after publication.

## 2026-12-13 - Mask the video trim timestamp inputs

Start and End use overwrite-style timestamp editing with a fixed colon, zero-filled deletion, digit navigation, pasted timestamps, and a numeric mobile keyboard. Values commit through the existing trim function on blur or Enter. Filmstrip changes refresh the fields and preserve fractional trim positions.

Branch fix/video-trim-input-mask. No API or database changes. Regression coverage checks keyboard input, cursor movement, Arabic digits, trim constraints, and filmstrip synchronization.

## 2026-12-13 - Limit source videos to two minutes

Reject source videos longer than 120 seconds as soon as the upload page reads their metadata. Worker-based preparation rejects the file before decoding frames. Native preview uses the same limit. English and Arabic explain the limit, and the file picker is cleared for a replacement.

Branch fix/video-source-duration-limit. Frontend only. The existing 1 to 20 second trim and published clip bounds are preserved. Release through the existing frontend workflow.

## 2026-12-13 - Merge Content Review and video trimming for the frontend release

### Request

Unify the local production Content Review frontend and the latest partner commits on GitHub main so future builds include both.

### Changes

- Preserve Reports → Review Content, the held-upload notice, video review timestamps, and the existing exhibition hints.
- Incorporate timestamp editing and the two-minute source limit for the trim editor. Preserve the history from both checkouts.
- Add a regression test that opens a flagged video through Reports and seeks to its flagged timestamp.

### Repositories

- `inkfig-user-FE` — integrates the local frontend release and partner commits through `f800418`.

### Files

- `src/features/works/UploadWorkPage.tsx`, `VideoTrimEditor.tsx`, `videoEditFrames.worker.ts` — merged partner video trimming behavior.
- `src/features/admin/AdminReportsPage.tsx`, `src/features/reports/ContentReviewQueue.tsx` — retained the review tab and queue integration.
- `src/i18n/resources.ts` — preserve moderation and trim copy in English and Arabic.
- `tests/report-live.test.tsx` — reviewer navigation and seek regression.

### API

No API changes.

### Database

No migration required.

### Permissions and scope

- Retains the existing Reports management permission and backend moderation authorization.

### Frontend

The merged upload flow and the moderation tab ship in the same web build. Existing notification counters and shared gallery search from the local release carry forward.

### Verification

- [passed] `npm test` — 126 Node checks and 549 Vitest tests.
- [passed] `npm run build` — TypeScript, Vite, and SEO.
- [passed] Verified the built bundle includes review and trimming code.

### Deployment

Release the verified frontend commit to the existing Cloudflare Worker. No backend or database deployment is required for this frontend merge.

### Git

- Branch: `release/integrate-content-review-video-trim`, targeting `main` on GitHub.
- Commit: this frontend merge.
- Push: pending at the time of this integration entry.

### Notes

A newer frontend release from GitHub main had excluded the unpublished Content Review components. This merge removes that divergence. Publication and live results are recorded in the release handoff.

## 2026-12-13 - Link uploaders from Content Review

### Request

Show the uploader’s avatar and name in each Content Review row and in the work details. Open the uploader’s profile from either location.

### Changes

- Return the uploader ID and public avatar URL in the existing moderation queue response.
- Display the existing profile avatar with an initial fallback. Accept both table and preview profile links without activating the whole table row.
- Keep review permissions, media previews, sorting, and moderation decisions unchanged.

### Repositories

- `inkfig-main-system`: moderation queue API.
- `inkfig-user-FE`: uploader identity, profile navigation, and interaction coverage.

### Files

- `src/entities/dto/content_review.py`, `src/infrastructure/repositories/work_repository.py`: response fields and profile lookup.
- `src/features/reports/ContentReviewQueue.tsx`, `src/features/reports/contentReviewApi.ts`, `src/features/works/contentReview.css`: clickable avatar and name in both views.
- `tests/report-live.test.tsx`: verify avatar, links, profile navigation, and video seeking.

### API

- `GET /api/v1/works/content-review`: adds `owner_user_id` and nullable `artist_avatar_url`. Existing pagination and status filters apply. Authorization remains backend-enforced.

### Database

No migration required. Reads the existing review owner and profile avatar path.

### Permissions and scope

- Existing content-review management access and public profile rules apply.

### Frontend

- The uploader’s name and avatar link to the profile route for the current language. The preview remains keyboard-accessible.

### Verification

- [passed] Main System `pytest -q` — 255 passed and 2 opt-in tests skipped.
- [passed] Main System `mypy src tests`.
- [passed] Frontend `npm test` — 675 checks, including the reviewer interaction.
- [passed] Frontend `npm run build`.

### Deployment

Release Main System first, then the web frontend. No migrations or environment changes are required.

### Git

- Branch: isolated checkout targeting `main`.
- Commit: the accompanying implementation commit.
- Push: awaiting preflight at entry creation. See the release handoff for the outcome.

### Notes

The frontend renders an initials badge when the avatar is missing or unavailable.

## 2026-12-13 - Clarify upload file requirements

The upload file panel presents separate icon-led rows for image formats, video formats, and minimum image dimensions. English and Arabic distinguish the two-minute video source limit from the 20-second published clip limit.

Branch style/upload-file-requirements. Frontend copy and styling only. Release through the normal frontend workflow.

## 2026-12-13 - Unify avatar rendering

### Request
Use one reusable avatar with the artwork card fallback style.

### Changes
ProfileAvatar now renders identity avatars across the frontend. Each placement retains its own dimensions and uses the same centered fallback when the photo is missing or fails to load.

### Repositories
InkFig User Frontend.

### Files
Avatar component and consumers, avatar styles, and related tests.

### API
No API changes.

### Database
No migration required.

### Permissions and scope
Frontend presentation only.

### Frontend
Includes the navbar, cards, profile and connections, mobile navigation, exhibition submissions, and admin reports.

### Verification
Results are recorded in the task handoff.

### Deployment
Normal frontend workflow.

### Git
Branch fix/shared-avatars. Local implementation.

### Notes
[Task handoff](docs/collaboration/tasks/INKFIG-SHARED-AVATARS-001.md).

## 2026-12-13 - Limit avatar sharing to fallback initials

### Request
Restore the original appearance, rendering and behavior of actual profile pictures.

### Changes
Only initial badges use the shared component and styling. Existing image branches, markup, load and error handling, data sources and photo CSS are restored.

### Repositories
InkFig User Frontend.

### Files
Avatar initial component, consumers, stylesheet and task handoff.

### API
No API changes.

### Database
No migration required.

### Permissions and scope
Frontend fallback presentation only.

### Frontend
Fallback initials retain location-specific sizes and use the post-card colors.

### Verification
See the task handoff for frontend results and the source comparison.

### Deployment
Local only at owner request.

### Git
Branch fix/shared-avatars. See the accompanying revision commit.

### Notes
This entry supersedes the initial shared-avatar approach above.

## 2026-12-13 - Match navbar fallback to card avatars

### Request
Remove the gradient, border and shadow from the navbar fallback initial.

### Changes
Scope the plain trigger and matching card font sizes to the navbar summary that contains a fallback initial.

### Repositories
InkFig User Frontend.

### Files
Shared stylesheet and card presentation regression check.

### API
No changes.

### Database
No migration required.

### Permissions and scope
Fallback styling only. Real photos retain their existing styles.

### Frontend
The circle retains the navbar dimensions in both directions and themes.

### Verification
See the shared avatar handoff.

### Deployment
Local only. Normal frontend workflow when released.

### Git
Branch fix/navbar-fallback-avatar.

### Notes
[Shared avatar handoff](docs/collaboration/tasks/INKFIG-SHARED-AVATARS-001.md).

## 2026-12-13 - Revert avatar unification

### Request
Revoke avatar commits 68ff799, 19fb6ae and 8d3690c.

### Changes
Restored frontend source and tests to the pre-avatar state at 5b26a30.

### Repositories
InkFig User Frontend.

### Files
Avatar rendering, styles, regression test and related handoff.

### API
No changes.

### Database
No migration required.

### Permissions and scope
Frontend avatar rollback only.

### Frontend
Restores the original photo and fallback appearance and behavior.

### Verification
Frontend source and tests match the pre-avatar snapshot. See the task handoff.

### Deployment
Normal frontend workflow after push.

### Git
Branch revert/avatar-unification. The rollback preserves published history.

### Notes
This entry supersedes the three avatar changes above.

## 2026-12-13 - Remove the navbar initial background

### Request
Remove the rectangular background behind the navbar profile initial.

### Changes
Make the direct fallback child transparent and inherit the profile button text color.

### Repositories
InkFig User Frontend.

### Files
src/styles.css.

### API
No changes.

### Database
No migration required.

### Permissions and scope
Navbar fallback only.

### Frontend
The surrounding circle, profile photos, and avatars in other locations retain their existing styles.

### Verification
See the shared avatar handoff.

### Deployment
Normal frontend workflow after the approved main push.

### Git
Branch fix/navbar-initial-background.

### Notes
This is a scoped CSS fix following the avatar unification rollback.

## 2026-12-13 - Remove the legacy sexual content filter option

### Request
Remove Sexual content from the admin report reason dropdown.

### Changes
Use the current artwork reasons for administrator filtering. Keep the existing labels for historical rows.

### Repositories
InkFig User Frontend.

### Files
Report reason options and filter regression test.

### API
No changes.

### Database
No migration required.

### Permissions and scope
Admin filter presentation only.

### Frontend
Explicit Content remains available in both languages.

### Verification
See the task handoff.

### Deployment
Normal frontend workflow when released.

### Git
Branch fix/remove-legacy-report-filter.

### Notes
[Task handoff](docs/collaboration/tasks/INKFIG-REMOVE-LEGACY-REPORT-FILTER-001.md).

## 2026-12-13 - Standardize Arabic explicit content wording

### Request
Use the same Arabic translation for Explicit Content throughout InkFig.

### Changes
Align the review badge, upload review message and removal notification with the artwork report label.

### Repositories
InkFig User Frontend.

### Files
src/i18n/resources.ts.

### API
No changes.

### Database
No migration required.

### Permissions and scope
Arabic copy only.

### Frontend
The English text and moderation behavior are unchanged.

### Verification
Source search and frontend checks recorded in the task handoff.

### Deployment
Normal frontend workflow when released.

### Git
Branch fix/arabic-explicit-content-wording.

### Notes
[Task handoff](docs/collaboration/tasks/INKFIG-ARABIC-EXPLICIT-WORDING-001.md).

## 2026-12-13 - Convert unsupported image uploads in the browser

### Request
Accept additional photo formats and convert them on the frontend.

### Changes
Shared browser image conversion handles browser-decodable raster inputs with JPEG or PNG output. The watermark path converts JPEG to PNG and caps converted logos at 2048 pixels per longest side.

### Repositories
InkFig User Frontend.

### Files
Image conversion utility, image upload entry points, localized feedback and tests.

### API
Existing upload formats and limits apply.

### Database
No migration required.

### Permissions and scope
Frontend photo preparation only.

### Frontend
Artwork images, profile pictures, exhibition banners and exhibition logos. Existing accepted image types follow their existing paths.

### Verification
See the task handoff.

### Deployment
Normal frontend workflow when released.

### Git
Branch feature/browser-image-conversion.

### Notes
[Task handoff](docs/collaboration/tasks/INKFIG-BROWSER-IMAGE-CONVERSION-001.md).

## 2026-12-13 - Accept MKV video sources

### Request
Support additional browser-processable video inputs.

### Changes
Accept MKV at selection and prefer copying eligible H.264/AAC tracks into MP4 before falling back to browser conversion. Localize preparation failures.

### Repositories
InkFig User Frontend.

### Files
Video source detection, upload form, background preparation, conversion and translations.

### API
Published formats and limits remain the same.

### Database
No migration required.

### Permissions and scope
Frontend MKV source handling.

### Frontend
Uses the existing editor, cover selection and publishing flow.

### Verification
See the task handoff.

### Deployment
Normal frontend workflow when released.

### Git
Branch feature/mkv-video-source.

### Notes
[Task handoff](docs/collaboration/tasks/INKFIG-MKV-VIDEO-SOURCE-001.md).

## 2026-12-13 - Show the strongest possible exhibition duplicate to reviewers

### Request
Warn reviewers at 80% similarity and open the closest earlier artwork from the submission row.

### Changes
- Return one optional possible_duplicate object on manager rows using exact pgvector cosine similarity for matching models. Exclude the same work, later submissions, inactive artists and unpublished works.
- Reuse the private submission preview for the red badge. Keep normal row clicks and review decisions unchanged.

### Repositories
- `inkfig-main-system`: reviewer match selection and response.
- `inkfig-user-FE`: localized badge and matched artwork preview.

### Files
- `src/features/exhibitions/exhibitionApi.ts`: optional response field.
- `src/features/exhibitions/MyExhibitionSubmissionsPage.tsx`: badge and private preview navigation.
- `src/features/exhibitions/mySubmissionRows.css`: responsive red warning and focus styling.
- `src/i18n/resources.ts`: English and Arabic strings.
- `tests/exhibitions.test.tsx`: private preview and personal view tests.
- `docs/agent/PROJECT_STATE.md`, `docs/collaboration/tasks/INKFIG-EXHIBITION-DUPLICATE-001.md`: release record.

### API
- `GET /api/v1/exhibitions/{id}/submissions?scope=manage`: optional possible_duplicate only for a qualifying earlier submission in the same or a past exhibition. Filters and pagination apply to the source queue. No public or mine match metadata.
- `GET /api/v1/exhibitions/{id}/submissions/{submissionId}/artwork?scope=manage`: existing on-demand private preview. Authentication and management checks remain in effect. Missing artwork returns 404.

### Database
No migration required. The manager query reads existing original work_embeddings, including whole-video embeddings. No new storage, backfill or model call.

### Permissions and scope
The backend enforces exhibitions.manage for supervisors, admins and system administrators across exhibitions. Owner access alone does not grant review access. No organization or store scope applies.

### Frontend
Review Submissions shows a keyboard-accessible warning button. It opens a read-only popup with the matching exhibition and percentage. Existing loading, empty and error states remain in use. No mobile app changes.

### Verification
- [passed] python -m pytest -q --disable-warnings — 285 passed, 2 opt-in checks skipped.
- [passed] python -m mypy src tests — 124 files.
- [failed] initial isolated exhibition runs — stale withdrawal message assertion and ambiguous transaction row order.
- [passed] isolated PostgreSQL 18.6 and pgvector 0.8.6 exhibition workflow after fixing the test, including 0.80, lower scores, incompatible models, stronger past match, deletion and personal scope.
- [passed] sam validate --lint and sam build.
- [passed] npm test — 126 Node and 555 Vitest tests. npm run build passed with a bundle-size warning.
- [passed] live API health, schema, anonymous 401 checks, five public rows without private metadata and exact English/Arabic JS and CSS asset comparisons.
- [not run] signed-in production badge click — verified using test fixtures instead of creating production submissions.

### Deployment
Direct AWS main API then Cloudflare web deployment completed. No configuration or migration required. The production Lambda preserves the prior video logging behavior in three unrelated files.

### Git
- Branch: `main`
- Commit: `a9d9da267b64e9e16190eab79eaa78f868eaeb3a`
- Push: successful

### Notes
Similarity is advisory. Missing embeddings produce no match. Monitor exact comparison cost as the number of exhibition submissions grows.

## AVI source support

### Request
Accept AVI video uploads through frontend MP4 preparation.

### Changes
Lazily load a pinned single-threaded FFmpeg worker for AVI. Copy compatible video and audio tracks or encode H.264/AAC before opening the existing video editor.

### Repositories
Frontend only.

### Files
UploadWorkPage, videoSource, prepareAviSource, translations, Vite configuration, and dependency manifests.

### API
Existing upload formats and publication limits apply.

### Database
No migration required.

### Permissions and scope
AVI source files only.

### Frontend
Localized preparation and error messages. Replacing the selection or navigating away cancels preparation.

### Verification
See the task handoff.

### Deployment
Local only.

### Git
Branch feature/avi-video-source.

### Notes
[Task handoff](docs/collaboration/tasks/INKFIG-AVI-VIDEO-SOURCE-001.md).

## 2026-12-14 - Show possible duplicates inside reviewer artwork details

### Request
Show the same possible duplicate badge on the opened submission as on its review row.

### Changes
- Reuse the clickable warning and open the strongest earlier match on demand. Closing it returns to the original dialog or the list depending on where it was opened.
- Preserve the explicit content warning, 80% threshold and manual review decisions.

### Repositories
- `inkfig-user-FE` web only.

### Files
- `src/features/exhibitions/MyExhibitionSubmissionsPage.tsx` shares the private badge.
- `src/features/exhibitions/mySubmissionPopup.css` wraps the status and warnings.
- `src/features/exhibitions/useExhibitionArtworkNavigation.ts` allows a nested history entry.
- `tests/exhibitions.test.tsx` checks transitions and privacy.
- `docs/agent/PROJECT_STATE.md` and `docs/collaboration/tasks/INKFIG-EXHIBITION-DUPLICATE-001.md` record the release.

### API
No API changes

### Database
No migration required

### Permissions and scope
Existing backend manager authorization applies to supervisors, admins and system administrators. No new permission. No duplicate metadata in personal or public views.

### Frontend
Review submissions in English and Arabic. The earlier work stays read-only and does not inherit the current work's flags.

### Verification
- [failed] Initial npm run build — missing pinned AVI dependency in isolated checkout. Installed from lockfile and reran.
- [passed] npm test -- --pool=threads --maxWorkers=3 — 126 Node and 556 Vitest tests.
- [passed] npm run build — TypeScript and production build with chunk size warning.
- [passed] Chrome with deployed assets and mocked private data — verified both warnings, closest match and return via Close, Back and Escape on desktop, phone and RTL layouts.
- [not run] Authenticated live submission review — used fixtures to avoid changing real submissions.

### Deployment
Deployed directly to Cloudflare and verified both hosted bundles against local files. No new configuration.

### Git
- Branch: `main`
- Commit: `2fcf49a`
- Push: successful

### Notes
The build includes main through a27fee5 with its browser AVI conversion dependency.

## 2026-12-14 - Align Review Submissions rows

### Request
Keep all review rows and their sections aligned regardless of warnings, actions or text lengths.

### Changes
- Use fixed grid positions for the thumbnail, title, artist, status, both warnings and each action. Missing controls leave space without adding focus targets.
- Preserve the original artwork preview, duplicate preview, personal submissions, backend decisions and permissions.

### Repositories
- `inkfig-user-FE` web only.

### Files
- `src/features/exhibitions/MyExhibitionSubmissionsPage.tsx` groups warnings and names the withdrawal actions.
- `src/features/exhibitions/mySubmissionRows.css` defines responsive review grids and title truncation.
- `tests/exhibitions.test.tsx` checks simultaneous flags and selective actions.
- `docs/agent/PROJECT_STATE.md`, `docs/agent/SCREENS.md` and `docs/collaboration/tasks/INKFIG-EXHIBITION-REVIEW-ROWS-001.md` record the release.

### API
No API changes

### Database
No migration required

### Permissions and scope
Existing backend manager authorization remains in force for supervisors, admins and system administrators. No new permissions.

### Frontend
Review submissions only. English and Arabic layouts adapt to the list width. Long titles show an ellipsis. Small phone controls retain their labels.

### Verification
- [failed] Initial Chrome layout checks — mobile title and withdrawal label overlapped other cells. Fixed grid placement and reran.
- [passed] npm test -- --pool=threads --maxWorkers=3 — 126 Node tests and 557 Vitest tests.
- [passed] npm run build — TypeScript and production build with bundle size advisory.
- [passed] Chrome with six simulated submissions, 24 widths from 320 to 2560 pixels in both languages. Checked alignment, overlap, overflow and preview interactions. Repeated with the exact hosted JS and CSS.
- [not run] Signed-in live moderation — private requests mocked to preserve production records.

### Deployment
Direct Cloudflare deployment 6a9797a4-20fa-4265-aabb-33a0269bb319. No configuration changes.

### Git
- Branch: `main`
- Commit: `6ac7f48`
- Push: successful

### Notes
Optional controls leave intentional gaps to keep the remaining controls stationary.

## 2026-12-14 - Equal review warning heights

### Request
Make both review tags the same height.

### Changes
- Share a 2.75rem minimum height between the explicit content and duplicate warnings. Preserve widths, colors, actions and status layout.

### Repositories
- `inkfig-user-FE` web only.

### Files
- `src/features/exhibitions/mySubmissionRows.css` scopes the rule to review rows and the reviewer artwork popup.
- `docs/agent/PROJECT_STATE.md` and `docs/collaboration/tasks/INKFIG-EXHIBITION-REVIEW-ROWS-001.md` record verification.

### API
No API changes

### Database
No migration required

### Permissions and scope
Existing backend manager authorization for supervisors, admins and system administrators is unchanged.

### Frontend
English and Arabic Review Submissions list and details. No other pages changed.

### Verification
- [failed] Initial npm test — two unhandled window references in artwork-header search history teardown.
- [passed] npm test -- --pool=threads --maxWorkers=3 — unchanged rerun passed 126 Node and 557 Vitest tests.
- [passed] npm run build — chunk size warning.
- [passed] Chrome with production JS and CSS and simulated private submissions — 44px for both warnings in 48 list and 8 dialog cases.

### Deployment
Direct Cloudflare deployment verified. No configuration changes.

### Git
- Branch: `main`
- Commit: `7f616a5`
- Push: successful

### Notes
Search history code was unchanged.

## 2026-12-14 - Compact review actions and thinner row warnings

### Request
Publish the approved preview with grouped actions and two equally thin warning tags.

### Changes
- Keep row sections aligned. Center one warning or stack both with an 8px gap. Keep adjacent actions 8px apart even when an action is absent.
- Keep the duplicate target 44px tall and its visible label 38px. Preserve details styling, moderation behavior and personal submissions.

### Repositories
- `inkfig-user-FE` web only.

### Files
- `src/features/exhibitions/MyExhibitionSubmissionsPage.tsx` groups statuses and warnings independently.
- `src/features/exhibitions/mySubmissionRows.css` packs available controls inside the existing responsive grid.
- `tests/exhibitions.test.tsx` checks warning groups and adjacent available actions.
- `docs/agent/PROJECT_STATE.md`, `docs/agent/SCREENS.md` and `docs/collaboration/tasks/INKFIG-EXHIBITION-REVIEW-ROWS-001.md` record release and verification.

### API
No API changes

### Database
No migration required

### Permissions and scope
Existing manager authorization remains enforced by the backend for supervisors, admins and system administrators. No new permissions.

### Frontend
Review Submissions in English and Arabic. Phone layouts wrap deletion actions as a pair. The artwork details popup retains its existing warning height.

### Verification
- [passed] npm test -- --pool=threads --maxWorkers=3 — 126 Node and 557 Vitest tests.
- [passed] npm run build — production build with a chunk size advisory.
- [passed] Chrome on local and byte-matched hosted assets — 25 widths per language from 320 to 2560px, equal row heights, 38px tags, 44px duplicate tap area, 8px action spacing and both preview interactions.
- [not run] Real moderation actions — used simulated private submissions.

### Deployment
Direct Cloudflare deployment 16a1245c-597a-4311-9b35-c9db55964fad verified. No configuration changes.

### Git
- Branch: `main`
- Commit: `fde9503`
- Push: successful

### Notes
Fixed section widths still allow empty space around a group when fewer actions are available.

## Artwork card artist name direction

### Request
Fix truncation of English artist names in the Arabic feed.

### Changes
Set the artist name's direction from its text with the HTML dir attribute.

### Repositories
Frontend only.

### Files
src/features/feed/PostCard.tsx.

### API
No API changes.

### Database
No migration required.

### Permissions and scope
Shared feed and related artwork cards.

### Frontend
The avatar and like control continue to follow the page direction. The name truncates according to its own direction.

### Verification
Production build and frontend test suite.

### Deployment
Local only.

### Git
Branch fix/feed-artist-name-direction.

### Notes
No custom language detection or CSS override.

## 2026-12-14 - Final exhibition decisions, history and scoped removal

### Request
Keep artwork originals and separate pending reviews, deletion requests and completed decisions. Give supervisors, admins and system administrators exhibition-only removal, with aligned clickable rows in both languages.

### Changes
- Finalize each submission once. An identical retry creates no duplicate decision. An opposite decision returns 409.
- Store one record per completed decision with the actor, time, title and applicable reasons. Keep unreviewed deletion requests out of History. A rejected withdrawal leaves the approval in force.
- Keep original artwork after rejection or removal. Remove participation from public eligibility, voting, leaderboard and matching on accepted withdrawal or direct removal. Existing watermark cleanup is unchanged.
- Preserve immediate pending withdrawal, the 10-entry limit, duplicate threshold, global deletion rights and mobile app.

### Repositories
- `inkfig-main-system` — workflow, authorization, migrations, private history and previews.
- `inkfig-user-FE` — queues, reasons, fixed rows, menus and notifications.

### Files
- `docs/agent/PROJECT_STATE.md`, `docs/collaboration/tasks/INKFIG-EXHIBITION-HISTORY-001.md`, `AGENT_FEATURE_LOG.md` — handoff.
- `src/features/exhibitions/MyExhibitionSubmissionsPage.tsx`, `src/features/exhibitions/mySubmissionRows.css` — sections, navigation, reasons, aligned rows and previews.
- `src/features/exhibitions/ExhibitionWorkMenu.tsx`, `src/features/exhibitions/exhibitionWorkMenu.css`, `src/features/exhibitions/ExhibitionArtworkCard.tsx`, `src/features/exhibitions/ExhibitionLeaderboardPage.tsx` — actions and confirmation.
- `src/features/exhibitions/exhibitionApi.ts`, `src/features/notifications/notificationApi.ts`, `src/i18n/resources.ts`, `src/api/describeActionError.ts` — data, errors and localization.
- `tests/exhibitions.test.tsx` — menu, reason and history tests.

### API
- `GET /api/v1/exhibitions/{id}/submissions` — manage with pending filter, withdrawals and history support private pagination and counts. Filter History by decision. Personal scope supports retained removals. No new public decision data.
- `GET /api/v1/exhibitions/{id}/submissions/{submission_id}/artwork` — owner or reviewer preview including approved legacy withdrawals.
- `PATCH /api/v1/exhibitions/{id}/submissions/{submission_id}` and `PATCH /api/v1/exhibitions/{id}/submissions/{submission_id}/withdrawal` — final review and separate withdrawal decisions.
- `POST /api/v1/exhibitions/{id}/works/{work_id}/remove` — approved entries only, 3 to 255 character reason. Returns 204, 401/403 for unauthorized access, 409 for ineligible status or 422 for invalid reason.

### Database
- Main migration `20261214_038_exhibition_remove_work_permission.sql` adds three role grants.
- Main migration `20261214_039_exhibition_submission_history.sql` adds removed status, submission_removed notification type and private decision history with RLS, exhibition cascade, snapshot identifiers, identity key, timestamp default, paging and uniqueness indexes. Existing decisions and withdrawal audits imported. No fabricated events. Rollback needs schema compatibility for removed rows and notification events. Preserve history before any rollback.
- Applied both migrations. 22 approvals, 4 rejections, 5 declined withdrawal requests imported. No user backend or web migration.

### Permissions and scope
Backend checks active verified accounts and exhibitions.manage for review, blocking and history, exhibitions.remove_work for direct removal and exhibitions.participate plus ownership for private participation. All three reviewer roles can remove entries across exhibitions. No organizational scope or extra works.delete_any grants.

### Frontend
Review Submissions has Pending, Deletion requests and History with counts, filters, paging, loading, empty and error states. Both languages support fixed responsive rows, full details and reasons. Three-dot menus on review records, gallery and leaderboard support confirmed removal. Block participant lives in review menus. Personal records keep the original private preview.

### Verification
- [passed] python -m pytest -q --disable-warnings — 286 passed, 2 opt-in checks skipped. python -m mypy src tests — 124 files.
- [passed] Isolated PostgreSQL and pgvector workflow with 67 SQL migrations, private previews, duplicate requests, immutable decisions, role checks and fallback after separate deletion. Windows fixture uses built-in UUID support.
- [passed] sam validate --lint and sam build --cached.
- [passed] npm test — 126 Node and 559 Vitest tests. npm run build passed with a large chunk warning.
- [passed] Local headless Chrome with synthetic data — 56 layouts from 320px to 1600px, English and Arabic. Opened and closed details for all four lists. Corrected Arabic reason overflow at 1024px.
- [passed] Lambda package digest, health, OpenAPI, private scope 401 checks, five public rows and production migration ledger.
- [not run] Signed-in production changes to avoid acting on real submissions.

### Deployment
Main migrations 038 and 039 applied before the direct AWS main API update (revision ffda6a4d-1017-411f-bdf7-c9939811868e), then Cloudflare Worker 7ebbd5f5-7e1c-4fab-b647-a9cb7a77b13c. English and Arabic CSS and JS verified byte for byte. No configuration changes.

### Git
- Branch: `main`
- Commit: `9625fb036d1c8b2c92ae11fcd0a3cbc71c87adf5`
- Push: successful

### Notes
A new login refreshes permission data. Historical migration uses surviving decisions and available withdrawal audits. Previous overwritten decisions cannot be reconstructed from these sources.

## 2026-12-14 - Remove approved entries from exhibition detail popups

### Request

Show the three-dot removal menu in approved artwork popups for reviewers who can remove exhibition works.

### Changes

- Place the existing menu beside the creator in the gallery, leaderboard, deletion request and history previews.
- Check membership in this exhibition for public previews and current approval for private previews. Hide the action in personal and duplicate comparison previews.
- Keep the options inside the native dialog. Escape dismisses the menu or confirmation first. A successful removal closes the preview and refreshes the affected list.
- Preserve reason validation, existing review decisions, original files, regular artwork actions and Flutter behavior.

### Repositories

- `inkfig-user-FE` - popup integration and regression tests.

### Files

- `src/features/home/ArtworkDetailModal.tsx` - pass through the existing creator action slot.
- `src/features/exhibitions/ExhibitionArtworkPopup.tsx` - check public membership.
- `src/features/exhibitions/MyExhibitionSubmissionsPage.tsx` - gate reviewer actions by current status.
- `src/features/exhibitions/ExhibitionWorkMenu.tsx` and `ExhibitionArtworkDialog.tsx` - dialog layering and Escape handling.
- `tests/exhibition-artwork-popup.test.tsx` and `tests/exhibitions.test.tsx` - permission, membership, confirmation and history cases.

### API

No API changes. Reuses `POST /api/v1/exhibitions/{id}/works/{work_id}/remove` with a required trimmed reason of 3 to 255 characters. A stale approval can return 409.

### Database

No migration required.

### Permissions and scope

The backend verifies `exhibitions.remove_work` and approved membership in the specified exhibition. Supervisors, admins and system administrators hold this permission. Review queues additionally require `exhibitions.manage`. No general artwork deletion or organizational scope changes.

### Frontend

English and Arabic exhibition gallery, leaderboard and review details use the shared confirmation and failure handling. Existing routes, filters, loading and empty states are unchanged.

### Verification

- [passed] npm test - 126 Node tests and 562 Vitest tests.
- [passed] npm run build - existing Vite chunk size warning.
- [passed] Local Chrome with synthetic records - eight English desktop and Arabic mobile cases covering cancel, confirm and history across four popup contexts.
- [passed] Production English and Arabic exhibition JS and CSS matched the tested build byte for byte.
- [not run] Production removal - no live submissions changed during verification.

### Deployment

Direct Cloudflare Worker release `6ef41610-25aa-40ca-b0cf-aeca149965d4` for inkfig-user-fe. No configuration or backend deployment needed.

### Git

- Branch: `main`
- Commit: `febc472c701edbb75b93053ba034785488dc4b81`
- Push: successful

### Notes

Direct removal of an approved entry with an outstanding withdrawal uses the existing direct removal policy. The separate audit question about this behavior remains open.

## 2026-12-14 - Website media performance

### Request

Reduce page transfer, serve existing preview sizes, cache hashed assets and load profile tabs on demand. Investigate Lambda timing and video duration badges without changing production.

### Changes

- Use responsive WebP gallery backgrounds, preview srcsets, immutable rules for hashed files and on-demand profile tabs.
- Return existing exhibition preview widths with the current display media. No changes to authorization, media processing, video duration, AWS configuration or persistent data.

### Repositories

- `inkfig-user-FE` handles display, profile loading and generated asset cache headers.
- `inkfig-main-system` returns optional exhibition image candidates.

### Files

- `src/assets/gallery-ivory-background-1080.webp`, `src/assets/gallery-ivory-background-1672.webp` and `src/styles.css` serve responsive backgrounds.
- `scripts/build-seo.mjs` generates exact hashed asset rules.
- `src/features/works/{ArtworkThumbnail.tsx,usePreviewImage.ts}` shares responsive preview selection and fallback.
- `src/features/profile/ProfilePage.tsx` handles tab fetches and first-row priority.
- `src/features/exhibitions/{ExhibitionArtworkCard.tsx,ExhibitionCard.tsx,ExhibitionLeaderboardPage.tsx,MyExhibitionSubmissionsPage.tsx,SubmissionIdentity.tsx,exhibitionApi.ts}` passes image candidates and sizes.
- `tests/{foundation.test.mjs,home-scroll-background.test.mjs,mobile-profile.test.tsx,photo-recovery.test.tsx,seo-build.test.mjs}` covers presentation and loading.
- `docs/collaboration/tasks/INKFIG-WEB-PERF-020.md` records the handoff. `docs/agent/PROJECT_STATE.md` links to it.

### API

- `GET /api/v1/exhibitions` and `GET /api/v1/exhibitions/{exhibition_id}` add nullable banner_sizes for available derivatives.
- `GET /api/v1/exhibitions/{exhibition_id}/leaderboard` and `GET /api/v1/exhibitions/{exhibition_id}/submissions` add nullable preview_sizes. Request fields, pagination, filters, validation and errors remain unchanged.

### Database

No migration required. Read existing works.media and banner metadata from storage.objects. No backfill or writes.

### Permissions and scope

No new user permissions. Backend visibility checks for gallery visitors, submission owners and authorized exhibition reviewers still apply. No private preview is added for unavailable submissions. Banner lookup requires database read access to storage.objects.

### Frontend

Gallery, leaderboard, banners, submissions and profile use available candidates. Profile counts show a dash until each tab opens. Loading, retry, empty and pagination states are tab-aware. No new routes.

### Verification

- [passed] npm.cmd run build
- [passed] npm.cmd test (126 Node, 565 Vitest)
- [passed] python -B -m pytest -q -rs --tb=short -p no:cacheprovider (290 passed)
- [not run] Two opt-in database integration tests were skipped in the isolated backend test environment.
- [passed] python -B -m mypy src tests (125 files)
- [passed] Read-only preview inventory and local mobile homepage comparison. Median transfer fell from 4.06 MB to 1.33 MB.
- [not run] Deployed header verification and production rollout were excluded by request.

### Deployment

Branch review only. No deployment or configuration changes. For a future authorized release, deploy main API and web together for complete candidate coverage.

### Git

- Branch: `perf/inkfig-web-media-1214`
- Commit: `4b08ded`
- Push: successful to feature branch only

### Notes

Seven video posters lack resized variants. Lambda investigation and the video duration plan are documented with the frontend handoff. No changes to the user backend.

## 2026-12-14 - Prioritize home artwork and reuse the first feed request

### Request

Prioritize visible home artwork and start one personalized feed query early. Reduce startup overhead in both Lambda apps and document a future main API move. Branch review only.

### Changes

- The browser reuses one viewer-scoped request on a plain homepage. Subsequent images wait briefly with reserved layout and release on top row completion, failure, scroll or timeout.
- No deployment, migration, data changes, storage changes or AWS configuration changes. Authentication, ranking and moderation rules are unchanged.

### Repositories

- `inkfig-user-FE` starts the initial request early and prioritizes home cards.
- `inkfig-main-system` trims the Lambda build and records the EC2 plan.
- `inkfig-user-system` trims the Lambda build and separates development dependencies.

### Files

- `src/app/AppProviders.tsx` Provide a shared query client.
- `src/features/auth/AuthContext.tsx` Retain early session expiry until the provider mounts.
- `src/features/feed/Feed.tsx` Stage first row and release on load, scroll, failure or timeout.
- `src/features/feed/LazyImage.tsx` Retain reserved geometry while image requests wait.
- `src/features/feed/PostCard.tsx` Defer later avatars and artwork media.
- `src/features/feed/useInfiniteFeed.ts` Share viewer-specific query keys and prime the home feed.
- `src/features/home/HomePage.tsx` Enable first-row loading on Home.
- `src/main.tsx` Start prefetch before render.
- `tests/feed.test.tsx` Exercise cache, retry, scope, pagination and row release.
- `tests/gallery-interactions.test.tsx` Retain real viewer key logic in the test mock.
- `docs/collaboration/tasks/INKFIG-FEED-LAMBDA-022.md` records measurements and manual checks.
- `docs/agent/PROJECT_STATE.md` links to the handoff.

### API

No API changes. GET /api/v1/feed still uses the existing cookie-aware request and pagination contract.

### Database

No migration required. No schema or data changes.

### Permissions and scope

Existing backend authentication, role and permission checks remain authoritative. Guest and signed-in viewers use distinct query keys. No new permissions.

### Frontend

Only plain homepage entry starts an early request. Filtered URLs continue using their scoped request. Card dimensions and controls remain mounted, with priority based on the number of columns. Existing retry, empty state, languages and navigation remain in place.

### Verification

- [passed] npm.cmd run build
- [passed] npm.cmd test (126 Node and 577 Vitest)
- [passed] python -B -m pytest -q -rs --tb=short -p no:cacheprovider (291 main, 157 user)
- [not run] Two main opt-in database tests were skipped to avoid database access.
- [passed] python -B -m mypy src tests (both services, separate local cache directories)
- [passed] sam build (both services, separate before and after directories)
- [passed] Six alternating mobile runs per version with one feed request each. Median LCP 4018 to 2438 ms.
- [not run] AWS Init Duration after the change requires a separately authorized deployment.

### Deployment

No deployment requested or performed. No environment or migration steps for this change. Local development and CI use requirements-dev.txt. Keep the main migration checklist current. The user backend stays on Lambda.

### Git

- Branch: `perf/feed-lambda-1214`
- Commit: `d981696`
- Push: successful to feature branch only

### Notes

See the branch handoff for local startup timings and limits. Cold requests that need deferred clients can still incur first-use overhead.


## 2026-12-14 - Profile LCP, exhibition stability and smaller moderation previews

### Request

Fix the profile regression, capture exhibition shifts, reduce thumbnail transfers and push only to the existing performance branch.

### Changes

- Prioritize visible profile tiles, briefly defer offscreen media and video metadata, and reserve toolbar space during loading.
- Reuse authorized variants on report rows, approved reviews and profile editing. Resize held media on demand without public writes.
- Preserve full details, permission checks, tab isolation and the existing upload flow.

### Repositories

- `inkfig-user-FE` implements presentation and loading changes.
- `inkfig-main-system` provides reviewer-only thumbnails and approved preview sizes.

### Files

- `src/features/profile/ProfilePage.tsx`, `src/features/works/ArtworkThumbnail.tsx` and `src/features/exhibitions/ExhibitionsPage.tsx` plus navbar and toolbar components handle loading.
- `src/features/admin/AdminReportsPage.tsx`, `src/features/reports/ContentReviewQueue.tsx` and `src/features/reports/contentReviewApi.ts` select previews.
- `src/interface/api/routes/works.py`, `src/interface/dependencies/works.py`, `src/app/services/work_service.py`, `src/entities/dto/content_review.py`, `src/entities/repositories/works.py` and `src/infrastructure/repositories/work_repository.py` implement the review contract.
- `src/infrastructure/integrations/work_media.py` and `src/infrastructure/integrations/r2_video_storage.py` process private previews. Updated `EC2_MIGRATION.md` and the task 022 handoff.
- Tests in `tests/test_review_thumbnails.py`, `tests/test_work_service.py`, `tests/mobile-profile.test.tsx`, `tests/exhibitions.test.tsx` and `tests/report-live.test.tsx`.

### API

- `GET /api/v1/works/content-review` adds optional preview_sizes and has_private_thumbnail.
- `GET /api/v1/works/content-review/{work_id}/thumbnail` accepts a UUID and returns bounded WebP with private, no-store. Missing or no longer pending gives 404, unavailable media gives 503. Authentication and permission failures give 401/403.

### Database

No migration required. Read existing media metadata and recheck pending public-upload review, owner, draft, non-exhibition status and private bucket on each request.

### Permissions and scope

Backend enforces reports.manage or system.manage. No new grants. Profile ownership and report scope unchanged.

### Frontend

Profile, exhibition details and admin reports changed. Reuse existing localization, dialog controls, errors and fallback states.

### Verification

- [passed] npm test -- --maxWorkers=3 --reporter=dot (126 Node and 581 Vitest)
- [passed] npm run build (existing chunk warning)
- [passed] python -B -m pytest -q -rs --tb=short -p no:cacheprovider (292 passed)
- [not run] Two opt-in integration checks were disabled. No real private session test.
- [passed] python -B -m mypy src tests and read-only zero-row review SQL checks
- [passed] Five mobile runs per build and page. Profile LCP 4016 to 2608 ms, exhibition CLS 0.14354 to 0.

### Deployment

None requested. For a future release deploy the main API before the frontend. No configuration changes.

### Git

- Branch: `perf/feed-lambda-1214`
- Commit: `37a2a8c`
- Push: successful

### Notes

The profile used a simulated local session. Variable video metadata transfers affect total bytes. See INKFIG-FEED-LAMBDA-022 for the full measurement method.


## 2026-12-14 - Direct release of the performance branch

### Request

Release perf/feed-lambda-1214 in user, main and frontend order, using the PC for deployment and GitHub for source control.

### Changes

- Cloudflare Worker and static assets released directly from the PC. Cloudflare version 89501b25-edc2-4d05-a629-441a0f7178d6 replaces 6ef41610-25aa-40ca-b0cf-aeca149965d4 after both backend health checks passed.
- No extra runtime changes in this release record. No data backfill, infrastructure changes or EC2 cutover.

### Repositories

- `inkfig-user-system` User API startup and package changes.
- `inkfig-main-system` Main API startup and thumbnail handling.
- `inkfig-user-FE` Media delivery and loading order.

### Files

- `AGENT_FEATURE_LOG.md` Release record.
- `docs/agent/PROJECT_STATE.md` Release checkpoint.
- `docs/collaboration/tasks/INKFIG-FEED-LAMBDA-022.md` Deployment evidence.

### API

No API changes in this operational step. The source changes and contracts are documented in the earlier performance entries.

### Database

No migration required.

### Permissions and scope

Existing backend authentication and reviewer permissions remain in force. No role, tenant or access changes.

### Frontend

Released the tested gallery, profile, exhibition and preview changes. Existing routes and translations remain in place.

### Verification

- [passed] npm run build and wrangler deploy. Vite warned about large chunks. Live page checks follow the release.
- [not run] Full test suite during the release step. Source test results are in the performance handoff.

### Deployment

Local production build deployed directly with Wrangler. No new environment variables required.

### Git

- Branch: `main`
- Commit: `b1cbd58` (source release)
- Push: successful for the source on `perf/feed-lambda-1214`. This release record accompanies main synchronization.

### Notes

The release commit skips CI to avoid duplicate deployments. Verify the remote main revision after pushing.

## 2026-12-14 - Stored duration for video badges

### Request

Remove idle video transfers on a new branch. Keep missing durations hidden and leave backfill and release for later.

### Changes

- The badge no longer creates a video element or observes intersections. It rounds positive stored milliseconds up to seconds. Read-only player preload is none.
- No permission, playback eligibility or storage visibility changes.

### Repositories

- `inkfig-main-system` stores and returns duration.
- `inkfig-user-FE` renders it without probing media.

### Files

- `src/features/works/VideoDurationBadge.tsx`, `VideoCardPreview.tsx` and `worksApi.ts` handle nullable duration.
- `src/features/feed/LazyImage.tsx`, `profile/ProfilePage.tsx`, `admin/AdminReportsPage.tsx` and exhibition cards, rows and leaderboard pass the value.
- `src/features/works/ArtworkPageMedia.tsx` and `src/features/reports/ContentReviewQueue.tsx` avoid read-only metadata preload.
- `tests/video-card-preview.test.tsx` and `tests/artwork-page-media.test.tsx` cover idle, hover and manual playback.
- `docs/collaboration/tasks/INKFIG-VIDEO-DURATION-029.md` records the test setup and release instructions.

### API

- `GET /api/v1/feed`, `GET /api/v1/works` and work details, profile, likes, saves, search, related and content-review results include nullable video_duration_ms.
- `GET /api/v1/exhibitions/{exhibition_id}/submissions` and leaderboard results follow the same contract. Existing scopes, filters, validation and errors remain.
- `POST /api/v1/works/{work_id}/publish` uses server metadata. No new client input.

### Database

No migration required in this repository. Main backend migration 040 is a separate prerequisite for stored values.

### Permissions and scope

- Backend enforces works.upload, profile.read_own, reports.manage, exhibitions.participate and exhibitions.manage where applicable. Existing public, owner and reviewer scopes are unchanged. No new roles.

### Frontend

- Existing cards render stored duration, preserve hover playback and hide missing badges. No route, language or navigation changes.

### Verification

- [passed] python -m pytest (300 passed, 2 opt-in DB tests skipped) and python -m mypy src tests
- [passed] npm test (126 Node and 582 Vitest) and npm run build
- [passed] Chrome mobile scrolling, desktop hover and missing-data checks. See task handoff.
- [not run] PostgreSQL migration, duration job, live uploads or deployment per request.

### Deployment

- No deployment. Apply migration before main backend, then release web. Existing settings suffice. No automatic duration backfill.

### Git

- Branch: `perf/video-duration-1214`
- Commit: `c38d36e`
- Push: successful

### Notes

Local browser measurements used a fixed API fixture with public media. The old site stays unchanged.

## Artwork category administration

### Request
Add an Artwork Categories section under System Administration with English and Arabic names.

### Changes
Added permission-based creation and a bilingual catalog. New categories appear in the existing upload and filter catalog.

### Repositories
Frontend and Main API. The User API already reads permissions from the shared role mappings.

### Files
Frontend administration page, tabs, translations and catalog consumers. Main API work-type creation route, repository and permission migration.

### API
POST /api/v1/works/types creates the category. The existing public GET lists active categories.

### Database
Apply 20261214_041_create_work_type_permission.sql to grant work_types.create to Admin and System Administrator.

### Permissions and scope
Category creation. Existing categories remain in their current order.

### Frontend
Arabic names are on the right in Arabic mode. The English names are on the left.

### Verification
Backend tests and type checking. Frontend suite, production build and Edge mock API workflow.

### Deployment
Local only. No production migrations applied.

### Git
Feature branch artwork-categories.

### Notes
[Task handoff](docs/collaboration/tasks/INKFIG-ARTWORK-CATEGORIES-001.md).

## One or two categories per artwork

### Request
Allow one or two categories when publishing or editing artwork.

### Changes
Use checkboxes with a two-category cap. Persist an optional second category and match either category in the gallery and search.

### Repositories
Frontend and Main API.

### Files
Upload and edit forms, background upload metadata, artwork detail presentation, work repository and database migration.

### API
The existing required type_id accepts an optional distinct secondary_type_id. Artwork detail and feed responses include the second category when present.

### Database
Migration 20261214_042_two_artwork_categories.sql adds the optional second category, a foreign key, an index and a distinctness check, and updates the visible works view. Existing rows require no backfill.

### Permissions and scope
Existing upload and edit permissions apply. Exhibition category ranking continues to use the first selection.

### Frontend
Both categories are visible on artwork details. Retried uploads carry their category selections.

### Verification
See the task handoff.

### Deployment
Normal main workflows. Apply the backend migration before serving the updated API.

### Git
Feature branch two-artwork-categories.

### Notes
[Task handoff](docs/collaboration/tasks/INKFIG-TWO-WORK-CATEGORIES-001.md).

## Rolling email code limit

### Request
Count email code sends in a rolling hour instead of accumulating them until the fifth send.

### Changes
Retain bounded send timestamps in PostgreSQL and calculate the next allowed send from the cooldown and oldest timestamp in the window.

### Repositories
User API and frontend.

### Files
Email-code limiter, migration, registration retry responses and verification countdown.

### API
Keep the existing response fields. Expose Retry-After for registration rate-limit responses.

### Database
Apply 20261214_028_roll_email_code_window.sql before deploying the User API.

### Permissions and scope
Keep separate sign-up and password-reset limits for each account email.

### Frontend
Show the server-provided countdown and remove the fixed one-hour message.

### Verification
See the task handoff.

### Deployment
Local only.

### Git
Branch fix/rolling-email-code-limit.

### Notes
[Task handoff](docs/collaboration/tasks/INKFIG-ROLLING-EMAIL-LIMIT-001.md).


## 2026-12-14 - Opt-in Cloudflare R2 file transfer

### Request

Prepare the move of InkFig files to public and private R2 with PostgreSQL retained on Supabase and owner-controlled activation.

### Changes

- Use raw signed uploads for R2 while preserving legacy upload envelopes. Renew signed thumbnails, artwork and video URLs in their original access context after expiry.
- Manual schema 043 and release approval required. Preserve legacy mode through deployment. Configure both backends, freeze writes, take and verify the backup, copy once, verify, prepare references and switch MediaStorageMode separately. No merge, deployment, transfer or Supabase deletion.

### Repositories

- `inkfig-main-system` handles artworks, exhibition assets, migration and switch.
- `inkfig-user-system` handles avatars and cleanup.
- `inkfig-user-FE` handles upload compatibility and URL renewal.

### Files

- `src/features/works/useMediaRenewal.ts`, artwork components, `worksApi.ts`, exhibition views, `exhibitionApi.ts`, `src/features/profile/profileAvatarUpload.ts`, profile views, report and review screens, `tests/media-renewal.test.tsx` and `tests/r2-uploads.test.ts` support upload and bounded retry.

### API

- No API changes in the client. Existing work detail and authorized submission routes renew expired grants. No client-side bucket credentials.

### Database

No migration required in this repository.

### Permissions and scope

Existing backend checks apply. Account owners need profile.read_own for avatars and works.upload for uploads. Owners use exhibitions.participate for their submissions, reviewers need exhibitions.manage and content moderators need reports.manage. Guests receive only released watermarks for exhibitions.

### Frontend

The web app follows server upload instructions and refreshes a failed signed URL in its original access scope. No new screens or Flutter changes.

### Verification

- [passed] npm.cmd test with 126 Node and 592 Vitest tests. npm.cmd run build passed with a chunk size warning.
- [not run] Live storage, SQL migration, production rollback and end-to-end cloud checks remain outside this release.

### Deployment

Manual schema 043 and release approval required. Preserve legacy mode through deployment. Configure both backends, freeze writes, take and verify the backup, copy once, verify, prepare references and switch MediaStorageMode separately. No merge, deployment, transfer or Supabase deletion.

### Git

- Branch: `storage/r2-cutover-1214`
- Commit: 059c2f6
- Push: successful

### Notes

The supplied screenshots show only incomplete multipart cleanup on published and additional uploads/ expiry on staging. Intervals were truncated. Keep durable objects outside uploads/. Legacy public Supabase URLs remain reachable until separately revoked and cache copies can persist afterwards. Simple rollback ends before public R2 retirement or new writes.

## 2026-12-14 — Match blocked participant and review submission rows

### Request
Match the blocked participant records to the review submission records.

### Changes
Use the same record shell, responsive thumbnail dimensions, summary grid, and action styling for blocked participants.

### Repositories
inkfig-user-FE.

### Files
src/features/exhibitions/MyExhibitionSubmissionsPage.tsx.

### API
Uses the existing blocked participant list and unblock action.

## Profile stat alignment

### Request
Center each profile count above its label.

### Changes
Center text within the three existing profile stats.

### Repositories
Frontend only.

### Files
src/styles.css.

### API
No API changes.

### Database
No migration required.

### Permissions and scope
Exhibition review access continues to govern the section.

### Frontend
The block icon occupies the submission thumbnail slot. Participant links, block reasons, and pagination remain available.

### Verification
All 710 tests passed and the production build succeeded.

### Deployment
Frontend deployment runs through the main-branch workflow.

### Git
Commit: Match blocked participant rows to submission review. Push target: origin/main.

### Notes
Uses the existing responsive review record styles.

## 2026-12-14 - Activate Cloudflare R2 for InkFig media

### Request

Activate the verified R2 transfer directly, keeping Supabase PostgreSQL and preserving all Supabase files.

### Changes

- InkFig is live on R2. Release commits on main are inkfig-user-system fb23294, inkfig-main-system f1d71cd and inkfig-user-FE b3a2107. Both AWS stacks use MediaStorageMode=r2. Cloudflare web version 5af6caf8-c47d-4a28-b1f5-be5e54e1d204 includes the newer blocked-participant rows. Both schedules and all five Lambda concurrency settings were restored.
- Backed up the database and media before copying. Kept the storage switch separate from deployment. Preserved the email-code and exhibition UI changes.

### Repositories

- `inkfig-user-system` serves avatars and runs cleanup.
- `inkfig-main-system` handles media, permissions, verification and storage mode.
- `inkfig-user-FE` handles uploads, media renewal and exhibition views.

### Files

- `src/features/exhibitions/MyExhibitionSubmissionsPage.tsx` retains blocked-participant rows. `src/features/works/useMediaRenewal.ts` and `src/features/profile/profileAvatarUpload.ts` handle renewal and uploads.
- `docs/agent/PROJECT_STATE.md` and `docs/collaboration/tasks/INKFIG-R2-CUTOVER-043.md` record the production checkpoint.

### API

- No API changes in the frontend. It uses the signed PUT grant and refreshes expired watermarks through the authorized detail route.

### Database

- No migration required in the frontend. Server migrations 027, 028, 041, 042 and manual 043 were applied.

### Permissions and scope

- Backend authorization still enforces profile.read_own, works.upload, exhibitions.participate, exhibitions.manage and reports.manage in the corresponding owner or reviewer flows. Public exhibition delivery requires approval, release time and an eligible participant. Signed exhibition media expires in five minutes.

### Frontend

- The web app uses the selected upload provider and refreshes signed links. No new screens or Flutter changes.

### Verification

- [passed] npm test (126 Node and 593 Vitest passed) and npm run build (large chunks warning).
- [passed] Verified 396 objects (114,959,917 bytes) against the frozen backup with SHA-256. Copied 288 and retained 108 in place. Public media host returned 206 for 174 public keys and 404 for 222 private target paths. Signed watermark image, preview and video range probes succeeded. Removing the signature returned HTTP 400 without media. Both health endpoints, feed, five exhibition galleries and five leaderboards responded successfully.
- [not run] Live authenticated upload, destructive lifecycle and rollback tests.

### Deployment

- Applied SQL before activating R2 and verified both AWS services and the Cloudflare frontend directly. No additional deployment required for this log.

### Git

- Branch: `release/r2-1214` integrated into `main`
- Commit: `b3a2107`
- Push: successful

### Notes

All 282 Supabase files retained. Legacy access remains open pending separate approval. All six old public R2 video or poster keys and three sampled Supabase links returned HTTP 206. Of the old public Supabase works objects, 111 now have private R2 targets. Close legacy access after fresh inventory and hash checks. CDN caches may outlive revocation. Writes resumed, so roll back only to an R2-compatible release and reconcile any new data. Verify GitHub deployment secrets before using automation.

## 2026-12-14 — Participate from My submissions

### Request
Add a Participate button to My submissions that opens the existing exhibition upload form.

### Changes
Show the action in the submissions toolbar. Check exhibition eligibility before enabling it and open the upload form with the exhibition selected.

### Repositories
inkfig-user-FE.

### Files
src/features/exhibitions/MyExhibitionSubmissionsPage.tsx.

### API
Reuses the exhibition eligibility endpoint.

### Database
No migration required.

### Permissions and scope
Requires existing participation access and an open, eligible exhibition.

### Frontend
Uses the existing localized toolbar button and upload route.

### Verification
The approved preview opened the exhibition upload form. Frontend tests and production build passed on main.

### Deployment
Frontend deployment runs through the main-branch workflow.

### Git
Commit: Add Participate to My submissions. Push target: origin/main.

### Notes
The local preview fixture is outside this commit.

## 2026-12-14 - Refresh Participate in My Submissions

### Request

Fix stale participation after removing an entry or finishing a video and explain eligibility errors.

### Changes

- Recheck the selected exhibition after a successful submission change or matching video publication. Ignore other exhibitions and aborted responses.
- Keep the link disabled while checking or after failure. Show a localized message and retry just eligibility.
- Preserve server limits, review behavior, media storage, other tabs and Flutter.

### Repositories

- `inkfig-user-FE` includes the web fixes, tests and release record.

### Files

- `src/features/exhibitions/MyExhibitionSubmissionsPage.tsx` refreshes eligibility and offers retry.
- `src/i18n/resources.ts` adds English and Arabic messages.
- `tests/exhibitions.test.tsx` covers both slot changes, failure recovery and skipped requests.
- `docs/agent/PROJECT_STATE.md`, `docs/agent/SCREENS.md`, `docs/agent/USER_FLOWS.md` and `docs/collaboration/tasks/INKFIG-PARTICIPATE-1214.md` record expected behavior.

### API

No API changes. Reuses `GET /api/v1/exhibitions/eligible` with cursor zero and the current exhibition_id. A successful empty result is distinct from an error.

### Database

No migration required.

### Permissions and scope

The backend checks exhibitions.participate, timing, blocks and the ten pending or approved work limit per user and exhibition. The review page skips this eligibility request.

### Frontend

The toolbar on `/:language/exhibition/:exhibitionId/submissions` opens the existing upload route for an eligible user. Retry leaves the submission list and filter in place.

### Verification

- [failed] vitest run tests/exhibitions.test.tsx before the fix reproduced the three reported issues.
- [passed] npm test with 126 Node and 597 Vitest tests including four new cases. All five additional in-memory audit checks passed.
- [passed] npm run build including TypeScript checks. Vite reported the existing chunk size warning.
- [passed] Live English and Arabic entry pages, exhibition routes, deployed JS byte comparison and both API health checks.
- [not run] Authenticated live withdrawal or video publication to avoid changing real submissions.

### Deployment

Deployed the frontend directly to Cloudflare. No API deployment or environment changes required.

### Git

- Branch: `fix/submission-eligibility-1214` integrated into `main`
- Commit: `985afe7`
- Push: successful

### Notes

Use the same event and success revisions as the submission list. No focus polling or additional WebSocket subscriptions.

## 2026-12-14 - Refine blocked participant rows

### Request
Apply the approved blocked participant preview to main.

### Changes
Place the participant avatar and name at the start of each row, the reason in a consistent middle column, and the unblock action at the end.

### Repositories
inkfig-user-FE.

### Files
src/features/exhibitions/MyExhibitionSubmissionsPage.tsx and src/features/exhibitions/mySubmissionRows.css.

### API
Uses the existing public profile endpoint for avatar URLs and the existing exhibition block endpoints for the block list and unblock action.

### Database
No migration required.

### Permissions and scope
Existing exhibition review authorization applies.

### Frontend
Initials appear when a participant photo is unavailable. Long reasons use the shared Show more control. Narrow screens stack the columns.

### Verification
126 Node tests and 597 Vitest tests passed. The production build succeeded. The localhost preview confirmed equal row edge insets and expandable reasons.

### Deployment
Push to main for frontend deployment.

### Git
Commit: Refine blocked participant row layout. Push target: origin/main.

### Notes
The preview fixture is outside this commit.

## 2026-12-14 - Adjust blocked participant spacing

### Request
Bring names and action buttons inward and move the block reason slightly toward the participant column.

### Changes
Increase desktop inline padding, shift the reason column, and keep mixed-language reasons aligned with the page while preserving text direction.

### Repositories
inkfig-user-FE.

### Files
src/features/exhibitions/mySubmissionRows.css and src/features/exhibitions/MyExhibitionSubmissionsPage.tsx.

### API
No changes.

### Database
No migration required.

### Permissions and scope
Exhibition review layout only.

### Frontend
Keeps the responsive stacking and shared Show more control.

### Verification
126 Node tests and 597 Vitest tests passed. Production build passed.

### Deployment
Frontend workflow on main.

### Git
Commit: Adjust blocked participant spacing. Push target: origin/main.

### Notes
Mixed-direction text is isolated inline so Arabic reasons in the English UI start in the same column.

## 2026-12-14 - Owner permission for editing exhibition works

### Request

Lock exhibition edits by default for regular users and grant owner-only metadata editing to supervisors, admins and system administrators.

### Changes

- Require ownership, works.upload and exhibition_works.edit for exhibition metadata. Check current database grants on writes, including historical submissions.
- Keep regular posts, withdrawal, removal, uploaded media and approval status unchanged. No permission to edit other artists' works.

### Repositories

- `inkfig-main-system` adds the permission and enforces it on writes.
- `inkfig-user-FE` guards both owner menus, the edit link and saving.

### Files

- `src/features/works/workEditAccess.ts`, `src/features/works/ArtworkPage.tsx` and `src/features/profile/ProfilePage.tsx` share the edit check. `tests/artwork-page.test.tsx` and `tests/mobile-profile.test.tsx` cover both menus and deep links.
- `docs/agent/PROJECT_STATE.md` and `docs/collaboration/tasks/INKFIG-EXHIBITION-EDIT-044.md` record the release.

### API

- `PATCH /api/v1/works/{work_id}` applies title, description, primary and optional secondary category and up to five links. Requires an owned published work. Missing exhibition edit permission returns 403. A non-owner still gets 404 with works.upload. Success remains 204.

### Database

No migration required in the frontend. Main backend migration 044 supplies the permission.

### Permissions and scope

- Backend validates ownership and current exhibition edit access. Grants go to supervisor, admin and system_administrator. No edit-any grant.
- Existing sessions may need refreshed permissions before showing Edit post.

### Frontend

- Check the owner menu on the profile Posts tab and artwork page and prevent unauthorized profile edit links. Keep download and delete behavior unchanged.

### Verification

- [passed] npm test and npm run build with TypeScript checks. Existing large chunk warning.
- [not run] Editing a live submission was avoided. Covered with test data.

### Deployment

- Applied migration 044 then deployed the main backend and web client directly. No user backend release or settings change.

### Git

- Branch: `feat/exhibition-work-edit-1214` integrated into `main`
- Commit: `fec2805`
- Push: successful

### Notes

Exhibition association is independent of public release and watermark visibility.

Shared profile header for public and own profiles.

### Frontend
Existing gaps, padding, typography, and interactions are preserved.

### Verification
Frontend tests and production build.

### Deployment
Local only.

### Git
Branch fix/center-profile-counts.

### Notes
The shared rule applies to both page directions.

## 2026-12-14 - Redesign the deletion request details box

### Request
Apply the approved local deletion request box redesign to main.

### Changes
Give the box a distinct header, compact request-status badge, and labeled reason sections.

### Repositories
inkfig-user-FE.

### Files
src/features/exhibitions/MyExhibitionSubmissionsPage.tsx and src/features/exhibitions/mySubmissionPopup.css.

### API
No changes.

### Database
No migration required.

### Permissions and scope
Presentation only within the deletion request details in the submission artwork popup.

### Frontend
Keeps existing request data, disclosures, and review actions.

### Verification
126 Node tests and 601 Vitest tests passed. The production build succeeded.

### Deployment
Frontend workflow on main.

### Git
Commit: Redesign deletion request details box. Push target: origin/main.

### Notes
Preserves the current rules for displaying removal and withdrawal information.

## 2026-12-14 - Review deletion requests inside the artwork popup

### Request
Add approve and reject controls inside the opened deletion request card.

### Changes
Expose both review actions in the pending deletion request details, using the existing confirmation flow.

### Repositories
inkfig-user-FE.

### Files
MyExhibitionSubmissionsPage.tsx, mySubmissionPopup.css, and exhibitions.test.tsx.

### API
Reuses the existing withdrawal review endpoint.

## Exhibition leaderboard start availability

### Request
Disable the leaderboard before the scheduled start and show a clear empty state after it opens.

### Changes
Reuse the exhibition clock to enable the toolbar link at the start time. Refresh a directly opened leaderboard at that boundary.

### Repositories
Frontend only.

### Files
Exhibition toolbar, gallery, leaderboard, translations, and regression tests.

### API
Existing leaderboard and voting endpoints are used.

### Database
No migration required.

### Permissions and scope
Controls are limited to reviewers on active pending requests. Existing server authorization applies.

### Frontend
Reject continues to require a reason.

### Verification
126 Node tests and 603 Vitest tests passed, including approval and rejection from the popup. Production build passed.

### Deployment
Frontend workflow on main.

### Git
Commit: Add deletion review actions to artwork popup. Push target: origin/main.

### Notes
Review list actions remain available.

The backend remains authoritative for ranking and voting eligibility.

### Frontend
English and Arabic empty messages distinguish a future exhibition, an unrated exhibition, and an unrated category.

### Verification
Test the disabled control, automatic transition, and empty messages.

### Deployment
Local only.

### Git
Branch fix/exhibition-leaderboard-start.

### Notes
The shared clock schedules a timeout and rechecks after a hidden tab becomes visible.

## 2026-12-14 - Fill the deletion request action row

### Request
Make both decisions fill the width of the popup action section.

### Changes
Use two equal columns and a 48 px minimum button height.

### Repositories
inkfig-user-FE.

### Files
src/features/exhibitions/mySubmissionPopup.css.

### API
No changes.

### Database
No migration required.

### Permissions and scope
Deletion request popup styling only.

### Frontend
Both button labels can wrap when needed.

### Verification
126 Node tests and 603 Vitest tests passed. Production build succeeded.

### Deployment
Frontend workflow on main.

### Git
Commit: Expand deletion request action buttons. Push target: origin/main.

### Notes
The action grid follows the page direction.


## 2026-12-14 - Resubmit rejected exhibition entries

### Request

Let participants correct rejected submissions while keeping previous decisions available to reviewers.

### Changes

- Each retry is a new pending work and submission linked to the latest rejected attempt. Withdrawing the pending child reopens the rejected parent's retry slot.
- Keep independent private media and reuse analysis including any content flag, or replace the file through standard upload screening. Public visibility, approved-only duplicate detection, voting, and regular posting stay unchanged.

### Repositories

- `inkfig-main-system` adds validation, lineage, R2 copying and migration 046.
- `inkfig-user-FE` adds prefill, comparison, localized errors and replacement uploads.

### Files

- `src/api/describeActionError.ts` supports the resubmission contract.
- `src/features/exhibitions/MyExhibitionSubmissionsPage.tsx` supports the resubmission contract.
- `src/features/exhibitions/exhibitionApi.ts` supports the resubmission contract.
- `src/features/exhibitions/SubmissionAttempts.tsx` compares attempt pairs.
- `src/features/exhibitions/submissionAttempts.css` supports the resubmission contract.
- `src/features/works/UploadWorkPage.tsx` prefills and submits corrections.
- `src/features/works/VideoUploadProvider.tsx` supports the resubmission contract.
- `src/features/works/backgroundVideoUpload.ts` supports the resubmission contract.
- `src/features/works/worksApi.ts` supports the resubmission contract.
- `src/i18n/resources.ts` supports the resubmission contract.
- `tests/submission-attempts.test.tsx` covers retry behavior.
- `docs/agent/` and `docs/collaboration/tasks/INKFIG-EXHIBITION-RESUBMIT-046.md` record behavior and operations.

### API

- `GET /api/v1/exhibitions/{id}/submissions/{sid}/attempts` returns private ordered history for mine or manage. Reviewer names are manager-only.
- `POST /api/v1/exhibitions/{id}/submissions/{sid}/resubmit` accepts title, description, categories and links. Returns 201 with submission_id. Rejects unauthorized, wrong owner, stale or unchanged requests (403/404/409/422).
- `POST /api/v1/works/uploads` supports resubmitted_from_id with exhibition_id. Publication repeats eligibility checks. Private lists include attempt links.

### Database

- Migration: `20261214_046_exhibition_resubmissions.sql` in main. Nullable self FK with ON DELETE SET NULL, single-child partial unique index, positive attempt_number default 1, media_replaced default false and draft source UUID. No data backfill. Retain additive columns on rollback.

### Permissions and scope

- Active verified participants with works.upload and exhibitions.participate may resubmit their own latest rejection within the same open exhibition. Blocked accounts and participants at ten active entries cannot submit.
- Backend enforces ownership and exhibitions.manage for reviewers (supervisors, admins, system administrators). No organization subdivisions apply.

### Frontend

- My Submissions, review and history, detail popups and /:language/upload support retry and comparison across Arabic/English, mobile/desktop. The form displays loading and failure states and prevents unchanged submissions. No Flutter changes.

### Verification

- `[passed] python -m mypy src tests`
- `[passed] python -m pytest -q` 358 passed, 2 skipped. Includes isolated PostgreSQL race, block, eligibility, metadata and visibility cases.
- `[passed] npm.cmd test` 126 Node and 608 Vitest tests after integrating partner changes.
- `[passed] npm.cmd run build` TypeScript and Vite. Bundle size warning remains.
- `[passed] Playwright` 72 mock-data layout checks including RTL and LTR.
- `[not run] production participant upload` avoid creating live art or changing decisions.

- `[passed] sam validate --lint, sam build and package` main backend. CloudFormation UPDATE_COMPLETE.
- `[passed] live smoke` both health endpoints, feed, exhibition list and public gallery returned 200. Anonymous attempt and retry calls returned 401. Four historic rejection chains were readable in a read-only database check.
- `[passed] live Chrome` English and Arabic home and exhibitions loaded index-Lg1wzdCE.js with zero page errors.
- `[not run] separate lint command` no frontend lint script.

### Deployment

- Applied and verified migration 046, then published the main SAM stack and Cloudflare frontend b4f3e9e2-f798-4be5-a742-400d5357b769. No new settings. Direct release, CI suppressed.

### Git

- Branch: `feat/exhibition-resubmit-1214` to `main`
- Commit: `ab5a925`
- Push: successful

### Notes

Byte equality catches renamed identical originals. Re-encoding can change bytes. No historic attempts are synthesized.

## Delete artwork categories

### Request
Allow Admins and System Administrators to delete artwork categories.

### Changes
Add an independent delete permission and confirmation action. Deactivate the category and retain its existing artwork associations.

### Repositories
Main API and frontend.

### Files
Artwork catalog API, repository, administration page, translations, and tests.

### API
DELETE /api/v1/works/types/{type_id} requires work_types.delete.

### Database
Apply 20261214_047_delete_work_type_permission.sql. Category deletion uses the existing is_active column.

### Permissions and scope
Grant the new permission to Admin and System Administrator. Existing artwork assignments are retained.

### Frontend
Remove deleted categories from active options and filters. Existing selected categories can be removed during editing.

### Verification
Permission, confirmation, and category retention checks.

### Deployment
Local only.

### Git
Branch feature/delete-work-categories.

### Notes
[Task handoff](docs/collaboration/tasks/INKFIG-DELETE-WORK-TYPES-001.md).


## 2026-12-14 - Participant submission history

### Request

Separate current entries from the participant’s exhibition decisions and keep retries accessible from eligible rejections.

### Changes

- Group pending, approved and pending deletion entries under Submissions. Count and filter decisions separately in History.
- Show one row per decision. Rejected entries with a successor link to the newer attempt. Preserve participation checks and the existing review and upload workflows.

### Repositories

- `inkfig-main-system` provides owner-scoped lists, counters and filters.
- `inkfig-user-FE` displays participant tabs, decision details and resubmission actions.

### Files

- `src/features/exhibitions/MyExhibitionSubmissionsPage.tsx` Render participant tabs and paginated decisions, private details, and eligible retries.
- `src/features/exhibitions/mySubmissionRows.css` Keep tab labels and decision badges readable at narrow widths.
- `src/features/exhibitions/exhibitionApi.ts` Type first-page totals and the pending removal filter.
- `src/features/notifications/notificationApi.ts` Link decision alerts to History.
- `src/i18n/resources.ts` Localize tabs and decision dates in English and Arabic.
- `tests/exhibition-live.test.tsx` Check decision destinations.
- `tests/exhibitions.test.tsx` Cover repeated decisions, retries, blocked participation, filters and paging.
- `docs/agent/` and `docs/collaboration/tasks/INKFIG-PARTICIPANT-HISTORY-047.md` record the API, scope and release sequence.

### API

- `GET /api/v1/exhibitions/{id}/submissions` accepts scope=current or my_history, cursor, limit and optional status. First pages include unfiltered current and history counts. Invalid filters return 422. Authentication and participation permission are required (401 or 403). Existing mine and reviewer scopes remain available.

### Database

No migration required. Reuses exhibition_submission_history and existing attempt links.

### Permissions and scope

- Backend requires exhibitions.participate and restricts both lists to the signed-in participant in the selected exhibition. Reviewer names are omitted. Retry also requires works.upload, open participation, a free slot, no block and an eligible latest rejection.

### Frontend

- /:language/exhibition/:id/submissions and ?tab=history provide responsive English and Arabic lists, filters, counters, empty/loading/error states, detail dialogs and pagination. Decision notifications open History. Flutter is unchanged.

### Verification

- [passed] mypy src tests and pytest with local PostgreSQL (371 passed, 2 skipped)
- [passed] Read-only SQL checks of 34 decisions across 11 participant and exhibition pairs with mocked media. No missing rejection decisions.
- [passed] npm.cmd test (126 Node and 612 Vitest), npm.cmd run build and 90 browser layout checks using fixtures
- [passed] SAM validation and build, live health, public gallery, anonymous denial and browser route checks
- [not run] Live participant mutations to avoid altering exhibition records

### Deployment

Direct main Lambda update followed by Cloudflare web release. No new settings, migrations or backfills. Roll back web first.

### Git

- Branch: `feat/participant-history-1214` to `main`
- Commit: `ecb22e5`
- Push: successful

### Notes

History counts decisions, including multiple decisions for one submission. An undecided request creates no history row. The separate category permissions migration on main is unrelated to participant history and was not run for this task.

## 2026-12-14 - Style resubmission and newer-attempt actions

### Request
Apply the approved styles to Resubmit in the list and popup, and View newer attempt in the popup.

### Changes
Give Resubmit a padded olive treatment and give the popup navigation action a tinted outline and directional arrow.

### Repositories
inkfig-user-FE.

### Files
src/features/exhibitions/MyExhibitionSubmissionsPage.tsx and src/features/exhibitions/submissionAttempts.css.

### API
No changes.

### Database
No migration required.

### Permissions and scope
Presentation only. Existing eligibility and navigation apply.

### Frontend
Full-width popup controls, keyboard focus, RTL arrow direction, and reduced-motion support.

### Verification
126 Node tests and 612 Vitest tests passed. The production build succeeded.

### Deployment
Frontend workflow on main.

### Git
Commit: Style exhibition resubmission actions. Push target: origin/main.

### Notes
The comparison dialog uses its existing route and data.


## 2026-12-14 - Separate administrator report management from filing

### Request

Remove report creation from admin and system_administrator.

### Changes

- Both administrator roles keep report review, restrictions, counters and moderation. Existing reports remain intact.
- Users and supervisors retain their reporting grants and existing restrictions.

### Repositories

- `inkfig-user-system` handles permission revocation, token checks and current role checks.
- `inkfig-user-FE` removes stale administrator filing access from sessions.

### Files

- `migrations/20261214_029_remove_administrator_report_creation.sql` revokes two grants.
- `src/interface/dependencies/authorization.py` prevents stale administrator grants and system.manage overrides for filing.
- `src/interface/api/routes/reports.py` checks the current role and active account on the reporter restriction read.
- `tests/test_report_live_counts.py` covers both targets and stale access.
- `src/features/auth/AuthContext.tsx` filters stale grants on session restoration and sign-in.
- `tests/report-permissions.test.ts` checks all four registered roles.
- `docs/agent/` and `docs/collaboration/tasks/INKFIG-ADMIN-REPORT-ACCESS-029.md` record the change.

### API

- `POST /api/v1/reports` and `GET /api/v1/reports/eligibility` return 403 for administrators or revoked role grants. No request or success payload changes.

### Database

- Migration: `20261214_029_remove_administrator_report_creation.sql`
- Deletes two role_permissions mappings only. No schema or report record changes. To reverse, restore both grants with a forward migration and revert both application guards.

### Permissions and scope

- Backend requires reports.create for eligible users and supervisors. Admin and system administrator keep reports.manage. No organization scope applies.

### Frontend

- Report buttons on profiles, artwork details and exhibition popups follow the filtered session. Existing tabs require a reload. Management navigation is unchanged.

### Verification

- [passed] mypy src tests and pytest (167 passed)
- [passed] Local PostgreSQL migration twice, four-role grant checks, restrictions and locking query
- [passed] npm.cmd test (126 Node, 616 Vitest), npm.cmd run build and Chrome session fixtures for four roles
- [failed] First live Chrome check timed out waiting for main. Two retries passed, including 200 responses for both language feeds and exhibition lists.
- [passed] SAM validation and build, AWS update, migration ledger and committed grant checks, anonymous guards, health and live web checks
- [not run] Live authenticated report creation to avoid adding test reports

### Deployment

Released the user service directly to AWS, applied only user migration 029 and published the web client directly to Cloudflare. No configuration changes.

### Git

- Branch: `fix/report-creation-1214` to `main`
- Commit: `50d5f28`
- Push: successful

### Notes

The main service and Flutter are unchanged.


## 2026-12-15 - Administrator profile editing

### Request

Let Admin and System Administrator edit user details from System Administration.

### Changes

- Added a dedicated grant, a restricted profile read and update, and a pencil action beside eligible users.
- The directory still excludes private profile fields. Email, backup email, credentials, roles, account status and self-service editing are unchanged.

### Repositories

- `inkfig-user-system` provides the permission, access checks and profile operations.
- `inkfig-user-FE` provides the directory action and localized dialog.

### Files

- `migrations/20261215_030_admin_edit_user_profile.sql` adds the grant and both mappings.
- `src/interface/api/routes/administration.py` and `src/entities/dto/administration.py` restrict which fields may be read or written.
- `src/app/services/administration_service.py`, `src/entities/repositories/administration.py` and `src/infrastructure/repositories/administration_repository.py` enforce current permissions and role scope.
- `tests/test_admin_profile_edit.py` covers access, validation and updates.
- `src/features/admin/AdminUsersPage.tsx`, `src/features/admin/ManagedProfileDialog.tsx`, `src/features/admin/managedProfile.css` and `src/features/admin/administrationApi.ts` add the action, form, styles and API calls.
- `src/i18n/resources.ts` and `tests/admin-user-pagination.test.tsx` add translations and regression coverage.
- `docs/agent/` and `docs/collaboration/tasks/INKFIG-ADMIN-PROFILE-EDIT-030.md` record the contract in both repositories.

### API

- `GET /api/v1/admin/users/{user_id}/profile` returns only the editable fields on demand. Successful responses use private, no-store caching.
- `PUT /api/v1/admin/users/{user_id}/profile` validates full_name, phone_number, gender and date_of_birth with existing profile rules. Returns the saved fields. Authentication and permission checks apply to both routes. Errors include 401 for anonymous access, 403 for denied scope, 404 for a missing account, 409 for a duplicate phone and 422 for invalid fields.

### Database

- Migration: `20261215_030_admin_edit_user_profile.sql`
- Inserts the permission and two role mappings idempotently using existing constraints. No schema, index, foreign key, default or profile data changes. Rollback can revoke the two grants first and retire the permission after removing consumers.

### Permissions and scope

- Directory requires `users.read`. The backend validates `users.profile.edit`, active actor, current role and target hierarchy when opening and saving. Admin can edit viewer, user and supervisor accounts. System Administrator can edit other accounts. Self edits remain in Settings. No company or location scope applies.

### Frontend

- `/en/admin/users` and `/ar/admin/users` show a pencil action on eligible rows. The responsive dialog loads on demand, supports retry and field validation, retains failed drafts, and refreshes the directory with a success message after saving. Search, pagination and empty states remain unchanged.

### Verification

- [passed] mypy src tests and pytest with 176 tests
- [passed] Isolated PostgreSQL migration replay, profile update and duplicate phone rollback
- [passed] npm.cmd test with 126 Node and 620 Vitest tests, and production build
- [passed] Chrome fixture checks for English and Arabic at seven widths each
- [passed] SAM validation, build and packaging, production stack update and both health checks, anonymous rejection, migration ledger and exact two role grants
- [passed] Cloudflare production bundle, home and exhibition checks in both languages and anonymous directory redirect
- [not run] Editing an actual production account to avoid changing user data

### Deployment

- Released the user backend directly to AWS, applied user migration 030 and released the web frontend directly to Cloudflare. No environment changes or main service release needed.

### Git

- Branch: `feat/admin-profile-edit-1215` to `main`
- Commit: `ab19e04`
- Push: successful

### Notes

Existing sessions may require a new sign-in to see the grant. The web build retains a large chunk warning.

## 2026-12-15 - Update account and exhibition controls

### Request
Open the guest account menu with Sign in, remove the artwork popup hover circle, and release the approved Create exhibition page.

### Changes
Reuse the account dropdown for guests, animate the artwork ellipsis itself, and open the existing creation form on a dedicated route with a styled back link.

### Repositories
inkfig-user-FE.

### Files
HomePage.tsx, ArtworkHeader.tsx, ExhibitionWorkMenu styles, AppRouter.tsx, ExhibitionsPage.tsx, exhibitionEditor.css, resources.ts, and affected frontend assertions.

### API
Uses existing sign-in and exhibition creation flows.

### Database
No migration required.

### Permissions and scope
Creation remains restricted to eligible administrators. Guest menus show Sign in and preferences.

### Frontend
The Create exhibition page includes localized instructions and Select image. Ellipsis animation respects reduced motion.

### Verification
126 Node and 620 Vitest tests passed. Production build succeeded. Local browser checks verified guest menu navigation and the approved bilingual creation preview.

### Deployment
Frontend workflow on main.

### Git
Commit: Update guest account and exhibition controls. Push target: origin/main.

### Notes
The local preview fixture is outside the commit.


## 2026-12-15 - Independent publishing and exhibition restrictions

### Request

Let administrators restrict public posting and all exhibition submissions independently and manage every block from System Administration. Keep the original report and exhibition controls.

### Changes

- Added two reversible restrictions with independent actor and time fields. Check public admission, retries and final publication including public review approval. Rejection remains possible.
- Global participation checks apply to eligibility, drafts, submission and resubmission with retained or replacement media. Existing entries, votes, public posts and other permissions are preserved.
- Retained the existing single-exhibition block with its visibility and voting effects. Kept account suspension and reporting actions independent.

### Repositories

- `inkfig-user-system` owns account flags, migration and management permissions.
- `inkfig-main-system` enforces restrictions and lists individual exhibition block states.
- `inkfig-user-FE` adds administration and reviewer controls.

### Files

- `migrations/20261215_031_publishing_restrictions.sql` adds the two flags and audit metadata.
- User backend `src/interface/api/routes/administration.py`, `src/entities/dto/administration.py`, `src/entities/repositories/administration.py`, `src/app/services/administration_service.py` and `src/infrastructure/repositories/administration_repository.py` implement managed reads and writes. `tests/test_admin_profile_edit.py` covers both scopes and authorization.
- Main backend `src/infrastructure/repositories/work_repository.py` and `src/infrastructure/repositories/exhibition_repository.py` check submission and publishing. `src/interface/api/routes/exhibitions.py`, `src/entities/repositories/exhibitions.py` and `src/app/services/exhibition_service.py` expose exhibition choices. `tests/test_publishing_restrictions.py` covers admission and scope.
- Web `src/features/admin/AdminUsersPage.tsx`, `src/features/admin/RestrictionsDialog.tsx`, `src/features/admin/restrictions.css` and `src/features/admin/administrationApi.ts` implement the user controls.
- `src/features/exhibitions/ExhibitionWorkMenu.tsx`, `src/features/exhibitions/MyExhibitionSubmissionsPage.tsx` and `src/features/exhibitions/exhibitionApi.ts` add the menu option and individual exhibition selector.
- `src/features/works/VideoUploadProvider.tsx`, `src/api/describeActionError.ts` and `src/i18n/resources.ts` provide localized feedback. `tests/exhibitions.test.tsx` and `tests/admin-user-pagination.test.tsx` cover workflow and permissions.
- `docs/agent/` and `docs/collaboration/tasks/INKFIG-ACCOUNT-RESTRICTIONS-031.md` record the contract.

### API

- `GET /api/v1/admin/users/{user_id}/restrictions` returns current flags, role and active state. Private no-store response.
- `PUT /api/v1/admin/users/{user_id}/restrictions` sets only scope publishing or participation with a strict boolean blocked. Returns 204. Anonymous, forbidden, missing and malformed requests return 401, 403, 404 and 422 respectively.
- `GET /api/v1/exhibitions/participant-blocks/{user_id}` returns paginated exhibition choices with blocked ones first and reasons. Admin roles with exhibitions.manage only. Default limit 20, maximum 50.
- Existing protected upload and submission paths reject blocked operations with 403. Eligibility excludes globally blocked participants.

### Database

- Migration: `20261215_031_publishing_restrictions.sql`
- Adds publishing_blocked and participation_blocked to user_accounts, non-null with default false. Each has a nullable timestamp and actor reference with ON DELETE SET NULL. Primary key lookups require no new indexes. No manual backfill.
- Roll back the web and both APIs together and retain columns for reactivation. Earlier code will not enforce these flags.

### Permissions and scope

- users.read for directory and users.status.manage for new controls, with live backend role and grant checks. Admin targets lower roles only. System administrators manage other accounts. No self-targeting.
- reports.manage for reporter controls, exhibitions.manage for individual exhibitions including supervisors. The global block is administrator-only. No company or location scope.

### Frontend

- /en/admin/users and /ar/admin/users offer a responsive restriction dialog with on-demand loading, retry, statuses, a paginated exhibition choice, reason validation for individual blocks and success feedback. Existing Reports actions remain.
- Review submission row options include both scopes for eligible administrators. Supervisors retain only the individual exhibition option.

### Verification

- [passed] mypy src tests in both services
- [passed] User pytest 178 passed. Main pytest 373 passed and four opt-in tests skipped
- [passed] Isolated PostgreSQL migration replay and independent controls, admission checks and paginated choices
- [passed] npm.cmd test with 126 Node and 626 Vitest tests and npm.cmd run build after rebase
- [passed] Chrome fixtures with 14 English and Arabic layouts and two exhibition menu unblocks
- [passed] SAM lint, build and package, production updates, migration 031 ledger, health, anonymous guards and live web smoke checks
- [not run] Changing real accounts in production to avoid applying test restrictions

### Deployment

- Applied only user migration 031. Updated both AWS stacks and Cloudflare directly. No new environment settings.

### Git

- Branch: `feat/account-restrictions-1215` to `main`
- Commit: `4c66516`
- Push: successful

### Notes

Unrelated main migration 047 for work type deletion was outside scope. The web build retains the large chunk warning.

## Exhibition deletion request decision label

### Request
Show the actual deletion request review decision in English and Arabic.

### Changes
Choose the popup badge from the recorded decision before checking the live submission state.

### Repositories
Frontend only.

### Files
MyExhibitionSubmissionsPage and exhibition popup tests.

### API
Existing review response fields.

### Database
No migration required.

### Permissions and scope
The deletion workflow and review permissions stay the same.

### Frontend
Display approved, rejected, or pending only when the review data supports it.

### Verification
Exhibition popup regression checks and frontend build.

### Deployment
Local only.

### Git
Branch fix/deletion-decision-label.

### Notes
The catalog replacement is in a separate checkout.

## 2026-12-15 - Fix gallery username hover area

### Request
Keep the blank space after the username from activating the hover effect.

### Changes
Size the creator link to its content and apply hover color directly to the username.

### Repositories
inkfig-user-FE.

### Files
src/styles.css.

### API
No changes.

### Database
No migration required.

### Permissions and scope
Gallery card footer styling only.

### Frontend
Preserves avatar and name links, keyboard focus, and long-name truncation.

### Verification
126 Node and 620 Vitest tests passed. Production build succeeded. Browser pointer check confirmed the blank gap is inactive and the username responds to hover.

### Deployment
Frontend workflow on main.

### Git
Commit: Limit gallery username hover to its text. Push target: origin/main.

### Notes
The likes control retains its location at the end of the row.


## 2026-12-15 - Staff artwork editing

### Request

Allow administrators to edit public and exhibition artwork details and supervisors to edit exhibition artwork details.

### Changes

- Reuse the metadata editor and apply separate current grants to edits of another artist's work.
- Keep owner rules, media, artist, moderation status, approval, votes and deletion permissions unchanged.

### Repositories

- `inkfig-main-system` enforces scope in the update transaction and supplies migration 048.
- `inkfig-user-FE` shares the editor across artwork, profile and exhibition menus.

### Files

- `migrations/20261215_048_staff_artwork_edits.sql` adds two permissions and five grants.
- `src/infrastructure/repositories/work_repository.py`, `src/entities/repositories/works.py`, `src/app/services/work_service.py` implement metadata updates.
- `tests/test_exhibition_work_edit.py`, `tests/test_work_service.py` cover default grants, cross-scope checks and owners.
- `src/features/works/WorkEditDialog.tsx`, `src/features/works/workEditAccess.ts`, `src/features/works/ArtworkPage.tsx`, `src/features/profile/ProfilePage.tsx`, `src/styles.css` share the editor.
- `src/features/exhibitions/ExhibitionWorkMenu.tsx`, `ExhibitionArtworkPopup.tsx`, `MyExhibitionSubmissionsPage.tsx` integrate review and gallery actions.
- `tests/artwork-page.test.tsx`, `tests/artwork-image-protection.test.tsx`, `tests/foundation.test.mjs` cover web behavior and editor extraction.
- Both repositories update `docs/agent/` and `docs/collaboration/tasks/INKFIG-STAFF-ARTWORK-EDITS-048.md`.

### API

- `PATCH /api/v1/works/{work_id}` keeps title, description, type_id, optional secondary_type_id and links, existing type and link validation, 204 on success, 401 for missing authentication, 403 for missing route or owner exhibition authorization, 404 for out-of-scope staff requests and 422 for invalid metadata.

### Database

- Migration: `20261215_048_staff_artwork_edits.sql`
- Idempotent inserts in permissions and role_permissions. No column, index, constraint, foreign key, default or artwork backfill changes. Roll back clients and backend before revoking these new grants.

### Permissions and scope

- The existing works.upload route guard remains. The backend checks active, verified accounts and current role grants for non-owner updates.
- Admin and System Administrator receive works.edit_any for published regular posts. Both plus Supervisor receive exhibition_works.edit_any for current pending or approved entries. Legacy and historical membership cannot use the regular grant.
- Owners retain the existing exhibition_works.edit requirement on exhibition works. No user backend changes.

### Frontend

- Use Edit post from the three-dot menus in profiles, artwork details, gallery, leaderboard or reviewer controls. English and Arabic use the same form. Fetch missing details on demand, disable busy actions and show load or validation errors. Never copy private media URLs into the public detail cache.

### Verification

- [passed] mypy src tests, pytest -q (382 passed, 4 skipped), sam validate --lint, sam build, sam package
- [passed] npm run build and npm test (126 Node and 632 Vitest tests)
- [passed] Chrome with mock APIs for public admin and pending supervisor edits including two types.
- [passed] Verified migration ledger and five database grants.
- [passed] CloudFormation UPDATE_COMPLETE, both health endpoints returned 200, anonymous PATCH 401. Cloudflare build index-o6TcYXVo.js verified on live English and Arabic home, exhibition and administrator redirects with no page errors. Chrome also exercised the Arabic mobile review popup locally.
- [not run] Signed-in production edits to actual artworks, to avoid changing content.

### Deployment

- Applied only main migration 048. Direct AWS SAM release and Cloudflare Workers deployment. No settings changes.

### Git

- Branch: `feat/staff-artwork-edits-1215` to `main`
- Commit: `30a021f`
- Push: successful

### Notes

Existing sessions may need a new sign-in to display the grants. Unrelated migration 047 was pending and left untouched.


## 2026-12-15 - Activate category deletion and fix recovered uploads

### Request

Pull all three repositories, check the latest changes for bugs, fix them and apply the pending migration.

### Changes

- Reviewed the existing category removal flow. Restored drafts and rejected attempts could count invisible retired IDs against the two-selection limit.
- Refresh the catalog on recovery and retry, then filter IDs in selection order before displaying the count, checking eligibility or building any upload payload. Existing artwork metadata and ordinary editing are unchanged.

### Repositories

- `inkfig-main-system` applied existing permission migration 047 and recorded verification. No backend code changes.
- `inkfig-user-FE` fixed restored category selection and added regression coverage.

### Files

- `migrations/20261214_047_delete_work_type_permission.sql` applied unchanged.
- `src/features/works/UploadWorkPage.tsx`, `src/features/works/worksApi.ts` filter restored selections and refresh cached options.
- `src/i18n/resources.ts` adds English and Arabic feedback.
- `tests/submission-attempts.test.tsx`, `tests/upload-types-loading.test.tsx` cover removed primary, secondary, both and stale draft data.
- Web `docs/agent/` and `docs/collaboration/tasks/INKFIG-ACTIVE-UPLOAD-CATEGORIES-047.md` document recovery behavior.

### API

No API changes. Existing DELETE /api/v1/works/types/{type_id} deactivates categories and preserves assignments.

### Database

- Migration: `20261214_047_delete_work_type_permission.sql`
- Idempotent permission and role inserts only. No schema, default, constraint, index, foreign key or backfill changes. Verified the catalog was unchanged. Revoke the two grants to undo this migration's role assignments.

### Permissions and scope

- Backend work_types.delete granted to Admin and System Administrator. Supervisor and User received no new permission.
- Existing works.upload, exhibition eligibility and retry checks remain enforced on the backend.

### Frontend

- Upload and resubmission forms keep only active restored selections and show a localized notice. No replacement means submission remains disabled when no active selection survives. Existing error and retry states remain.

### Verification

- [passed] git pull --ff-only origin main in all three checkouts. No new commits at start.
- [passed] mypy src tests and pytest -q in both APIs (178 user and 382 main passed, 4 main skipped).
- [failed] Three new regression cases before the fix reproduced hidden selections.
- [passed] npm test after fix (126 Node and 636 Vitest), npm run build and git diff --check.
- [passed] Verified both migration ledgers, exact role grants, live catalog of nine, API health and anonymous 401 against a nonexistent category.
- [failed] Initial Cloudflare homepage hash check immediately after deployment returned a different build.
- [passed] Live recheck matched index-NtxruZtv.js on English and Arabic home, exhibitions and admin login redirects without page errors.

### Deployment

Applied migration 047 and deployed web directly to Cloudflare. No Lambda or environment changes.

### Git

- Branch: `fix/active-upload-categories-1215` to `main`
- Commit: `9371db8` (web), `5bddb03` (existing main migration)
- Push: successful

### Notes

Administrator sessions may need to sign in again. No live category was deleted. Vite still reports a large bundle warning.


## 2026-12-15 - Private profile section totals

### Request
Show the owner all three profile totals on entry while keeping private tabs hidden on other profiles.

### Changes
- Count visible published posts, saved works and liked works in the existing profile query. Filter inactive artists.
- Show totals independently of pagination and update them after successful profile actions.
- Keep received likes, the public layout and on-demand gallery loading unchanged.

### Repositories
- `inkfig-user-system` returns totals for the authenticated owner.
- `inkfig-user-FE` displays them in the existing profile tabs.

### Files
- `src/entities/dto/social_profile.py`, `src/infrastructure/repositories/social_profile_repository.py`, `src/interface/api/routes/social_profiles.py` define and protect the counts.
- `src/features/profile/profileApi.ts`, `src/features/profile/ProfilePage.tsx` read and update the totals.
- `tests/test_profile_section_counts.py` and `tests/mobile-profile.test.tsx` cover visibility, privacy, zero and paginated counts, mutations and lazy loading.
- `docs/agent/` and `docs/collaboration/tasks/INKFIG-PROFILE-TOTALS-055.md` record the contract in both repositories.

### API
- `GET /api/v1/profiles/{user_id}` includes section_counts with posts, saved and likes for self only. The owner response uses private, no-store. Existing validation and errors remain unchanged.

### Database
No migration required. Read-only aggregates use the existing visibility view and interaction tables.

### Permissions and scope
- The backend checks `profile.read_own` and compares the authenticated user ID with the profile ID. No role can obtain another user's private counts.

### Frontend
- English and Arabic profile tabs show totals before opening another tab. Legacy responses retain the previous fallback. Unopened tabs do not fetch artwork.

### Verification
- [passed] python -m mypy src tests and python -m pytest -q (179 tests)
- [passed] npm test (126 Node and 637 Vitest tests) and npm run build
- [passed] Read-only database comparison for five owners and five visitor views
- [passed] Chrome with mock profiles in English desktop and Arabic mobile, including a visitor check
- [passed] SAM validation and build, live health, unauthenticated profile access and web build checks
- [not run] Signed-in production browser session was unavailable

### Deployment
- Direct user API release followed by Cloudflare web release. No migration or configuration changes.

### Git
- Branch: `fix/profile-tab-totals-1215` to `main`
- Commit: `dede586`
- Push: successful

### Notes
Likes on the profile tab count artworks the owner liked. The header still counts likes received.


## 2026-12-15 - Website feedback and retries

### Request

Standardize how the InkFig website communicates failed actions, form problems, loading failures and successes in English and Arabic.

### Changes

- Added shared six-second action errors, two-second success notices and a localized loading error with a retry button.
- Retained optimistic rollback on failed likes, saves and follows. Explained failures in search history, notifications and downloads.
- Distinguished network, service and throttling errors from credential and verification errors. Kept correctable form errors in context.
- Preserved interactive upload recovery controls until handled. Left API contracts, authorization, database, mobile app and notification read rules unchanged.

### Repositories

- `inkfig-user-FE` web feedback, tests and handoff.

### Files

- `src/features/layout/FeedbackToast.tsx`, `ActionSuccessFeedback.tsx`, `ConfirmationDialog.tsx`, `interactionFeedback.ts`, `LoadError.tsx`, `feedback.css` and `confirmation.css` define shared messages, timing, alerts and retry controls.
- `src/api/describeActionError.ts` and `src/i18n/resources.ts` handle error selection and bilingual text.
- `src/features/auth/`, `settings/`, `works/` and `profile/ProfilePage.tsx` handle validation, interactions, recovery and failed reads.
- `src/features/feed/Feed.tsx`, `home/`, `navigation/AppSidebar.tsx` and `notifications/useNotificationInbox.ts` handle galleries, recent searches and inbox failures.
- `src/features/exhibitions/`, `admin/` and `reports/ContentReviewQueue.tsx` handle review, submission, management and rating feedback.
- `tests/feedback.test.tsx`, `tests/foundation.test.mjs` and the artwork, admin and exhibition tests cover timing, retry, error mapping and shared feedback.
- `docs/agent/` and `docs/collaboration/tasks/INKFIG-WEB-FEEDBACK-056.md` record the web decisions and handoff.

### API

No API changes

### Database

No migration required

### Permissions and scope

- No new permissions. Guests see public and authentication feedback. Signed-in users, supervisors, admins and system administrators retain their existing actions, role checks and ownership limits.
- Retries use the same endpoints and backend authorization. No tenant or distribution scope applies.

### Frontend

- Existing routes only. Shared errors and success messages support English and Arabic, RTL, mobile and desktop. Failed reads stay distinct from empty results.
- Dialogs retain inputs on recoverable failures. Interactive upload recovery remains available beyond the standard notice duration.

### Verification

- [passed] npm.cmd test — 126 Node tests and 643 Vitest tests.
- [passed] npm.cmd run build — TypeScript and production build. Vite warned about a chunk above 500 kB.
- [passed] git diff --cached --check
- [passed] Local production build in Chrome with mocked API failures — English desktop and Arabic mobile profile retry, like rollback, successful like and sign-in outage.
- [passed] Live Chrome check — English and Arabic homepages and unauthenticated profile redirects loaded the deployed bundle without page errors.
- [not run] Separate lint and live authenticated failure injection — tested failure scenarios locally.

### Deployment

- Published the web frontend directly with Wrangler. No configuration, backend release or migration required.

### Git

- Branch: `fix/web-feedback-1215` to `main`
- Commit: `ce689cb`
- Push: successful

### Notes

Chrome failure scenarios used simulated responses. Live checks used public and signed-out views only.

## 2026-12-15 - Background media publication, main API hosting and SES preparation

### Request

Separate upload processing from browsing, preserve the watermark consumer, prepare SES and move only the main HTTP API if the candidate passes testing under the monthly estimate.

### Changes

- Web uploads keep their existing direct storage transfers, then request work processing and poll for a final decision. Existing clients can publish synchronously.
- Image, video and watermark queues have separate consumers limited to two concurrent SQS invocations each. Recheck account, permission, owner and restrictions before processing.
- Keep the current email provider while SES domain verification and production approval are outstanding. Preserve the NAT and existing network path.
- The main API hostname now maps to the tested private EC2 integration through API Gateway. Keep the previous main Lambda as fallback.

### Repositories

- `inkfig-user-system` adds selectable transactional email delivery.
- `inkfig-main-system` owns the job store, workers, migration and API origin.
- `inkfig-user-FE` tracks background publication and serves the email logo.

### Files

- `src/features/works/worksApi.ts` and `tests/work-image-dimensions.test.ts` add bounded status polling and tests.
- `src/i18n/resources.ts` updates processing feedback and `public/email-logo.png` provides the logo.
- `docs/agent/` and `docs/collaboration/tasks/INKFIG-ASYNC-MEDIA-SES-061.md` record the handoff.

### API

- `POST /api/v1/works/{work_id}/publish?background=true` accepts a queued job with HTTP 202.
- `GET /api/v1/works/{work_id}/publication` returns the private status, 404 for unknown work or the mapped failure status. No media URLs in either response.

### Database

No migration required in this repository. The main backend owns 050.

### Permissions and scope

- The backend checks `works.upload` and ownership for job submission and status. Another owner receives 404. Workers check active and verified accounts, existing work rules and participation eligibility. No new application permissions.
- SES SendEmail is restricted to the configured sender. The EC2 host reads the main Lambda release and its configuration, sends jobs and has no public inbound application or SSH rule.

### Frontend

Existing photo and video upload progress continues through processing in both languages. Aborted clients stop polling. No navigation or access changes.

### Verification

- [passed] user backend mypy and pytest, 181 tests.
- [passed] main backend mypy and pytest, 388 passed and four skipped.
- [passed] SAM validation of both backends and CloudFormation lint on main and EC2.
- [passed] npm test, 126 Node and 645 Vitest tests. npm run build completed with the existing large chunk warning.
- [passed] SQL ownership, duplicate, retry and stale generation checks in a rolled-back transaction. Stale SQS deliveries returned successfully in both workers.
- [passed] English and Arabic homepage and guest profile redirects. Both health endpoints responded successfully.
- [passed] EC2 restart, private connectivity, anonymous feed, CORS, invalid credentials and anonymous upload denial. The test origin returned 503 during first boot before it was ready.
- [not run] live signed-in upload and real email delivery. The DNS identity remains pending.

### Deployment

- Applied 050 before enabling the new main jobs. Released both backends directly via CloudFormation, and the web via Wrangler. No CI deployment.
- Retain Brevo and its egress. Verify SES DNS, suppression, simulator and production access before switching providers. Keep the user API on Lambda.
- Use EC2_MIGRATION.md for the host restart and TestedOriginApiId rollback. A later SAM update alone does not restart the EC2 app.

### Git

- Branch: `feat/async-media-ses-1215` to `main`
- Commit: `e169ea3`
- Push: successful

### Notes

The EC2 estimate excludes traffic, variable service usage and tax. A single instance has no automatic host failover. A browser reload stops the current toast and polling. The server can finish the queued work after the tab closes.

### 2026-12-15 - Remove duplicate exhibition deletion decision badge

- Show approved and rejected deletion decisions only in the Deletion request section of submission details.
- Verified with the exhibition suite. No migration required.

### 2026-12-15 - Size submission details status badges to their labels

- Scope the existing start alignment to all exhibition status badges in personal and reviewer submission details, including badges nested in a grid. The layout follows the document direction.
- Verified with 771 frontend tests, TypeScript checks, and the production build. No migration required.

## 2026-12-15 - Optional file deletion on flagged exhibition rejection

### Request

Let reviewers choose permanent file deletion when rejecting a flagged exhibition upload. Keep the decision and reason in history.

### Changes

- Default to retaining media. Only a pending, flagged exhibition upload with independent private files qualifies for deletion.
- Register removal with the review transaction. Stop signing previews and prevent reuse. Remove tags and embeddings. Delete originals, private variants, video posters and staging copies after commit. Retry incomplete cleanup through scheduled repair.
- Preserve metadata, history, rejection reason and participant notification. Require a new file for another attempt. Leave public posts, ordinary rejection, approvals and withdrawals unchanged.

### Repositories

- `inkfig-main-system` handles authorization, persistence and cleanup.
- `inkfig-user-FE` handles the English and Arabic reviewer and participant UI.

### Files

- `src/features/exhibitions/MyExhibitionSubmissionsPage.tsx` adds the checkbox and history placeholder.
- `src/features/exhibitions/SubmissionAttempts.tsx` skips removed previews.
- `src/features/exhibitions/exhibitionApi.ts` types the flags and sends an explicit opt-in.
- `src/features/works/UploadWorkPage.tsx` requires replacement media.
- `src/i18n/resources.ts` and `src/features/layout/confirmation.css` localize and style the warning.
- `tests/exhibitions.test.tsx` and `tests/submission-attempts.test.tsx` cover conditional deletion and resubmission.
- `docs/agent/PROJECT_STATE.md`, `docs/agent/API_OVERVIEW.md` and `docs/collaboration/tasks/INKFIG-REJECTION-MEDIA-067.md` record the contract and release.

### API

- `PATCH /api/v1/exhibitions/{exhibition_id}/submissions/{submission_id}` accepts optional strict boolean delete_media, default false. True requires rejected status and a trimmed 3–255 character reason. Returns 204 on success, 422 for invalid input and 409 for incompatible state or storage.
- Submission and attempt reads include media_removed. Removed previews carry no usable URL. Original-file resubmission returns 409.

### Database

- Migration: `20261215_051_rejected_exhibition_media.sql`
- Applied once on the main backend. Private inkfig_internal.exhibition_media_deletions uses work_id as primary key, an owner and checked bucket plus path, default request timestamp, nullable attempt/completion timestamps and a partial index for unfinished work. No foreign key cascade or backfill. Direct client access revoked. Preserve the ledger and signing guards on rollback. File deletion is irreversible.

### Permissions and scope

- The backend requires exhibitions.manage for supervisors, admins and system administrators. The server rechecks owner, exhibition, pending review flag, private path and exclusive ownership. Participation still requires exhibitions.participate and ordinary admission checks. No new role grants.

### Frontend

- Review Submissions shows an unchecked option with a warning, changes the confirm label on opt-in and resets on cancel. History shows removal in place of media. Resubmission prefills metadata and requires a replacement. English and Arabic use the existing dialog, busy and error handling. No new routes.

### Verification

- [passed] npm.cmd run build and npm.cmd test -- --maxWorkers=3 after rebasing the partner badge fix. 126 Node tests and 647 Vitest tests passed.
- [passed] mypy src tests, pytest -q (404 passed, 4 skipped), sam validate --lint and sam build.
- [passed] Isolated PostgreSQL resubmission and watermark suites (10 passed, including two opt-in checks skipped above). Verified 051 and prepared the affected SQL on Supabase.
- [not run] Two other opt-in database checks and destructive rejection of a real upload. Storage deletion and failure retries used mocks.
- [failed] Python urllib homepage request returned 403.
- [passed] Windows Invoke-WebRequest verified English and Arabic home and exhibition pages, plus the live JS SHA256. Both API health endpoints and the feed returned 200.

### Deployment

- Applied 051 before direct AWS release of Lambda workers and API. Verified fallback, EC2 digest and restored EC2 routing. Published the rebased frontend directly to Cloudflare. No environment changes.

### Git

- Branch: `feat/flagged-rejection-1215` integrated into `main`
- Commit: `fac438a`
- Push: successful

### Notes

A removal marker stops new links immediately. Existing signed URLs may remain usable until physical deletion or expiry. No production submissions were rejected during testing.

### 2026-12-15 - Update English sensitive content wording

- Use Sensitive Content in the artwork report reason and sensitive content in moderation hints, upload review messages, and removal notifications.
- Preserve Arabic copy, report reason keys, and compatibility with existing backend notification records.
- Verified with 89 frontend tests. No migration required.

## 2026-12-15 - Show the current exhibition block action

### Request

Replace repeated blocking with an unblock action for an already blocked participant. Check how this interacts with the all-exhibitions restriction.

### Changes

- Include single-exhibition status in the reviewer list query, independent of blocked-list pagination. Preserve the first reason, reviewer and timestamp on stale duplicate PUT requests.
- Offer a scoped unblock confirmation without requiring a reason. Keep global participation controls separate and leave their permissions and behavior unchanged.

### Repositories

- `inkfig-main-system` supplies the scoped flag and prevents repeated block updates.
- `inkfig-user-FE` displays the correct action and confirmation.

### Files

- `src/features/exhibitions/ExhibitionWorkMenu.tsx`, `MyExhibitionSubmissionsPage.tsx` and `exhibitionApi.ts` handle reviewer block state and DELETE.
- `src/i18n/resources.ts` adds localized wording. `tests/exhibitions.test.tsx` covers menu behavior and both scopes.
- `docs/agent/PROJECT_STATE.md`, `docs/agent/API_OVERVIEW.md` and `docs/collaboration/tasks/INKFIG-PARTICIPANT-MENU-068.md` record the contract.

### API

- `GET /api/v1/exhibitions/{id}/submissions` includes blocked_in_exhibition only for manage, history and withdrawals. Paging and filters are unchanged.
- `PUT /api/v1/exhibitions/{id}/blocks/{user_id}` still requires a reason. Existing block returns 204 unchanged. DELETE on that route unblocks only that exhibition. Self-blocking remains forbidden.

### Database

No migration required. Uses the existing exhibition and participant unique key.

### Permissions and scope

- Backend checks exhibitions.manage for supervisor, admin and system administrator. All-exhibitions controls remain admin and system administrator only with users.status.manage and existing target restrictions.

### Frontend

- Review Submissions uses the row menu, confirmation, existing busy/error handling and refresh behavior in English and Arabic. No extra status request, route or layout change. Global dialog still checks current restrictions on open.

### Verification

- [passed] mypy src tests and pytest -q (404 passed, 4 opt-in tests skipped). Temporary PostgreSQL suites passed 10 tests including duplicate block preservation. SAM validation passed.
- [passed] npm.cmd run build and npm.cmd test -- --maxWorkers=3 after rebasing. 650 Vitest cases plus Node tests passed.
- [passed] Production health, feed, English and Arabic pages and live asset checksums.
- [not run] Real participant restriction changes and opt-in production database suites. Used isolated data instead.

### Deployment

Direct AWS API release followed by Cloudflare web. No migration, configuration or user service release.

### Git

- Branch: `fix/participant-menu-1215` integrated into `main`
- Commit: `dd89223`
- Push: successful

### Notes

An all-exhibitions block only prevents new submissions and resubmissions. Current single-event restrictions remain in effect independently.

## 2026-12-15 - Dynamic all-exhibitions action

### Request

Show the specific block or unblock action in the three-dot review menu according to the current global participation restriction.

### Changes

- Read participation_blocked only for the selected participant when the authorized menu opens. Reuse the result for confirmation and send the selected target state.
- Keep the single-exhibition action independent. Leave reviewer permissions and existing submission and voting rules unchanged.

### Repositories

- `inkfig-user-FE` implements the menu, confirmation and regression tests.

### Files

- `src/features/exhibitions/ExhibitionWorkMenu.tsx` loads the global status on demand and selects the action and icon.
- `src/features/admin/RestrictionsDialog.tsx` confirms the selected action without a duplicate lookup.
- `src/i18n/resources.ts` adds English and Arabic labels and guidance.
- `tests/exhibitions.test.tsx` covers both states, independent scopes, admin roles, denied access, retry and request counts.
- `docs/agent/PROJECT_STATE.md`, `docs/agent/SCREENS.md` and `docs/collaboration/tasks/INKFIG-GLOBAL-BLOCK-MENU-069.md` record the behavior.

### API

No API changes. The existing GET and PUT /api/v1/admin/users/{id}/restrictions read the status and apply the participation scope with an explicit blocked boolean.

### Database

No migration required

### Permissions and scope

- Reviewers need exhibitions.manage. Only admins and system administrators with users.status.manage see the global action for other eligible accounts. The user backend checks actor and target permissions.

### Frontend

- Review Submissions displays one global action in English or Arabic. Loading disables that option. Denied or missing targets omit it. Other failures allow retry. Unblocking explains that single-event restrictions remain. Existing routes and responsive layout are unchanged.

### Verification

- [passed] npm.cmd run build
- [passed] npm.cmd test -- --maxWorkers=3 (Node tests and 653 Vitest tests)
- [passed] git diff --cached --check
- [failed] First post-deployment check still returned a previous asset reference.
- [passed] On recheck, English and Arabic home and exhibition pages returned HTTP 200. Live JS and CSS SHA256 matched the build.
- [not run] Changing a real participant's restrictions in production. Automated tests used mocked account data.

### Deployment

- Deployed inkfig-user-FE directly to Cloudflare. No backend release, settings or migration needed.

### Git

- Branch: `fix/all-exhibitions-action-1215` integrated into `main`
- Commit: `9a8eae2`
- Push: successful

### Notes

Reopening the menu refreshes the global restriction. An open confirmation retains the action the reviewer selected.

### 2026-12-15 - Edit artwork category names

- Added a bilingual category editor under System administration for sessions with work_types.edit. Saving refreshes the cached catalog.
- Main API permission migration 052 is required. No frontend migration required.

### 2026-12-15 - Add artwork category icons

- Reused one category icon mapping across filters, artwork cards and details, category pickers, exhibitions, submission history, and category administration. Icons scale with their labels and inherit their color.
- Categories outside the known catalog use a generic icon. No API or database changes. No migration required.
- Verified with 780 frontend tests, TypeScript, and the Vite build.

### 2026-12-15 - Group artwork categories on the upload page

- Present Digital Art, Hand Art, and Video as group controls with the requested subcategory order. Other remains directly selectable and ungrouped catalog entries remain available.
- Reuse the current icons, localization, checkbox behavior, and catalog IDs. The upload layout responds to screen width and language direction. No API changes. No migration required.
- Verified grouping order and selection across groups with focused tests, TypeScript, and a Vite build.

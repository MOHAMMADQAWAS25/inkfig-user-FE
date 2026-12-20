import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const packageJson = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
const styles = readFileSync(new URL("../src/styles.css", import.meta.url), "utf8");
const confirmationStyles = readFileSync(new URL("../src/features/layout/confirmation.css", import.meta.url), "utf8");
const indexHtml = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const loginPage = readFileSync(new URL("../src/features/auth/LoginPage.tsx", import.meta.url), "utf8");
const authenticationApi = readFileSync(new URL("../src/features/auth/authenticationApi.ts", import.meta.url), "utf8");
const authContext = readFileSync(new URL("../src/features/auth/AuthContext.tsx", import.meta.url), "utf8");
const sharedTypes = readFileSync(new URL("../src/shared/types.ts", import.meta.url), "utf8");
const router = readFileSync(new URL("../src/app/AppRouter.tsx", import.meta.url), "utf8");
const signup = readFileSync(new URL("../src/features/auth/SignupPage.tsx", import.meta.url), "utf8");
const registrationApi = readFileSync(new URL("../src/features/auth/registrationApi.ts", import.meta.url), "utf8");
const verifyEmailPage = readFileSync(new URL("../src/features/auth/VerifyEmailPage.tsx", import.meta.url), "utf8");
const passwordResetPage = readFileSync(new URL("../src/features/auth/PasswordResetPage.tsx", import.meta.url), "utf8");
const passwordField = readFileSync(new URL("../src/features/auth/PasswordField.tsx", import.meta.url), "utf8");
const dateOfBirthField = readFileSync(new URL("../src/features/auth/DateOfBirthField.tsx", import.meta.url), "utf8");
const passwordResetApi = readFileSync(new URL("../src/features/auth/passwordResetApi.ts", import.meta.url), "utf8");
const appProviders = readFileSync(new URL("../src/app/AppProviders.tsx", import.meta.url), "utf8");
const themeProvider = readFileSync(new URL("../src/theme/ThemeProvider.tsx", import.meta.url), "utf8");
const themeToggle = readFileSync(new URL("../src/theme/ThemeToggle.tsx", import.meta.url), "utf8");
const resources = readFileSync(new URL("../src/i18n/resources.ts", import.meta.url), "utf8");
const i18nProvider = readFileSync(new URL("../src/i18n/I18nProvider.tsx", import.meta.url), "utf8");
const languageToggle = readFileSync(new URL("../src/i18n/LanguageToggle.tsx", import.meta.url), "utf8");
const homePage = readFileSync(new URL("../src/features/home/HomePage.tsx", import.meta.url), "utf8");
const gallerySearch = readFileSync(new URL("../src/features/home/GallerySearch.tsx", import.meta.url), "utf8");
const feed = readFileSync(new URL("../src/features/feed/Feed.tsx", import.meta.url), "utf8");
const postCard = readFileSync(new URL("../src/features/feed/PostCard.tsx", import.meta.url), "utf8");
const feedQuery = readFileSync(new URL("../src/features/feed/useInfiniteFeed.ts", import.meta.url), "utf8");
const feedSentinel = readFileSync(new URL("../src/features/feed/useFeedSentinel.ts", import.meta.url), "utf8");
const feedLayout = readFileSync(new URL("../src/features/feed/feedLayout.ts", import.meta.url), "utf8");
const openedArtworkDetails = readFileSync(new URL("../src/features/works/OpenedArtworkDetails.tsx", import.meta.url), "utf8");
const artworkDetailModal = readFileSync(new URL("../src/features/home/ArtworkDetailModal.tsx", import.meta.url), "utf8");
const openedArtworkLinks = readFileSync(new URL("../src/features/works/OpenedArtworkLinks.tsx", import.meta.url), "utf8");
const artworkPage = readFileSync(new URL("../src/features/works/ArtworkPage.tsx", import.meta.url), "utf8");
const worksApi = readFileSync(new URL("../src/features/works/worksApi.ts", import.meta.url), "utf8");
const uploadWorkPage = readFileSync(new URL("../src/features/works/UploadWorkPage.tsx", import.meta.url), "utf8");
const profilePage = readFileSync(new URL("../src/features/profile/ProfilePage.tsx", import.meta.url), "utf8");
const profileApi = readFileSync(new URL("../src/features/profile/profileApi.ts", import.meta.url), "utf8");
const liveNotifications = readFileSync(new URL("../src/features/notifications/LiveNotifications.tsx", import.meta.url), "utf8");
const appSidebar = readFileSync(new URL("../src/features/navigation/AppSidebar.tsx", import.meta.url), "utf8");
const profileAvatarUpload = readFileSync(new URL("../src/features/profile/profileAvatarUpload.ts", import.meta.url), "utf8");
const profileAvatarCropDialog = readFileSync(new URL("../src/features/profile/ProfileAvatarCropDialog.tsx", import.meta.url), "utf8");
const placeholderPage = readFileSync(new URL("../src/features/navigation/FeaturePlaceholderPage.tsx", import.meta.url), "utf8");
const settingsPage = readFileSync(new URL("../src/features/settings/SettingsPage.tsx", import.meta.url), "utf8");
const settingsApi = readFileSync(new URL("../src/features/settings/settingsApi.ts", import.meta.url), "utf8");
const adminUsersPage = readFileSync(new URL("../src/features/admin/AdminUsersPage.tsx", import.meta.url), "utf8");
const administrationApi = readFileSync(new URL("../src/features/admin/administrationApi.ts", import.meta.url), "utf8");
const notificationApi = readFileSync(new URL("../src/features/notifications/notificationApi.ts", import.meta.url), "utf8");
const reportDialog = readFileSync(new URL("../src/features/reports/ReportDialog.tsx", import.meta.url), "utf8");
const reportsApi = readFileSync(new URL("../src/features/reports/reportsApi.ts", import.meta.url), "utf8");
const adminReportsPage = readFileSync(new URL("../src/features/admin/AdminReportsPage.tsx", import.meta.url), "utf8");

test("uses the approved frontend dependencies", () => {
  assert.ok(packageJson.dependencies.react);
  assert.ok(packageJson.dependencies["react-router-dom"]);
  assert.ok(packageJson.dependencies["lucide-react"]);
  for (const forbidden of ["@mui/material", "bootstrap", "redux", "styled-components", "tailwindcss"]) {
    assert.equal(packageJson.dependencies[forbidden], undefined);
  }
});

test("reports posts and users with localized reasons and duplicate protection", () => {
  const reasons = readFileSync(new URL("../src/features/reports/reportReasons.ts", import.meta.url), "utf8");
  assert.match(reasons, /workReportReasons[^\n]*harassment.*hate_speech.*violence.*spam.*copyright.*impersonation.*other/);
  assert.match(reportDialog, /workReportReasons as workReasons/);
  assert.doesNotMatch(reportDialog, /sexual_content/);
  assert.match(reportsApi, /POST","\/reports"/);
  assert.match(artworkPage, /reports\.create/);
  assert.match(profilePage, /targetType="user"/);
  assert.match(resources, /"reports\.reportWork"/);
  assert.match(resources, /"reports\.duplicate"/);
});

test("provides a permission-gated paginated administration report queue", () => {
  assert.match(router, /admin\/reports/);
  assert.match(appSidebar, /reports\.manage/);
  assert.match(adminReportsPage, /getReports/);
  assert.match(adminReportsPage, /reviewReport/);
  assert.match(adminReportsPage, /deleteReportedArtwork/);
  assert.match(adminReportsPage, /suspendReportedUser/);
  assert.match(adminReportsPage, /cursor/);
});

test("provides a permission-driven user management workspace", () => {
  assert.match(router, /\/:language\/admin\/users/);
  const access = readFileSync(new URL("../src/features/admin/administrationAccess.ts", import.meta.url), "utf8");
  assert.match(appSidebar, /administrationPath\(session\)/);
  assert.match(access, /hasPermission\(session\.permissions,\s*"users\.read"\)/);
  assert.match(router, /admin\/suggestions" element=\{<AdministrationRedirect/);
  assert.doesNotMatch(router, /AdminSuggestions/);
  assert.match(appSidebar, /nav\.administration/);
  assert.match(adminUsersPage, /users\.role\.manage/);
  assert.match(adminUsersPage, /users\.status\.manage/);
  assert.match(adminUsersPage, /admin-stats/);
  assert.match(adminUsersPage, /admin-filters/);
  assert.match(adminUsersPage, /PAGE_SIZE=10/);
  assert.match(adminUsersPage, /<ConfirmationDialog alert/);
  assert.match(administrationApi, /GET",`\/admin\/users\?\$\{query\.toString\(\)\}`/);
  assert.match(administrationApi, /cursor:String\(cursor\)/);
  assert.doesNotMatch(administrationApi, /while\(cursor!==undefined\)/);
  assert.match(adminUsersPage, /getManagedUsersPage\(\(page-1\)\*PAGE_SIZE/);
  assert.match(administrationApi, /PATCH",`\/admin\/users\/\$\{userId\}\/role`/);
  assert.match(administrationApi, /PATCH",`\/admin\/users\/\$\{userId\}\/status`/);
  assert.match(confirmationStyles, /\.confirmation-dialog::backdrop/);
  assert.match(styles, /:root\[data-theme="dark"\] \.admin-page/);
  assert.match(resources, /"admin\.title": "User administration"/);
  assert.equal([...resources.matchAll(/"admin\.title"/g)].length, 2);
});

test("lets authorized administrators delete artwork with a required audited reason", () => {
  assert.match(artworkPage, /works\.delete_any/);
  assert.match(artworkPage, /deleteWorkAsModerator/);
  assert.match(artworkPage, /minLength=\{3\}/);
  assert.match(artworkPage, /maxLength=\{255\}/);
  assert.match(artworkPage, /deleteWorkAsModerator\(work.work_id, reason.trim\(\)\)/);
  assert.match(worksApi, /DELETE",`\/works\/\$\{id\}\/moderation`/);
  assert.match(worksApi, /body:\{reason:reason\.trim\(\)\}/);
  assert.match(artworkPage, /<ConfirmationDialog title=\{t\("works\.moderateDelete"\)\}/);
  assert.equal([...resources.matchAll(/"works\.deletionReason"/g)].length, 2);
});

test("requires a six-digit email verification code before login", () => {
  assert.match(router, /\/:language\/verify-email/);
  assert.match(registrationApi, /\/auth\/verify-email/);
  assert.match(registrationApi, /\/auth\/resend-verification/);
  assert.match(verifyEmailPage, /pattern="\[0-9\]\{6\}"/);
  assert.match(verifyEmailPage, /one-time-code/);
  assert.match(verifyEmailPage, /cooldown/);
});

test("logs in and logs out through the InkFig backend", () => {
  assert.match(authenticationApi, /\/auth\/login/);
  assert.match(authenticationApi, /\/auth\/logout/);
  assert.match(loginPage, /loginUser/);
  assert.match(loginPage, /setSession/);
  assert.doesNotMatch(loginPage, /disabled type="submit"/);
});

test("resets passwords through a three-stage email-code flow", () => {
  assert.match(loginPage, /reset-password/);
  assert.match(router, /\/:language\/reset-password/);
  assert.match(passwordResetApi, /\/auth\/password-reset\/request/);
  assert.match(passwordResetApi, /\/auth\/password-reset\/verify/);
  assert.match(passwordResetApi, /\/auth\/password-reset\/confirm/);
  assert.match(passwordResetPage, /pattern="\[0-9\]\{6\}"/);
  assert.match(passwordResetPage, /resetToken/);
  assert.match(passwordResetPage, /password !== confirmation/);
  assert.match(passwordResetPage, /hourlyLimitReached/);
  assert.match(passwordResetPage, /cooldown/);
  assert.match(passwordResetApi, /hourly_limit_reached/);
});

test("shows backend-enforced hourly code limits in both email flows", () => {
  assert.match(registrationApi, /hourly_limit_reached/);
  assert.match(verifyEmailPage, /hourlyLimitReached/);
  assert.match(verifyEmailPage, /formatWait/);
  assert.match(resources, /auth\.hourlyEmailLimit/);
});

test("provides localized signup with every required field", () => {
  assert.match(router, /\/:language\/signup/);
  for (const field of ["email", "full_name", "phone_number", "college", "gender", "date_of_birth", "password", "password_confirmation"]) {
    assert.match(`${signup}\n${passwordField}\n${dateOfBirthField}`, new RegExp(`name=["']?${field}["']?`));
  }
  assert.match(signup, /universityAccountType\(form\.email\)/);
  const universityEmail = readFileSync(new URL("../src/features/auth/universityEmail.ts", import.meta.url), "utf8");
  assert.match(universityEmail, /students\\\.hebron\\\.edu/);
  assert.match(signup, /PHONE_NUMBER = \/\^\[0-9\]\{10\}\$\//);
  assert.match(registrationApi, /\/auth\/signup/);
});

test("defines shared visual tokens and responsive RTL behavior", () => {
  assert.match(styles, /--brand-leaf:\s*#617d2b/);
  assert.match(styles, /--brand-deep:\s*#39431c/);
  assert.match(styles, /--brand-cream:\s*#eee7bd/);
  assert.match(styles, /--brand-fig:\s*#982824/);
  assert.match(styles, /--primary:\s*#a9b65f/);
  assert.match(styles, /--radius:\s*8px/);
  assert.match(styles, /\[dir="rtl"\]/);
  assert.match(styles, /@media \(max-width: 760px\)/);
});

test("uses the InkFig logo for application branding", () => {
  assert.match(indexHtml, /inkfig-logo\.svg/);
  assert.match(appSidebar, /inkfig-logo\.svg/);
  assert.match(styles, /\.auth-logo/);
  assert.match(styles, /\.brand-logo/);
});

test("keeps the InkFig brand name untranslated in every locale", () => {
  assert.equal([...resources.matchAll(/"app\.name": "InkFig"/g)].length, 2);
  assert.match(resources, /"auth\.getStarted": "انضم إلى مجتمع InkFig"/);
  assert.doesNotMatch(resources, /إنكفِغ/);
  assert.doesNotMatch(loginPage, /className="eyebrow brand-name"/);
  assert.doesNotMatch(signup, /className="eyebrow brand-name"/);
  assert.match(verifyEmailPage, /<AuthLogo/);
  assert.match(styles, /\.brand-name\s*\{[^}]*text-transform:\s*none/);
});

test("provides Palestine-time defaults and persistent manual themes", () => {
  assert.match(styles, /:root\[data-theme="dark"\]/);
  assert.match(styles, /--bg:\s*#f7f3d9/);
  assert.match(styles, /--bg:\s*#10140c/);
  assert.match(styles, /--brand-leaf:\s*#617d2b/);
  assert.match(styles, /--brand-cream:\s*#eee7bd/);
  assert.match(styles, /--brand-fig:\s*#982824/);
  assert.match(appProviders, /ThemeProvider/);
  assert.match(themeProvider, /inkfig\.theme/);
  assert.match(themeProvider, /PALESTINE_TIME_ZONE = "Asia\/Hebron"/);
  assert.match(themeProvider, /LIGHT_THEME_START_HOUR = 6/);
  assert.match(themeProvider, /DARK_THEME_START_HOUR = 18/);
  assert.match(themeProvider, /getPalestineTimeTheme/);
  assert.match(themeProvider, /setInterval\(synchronizeWithPalestineTime, 60_000\)/);
  assert.doesNotMatch(themeProvider, /prefers-color-scheme/);
  assert.match(themeToggle, /theme\.useLight/);
  assert.match(themeToggle, /theme\.useDark/);
});

test("harmonizes light authentication cards while preserving dark cards", () => {
  assert.match(styles, /--card-background:\s*linear-gradient\(145deg, rgb\(255 253 240/);
  assert.match(styles, /\.auth-card\s*\{[\s\S]*--text:\s*#283014/);
  assert.match(styles, /\.auth-photo-background \.auth-card::before \{ content: none/);
  assert.match(styles, /:root\[data-theme="dark"\] \.auth-card\s*\{[\s\S]*--text:\s*#f7f2d8/);
});
test("uses a cream glass authentication surface with a separate dark counterpart", () => {
  assert.ok(loginPage.includes('className="auth-card login-card"'));
  assert.ok(styles.includes("background: rgb(255 253 235 / .55)"));
  assert.ok(styles.includes("--input-background:rgb(255 253 240 / .46)"));
  assert.ok(styles.includes(':root[data-theme="dark"] .login-card'));
  assert.ok(styles.includes("background: var(--card-background)"));
});

test("matches signup and authentication theme toggle to the login card", () => {
  assert.match(styles, /\.login-card, \.signup-card\s*\{/);
  assert.match(styles, /:root\[data-theme="dark"\] \.login-card, :root\[data-theme="dark"\] \.signup-card/);
  assert.match(styles, /\.auth-theme-control \.theme-toggle\s*\{[^}]*background:\s*linear-gradient\(145deg, rgb\(57 67 28 \/ 0\.78\), rgb\(32 40 25 \/ 0\.68\)\)/);
  assert.match(styles, /:root\[data-theme="dark"\] \.auth-theme-control \.theme-toggle\s*\{[^}]*background:\s*var\(--card-background\)/);
});

test("places the language control opposite the reading origin without outer form shadows", () => {
  assert.match(styles, /\.login-card > \.text-button, \.signup-card > \.text-button \{[^}]*margin-left:\s*auto;[^}]*margin-right:\s*0/);
  assert.match(styles, /\[dir="rtl"\] \.login-card > \.text-button, \[dir="rtl"\] \.signup-card > \.text-button \{[^}]*margin-left:\s*0;[^}]*margin-right:\s*auto/);
  assert.match(styles, /\.login-card, \.signup-card\s*\{[^}]*box-shadow:\s*inset/);
  assert.match(styles, /:root\[data-theme="dark"\] \.login-card, :root\[data-theme="dark"\] \.signup-card\s*\{[^}]*box-shadow:\s*inset/);
});

test("centers the logo inside both forms and themes their scrollbars", () => {
  assert.match(loginPage, /<section className="auth-card login-card"[\s\S]*<AuthLogo/);
  assert.match(signup, /<section className="auth-card signup-card"[\s\S]*<AuthLogo/);
  assert.match(styles, /\.auth-logo \{[^}]*margin-inline:\s*auto/);
  assert.match(styles, /\.login-card \.auth-logo \{[^}]*width:\s*min\(180px, 54%\)/);
  assert.match(styles, /scrollbar-color:\s*var\(--auth-scrollbar-thumb\) var\(--auth-scrollbar-track\)/);
  assert.match(styles, /\.auth-form-column \.auth-card::\-webkit-scrollbar-thumb/);
  assert.match(styles, /--auth-scrollbar-thumb:\s*#a9b65f/);
  assert.match(styles, /:root\[data-theme="dark"\] \.login-card,[\s\S]*--auth-scrollbar-thumb:\s*#617d2b/);
});

test("uses the supplied responsive background on login and signup", () => {
  assert.ok(loginPage.includes('className="auth-layout auth-photo-background auth-signin"'));
  assert.ok(signup.includes('className="auth-layout auth-layout-scroll auth-photo-background auth-signup"'));
  assert.ok(loginPage.includes("auth-enter-from-start"));
  assert.ok(signup.includes("auth-enter-from-end"));
  assert.doesNotMatch(loginPage, /auth-form-logo/);
  assert.doesNotMatch(signup, /auth-form-logo/);
  assert.match(styles, /\.auth-photo-background::before\s*\{[\s\S]*auth-watercolor-light\.jpg/);
  assert.match(styles, /\.auth-photo-background::after\s*\{[\s\S]*auth-watercolor-dark\.jpg/);
  assert.match(styles, /\.auth-form-column\s*\{[^}]*max-height:\s*calc\(100svh - 40px\)[^}]*margin-inline:\s*auto/);
  assert.match(styles, /\.auth-form-column \.auth-card \{[^}]*overflow-y:\s*auto/);
  assert.match(styles, /\.auth-photo-background\s*\{[^}]*overflow:\s*hidden/);
});

test("serves a public localized artwork gallery as the default experience", () => {
  assert.match(router, /path="\/:language" element=\{<HomePage \/>\}/);
  assert.match(router, /Navigate replace to="\/en"/);
  assert.match(i18nProvider, /=== "ar" \? "ar" : "en"/);
  assert.match(homePage, /<Feed key=\{feed.cacheKey\}/);
  assert.match(feed, /layout = "masonry"/);
  assert.doesNotMatch(appSidebar, /gallery-guest-avatar|gallery-profile-menu|app-sidebar-account/);
  assert.match(homePage, /className="gallery-header-actions"/);
  assert.match(homePage, /<SmoothDetails className="gallery-profile-menu"[\s\S]*<Link to=\{[^\n]*\/login/);
  assert.doesNotMatch(router, /dashboard|welcome|RequireAuth|AppShell/);
  assert.match(styles, /gallery-ivory-background-1672\.webp/);
  assert.match(styles, /@media \(max-width: 768px\)[\s\S]*gallery-ivory-background-1080\.webp/);
  assert.doesNotMatch(styles, /gallery-ivory-background\.png/);
  assert.match(styles, /\.artwork-grid \{ column-count: 4; column-gap: 18px/);
  assert.match(styles, /@media \(max-width: 1100px\) \{ \.artwork-grid \{ column-count: 3; \} \}/);
  assert.match(styles, /@media \(max-width: 820px\)[\s\S]*\.artwork-grid \{ column-count: 2; column-gap: 12px/);
  assert.match(styles, /@media \(max-width: 520px\)[\s\S]*\.artwork-grid \{ column-count: 2; column-gap: 10px/);
  assert.match(styles, /\.artwork-image \{[^}]*width: 100%;[^}]*height: auto;/);
  assert.match(styles, /\.artwork-pin-media/);
  assert.match(styles, /\.artwork-pin-like/);
  assert.doesNotMatch(homePage, /<h3>\{work\.title\}<\/h3>/);
  assert.match(postCard, /artwork-card-type-tag/);
  assert.doesNotMatch(homePage, /artwork-pin-uploader/);
  assert.match(styles, /\.artwork-type-tag/);
  assert.match(postCard, /workTypeTone\(work\)/);
  assert.match(styles, /artwork-type-tag--violet/);
  assert.match(styles, /artwork-type-tag--terracotta/);
  assert.match(styles, /artwork-type-tag--magenta/);
  assert.match(styles, /\.artwork-pin-media:hover \.artwork-pin-like/);
  assert.match(styles, /@media \(hover: none\)/);
  assert.match(resources, /"home\.collectionTitle"/);
});

test("loads public works and provides authenticated direct image uploads", () => {
  assert.match(worksApi, /"GET", `\/works\$\{suffix\}`/);
  assert.match(worksApi, /"GET", "\/works\/types"/);
  assert.match(worksApi, /"POST", "\/works\/uploads"/);
  assert.match(worksApi, /method:"PUT"/);
  assert.match(worksApi, /new FormData\(\)/);
  assert.match(worksApi, /file\.size <= 0/);
  assert.match(worksApi, /MAX_WORK_FILE_SIZE/);
  assert.match(worksApi, /WORK_IMAGE_TYPES/);
  assert.match(worksApi, /url\.protocol === "http:" \|\| url\.protocol === "https:"/);
  assert.match(worksApi, /links\.length>10/);
  assert.match(worksApi, /new Set\(links\.map/);
  assert.match(worksApi, /\/publish/);
  assert.match(worksApi, /\/like/);
  assert.match(router, /\/:language\/upload/);
  assert.match(uploadWorkPage, /Navigate replace/);
  assert.match(uploadWorkPage, /accept=\{IMAGE_PICKER_ACCEPT \+ ",video\/mp4,video\/webm,video\/quicktime,video\/x-matroska,video\/matroska,video\/x-msvideo,\.mov,\.mkv,\.avi"\}/);
  assert.match(uploadWorkPage, /handleFileChange/);
  assert.match(uploadWorkPage, /works\.emptyFile/);
  assert.match(uploadWorkPage, /event\.target\.value=""/);
  assert.match(uploadWorkPage, /links\.length<MAX_WEB_WORK_LINKS/);
  assert.match(uploadWorkPage, /validateWorkLinks\(used\)/);
  assert.match(uploadWorkPage, /works\.addLink/);
  assert.match(openedArtworkDetails, /<OpenedArtworkLinks links=\{work\.links\}/);
  assert.match(openedArtworkLinks, /noopener noreferrer/);
  assert.match(feedQuery, /getFeed/);
  assert.match(homePage, /setWorkLike/);
  assert.match(homePage, /artworkPath/);
  assert.match(router, /\/:language\/artwork\/:workId/);
  assert.match(postCard, /artwork-image-button/);
});

test("keeps authentication tokens in secure backend cookies and refreshes expired access", () => {
  assert.match(authenticationApi, /"\/auth\/login"/);
  assert.match(authenticationApi, /"\/auth\/logout"/);
  assert.doesNotMatch(authenticationApi, /access_token:\s*string|refresh_token:\s*string/);
  assert.doesNotMatch(authContext, /\.accessToken|\.refreshToken/);
  assert.doesNotMatch(sharedTypes, /accessToken|refreshToken/);
  assert.doesNotMatch(loginPage, /response\.access_token|response\.refresh_token/);
  assert.match(readFileSync(new URL("../src/api/httpClient.ts", import.meta.url), "utf8"), /credentials:\s*"include"/);
  assert.match(readFileSync(new URL("../src/api/httpClient.ts", import.meta.url), "utf8"), /\/auth\/refresh/);
  assert.match(readFileSync(new URL("../src/api/httpClient.ts", import.meta.url), "utf8"), /response\.status === 401/);
  assert.doesNotMatch(worksApi, /Authorization|\{token\}/);
});

test("opens an accessible artwork detail modal with complete public metadata", () => {
  assert.match(artworkDetailModal, /role=\{containedInDialog \? undefined : "dialog"\}/);
  assert.match(artworkDetailModal, /aria-modal=\{containedInDialog \? undefined : true\}/);
  assert.match(artworkDetailModal, /<OpenedArtworkDetails /);
  assert.match(openedArtworkDetails, /work\.description/);
  assert.match(openedArtworkDetails, /work\.created_at/);
  assert.match(artworkDetailModal, /work\.like_count/);
  assert.match(artworkDetailModal, /artwork-modal-save/);
  assert.match(resources, /"home\.saveWork": "Save"/);
  assert.doesNotMatch(resources, /Save artwork/);
  assert.match(styles, /\.artwork-modal-save:hover span/);
  assert.match(artworkDetailModal, /onToggleSave/);
  assert.match(openedArtworkDetails, /artwork-page-category/);
  assert.match(openedArtworkDetails, /<OpenedArtworkLinks links=\{work\.links\}/);
  assert.match(openedArtworkLinks, /noopener noreferrer/);
  assert.match(artworkDetailModal, /event\.key === "Escape"/);
  assert.match(styles, /\.artwork-modal-backdrop/);
  assert.match(styles, /@media \(max-width: 780px\)/);
});

test("provides an authenticated profile with posts and likes collections", () => {
  assert.match(router, /\/:language\/profile/);
  assert.match(homePage, /\$\{language\}\/profile/);
  assert.match(profilePage, /Navigate replace/);
  assert.match(profilePage, /getUserWorks/);
  assert.match(profilePage, /getLikedWorks/);
  assert.match(profilePage, /profile\.posts/);
  assert.match(profilePage, /profile\.likes/);
  assert.match(profilePage, /role="tablist"/);
  assert.match(profilePage, /role="tab"/);
  assert.match(profilePage, /aria-selected/);
  assert.match(profilePage, /const section: Section = ownProfile/);
  assert.match(profilePage, /setSearchParams\(next==="posts"/);
  assert.match(profilePage, /artworkPath/);
  assert.match(worksApi, /`\/works\/me\$\{cursorSuffix\(cursor\)\}`/);
  assert.match(worksApi, /`\/works\/likes\$\{cursorSuffix\(cursor\)\}`/);
  assert.match(styles, /\.profile-artwork-grid/);
  assert.match(profilePage, /artwork-card-manageable/);
  assert.match(profilePage, /<CardMedia>/);
  assert.match(profilePage, /className="artwork-image-button"/);
  assert.match(profilePage, /className=\{`artwork-pin-like/);
  assert.match(profilePage, /className=\{`artwork-pin-save/);
  assert.match(profilePage, /artwork-card-type-tag/);
  assert.doesNotMatch(profilePage, /profile-artwork-details/);
  assert.match(styles, /\.profile-tabs/);
  assert.equal([...resources.matchAll(/"profile\.likes"/g)].length, 2);
});

test("orders profile tabs across the divider with an animated red underline", () => {
  const postsIndex = profilePage.indexOf('aria-selected={section==="posts"}');
  const savedIndex = profilePage.indexOf('aria-selected={section==="saved"}');
  const likesIndex = profilePage.indexOf('aria-selected={section==="likes"}');
  assert.ok(postsIndex < savedIndex && savedIndex < likesIndex);
  assert.match(styles, /\.profile-tabs \{ display: grid;[^}]*grid-template-columns: repeat\(3,minmax\(0,1fr\)\)/);
  assert.match(styles, /\.profile-tabs button:nth-child\(1\) \{ justify-self: start/);
  assert.match(styles, /\.profile-tabs button:nth-child\(2\) \{ justify-self: center/);
  assert.match(styles, /\.profile-tabs button:nth-child\(3\) \{ justify-self: end/);
  assert.match(styles, /background: #982824;[^}]*transform: scaleX\(0\)/);
  assert.match(styles, /button:hover::after[^}]*button:focus-visible::after[^}]*button\.active::after[^}]*transform: scaleX\(1\)/);
});

test("filters the homepage by all canonical artwork categories", () => {
  const categories = readFileSync(new URL("../src/features/works/workCategories.ts", import.meta.url), "utf8");
  assert.deepEqual([...categories.matchAll(/code: "([^"]+)"/g)].map(match => match[1]),
    ["photography", "digital-art", "hand-art", "ai-art", "video", "animation", "other"]);
  assert.match(homePage, /className="gallery-filters"/);
  assert.match(homePage, /aria-pressed/);
  assert.match(homePage, /searchParams.get\("category"\)/);
  assert.match(homePage, /selectCategory\(type\.type_id\)/);
  assert.match(worksApi, /query\.set\(categoryIdPattern\.test\(category\) \? "type_id" : "type_code", category\)/);
  assert.match(styles, /:root\[data-theme="dark"\] \.gallery-filters button/);
  for (const key of ["photography", "digitalArt", "handArt", "aiArt", "video", "animation", "other"]) {
    assert.equal([...resources.matchAll(new RegExp(`"home\\.filter\\.${key}"`, "g"))].length, 2);
  }
});

test("matches the homepage theme toggle to the navbar surface", () => {
  assert.match(styles, /\.gallery-header \.theme-toggle \{[^}]*background:\s*rgb\(247 243 217 \/ 0\.82\)/);
  assert.match(styles, /:root\[data-theme="dark"\] \.gallery-header \.theme-toggle \{[^}]*background:\s*rgb\(16 20 12 \/ 0\.84\)/);
});

test("provides polished authentication controls and reset-page motion", () => {
  assert.match(passwordField, /EyeOff/);
  assert.match(passwordField, /auth\.showPassword/);
  assert.match(dateOfBirthField, /CalendarDays/);
  assert.match(signup, /placeholder="05xxxxxxxx"/);
  assert.match(signup, /aria-describedby="signup-email-hint"/);
  assert.match(signup, /aria-describedby="signup-phone-hint"/);
  assert.match(passwordResetPage, /auth-photo-background/);
  assert.match(passwordResetPage, /auth-enter-from-end/);
  assert.doesNotMatch(signup, /placeholder="[^"]*@(?:students\.)?hebron\.edu/);
  assert.doesNotMatch(passwordResetPage, /placeholder="[^"]*@(?:students\.)?hebron\.edu/);
  assert.match(styles, /\.login-form-column \{ width: min\(600px, 100%\); \}/);
});

test("centers authentication forms with responsive signup columns and motion", () => {
  assert.match(signup, /className="form-stack signup-form-grid"/);
  assert.match(signup, /className="signup-email-field"/);
  assert.match(styles, /\.signup-form-column \{ width: min\(820px, 100%\); \}/);
  assert.match(styles, /\.signup-form-grid \{ grid-template-columns: repeat\(2, minmax\(0, 1fr\)\)/);
  assert.match(styles, /@keyframes auth-card-enter/);
  assert.match(styles, /transition: opacity 560ms ease/);
  assert.match(styles, /@media \(max-width: 760px\)[\s\S]*\.signup-form-grid \{ grid-template-columns: 1fr; \}/);
  assert.match(styles, /prefers-reduced-motion[\s\S]*animation-duration: 0\.01ms !important/);
});
test("keeps matching language and theme controls fixed at the physical top right on sign in", () => {
  assert.ok(loginPage.includes("auth-theme-control auth-page-controls"));
  assert.ok(loginPage.includes("<ThemeToggle /><LanguageToggle />"));
  assert.doesNotMatch(loginPage, /className="text-button"/);
  assert.ok(languageToggle.includes("Languages"));
  assert.ok(languageToggle.includes("setLanguage(nextLanguage)"));
  assert.ok(resources.includes('"language.useArabic"'));
  assert.ok(resources.includes('"language.useEnglish"'));
  assert.ok(styles.includes("top: 18px; right: 18px; bottom: auto; left: auto"));
  assert.ok(styles.includes(".auth-page-controls { display: flex; gap: 10px; direction: ltr; }"));
});

test("uses the fixed language and theme controls on signup and password reset", () => {
  for (const page of [signup, passwordResetPage]) {
    assert.ok(page.includes("auth-theme-control auth-page-controls"));
    assert.ok(page.includes("<ThemeToggle /><LanguageToggle />"));
    assert.doesNotMatch(page, /className="text-button"/);
  }
  assert.doesNotMatch(passwordResetPage, /className="eyebrow brand-name"/);
});

test("starts the homepage directly with filters and artwork cards", () => {
  assert.doesNotMatch(homePage, /gallery-hero|gallery-section-heading|home\.titleInk|home\.explore/);
  assert.match(homePage, /<section ref=\{galleryFeedRef\} className="gallery-feed" aria-label=\{t\("home\.collectionTitle"\)\}>/);
  assert.match(homePage, /className="gallery-filters"/);
  assert.match(styles, /\/\* Gallery-first homepage \*\//);
  assert.match(styles, /\.gallery-feed \{ padding-top: clamp\(22px,3vw,38px\); border-top: 0/);
  assert.match(styles, /\.gallery-feed > \.gallery-filters \{ margin-top: 0/);
});
test("builds a searchable icon-first homepage header", () => {
  assert.match(homePage, /<GallerySearch inFeed \/>/);
  assert.doesNotMatch(gallerySearch, /onSearchActiveChange/);
  assert.doesNotMatch(homePage, /gallery-nav|gallery-language/);
  assert.match(homePage, /<LanguageToggle\/>/);
  assert.match(gallerySearch, /className="gallery-search"/);
  assert.match(gallerySearch, /searchProfiles\(mentionQuery\.trim\(\),controller\.signal\)/);
  assert.match(gallerySearch, /role="combobox"/);
  assert.match(homePage, /ownerId: artistId/);
  assert.match(styles, /\.account-search-suggestions/);
  assert.match(gallerySearch, /setSearchQuery/);
  assert.match(feedQuery, /searchWorks\(scope.search, scope.category/);
  assert.match(homePage, /artworkQuery\(searchParams.get\("q"\)/);
  assert.match(gallerySearch, /onSubmit=\{submitSearch\}/);
  assert.match(gallerySearch, /const query=value\.trim\(\)/);
  assert.match(gallerySearch, /window\.setTimeout/);
  assert.match(feedLayout, /heights.indexOf\(Math.min\(\.\.\.heights\)\)/);
  assert.match(worksApi, /\/works\/search\?\$\{query\.toString\(\)\}/);
  assert.match(worksApi, /search_rank\?: number \| null/);
  assert.match(worksApi, /similarity_score\?: number \| null/);
  assert.match(worksApi, /next_cursor: string \| number \| null/);
  assert.match(worksApi, /query\.set\("before", cursor\)/);
  assert.match(worksApi, /query\.set\("cursor", String\(cursor\)\)/);
  assert.match(feedQuery, /query.fetchNextPage/);
  assert.match(feed, /useFeedSentinel/);
  assert.match(feedSentinel, /new IntersectionObserver/);
  assert.match(feedSentinel, /rootMargin: "1200px 0px"/);
  assert.match(feed, /gallery-scroll-sentinel/);
  const loadError = readFileSync(new URL("../src/features/layout/LoadError.tsx", import.meta.url), "utf8");
  assert.match(feed, /error && <LoadError message=\{t\("works\.loadFailed"\)\} busy=\{loadingMore\} retry=\{retry\}/);
  assert.match(loadError, /className="load-error" role="alert"/);
  assert.match(loadError, /onClick=\{retry\}/);
  assert.match(profilePage, /type PageCursors = Record<Section,string\|null>/);
  assert.match(profilePage, /cursors\[section\]/);
  assert.match(profilePage, /pagination-load-more/);
  assert.equal([...resources.matchAll(/"works\.loadMore"/g)].length, 2);
  assert.equal([...resources.matchAll(/"works\.loadingMore"/g)].length, 2);
  assert.match(worksApi, /\[\.\.\.page\.items\]\.sort\(\(left, right\) => \(left\.search_rank \?\? Number\.MAX_SAFE_INTEGER\) - \(right\.search_rank \?\? Number\.MAX_SAFE_INTEGER\)\)/);
  assert.match(homePage, /<AppSidebar \/>/);
  assert.match(homePage, /className="gallery-profile-menu"/);
  assert.match(homePage, /className="gallery-profile-popover"/);
  assert.match(homePage, /<ProfileAvatar name=\{session\.fullName\}/);
  assert.match(homePage, /onClick=\{signOut\}/);
  assert.match(styles, /\.gallery-profile-popover/);
  assert.match(styles, /\.gallery-search:focus-within/);
  assert.match(styles, /@media \(max-width: 820px\)[\s\S]*\.gallery-search \{ grid-column: 1 \/ -1; grid-row: 2; \}/);
  for (const key of ["searchPlaceholder", "noSearchResults", "profileMenu", "viewProfile", "preferences"]) {
    assert.equal([...resources.matchAll(new RegExp(`"home\\.${key}"`, "g"))].length, 2);
  }
});

test("automatically loads the next gallery page near the scroll boundary", () => {
  assert.match(feedSentinel, /observer\.observe\(sentinel\)/);
  assert.match(feedSentinel, /entries\.some\(entry => entry\.isIntersecting\)/);
  assert.match(feed, /!loading && !loadingMore && !error && hasNextPage/);
  assert.match(feedSentinel, /return \(\) => observer\.disconnect\(\)/);
  assert.match(styles, /\.gallery-scroll-sentinel \{[^}]*min-height: 64px/);
  assert.match(styles, /@keyframes gallery-scroll-spin/);
    assert.match(feed, /new ResizeObserver/);
    assert.match(feed, /translate3d/);
    assert.match(feedLayout, /heights.indexOf\(Math.min\(\.\.\.heights\)\)/);
    assert.match(styles, /\.artwork-stable-masonry \{[^}]*display:flex[^}]*gap:/);
    assert.match(styles, /\.artwork-stable-column \{[^}]*flex-direction:column/);
});
test("opens a paginated live account search panel from the navigation rail", () => {
  assert.match(appSidebar, /app-sidebar-people-search/);
  assert.match(appSidebar, /account-discovery-panel/);
  assert.match(appSidebar, /searchProfilesPage\(normalizedQuery,undefined,20,controller\.signal\)/);
  assert.match(appSidebar, /searchProfilesPage\(normalizedQuery,nextCursor\)/);
  assert.match(appSidebar, /setTimeout\(\(\)=>\{searchProfilesPage/);
  assert.match(profileApi, /next_cursor: number \| null/);
  assert.match(profileApi, /parameters\.set\("cursor", String\(cursor\)\)/);
  assert.match(styles, /mask: url\("\.\/assets\/user-avatar\.png"\)/);
  assert.match(styles, /\.account-discovery-panel/);
});

test("smoothly opens account and notification panels from the navigation rail", () => {
  assert.match(appSidebar, /app-sidebar-panel-button/);
  assert.match(appSidebar, /aria-controls="notifications-panel"/);
  assert.match(appSidebar, /account-discovery-panel notifications-panel sidebar-panel-enter/);
  assert.doesNotMatch(appSidebar, /to:\s*`\/\$\{language\}\/notifications`/);
  assert.match(appSidebar, /event\.key==="Escape"/);
  assert.match(styles, /@keyframes sidebar-panel-in/);
  assert.match(styles, /@keyframes sidebar-panel-in-mobile/);
  assert.match(styles, /prefers-reduced-motion: reduce/);
  for (const key of ["close", "emptyTitle", "emptyDescription"]) {
    assert.equal([...resources.matchAll(new RegExp(`"notifications\\.${key}"`, "g"))].length, 2);
  }
});

test("provides persistent responsive social notifications and refined hover feedback", () => {
  assert.match(notificationApi, /getNotifications\(cursor\?:number,limit=50\)/);
  assert.match(notificationApi, /URLSearchParams\(\{limit:String\(limit\)\}\)/);
  assert.match(notificationApi, /query\.set\("cursor",String\(cursor\)\)/);
  assert.match(notificationApi, /\/notifications\/read/);
  assert.match(appSidebar, /notification-badge/);
  assert.doesNotMatch(appSidebar, /setInterval\([^]*30000/);
  assert.doesNotMatch(appSidebar, /addEventListener\("focus"/);
  assert.match(appSidebar, /closingPanel/);
  assert.match(appSidebar, /data-tooltip/);
  assert.match(styles, /@keyframes sidebar-panel-out/);
  assert.match(styles, /\.app-sidebar-logo:hover img/);
  assert.match(styles, /\.gallery-profile-menu > summary:hover/);
  assert.match(styles, /\.notification-badge/);
  assert.match(styles, /transition: opacity 120ms ease 300ms/);
  assert.match(styles, /\.gallery-search:hover[^}]*255 253 240/);
});

test("paginates notifications, profile connections, and administration results", () => {
  assert.match(notificationApi, /next_cursor:number\|null/);
  assert.match(appSidebar, /notificationsCursor/);
  assert.match(appSidebar, /inbox\.more/);
  assert.match(profileApi, /ProfileAccountPage/);
  assert.match(profileApi, /\/\$\{kind\}\?\$\{query\.toString\(\)\}/);
  assert.match(profilePage, /connectionsCursor/);
  assert.match(profilePage, /loadMoreConnections/);
  assert.match(administrationApi, /ManagedUserPage/);
});

test("receives live notification invalidations over an authenticated websocket", () => {
  assert.match(notificationApi, /\/notifications\/socket-ticket/);
  assert.match(liveNotifications, /new WebSocket/);
  assert.match(liveNotifications, /reports\.changed/);
  assert.match(liveNotifications, /inkfig:reports-changed/);
  assert.doesNotMatch(adminReportsPage, /useReportsLive/);
  assert.match(readFileSync(new URL("../src/features/reports/useReportCount.ts", import.meta.url), "utf8"), /addEventListener\("inkfig:reports-changed"/);
  assert.match(liveNotifications, /notifications\.changed/);
  assert.match(liveNotifications, /encodeURIComponent\(access\.ticket\)/);
  assert.match(liveNotifications, /Math\.min\(30000/);
});

test("refreshes notification counters without fetching a closed list", () => {
  assert.match(appSidebar, /useNotificationInbox/);
  assert.match(notificationApi, /\/notifications\/unread-count/);
  assert.match(liveNotifications, /inkfig:notifications-changed/);
  assert.doesNotMatch(appSidebar, /refreshNotifications\(true\)/);
  assert.match(appProviders, /<LiveNotifications/);
  assert.match(liveNotifications, /<LiveNotificationToasts/);
});

test("links like notifications to the exact work and keeps actor avatars linked to profiles", () => {
  assert.match(notificationApi, /work_title:string\|null/);
  assert.match(appSidebar, /className="notification-avatar" to=\{`\/\$\{language\}\/profile\/\$\{item\.actor_user_id\}`\}/);
  assert.match(notificationApi, /`\/\$\{language\}\/artwork\/\$\{item\.work_id\}`/);
  assert.match(appSidebar, /notification-work-title/);
  assert.match(homePage, /searchParams\.get\("work"\)/);
  assert.match(worksApi, /GET",\s*`\/works\/\$\{id\}\$\{context\}`/);
});
test("closes the homepage profile menu when clicking outside it", () => {
  assert.match(homePage, /useRef<HTMLDetailsElement>\(null\)/);
  assert.match(homePage, /ref=\{profileMenuRef\}/);
  assert.match(homePage, /document\.addEventListener\("pointerdown",closeProfileMenu\)/);
  assert.match(homePage, /!menu\.contains\(event\.target\)/);
  assert.match(homePage, /menu\.removeAttribute\("open"\)/);
  assert.match(homePage, /document\.removeEventListener\("pointerdown",closeProfileMenu\)/);
});

test("places the signed-in profile control at the outer edge of the home header", () => {
  assert.match(homePage, /gallery-header-actions/);
  assert.match(homePage, /ref=\{profileMenuRef\}/);
  assert.doesNotMatch(appSidebar, /app-sidebar-account|app-sidebar-profile/);
  assert.match(appSidebar, /className="app-sidebar-settings"/);
});

test("places the signed-out account control at the outer edge of the home header", () => {
  assert.match(homePage, /<SmoothDetails className="gallery-profile-menu"[\s\S]*<UserRound/);
  assert.doesNotMatch(appSidebar, /app-sidebar-guest/);
  assert.match(styles, /\.gallery-profile-menu > summary, \.gallery-guest-avatar \{ width: 40px; height: 40px/);
});

test("provides secure profile, password, and account settings", () => {
  assert.match(router, /SettingsPage/);
  assert.match(settingsPage, /"profile" \| "password" \| "account"/);
  assert.match(settingsPage, /disabled dir="ltr" value=\{profile\.email\}/);
  assert.match(settingsPage, /\^\\d\{10\}\$/);
  assert.match(settingsPage, /password !== confirmation/);
  assert.match(settingsPage, /requestPasswordReset/);
  assert.match(settingsPage, /verifyPasswordResetCode/);
  assert.match(settingsPage, /confirmPasswordReset/);
  assert.match(settingsPage, /session!\.email/);
  assert.match(settingsPage, /name="deactivate_password"/);
  assert.match(loginPage, /status === 423/);
  assert.match(settingsPage, /changePassword\(currentPassword, password, confirmation\)/);
  assert.match(settingsPage, /current-password/);
  assert.match(settingsPage, /auth\.forgotPassword/);
  assert.match(settingsPage, /hourlyLimitReached/);
  assert.match(settingsPage, /cooldown/);
  assert.match(settingsPage, /<ConfirmationDialog title=\{t\("settings\.deactivate"\)\}/);
  assert.match(settingsApi, /\/settings\/profile/);
  assert.match(settingsApi, /\/settings\/password/);
  assert.match(settingsApi, /\/settings\/account-status/);
  assert.match(styles, /\.settings-shell/);
  assert.match(styles, /\.settings-reset-dialog/);
  assert.match(styles, /:root\[data-theme="dark"\] \.settings-page/);
});

test("provides a compact account menu and editable profile avatar", () => {
  assert.doesNotMatch(profilePage, /className="profile-header"|profile\.label|profile\.communityProfile/);
  assert.match(profilePage, /className="profile-name-row"/);
  assert.match(profilePage, /className="profile-logout"[\s\S]*onClick=\{signOut\}/);
  assert.match(profilePage, /avatarInputRef\.current\?\.click\(\)/);
  assert.match(profilePage, /accept=\{IMAGE_PICKER_ACCEPT\}/);
  assert.match(profileAvatarUpload, /PROFILE_AVATAR_MAX_BYTES = 2 \* 1024 \* 1024/);
  assert.match(profileAvatarUpload, /\/profiles\/avatar-uploads/);
  assert.match(profileAvatarUpload, /\/profiles\/avatar-uploads\/complete/);
  assert.match(profileAvatarUpload, /"DELETE","\/profiles\/avatar"/);
  assert.match(profilePage, /profile\.removePicture/);
  assert.match(profilePage, /removeProfileAvatar\(\)/);
  assert.match(profilePage, /avatar_url:\s*null/);
  assert.match(styles, /\.profile-avatar-actions/);
  assert.doesNotMatch(profileAvatarUpload, /localStorage/);
  assert.match(homePage, /<Link className="gallery-profile-identity" to=\{`\/\$\{language\}\/profile`\}/);
  assert.doesNotMatch(homePage, /home\.viewProfile/);
  assert.match(styles, /--app-rail-size: 90px;[\s\S]*--nav-control-size: 48px;[\s\S]*--header-control-size: 52px/);
  assert.match(styles, /\.app-sidebar-logo img \{ width: 52px; height: 52px/);
  assert.match(styles, /\.gallery-profile-menu > summary, \.gallery-guest-avatar \{ width: 34px; height: 34px/);
  for (const key of ["changePicture", "pictureError"]) {
    assert.equal([...resources.matchAll(new RegExp(`"profile\\.${key}"`, "g"))].length, 2);
  }
});

test("crops profile pictures with drag and zoom before uploading", () => {
  assert.match(profilePage, /<ProfileAvatarCropDialog/);
  assert.match(profilePage, /isValidProfileAvatarSource/);
  assert.match(profileAvatarUpload, /PROFILE_AVATAR_SOURCE_MAX_BYTES = 20 \* 1024 \* 1024/);
  assert.match(profileAvatarCropDialog, /onPointerMove=\{pointerMove\}/);
  assert.match(profileAvatarCropDialog, /type="range" min="1" max="3"/);
  assert.match(profileAvatarCropDialog, /canvas\.width=512/);
  assert.match(profileAvatarCropDialog, /"image\/jpeg",\.9/);
  assert.match(profileAvatarCropDialog, /frameSize=cropSize\*\.76/);
  assert.match(styles, /\.profile-crop-mask[^}]*border-radius: 50%/);
  for (const key of ["cropTitle", "cropDrag", "cropZoom", "cropCancel", "cropSave", "cropSaving", "cropSourceError", "pictureUploadError"]) {
    assert.equal([...resources.matchAll(new RegExp(`"profile\\.${key}"`, "g"))].length, 2);
  }
});

test("keeps signup avatar-free while preserving existing profile avatar support", () => {
  assert.doesNotMatch(signup, /avatarFile|PROFILE_AVATAR_ACCEPT|putAvatarFile|type="file"/);
  assert.match(verifyEmailPage, /state\?\.avatarObjectPath/);
  assert.match(registrationApi, /avatar_object_path:avatarObjectPath/);
  assert.match(profilePage, /profile\.avatar_url/);
  assert.match(homePage, /profile\.avatar_url/);
  assert.match(gallerySearch, /account\.avatar_url/);
  for (const key of ["profilePictureOptional", "profilePictureFallback"]) {
    assert.equal([...resources.matchAll(new RegExp(`"auth\\.${key}"`, "g"))].length, 2);
  }
});

test("lets owners edit post metadata and permanently delete their posts", () => {
  assert.match(profilePage, /className="artwork-owner-menu"/);
  assert.match(profilePage, /canManage=\{ownProfile&&page==="posts"/);
  const editor = readFileSync(new URL("../src/features/works/WorkEditDialog.tsx", import.meta.url), "utf8");
  assert.match(profilePage, /<WorkEditDialog/);
  assert.match(editor, /updateWork\(editing\.work_id/);
  assert.match(profilePage, /deleteWork\(work\.work_id\)/);
  assert.match(editor, /works\.imageCannotChange/);
  assert.match(worksApi, /"PATCH",`\/works\/\$\{id\}`/);
  assert.match(worksApi, /"DELETE",`\/works\/\$\{id\}`/);
  assert.doesNotMatch(worksApi, /updateWork[^]*file:/);
  assert.match(styles, /\.artwork-owner-menu/);
  assert.match(profilePage, /artwork-card-manageable/);
  assert.match(styles, /\.artwork-owner-menu \{ position: absolute; z-index: 8; right: 4px; bottom: 3px;/);
  assert.match(styles, /\.artwork-owner-menu > summary \{[^}]*width: 28px;[^}]*height: 28px;[^}]*border: 0;/);
  assert.match(styles, /\.artwork-card-manageable \{[^}]*background: transparent;[^}]*box-shadow: none;/);
  assert.match(styles, /\.artwork-owner-menu > summary:hover[^}]*box-shadow: 0 0 0 1px/);
  assert.match(profilePage, /<MoreHorizontal size=\{19\}\/>/);
  assert.match(styles, /\.artwork-owner-menu > div \{ position: absolute; right: 0; bottom: calc\(100% \+ 7px\)/);
  assert.match(styles, /\.work-edit-dialog/);
});

test("saves artworks for registered users and exposes a Saved profile tab", () => {
  assert.match(worksApi, /saved_by_me:\s*boolean/);
  assert.match(worksApi, /getSavedWorks/);
  assert.match(worksApi, /\/works\/saves/);
  assert.match(worksApi, /setWorkSave/);
  assert.match(worksApi, /\/save/);
  assert.match(homePage, /hasPermission\(session\.permissions,"works\.save"\)/);
  assert.match(postCard, /className=\{`artwork-pin-save/);
  assert.match(homePage, /work\.saved_by_me/);
  assert.match(postCard, /<Bookmark/);
  assert.match(profilePage, /getSavedWorks/);
  assert.match(profilePage, /profile\.saved/);
  assert.match(profilePage, /profile\.noSaved/);
  assert.match(profilePage, /section==="saved"/);
  assert.match(styles, /\.artwork-pin-save\.saved[^}]*color:\s*#f4c430/);
  assert.match(styles, /\.artwork-pin-media:hover \.artwork-pin-save/);
  assert.equal([...resources.matchAll(/"profile\.saved"/g)].length, 2);
});

test("provides a fixed icon rail and future-feature templates", () => {
  for (const icon of ["House", "Trophy", "Plus", "Bell", "Bookmark", "Settings"]) assert.match(appSidebar, new RegExp(icon));
  assert.match(appSidebar, /profile\?section=saved/);
  assert.match(styles, /\.app-sidebar \{ position: fixed/);
  assert.match(styles, /border-right: 1px solid/);
  assert.match(styles, /\.gallery-home, \.app-page-with-sidebar, \.app-feature-page \{ padding-left: 78px/);
  for (const route of ["exhibition", "notifications", "settings"]) assert.match(router, new RegExp(`/:language/${route}`));
  assert.match(placeholderPage, /app-feature-placeholder/);
  assert.match(uploadWorkPage, /<AppSidebar\/>/);
  assert.match(profilePage, /<AppSidebar\/>/);
});

test("keeps gallery cards minimal until hover and opens full details", () => {
  assert.doesNotMatch(homePage, /artwork-pin-uploader/);
  assert.match(styles, /\.artwork-pin-like \{ opacity: 0/);
  assert.match(styles, /\.artwork-pin-save\.saved \{ opacity: 0/);
  assert.match(styles, /\.artwork-pin-media, \.artwork-image-button \{ cursor: pointer/);
  assert.match(homePage, /navigate\(artworkPath\(language, work.work_id\)/);
  assert.match(styles, /html \{ scroll-behavior: smooth/);
  assert.match(resources, /"home\.searchPlaceholder": "Search"/);
});

test("reveals a localized category badge at the top left of artwork cards", () => {
  assert.match(postCard, /artwork-card-type-tag artwork-type-tag--\$\{workTypeTone\(work\)\}/);
  assert.match(postCard, /language === "ar" \? work\.type_name_ar : work\.type_name_en/);
  assert.match(profilePage, /artwork-card-type-tag artwork-type-tag--\$\{workTypeTone\(work\)\}/);
  assert.match(styles, /\.artwork-card-type-tag \{ inset: 12px auto auto 12px; opacity: 0;/);
  assert.match(styles, /\.artwork-pin-media:hover \.artwork-card-type-tag[^}]*opacity: 1;/);
  assert.match(styles, /\[dir="rtl"\] \.artwork-card-type-tag \{ inset: 12px auto auto 12px;/);
});

test("opens Saved directly from the rail", () => {
  assert.match(profilePage, /useSearchParams/);
  assert.match(profilePage, /const requested=/);
  assert.match(profilePage, /setSearchParams/);
  assert.match(profilePage, /section==="saved"/);
});

test("provides public social profiles and follow controls", () => {
  assert.match(router, /profile\/:userId/);
  assert.match(profilePage, /profile\.followers/);
  assert.match(profilePage, /profile\.following/);
  assert.match(profilePage, /profile\.totalLikes/);
  assert.match(profilePage, /setProfileFollow/);
  assert.match(profilePage, /profile-account-list/);
  assert.match(profileApi, /\/profiles\/\$\{userId\}\/follow/);
  assert.match(postCard, /feed-creator/);
  assert.match(styles, /\.profile-social-stats/);
  assert.match(styles, /\.profile-connections-dialog/);
});

test("refines and mirrors the gallery chrome for Arabic", () => {
  assert.match(appSidebar, /size=\{24\}/);
  assert.match(styles, /\.app-sidebar-logo img \{ width: 48px; height: 48px/);
  assert.match(styles, /\.app-sidebar-nav \{ gap: 14px; margin-top: 14px/);
  assert.match(styles, /\.gallery-header \{ padding: 10px 0 10px/);
  assert.match(styles, /background: rgb\(238 231 189 \/ \.94\)/);
  assert.match(styles, /\.gallery-search \{ min-height: 46px; border-radius: 8px/);
  assert.match(styles, /\.gallery-search:hover/);
  assert.match(styles, /\.gallery-profile-menu > summary, \.gallery-guest-avatar \{ width: 38px; height: 38px/);
  assert.match(styles, /\[dir="rtl"\] \.app-sidebar \{ right: 0; left: auto/);
  assert.match(styles, /\[dir="rtl"\] \.gallery-home,[^{]+\{ padding-right: 78px; padding-left: 0/);
  assert.match(styles, /\[dir="rtl"\] \.gallery-header \{ padding-right:/);
});

test("uses an edge scrollbar and aligns the compact avatar with gallery cards", () => {
  assert.match(styles, /html \{ overflow-y: scroll; scrollbar-gutter: stable/);
  assert.match(styles, /html::-webkit-scrollbar \{ width: 12px/);
  assert.match(styles, /body \{ overflow-x: clip; overflow-y: visible/);
  assert.match(styles, /\.gallery-header \{ padding-right: 32px; padding-left: 32px/);
  assert.match(styles, /\.gallery-profile-menu > summary, \.gallery-guest-avatar \{ width: 34px; height: 34px/);
  assert.doesNotMatch(appSidebar, /app-sidebar-upload/);
  assert.doesNotMatch(styles, /\.app-sidebar-nav \.app-sidebar-upload/);
  assert.match(styles, /@media \(max-width: 520px\)[^{]+\{ \.gallery-header, \[dir="rtl"\] \.gallery-header \{ padding-right: 20px; padding-left: 20px/);
});

test("lets the search header use its available width without horizontal overflow", () => {
  assert.match(styles, /Pinterest-inspired application rhythm/);
  assert.match(styles, /grid-template-columns: minmax\(0,1fr\) 40px;[\s\S]*gap: 12px/);
  assert.match(styles, /\.gallery-header \{ padding-right: var\(--page-gutter\); padding-left: var\(--page-gutter\)/);
  assert.match(styles, /\[dir="rtl"\] \.gallery-header \{ padding-right: var\(--page-gutter\); padding-left: var\(--page-gutter\)/);
  assert.match(styles, /@media \(max-width: 720px\)[\s\S]*grid-template-columns: minmax\(0,1fr\) 40px/);
  assert.match(styles, /--app-rail-size: 88px;[\s\S]*--feed-gutter: 20px;[\s\S]*--artwork-column-gap: 20px/);
});

test("adapts the complete interface across screen sizes without cropping artwork", () => {
  assert.match(styles, /\.artwork-grid, \.profile-artwork-grid \{ column-count: auto; column-width: 220px/);
  assert.match(styles, /\.artwork-image, \.profile-artwork-grid \.artwork-image[^}]*height: auto[^}]*aspect-ratio: auto[^}]*object-fit: contain/);
  assert.match(styles, /@media \(max-width: 720px\)[\s\S]*\.app-sidebar, \[dir="rtl"\] \.app-sidebar[\s\S]*bottom: 0/);
  assert.match(styles, /@media \(max-width: 720px\)[\s\S]*\.profile-tabs[\s\S]*overflow-x: auto/);
  assert.match(styles, /@media \(max-width: 600px\)[\s\S]*column-width: 155px/);
  assert.match(styles, /@media \(max-width: 359px\)[\s\S]*column-count: 1/);
  assert.match(styles, /env\(safe-area-inset-bottom\)/);
  assert.match(styles, /--app-rail-size: clamp\(78px, 4\.7vw, 120px\)/);
  assert.match(styles, /--artwork-column-size: 220px/);
  assert.match(styles, /@media \(min-width: 2200px\)[\s\S]*--artwork-column-size: 260px/);
  assert.match(styles, /--nav-control-size: clamp\(48px, 2\.75vw, 68px\)/);
  assert.match(styles, /--nav-icon-size: clamp\(24px, 1\.35vw, 32px\)/);
  assert.match(styles, /\.gallery-header \{ min-height: clamp\(64px, 4\.5vw, 88px\)/);
  assert.match(styles, /\.gallery-search \{ min-width: 0; min-height: var\(--header-control-size\)/);
  assert.match(styles, /\.gallery-feed \{ width: 100%; padding-right: var\(--feed-gutter\)/);
  assert.match(styles, /image-rendering: auto/);
});
test("artwork cards retain their layout during browser visibility changes", () => {
  assert.doesNotMatch(styles, /[^{}]*\.artwork-card\b[^{}]*\{[^{}]*content-visibility:\s*auto\b/);
  assert.match(styles, /\.artwork-virtual-feed \.feed-position\s*\{[^{}]*contain:\s*layout style/);
});
test("viewport clips horizontal overflow without disabling vertical scrolling", () => {
  const css = readFileSync(new URL("../src/styles.css", import.meta.url), "utf8");
  assert.match(css, /body\s*\{\s*overflow-x:\s*clip;\s*overflow-y:\s*visible;\s*\}/);
  assert.match(css, /html\s*\{[^}]*overflow-y:\s*scroll;[^}]*overflow-x:\s*hidden;/);
  assert.match(css, /\.gallery-filter-row\s*\{[^}]*overflow-x:\s*auto/);
});

test("feed images preserve smooth hover zoom and reduced-motion support", () => {
  assert.match(styles, /\.artwork-virtual-feed \.feed-image \{[^}]*transition: opacity 160ms ease, transform 320ms ease;/);
  assert.match(styles, /\.artwork-image-button:hover \.artwork-image,[^{]+\{ transform: scale\(1\.035\);/);
  assert.match(styles, /@media \(prefers-reduced-motion: reduce\) \{\s*\.artwork-virtual-feed \.feed-image \{ transition: none; \}/);
});

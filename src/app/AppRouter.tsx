import { administrationPath } from "../features/admin/administrationAccess";
import { useAuth } from "../features/auth/AuthContext";
import { useI18n } from "../i18n/I18nProvider";
import "./route-loading.css";
import { lazy, Suspense } from "react";
import { PageBoundary } from "./PageBoundary";
import { usePageScroll } from "./usePageScroll";
import { useMobileViewport } from "../lib/useMobileViewport";
import { mobileArtworkBackground } from "../features/works/artworkNavigation";
import { RouteActivity } from "./RouteActivity";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";

import { LoginPage } from "../features/auth/LoginPage";
import { SignupPage } from "../features/auth/SignupPage";
import { VerifyEmailPage } from "../features/auth/VerifyEmailPage";
import { PasswordResetPage } from "../features/auth/PasswordResetPage";
import { HomePage } from "../features/home/HomePage";
import { SiteFooter } from "../features/layout/SiteFooter";
import { PageMetadata } from "../seo/PageMetadata";
import { ArtworkVisibilityRefresh } from "../features/exhibitions/ArtworkVisibilityRefresh";

function RouteLoading() {
  return <div role="progressbar" aria-busy="true" className="route-loading" />;
}

const ArtworkPage = lazy(() => import("../features/works/ArtworkPage").then(module => ({ default: module.ArtworkPage })));
const ProfilePage = lazy(() => import("../features/profile/ProfilePage").then(module => ({ default: module.ProfilePage })));
const UploadWorkPage = lazy(() => import("../features/works/UploadWorkPage").then(module => ({ default: module.UploadWorkPage })));
const RolesPage = lazy(() => import("../features/admin/RolesPage"));
const AdminUsersPage = lazy(() => import("../features/admin/AdminUsersPage").then(module => ({ default: module.AdminUsersPage })));
const AdminWorkTypesPage = lazy(() => import("../features/admin/AdminWorkTypesPage").then(module => ({ default: module.AdminWorkTypesPage })));
const AdminReportsPage = lazy(() => import("../features/admin/AdminReportsPage").then(module => ({ default: module.AdminReportsPage })));
const FeaturePlaceholderPage = lazy(() => import("../features/navigation/FeaturePlaceholderPage").then(module => ({ default: module.FeaturePlaceholderPage })));
const SettingsPage = lazy(() => import("../features/settings/SettingsPage").then(module => ({ default: module.SettingsPage })));
const ExhibitionsPage = lazy(() => import("../features/exhibitions/ExhibitionsPage").then(module => ({ default: module.ExhibitionsPage })));
const ExhibitionLeaderboardPage = lazy(() => import("../features/exhibitions/ExhibitionLeaderboardPage").then(module => ({ default: module.ExhibitionLeaderboardPage })));
const MyExhibitionSubmissionsPage = lazy(() => import("../features/exhibitions/MyExhibitionSubmissionsPage").then(module => ({ default: module.MyExhibitionSubmissionsPage })));
const ReviewExhibitionSubmissionsPage = lazy(() => import("../features/exhibitions/MyExhibitionSubmissionsPage").then(module => ({ default: module.ReviewExhibitionSubmissionsPage })));

function AdministrationRedirect() {
  const { session } = useAuth();
  const { language } = useI18n();
  const page = administrationPath(session);
  return <Navigate replace to={page ? `/${language}/admin/${page}` : `/${language}`} />;
}

export function AppRouter() {
  const location = useLocation();
  const mobile = useMobileViewport();
  const background = mobile && /^\/(en|ar)\/artwork\/[^/]+\/?$/.test(location.pathname) ? mobileArtworkBackground(location.state) : null;
  const pagePath = background?.location.pathname ?? location.pathname;
  const authForm = /^\/(?:en|ar)\/(login|signup|reset-password|verify-email)\/?$/.exec(pagePath)?.[1];
  const pageKey = authForm ? `auth-form:${authForm}` : pagePath;
  usePageScroll(background);
  return (
    <><PageMetadata />{/^\/(?:en|ar)(?:\/?$|\/(?:profile|artwork|exhibition)(?:\/|$))/.test(location.pathname) && <ArtworkVisibilityRefresh />}<RouteActivity.Provider value={!background}><div key={pageKey} className={`site-content${background ? " mobile-route-background" : ""}`} inert={background ? true : undefined} aria-hidden={background ? true : undefined}>
    <PageBoundary><Suspense fallback={<RouteLoading />}><Routes location={background?.location ?? location}>
      <Route path="/:language" element={<HomePage />} />
      <Route path="/:language/artwork/:workId" element={<ArtworkPage />} />
      <Route path="/:language/login" element={<LoginPage />} />
      <Route path="/:language/signup" element={<SignupPage />} />
      <Route path="/:language/verify-email" element={<VerifyEmailPage />} />
      <Route path="/:language/reset-password" element={<PasswordResetPage />} />
      <Route path="/:language/upload" element={<UploadWorkPage />} />
      <Route path="/:language/profile" element={<ProfilePage />} />
      <Route path="/:language/profile/:userId" element={<ProfilePage />} />
      <Route path="/:language/exhibition" element={<ExhibitionsPage />} />
      <Route path="/:language/exhibition/create" element={<ExhibitionsPage key="create-exhibition" creating />} />
      <Route path="/:language/exhibition/:exhibitionId" element={<ExhibitionsPage />} />
      <Route path="/:language/exhibition/:exhibitionId/leaderboard" element={<ExhibitionLeaderboardPage />} />
      <Route path="/:language/exhibition/:exhibitionId/submissions" element={<MyExhibitionSubmissionsPage />} />
      <Route path="/:language/exhibition/:exhibitionId/review" element={<ReviewExhibitionSubmissionsPage />} />
      <Route path="/:language/notifications" element={<FeaturePlaceholderPage feature="notifications" />} />
      <Route path="/:language/settings" element={<SettingsPage />} />
      <Route path="/:language/admin/suggestions" element={<AdministrationRedirect />} />
      <Route path="/:language/admin/roles" element={<RolesPage />} />
      <Route path="/:language/admin/users" element={<AdminUsersPage />} />
      <Route path="/:language/admin/artwork-categories" element={<AdminWorkTypesPage />} />
      <Route path="/:language/admin/reports" element={<AdminReportsPage />} />
      <Route path="*" element={<Navigate replace to="/en" />} />
    </Routes></Suspense></PageBoundary></div></RouteActivity.Provider>
    {background && <div className="site-content mobile-artwork-foreground">
      <PageBoundary key={location.pathname}><Suspense fallback={<RouteLoading />}>
        <Routes><Route path="/:language/artwork/:workId" element={<ArtworkPage />} /></Routes>
      </Suspense></PageBoundary>
    </div>}<SiteFooter/></>
  );
}

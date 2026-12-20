import { Component, useEffect, useRef, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { useVideoUpload } from "../features/works/VideoUploadProvider";
import { useI18n } from "../i18n/I18nProvider";

const lastReload = "inkfig.page-recovery";
const cooldown = 5 * 60_000;

// Chromium, Firefox, WebKit and Vite's CSS preloader use different messages.
// Restrict automatic recovery to page code, never a failed data request.
function isAssetFailure(error: unknown) {
  return error instanceof Error &&
    /^(?:Failed to fetch dynamically imported module|error loading dynamically imported module|Importing a module script failed|Unable to preload CSS for )/i.test(error.message);
}

export function reservePageReload() {
  if (!navigator.onLine) return false;
  try {
    const now = Date.now();
    const previous = sessionStorage.getItem(lastReload);
    if (previous && now - Number(previous) < cooldown) return false;
    sessionStorage.setItem(lastReload, String(now));
    return true;
  } catch {
    // Without durable tab storage we cannot prevent a reload loop.
    return false;
  }
}

function PageFailure({ assetFailure }: { assetFailure: boolean }) {
  const { language, t } = useI18n();
  const upload = useVideoUpload();
  const attempted = useRef(false);
  const pending = upload?.locked || upload?.hasPendingWork();
  useEffect(() => {
    if (attempted.current) return;
    attempted.current = true;
    // Do not reload later when an upload finishes or connectivity changes.
    if (!assetFailure || pending || document.querySelector("form, [contenteditable=true], input[type=file]")) return;
    if (reservePageReload()) window.location.reload();
  }, [assetFailure, pending]);

  return <main className="page-failure">
    <section role="alert">
      <h1>{t("pageFailure.title")}</h1>
      <p>{t(upload?.locked ? "pageFailure.upload" : pending ? "pageFailure.draft" : "pageFailure.retry")}</p>
      <div>
        <button type="button" className="primary-button" disabled={upload?.locked}
          onClick={() => window.location.reload()}>{t("pageFailure.reload")}</button>
        <Link to={`/${language}`}>{t("nav.home")}</Link>
      </div>
    </section>
  </main>;
}

export class PageBoundary extends Component<{ children: ReactNode }, { assetFailure?: boolean }> {
  state: { assetFailure?: boolean } = {};

  static getDerivedStateFromError(error: unknown) {
    return { assetFailure: isAssetFailure(error) };
  }

  render() {
    return this.state.assetFailure === undefined
      ? this.props.children
      : <PageFailure assetFailure={this.state.assetFailure} />;
  }
}

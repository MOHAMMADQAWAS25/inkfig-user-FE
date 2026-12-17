import { Link } from "react-router-dom";
import { useI18n } from "../../i18n/I18nProvider";

export function RecoveryNotice({ email, flow }: { email: string; flow: "reset" | "verify" }) {
  const { language, t } = useI18n();
  const reset = flow === "reset";
  return (
    <div className="verification-notice" role="alert">
      <p>{t(reset ? "auth.resetUnavailable" : "auth.verificationUnavailable")}</p>
      <div className="auth-switch verification-link">
        <Link to={"/" + language + (reset ? "/verify-email" : "/login")}
          state={reset ? { email, from: "reset-password" } : { email }}>
          {t(reset ? "auth.verify" : "auth.signIn")}
        </Link>
        <Link to={"/" + language + "/signup"}>{t("auth.signUp")}</Link>
      </div>
    </div>
  );
}

import { Link } from "react-router-dom";
import { useI18n } from "../../i18n/I18nProvider";

export function VerificationLink({ email, from, prominent = false }: {
  email: string;
  from: "login" | "reset-password";
  prominent?: boolean;
}) {
  const { language, t } = useI18n();
  return <div className="auth-switch verification-link">
    {!prominent && <span>{t("auth.unfinished")}</span>}
    <Link className={prominent ? "secondary-button button-link" : undefined}
      to={"/" + language + "/verify-email"} state={{ email: email.trim(), from }}>
      {t(prominent ? "auth.verify" : "auth.verifyNow")}
    </Link>
  </div>;
}

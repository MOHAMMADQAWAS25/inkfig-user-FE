import { Gauge, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useI18n } from "../../i18n/I18nProvider";
import { useDataSaver, useDataSaverMode } from "../../lib/mediaPreference";

export function DataSaverNotice() {
  const mode = useDataSaverMode();
  const active = useDataSaver();
  return mode === "automatic" && active ? <AutomaticNotice /> : null;
}

function AutomaticNotice() {
  const { t, language } = useI18n();
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    if (!visible) return;
    const timer = window.setTimeout(() => setVisible(false), 5000);
    return () => window.clearTimeout(timer);
  }, [visible]);

  if (!visible) return null;
  return <aside className="live-notification-toast data-saver-notice" dir={language === "ar" ? "rtl" : "ltr"}>
    <Link to={`/${language}/settings#data-saver`} className="data-saver-link" onClick={() => setVisible(false)}>
      <span className="data-saver-symbol" aria-hidden="true"><Gauge size={23} /></span>
      <div role="status" aria-atomic="true">
        <strong>{t("media.autoTitle")}</strong>
        <p>{t("media.autoDetail")} <span>{t("nav.settings")}</span></p>
      </div>
    </Link>
    <button type="button" onClick={() => setVisible(false)} aria-label={t("notifications.close")}>
      <X size={17} aria-hidden="true" />
    </button>
  </aside>;
}

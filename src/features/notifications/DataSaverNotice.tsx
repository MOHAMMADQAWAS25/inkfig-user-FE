import { Gauge, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useI18n } from "../../i18n/I18nProvider";
import { useDataSaver, useNetworkDataSaver } from "../../lib/mediaPreference";

// A continuous browser signal is one activation, even across routes and manual toggles.
export function DataSaverNotice() {
  const networkSaving = useNetworkDataSaver();
  return networkSaving ? <AutomaticNotice /> : null;
}

function AutomaticNotice() {
  const { t, language } = useI18n();
  const manual = useDataSaver(true);
  const [visible, setVisible] = useState(!manual);
  useEffect(() => {
    if (!visible) return;
    if (manual) {
      setVisible(false);
      return;
    }
    const timer = window.setTimeout(() => setVisible(false), 5000);
    return () => window.clearTimeout(timer);
  }, [manual, visible]);

  if (!visible || manual) return null;
  return <aside className="live-notification-toast data-saver-notice" dir={language === "ar" ? "rtl" : "ltr"}>
    <span className="data-saver-symbol" aria-hidden="true"><Gauge size={23} /></span>
    <div role="status" aria-atomic="true">
      <strong>{t("media.autoTitle")}</strong>
      <p>{t("media.autoDetail")}</p>
    </div>
    <button type="button" onClick={() => setVisible(false)} aria-label={t("notifications.close")}>
      <X size={17} aria-hidden="true" />
    </button>
  </aside>;
}

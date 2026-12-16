import { Gauge } from "lucide-react";
import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { useI18n } from "../../i18n/I18nProvider";
import { setDataSaver, useDataSaver, useDataSaverMode } from "../../lib/mediaPreference";

export function DataSaverSettings() {
  const { t } = useI18n();
  const mode = useDataSaverMode();
  const active = useDataSaver();
  const location = useLocation();
  const group = useRef<HTMLFieldSetElement>(null);
  useEffect(() => {
    if (location.hash !== "#data-saver") return;
    group.current?.querySelector<HTMLInputElement>("input:checked")?.focus({ preventScroll: true });
    group.current?.scrollIntoView?.({ block: "nearest" });
  }, [location.key, location.hash]);

  return <fieldset id="data-saver" className="media-saver" ref={group} aria-describedby="media-saver-help">
    <legend><Gauge size={18} aria-hidden="true" />{t("media.saver")}</legend>
    <div className="media-saver-modes">
      {(["off", "on", "automatic"] as const).map(value =>
        <label key={value}>
          <input type="radio" name="data-saver" value={value} checked={mode === value}
            onChange={() => setDataSaver(value)} />
          <span>{t(`media.${value}`)}</span>
        </label>
      )}
    </div>
    <small id="media-saver-help" aria-live="polite">
      {mode === "automatic" ? t(active ? "media.autoHelp" : "media.autoIdle") : t("media.saverHelp")}
    </small>
  </fieldset>;
}

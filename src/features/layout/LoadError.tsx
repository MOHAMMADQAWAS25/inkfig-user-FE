import { CircleAlert, RefreshCw } from "lucide-react";
import { useI18n } from "../../i18n/I18nProvider";
import "./feedback.css";

export function LoadError({ message, retry, busy = false, label, heading }: {
  message: string;
  retry: () => void;
  busy?: boolean;
  label?: string;
  heading?: boolean;
}) {
  const { t } = useI18n();
  return <div className="load-error" role="alert">
    <CircleAlert aria-hidden="true" size={19}/>
    {heading ? <h1>{message}</h1> : <span>{message}</span>}
    <button type="button" disabled={busy} onClick={retry}>
      <RefreshCw aria-hidden="true" size={15}/>{label ?? t("feed.retry")}
    </button>
  </div>;
}

import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { useMobileViewport } from "../../lib/useMobileViewport";

export function ExhibitionBackButton({ to, label, showLabel = false, mobileLabel }: { to: string; label: string; showLabel?: boolean; mobileLabel?: string }) {
  const mobile = useMobileViewport();
  const visibleLabel = showLabel ? label : mobile ? mobileLabel : undefined;
  return <Link className={`exhibition-back-button${showLabel ? " exhibition-back-button-labeled" : ""}`} to={to} aria-label={label} title={label}>
    <ArrowLeft size={21} aria-hidden="true"/>{visibleLabel}
  </Link>;
}

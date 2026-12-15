import { ExternalLink, Globe } from "lucide-react";
import { useI18n } from "../../i18n/I18nProvider";
import type { Submission } from "./exhibitionApi";
import "./webMatch.css";

function external(value?: string | null) {
  if (!value) return null;
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol) && !url.username && !url.password ? url : null;
  } catch {
    return null;
  }
}

export function WebMatchBadge({ onClick }: { onClick: () => void }) {
  const { t } = useI18n();
  return <button type="button" className="web-match-badge" aria-haspopup="dialog" onClick={onClick}>
    <Globe size={14} aria-hidden="true"/>{t("exhibitions.web.matched")}
  </button>;
}

export function WebMatchDetails({ check }: { check: NonNullable<Submission["web_check"]> }) {
  const { t } = useI18n();
  if (check.status !== "matched") {
    return <p className="web-check-state">{t(`exhibitions.web.${check.status}`)}</p>;
  }
  return <section className="web-match-details">
    <strong><Globe size={16} aria-hidden="true"/>{t("exhibitions.web.matched")}</strong>
    <p>{t("exhibitions.web.advice")}</p>
    {check.sources.map(source => {
      const page = external(source.url);
      const image = external(source.image_url);
      if (!page) return null;
      return <div key={page.href}>
        <span>{t(`exhibitions.web.${source.kind}`)}</span>
        <a href={page.href} target="_blank" rel="noopener noreferrer">
          <bdi dir="ltr">{page.hostname}</bdi> <ExternalLink size={13} aria-hidden="true"/>
        </a>
        {image && image.href !== page.href &&
          <a href={image.href} target="_blank" rel="noopener noreferrer">{t("exhibitions.web.image")}</a>}
      </div>;
    })}
  </section>;
}

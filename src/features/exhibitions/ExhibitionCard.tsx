import { usePreviewImage } from "../works/usePreviewImage";
import { numberLocale } from "../../i18n/numberLocale";
import { Link } from "react-router-dom";
import { useState, type ReactNode } from "react";
import { ArrowUpRight, CalendarDays, Trophy } from "lucide-react";
import { useI18n } from "../../i18n/I18nProvider";
import { ExhibitionCountdown } from "./ExhibitionCountdown";
import type { Exhibition } from "./exhibitionApi";
import { exhibitionEnd } from "./exhibitionPeriod";

export function ExhibitionCard({
  exhibition,
  past,
  detail = false,
  current = false,
  pendingCount = 0,
  children,
}: {
  exhibition: Exhibition;
  past: boolean;
  detail?: boolean;
  current?: boolean;
  pendingCount?: number;
  children?: ReactNode;
}) {
  const { language, t } = useI18n();
  const [failedBanner, setFailedBanner] = useState<string>();
  const banner = exhibition.banner_url;
  const preview = usePreviewImage(banner ?? "", exhibition.banner_sizes, "(max-width: 760px) 95vw, min(44vw, 600px)");
  const Heading = detail ? "h1" : "h3";
  const content = (
    <>
      <div className="exhibition-card-media">
        {banner && failedBanner !== banner ? (
          <>
            <img className="exhibition-banner-blur" {...preview.attributes} alt="" aria-hidden="true" loading="lazy" />
            <img className="exhibition-banner-original" {...preview.attributes} alt="" loading={detail ? "eager" : "lazy"} onError={() => preview.onFailure(setFailedBanner)} />
          </>
        ) : (
          <div className="exhibition-banner-fallback">
            <Trophy size={44} aria-hidden="true" />
          </div>
        )}
      </div>
      <div className="exhibition-card-content">
        <span
          className={`exhibition-status ${!past && exhibition.participation_open ? "open" : ""}`}
        >
          {t(
            current ? "exhibitions.currentBadge" : past
              ? "exhibitions.pastBadge"
              : exhibition.participation_open
                ? "exhibitions.open"
                : "exhibitions.closed",
          )}
        </span>
        <Heading>{exhibition.name}</Heading>
        <p className="exhibition-card-description">{exhibition.description}</p>
        {!detail && <small className="exhibition-card-date">
          <CalendarDays size={16} aria-hidden="true" />
          <time dateTime={exhibition.event_at}>
            {new Intl.DateTimeFormat(numberLocale(language), {
              dateStyle: "medium",
              timeStyle: "short",
            }).format(new Date(exhibition.event_at))}
          </time>
        </small>}
        {current && <small className="exhibition-card-date"><CalendarDays size={16} aria-hidden="true"/><span>{t("exhibitions.ends")}: <time dateTime={exhibitionEnd(exhibition)}>{new Intl.DateTimeFormat(numberLocale(language),{dateStyle:"medium",timeStyle:"short"}).format(new Date(exhibitionEnd(exhibition)))}</time></span></small>}
        {(!past || detail) && !current && <ExhibitionCountdown eventAt={exhibition.event_at} />}
        {children}
        {!detail && <span className="exhibition-card-link">
          {t("exhibitions.view")}
          <ArrowUpRight size={18} aria-hidden="true" />
        </span>}
      </div>
    </>
  );
  const className = `exhibition-card exhibition-overview-card${past ? " is-past" : ""}${detail ? " exhibition-detail-card" : ""}`;
  return detail ? <section className={className} aria-label={exhibition.name}>{content}</section> : (
    <Link className={className} to={`/${language}/exhibition/${exhibition.exhibition_id}`}>
      {pendingCount > 0 && <span
        className="exhibition-count exhibition-card-pending-count"
        role="img"
        aria-label={t("exhibitions.pendingRequestCount").replace("{count}", new Intl.NumberFormat(numberLocale(language)).format(pendingCount))}
      >{pendingCount > 99 ? "99+" : pendingCount}</span>}
      {content}
    </Link>
  );
}

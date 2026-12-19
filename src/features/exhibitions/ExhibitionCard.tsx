import { usePreviewImage } from "../works/usePreviewImage";
import { numberLocale } from "../../i18n/numberLocale";
import { Link, useNavigate } from "react-router-dom";
import { useState, type ReactNode } from "react";
import { Box, ArrowRight, ArrowUpRight, Trophy } from "lucide-react";
import { useI18n } from "../../i18n/I18nProvider";
import { ExhibitionCountdown } from "./ExhibitionCountdown";
import type { Exhibition } from "./exhibitionApi";
import { exhibitionEnd } from "./exhibitionPeriod";

export function ExhibitionCard({
  exhibition,
  past,
  detail = false,
  showHeading = true,
  current = false,
  pendingCount = 0,
  children,
}: {
  exhibition: Exhibition;
  past: boolean;
  detail?: boolean;
  showHeading?: boolean;
  current?: boolean;
  pendingCount?: number;
  children?: ReactNode;
}) {
  const { language, t } = useI18n();
  const navigate = useNavigate();
  const [failedBanner, setFailedBanner] = useState<string>();
  const banner = exhibition.banner_url;
  const preview = usePreviewImage(
    banner ?? "",
    exhibition.banner_sizes,
    "(max-width: 760px) 95vw, min(44vw, 600px)",
  );
  const dateFormat = new Intl.DateTimeFormat(numberLocale(language), {
    dateStyle: "medium",
    timeStyle: "short",
  });
  const dateOnly = new Intl.DateTimeFormat(numberLocale(language), { dateStyle: "medium" });
  const timeOnly = new Intl.DateTimeFormat(numberLocale(language), { timeStyle: "short" });
  const showDate = (value: string) => {
    const date = new Date(value);
    return (
      <time dateTime={value}>
        <span className="exhibition-date-inline">{dateFormat.format(date)}</span>
        <span className="exhibition-date-stacked">
          <span>{dateOnly.format(date)}</span>
          <span>{timeOnly.format(date)}</span>
        </span>
      </time>
    );
  };
  const Heading = detail ? "h1" : "h3";
  const content = (
    <>
      <div className="exhibition-card-media">
        {banner && failedBanner !== banner ? (
          <>
            <img
              className="exhibition-banner-blur"
              {...preview.attributes}
              alt=""
              aria-hidden="true"
              loading="lazy"
            />
            <img
              className="exhibition-banner-original"
              {...preview.attributes}
              alt=""
              loading={detail ? "eager" : "lazy"}
              onError={() => preview.onFailure(setFailedBanner)}
            />
          </>
        ) : (
          <div className="exhibition-banner-fallback">
            <Trophy size={44} aria-hidden="true" />
          </div>
        )}
      </div>
      <div className="exhibition-card-content">
        {showHeading && (
          <>
            <span className={`exhibition-status ${!past && exhibition.participation_open ? "open" : ""}`}>
              {t(
                current
                  ? "exhibitions.currentBadge"
                  : past
                    ? "exhibitions.pastBadge"
                    : exhibition.participation_open
                      ? "exhibitions.open"
                      : "exhibitions.closed",
              )}
            </span>
            <Heading><bdi>{exhibition.name}</bdi></Heading>
          </>
        )}
        <p dir="auto" data-user-text="" className="exhibition-card-description">{exhibition.description}</p>
        {!detail && (
          <dl className="exhibition-card-date-range">
            <div>
              <dt>{t("exhibitions.cardStarts")}</dt>
              <dd>{showDate(exhibition.event_at)}</dd>
            </div>
            <div>
              <dt>{t("exhibitions.ends")}</dt>
              <dd>
                <ArrowRight size={18} aria-hidden="true" />
                {showDate(exhibitionEnd(exhibition))}
              </dd>
            </div>
          </dl>
        )}
        {(!past || detail) && !current && <ExhibitionCountdown eventAt={exhibition.event_at} />}
        {children}
        {!detail && (
          <div className="visit-actions">
            <Link
              className="exhibition-card-link"
              aria-label={exhibition.name}
              to={`/${language}/exhibition/${exhibition.exhibition_id}`}
            >
              {pendingCount > 0 && (
                <span
                  className="exhibition-count exhibition-card-pending-count"
                  role="img"
                  aria-label={t("exhibitions.pendingRequestCount").replace(
                    "{count}",
                    new Intl.NumberFormat(numberLocale(language)).format(pendingCount),
                  )}
                >
                  {pendingCount > 99 ? "99+" : pendingCount}
                </span>
              )}
              {t("exhibitions.view")}
              <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
            {(past || current) && (
              <a
                className="visit-tour"
                href={`/tour.html?event=${exhibition.exhibition_id}&lang=${language}&from=list`}
              >
                <Box size={17} aria-hidden="true" />
                {language === "ar" ? "جولة افتراضية" : "Virtual tour"}
              </a>
            )}
          </div>
        )}
      </div>
    </>
  );
  const className = `exhibition-card exhibition-overview-card${past ? " is-past" : ""}${detail ? " exhibition-detail-card" : ""}`;
  return detail ? (
    <section className={className} aria-label={exhibition.name}>
      {content}
    </section>
  ) : (
    <article className={className} onClick={event => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if ((event.target as Element).closest("a, button, input, select, textarea, summary, [role=button]")) return;
      if (window.getSelection()?.toString()) return;
      navigate(`/${language}/exhibition/${exhibition.exhibition_id}`);
    }}>{content}</article>
  );
}

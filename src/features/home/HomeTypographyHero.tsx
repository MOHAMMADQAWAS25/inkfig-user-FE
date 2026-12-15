import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useRouteActivity } from "../../app/RouteActivity";
import { usePageScrollLocked } from "../layout/usePageScrollLock";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, CalendarDays, Trophy } from "lucide-react";
import { getEligibleExhibitions, listExhibitions, type Exhibition } from "../exhibitions/exhibitionApi";
import { ExhibitionCountdown } from "../exhibitions/ExhibitionCountdown";
import { exhibitionEnd, exhibitionPeriod } from "../exhibitions/exhibitionPeriod";
import { numberLocale } from "../../i18n/numberLocale";
import { usePreviewImage } from "../works/usePreviewImage";
import { useAuth } from "../auth/AuthContext";
import { HomeGalleryWall } from "./HomeGalleryWall";
import { HomeHeroPaper } from "./HomeHeroPaper";
import { useI18n } from "../../i18n/I18nProvider";
import "./homeTypographyHero.css";

async function loadExhibitions(signal: AbortSignal) {
  const exhibitions = new Map<string, Exhibition>();
  const cursors = new Set<number>();
  let cursor: number | null = 0;
  while (cursor !== null) {
    signal.throwIfAborted();
    if (cursors.has(cursor)) throw new Error("The exhibition list repeated a page.");
    cursors.add(cursor);
    const page = await listExhibitions(cursor, "featured", signal);
    for (const exhibition of page.items) exhibitions.set(exhibition.exhibition_id, exhibition);
    cursor = page.next_cursor;
  }
  return [...exhibitions.values()];
}

function isParticipationOpen(exhibition: Exhibition, now: number) {
  return exhibitionPeriod(exhibition, now) === "upcoming"
    && now >= Date.parse(exhibition.participation_opens_at)
    && now < Date.parse(exhibition.participation_closes_at);
}

function ExhibitionImage({ event, active }: { event: Exhibition; active: boolean }) {
  const image = event.logo_url || event.banner_url;
  const [failed, setFailed] = useState<string>();
  const preview = usePreviewImage(image || "", event.logo_url ? null : event.banner_sizes,
    "(max-width: 767px) 32vw, (max-width: 1200px) 40vw, 510px");
  return image && failed !== image
    ? <img className="home-exhibition-logo" {...preview.attributes} alt="" loading={active ? "eager" : "lazy"}
        decoding="async" draggable={false} onError={() => preview.onFailure(setFailed)}/>
    : null;
}

export function HomeTypographyHero() {
  const headingId = useId();
  const hero = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);
  const routeActive = useRouteActivity();
  const locked = usePageScrollLocked();
  const paused = locked || !routeActive || !inView;
  useEffect(() => {
    if (!hero.current || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry) setInView(entry.isIntersecting);
    });
    observer.observe(hero.current);
    return () => observer.disconnect();
  }, []);
  const { language, t } = useI18n();
  const { session } = useAuth();
  const [slideId, setSlideId] = useState<string | null>(null);
  const [now, setNow] = useState(Date.now);
  const [focusWithin, setFocusWithin] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false);
  const { data: exhibitions = [] } = useQuery({
    queryKey: ["home-banner-exhibitions"],
    queryFn: ({ signal }) => loadExhibitions(signal),
    staleTime: 30_000,
    refetchInterval: 60_000,
  });
  const scheduled = exhibitions.filter(event => exhibitionPeriod(event, now) !== "past");
  const past = exhibitions.filter(event => exhibitionPeriod(event, now) === "past")
    .sort((a, b) => Date.parse(exhibitionEnd(b)) - Date.parse(exhibitionEnd(a)));
  const events = scheduled.length ? scheduled : past.slice(0, 1);
  const exhibit = events.find(event => event.exhibition_id === slideId);
  const slideOrder = JSON.stringify([null, ...events.map(event => event.exhibition_id)]);

  useEffect(() => {
    // Countdown components update independently between schedule boundaries.
    const boundaries = exhibitions.flatMap(event => [
      event.event_at, exhibitionEnd(event), event.participation_opens_at, event.participation_closes_at,
    ]).map(value => Date.parse(value)).filter(value => value > now);
    const next = Math.min(...boundaries);
    if (!Number.isFinite(next)) return;
    const timer = window.setTimeout(() => setNow(Date.now()),
      Math.min(2_147_483_647, Math.max(0, next - Date.now())));
    return () => window.clearTimeout(timer);
  }, [exhibitions, now]);

  useEffect(() => {
    const preference = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (!preference) return;
    const update = () => setReducedMotion(preference.matches);
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const ids: (string | null)[] = JSON.parse(slideOrder);
    if (ids.length < 2 || reducedMotion || focusWithin || paused) return;
    const timer = window.setInterval(() => {
      // Native dialogs such as Edit post can be open without locking the page.
      if (!document.hidden && !document.querySelector('dialog[open], [aria-modal="true"]')) {
        setNow(Date.now());
        setSlideId(id => ids[(Math.max(0, ids.indexOf(id)) + 1) % ids.length]);
      }
    }, 6_000);
    return () => window.clearInterval(timer);
  }, [slideOrder, slideId, reducedMotion, focusWithin, paused]);

  function move(direction: number) {
    setNow(Date.now());
    const ids: (string | null)[] = JSON.parse(slideOrder);
    setSlideId(id => ids[(Math.max(0, ids.indexOf(id)) + direction + ids.length) % ids.length]);
  }

  const date = useMemo(() => new Intl.DateTimeFormat(numberLocale(language), { dateStyle: "long", timeZone: "Asia/Hebron" }), [language]);
  const open = Boolean(exhibit && isParticipationOpen(exhibit, now));
  const userId = session?.userId;
  const checkEligibility = Boolean(userId && open && session?.permissions.includes("exhibitions.participate"));
  const { data: eligible } = useQuery({
    queryKey: ["home-banner-eligibility", userId, exhibit?.exhibition_id],
    queryFn: async ({ signal }) => Boolean((await getEligibleExhibitions(0, exhibit?.exhibition_id, signal)).items.length),
    enabled: checkEligibility,
    retry: false,
    staleTime: 15_000,
  });
  const canParticipate = checkEligibility && eligible;
  return (
    <div ref={hero} className="home-hero-slides" data-motion-paused={paused}
      onFocus={event => setFocusWithin(!event.target.closest(".home-hero-arrows"))} onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) setFocusWithin(false);
    }}>
      <section className="home-typography-hero" aria-labelledby={headingId} data-active={!exhibit}
        inert={Boolean(exhibit)} aria-hidden={Boolean(exhibit)}>
        <HomeHeroPaper/>
        <div className="home-typography-copy">
          <h1 id={headingId}>
            <span>{t("home.hero.headlineLead")}</span>{" "}
            <span><strong>{t("home.hero.headlineAccent")}</strong>{" "}{t("home.hero.headlineEnd")}</span>
          </h1>
          <p>{t("home.hero.description")}</p>
          <div className="home-wall-actions">
            <a className="home-typography-cta" href="#home-artwork-filters">{t("home.hero.explore")}</a>
            {!session && <Link to={`/${language}/login`} className="home-typography-cta">{t("auth.signIn")}</Link>}
          </div>
        </div>
        <HomeGalleryWall/>
      </section>
      {events.map(event => {
        const active = event.exhibition_id === exhibit?.exhibition_id;
        const period = exhibitionPeriod(event, now);
        const registrationOpen = isParticipationOpen(event, now);
        const eventPath = `/${language}/exhibition/${event.exhibition_id}`;
        const action = period !== "upcoming" ? { path: eventPath, label: t("home.hero.exploreExhibition") }
          : !session ? { path: `/${language}/login`, label: t("auth.signIn") }
          : active && canParticipate
            ? { path: `/${language}/upload?exhibition=${event.exhibition_id}`, label: t("exhibitions.participateAction") }
            : null;
        return (
          <section key={event.exhibition_id} className="home-exhibition-slide" data-active={active}
            inert={!active} aria-hidden={!active}>
            <p className="home-exhibition-kicker"><Trophy aria-hidden="true" size={16}/>{t("home.hero.exhibition")}</p>
            <div className="home-exhibition-copy">
              <h2><bdi>{event.name}</bdi></h2>
              <span className="home-exhibition-period" data-period={period}>
                {t(period === "current" ? "exhibitions.currentBadge" : period === "upcoming" ? "home.hero.upcoming" : "exhibitions.pastBadge")}
              </span>
              <p><CalendarDays aria-hidden="true" size={17}/><time dateTime={event.event_at}>{date.format(new Date(event.event_at))}</time></p>
              {action && <Link className="home-typography-cta" to={action.path}>
                {action.label}<ArrowRight aria-hidden="true" size={17}/>
              </Link>}
            </div>
            <ExhibitionImage event={event} active={active}/>
            {period === "current" && <ExhibitionCountdown key="end" eventAt={exhibitionEnd(event)} kind="end" active={active && !paused}/>}
            {period === "upcoming" && <ExhibitionCountdown key={registrationOpen ? "participation" : "start"}
              eventAt={registrationOpen ? event.participation_closes_at : event.event_at}
              kind={registrationOpen ? "participation" : "start"} active={active && !paused}/>}
          </section>
        );
      })}
      {events.length > 0 && <div className="home-hero-arrows">
        <button type="button" aria-label={t("home.hero.previous")} onClick={() => move(-1)}>
          <ArrowLeft aria-hidden="true" size={19}/>
        </button>
        <button type="button" aria-label={t("home.hero.next")} onClick={() => move(1)}>
          <ArrowRight aria-hidden="true" size={19}/>
        </button>
      </div>}
    </div>
  );
}

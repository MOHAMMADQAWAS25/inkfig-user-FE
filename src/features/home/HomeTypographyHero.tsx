import { guestLink } from "../auth/GuestSignInDialog";
import { useRestrictionRevision } from "../notifications/restrictionChanges";
import { useEffect, useId, useMemo, useRef, useState, type CSSProperties } from "react";
import { useRouteActivity } from "../../app/RouteActivity";
import { usePageScrollLocked } from "../layout/usePageScrollLock";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, CalendarDays, Pause, Play } from "lucide-react";
import inkfigLogo from "../../assets/inkfig-logo.svg";
import { getEligibleExhibitions, listExhibitions, type Exhibition } from "../exhibitions/exhibitionApi";
import { ExhibitionCountdown } from "../exhibitions/ExhibitionCountdown";
import { exhibitionEnd, exhibitionPeriod } from "../exhibitions/exhibitionPeriod";
import { numberLocale } from "../../i18n/numberLocale";
import { usePreviewImage } from "../works/usePreviewImage";
import { useAuth } from "../auth/AuthContext";
import { HomeGalleryWall } from "./HomeGalleryWall";
import { HomeHeroPaper } from "./HomeHeroPaper";
import { scrollToHomeFeed } from "./homeFeedScroll";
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

function ExhibitionTicket({ event, active }: { event: Exhibition; active: boolean }) {
  const { language, t } = useI18n();
  const image = event.logo_url || event.banner_url;
  const [failed, setFailed] = useState<string>();
  const preview = usePreviewImage(image || "", event.logo_url ? null : event.banner_sizes,
    "(max-width: 720px) 42vw, (max-width: 1650px) 22vw, 325px");
  const parts = useMemo(() => new Intl.DateTimeFormat(numberLocale(language), {
    month: "short", day: "numeric", year: "numeric", timeZone: "Asia/Hebron",
  }).formatToParts(new Date(event.event_at)), [event.event_at, language]);
  return <div className="hero-stage" aria-hidden="true">
    <div className="hero-ticket-shadow"><div className="hero-ticket">
      <div className="hero-ticket-main">
        <span>{t("home.hero.university")}</span>
        {image && failed !== image
          ? <img className="home-exhibition-logo" {...preview.attributes} alt="" loading={active ? "eager" : "lazy"}
              decoding="async" draggable={false} onError={() => preview.onFailure(setFailed)}/>
          : <img className="home-exhibition-logo" src={inkfigLogo} alt=""/>}
        <span>{t("home.hero.ticket")}</span>
      </div>
      <div className="hero-ticket-stub">
        <b>{parts.find(p => p.type === "month")?.value}</b>
        <strong>{parts.find(p => p.type === "day")?.value}</strong>
        <span>{parts.find(p => p.type === "year")?.value}</span>
      </div>
    </div></div>
    <span className="hero-sparks"/>
  </div>;
}

export function HomeTypographyHero() {
  const headingId = useId();
  const hero = useRef<HTMLDivElement>(null);
  const [layoutViewport, setLayoutViewport] = useState(() => ({
    width: window.innerWidth,
    height: window.innerHeight,
  }));
  useEffect(() => {
    const updateWidth = () => {
      const { innerWidth: width, innerHeight: height } = window;
      // Phone toolbars change height as the user scrolls. Only a width
      // change should select a different layout, including after rotation.
      if (width !== layoutViewport.width) setLayoutViewport({ width, height });
    };
    window.addEventListener("resize", updateWidth);
    return () => window.removeEventListener("resize", updateWidth);
  }, [layoutViewport.width]);
  const compact = layoutViewport.height <= 740;
  const landscape = layoutViewport.width >= 540 && layoutViewport.height <= 540;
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
  const [stopped, setStopped] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [reverse, setReverse] = useState(false);
  const touch = useRef<{ x: number; y: number; scrollY: number; axis: "pending" | "horizontal" | "vertical" } | null>(null);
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
  const canSwipe = events.length > 0;
  useEffect(() => {
    const banner = hero.current;
    if (!banner || !canSwipe) return;

    function lockSwipe(event: globalThis.TouchEvent) {
      if (event.touches.length !== 1) {
        touch.current = null;
        return;
      }
      const start = touch.current;
      if (!start) return;
      const dx = Math.abs(event.touches[0].clientX - start.x);
      const dy = Math.abs(event.touches[0].clientY - start.y);
      if (start.axis === "pending" && Math.max(dx, dy) > 7) {
        start.axis = dx > dy * 1.3 ? "horizontal" : "vertical";
      }
      if (start.axis !== "horizontal") return;
      if (!event.cancelable) {
        start.axis = "vertical";
        return;
      }
      event.preventDefault();
      if (window.scrollY !== start.scrollY) window.scrollTo({ top: start.scrollY, behavior: "instant" });
    }

    // React delegates touchmove passively, so cancel horizontal panning on the banner itself.
    banner.addEventListener("touchmove", lockSwipe, { passive: false });
    return () => banner.removeEventListener("touchmove", lockSwipe);
  }, [canSwipe]);

  const exhibit = events.find(event => event.exhibition_id === slideId);
  const current = exhibit ? events.indexOf(exhibit) + 1 : 0;
  const dotStart = Math.max(0, Math.min(current - 2, events.length - 4));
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
    if (ids.length < 2 || reducedMotion || focusWithin || paused || stopped || hovered) return;
    const timer = window.setInterval(() => {
      // Native dialogs such as Edit post can be open without locking the page.
      if (!document.hidden && !document.querySelector('dialog[open], [aria-modal="true"]')) {
        setReverse(false);
        setNow(Date.now());
        setSlideId(id => ids[(Math.max(0, ids.indexOf(id)) + 1) % ids.length]);
      }
    }, 6_000);
    return () => window.clearInterval(timer);
  }, [slideOrder, slideId, reducedMotion, focusWithin, paused, stopped, hovered]);

  function move(direction: number) {
    if (!direction || !events.length) return;
    setHovered(false);
    setReverse(direction < 0);
    setNow(Date.now());
    const ids: (string | null)[] = JSON.parse(slideOrder);
    setSlideId(id => ids[(Math.max(0, ids.indexOf(id)) + direction + ids.length) % ids.length]);
  }

  const date = useMemo(() => new Intl.DateTimeFormat(numberLocale(language), { dateStyle: "long", timeZone: "Asia/Hebron" }), [language]);
  const open = Boolean(exhibit && isParticipationOpen(exhibit, now));
  const userId = session?.userId;
  const checkEligibility = Boolean(userId && open && session?.permissions.includes("exhibitions.participate"));
  const restrictionRevision = useRestrictionRevision("participation", exhibit?.exhibition_id);
  const { data: eligible } = useQuery({
    queryKey: ["home-banner-eligibility", userId, exhibit?.exhibition_id, restrictionRevision],
    queryFn: async ({ signal }) => Boolean((await getEligibleExhibitions(0, exhibit?.exhibition_id, signal)).items.length),
    enabled: checkEligibility,
    retry: false,
    staleTime: 15_000,
  });
  const canParticipate = checkEligibility && eligible;
  return (
    <div ref={hero} className="home-hero-slides" data-motion-paused={paused} data-reverse={reverse}
      data-layout={landscape ? "landscape" : compact ? "compact" : undefined}
      style={compact ? { "--hero-layout-height": `${layoutViewport.height}px` } as CSSProperties : undefined}
      role="region" aria-label={t("home.hero.slides")}
      onPointerOver={event => {
        if (event.pointerType === "mouse") setHovered(Boolean((event.target as Element).closest(".home-wall-frame, .home-typography-cta")));
      }}
      onPointerLeave={() => setHovered(false)}
      onTouchStart={event => {
        const first = event.touches[0];
        touch.current = canSwipe && event.touches.length === 1
          ? { x: first.clientX, y: first.clientY, scrollY: window.scrollY, axis: "pending" }
          : null;
      }}
      onTouchCancel={() => { touch.current = null; }}
      onTouchEnd={event => {
        const start = touch.current;
        touch.current = null;
        if (start?.axis !== "horizontal" || event.touches.length || event.changedTouches.length !== 1) return;
        const dx = event.changedTouches[0].clientX - start.x;
        const dy = event.changedTouches[0].clientY - start.y;
        if (Math.abs(dx) > Math.max(50, Math.abs(dy) * 1.5)) move((dx < 0) === (language === "en") ? 1 : -1);
      }}
      onKeyDown={event => {
        if (!events.length || event.altKey || event.metaKey || event.ctrlKey ||
            (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) return;
        event.preventDefault();
        const forward = (event.key === "ArrowRight") === (language === "en");
        const arrows = hero.current?.querySelectorAll<HTMLButtonElement>(".home-hero-arrows > button");
        arrows?.[forward ? 1 : 0]?.focus({ preventScroll: true });
        move(forward ? 1 : -1);
      }}
      onFocus={event => setFocusWithin(!event.target.closest(".home-hero-arrows"))}
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocusWithin(false);
      }}>
      <HomeHeroPaper/>
      <section className="home-typography-hero" aria-labelledby={headingId} data-active={!exhibit}
        inert={Boolean(exhibit)} aria-hidden={Boolean(exhibit)}>
        <div className="home-typography-copy">
          <div className="hero-eyebrow">{t("home.hero.university")}<span>/</span>{t("home.hero.gallery")}</div>
          <h1 id={headingId}>
            <span>{t("home.hero.headlineLead")}</span>{" "}
            <span>{t("home.hero.headlineAccent")}{" "}<em>{t("home.hero.headlineEnd")}</em></span>
          </h1>
          <p>{t("home.hero.description")}</p>
          <div className="home-wall-actions">
            <button type="button" className="home-typography-cta" onClick={scrollToHomeFeed}>
              {t("home.hero.explore")}<ArrowRight aria-hidden="true" size={18}/>
            </button>
            {!session && <Link to={`/${language}/login`} className="home-typography-cta">{t("auth.signIn")}</Link>}
          </div>
        </div>
        <HomeGalleryWall/>
      </section>
      {events.map((event, index) => {
        const active = event.exhibition_id === exhibit?.exhibition_id;
        const period = exhibitionPeriod(event, now);
        const registrationOpen = isParticipationOpen(event, now);
        const eventPath = `/${language}/exhibition/${event.exhibition_id}`;
        const action = period !== "upcoming" ? { path: eventPath, label: t("home.hero.exploreExhibition") }
          : !session ? (registrationOpen ? { path: `/${language}/login`, label: t("exhibitions.participateAction") } : null)
          : active && canParticipate
            ? { path: `/${language}/upload?exhibition=${event.exhibition_id}`, label: t("exhibitions.participateAction") }
            : null;
        return (
          <section key={event.exhibition_id} className="home-exhibition-slide" data-active={active} data-tone={index % 3}
            inert={!active} aria-hidden={!active}>
            <div className="home-exhibition-copy">
              <div className="home-exhibition-kicker">
                <span className="hero-eyebrow">{t("home.hero.exhibition")}</span>
                <span className="home-exhibition-period" data-period={period}>
                  {t(period === "current" ? "exhibitions.currentBadge" : period === "upcoming" ? "home.hero.upcoming" : "exhibitions.pastBadge")}
                </span>
              </div>
              <h2><bdi>{event.name}</bdi></h2>
              <p><CalendarDays aria-hidden="true" size={17}/><time dateTime={event.event_at}>{date.format(new Date(event.event_at))}</time></p>
              {period === "current" && <ExhibitionCountdown key="end" eventAt={exhibitionEnd(event)} kind="end" active={active && !paused}/>}
              {period === "upcoming" && <ExhibitionCountdown key={registrationOpen ? "participation" : "start"}
                eventAt={registrationOpen ? event.participation_closes_at : event.event_at}
                kind={registrationOpen ? "participation" : "start"} active={active && !paused}/>}
              {action && <Link className="home-typography-cta" to={action.path} onClick={!session && period === "upcoming" ? guestLink("participate") : undefined}>
                {action.label}<ArrowRight aria-hidden="true" size={17}/>
              </Link>}
            </div>
            <ExhibitionTicket event={event} active={active}/>
          </section>
        );
      })}
      {events.length > 0 && <div className="home-hero-arrows">
        <button type="button" aria-label={t("home.hero.previous")} onClick={() => move(-1)}>
          <ArrowLeft aria-hidden="true" size={19}/>
        </button>
        <div className="hero-dots">
          {Array.from({ length: Math.min(5, events.length + 1) }, (_, offset) => {
            const index = dotStart + offset;
            return <button key={offset} type="button" aria-current={index === current ? "true" : undefined}
              aria-label={index ? events[index - 1].name : t("home.hero.featuredWorks")}
              onClick={() => move(index - current)}/>;
          })}
        </div>
        <button type="button" aria-label={t("home.hero.next")} onClick={() => move(1)}>
          <ArrowRight aria-hidden="true" size={19}/>
        </button>
        {!reducedMotion && <button type="button" aria-label={t(stopped ? "home.hero.play" : "home.hero.pause")}
          onClick={() => setStopped(value => !value)}>
          {stopped ? <Play aria-hidden="true" size={15}/> : <Pause aria-hidden="true" size={15}/>}
        </button>}
      </div>}
    </div>
  );
}

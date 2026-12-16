import { LoadError } from "../layout/LoadError";
import { useRouteActivity } from "../../app/RouteActivity";
import { memo, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { FeedWork } from "../works/worksApi";
import { formatArabicCount } from "../../i18n/formatArabicCount";
import { useI18n } from "../../i18n/I18nProvider";
import { CREATOR_ROW_HEIGHT, FeedLayout, visiblePositions, type LayoutResult, type Position } from "./feedLayout";
import { useFeedSentinel } from "./useFeedSentinel";

const scrollMemory = new Map<string, number>();
type FeedProps = {
  items: FeedWork[]; cacheKey: string; layout?: "list" | "masonry"; listMaxWidth?: number;
  loading: boolean; loadingMore: boolean; error: unknown; hasNextPage: boolean;
  loadMore: () => void; retry: () => void; emptyMessage: string;
  renderItem: (work: FeedWork, width: number, priority: boolean, deferMedia: boolean) => ReactNode;
  prioritizeFirstRow?: boolean;
  stableViewportHeight?: boolean;
  restoreScroll?: boolean;
  /** Optional, always-mounted detail block; ordinary feeds keep their existing geometry. */
  featured?: { key: string; content: ReactNode; minWidth?: number };
  label?: string;
};

/** Window-scroll virtualization with one frame-coalesced measurement per scroll burst. */
export const Feed = memo(function Feed({ items, cacheKey, layout = "masonry", listMaxWidth = 470, loading, loadingMore, error, hasNextPage, loadMore, retry, emptyMessage, renderItem, prioritizeFirstRow = false, stableViewportHeight = false, restoreScroll = true, featured, label }: FeedProps) {
  const { language, t } = useI18n();
  const active = useRouteActivity();
  const containerRef = useRef<HTMLDivElement>(null);
  const featuredRef = useRef<HTMLDivElement>(null);
  const [featuredHeight, setFeaturedHeight] = useState(0);
  const expanded = Boolean(featured);
  const calculator = useRef(new FeedLayout());
  const [width, setWidth] = useState(0);
  const [range, setRange] = useState({ top: 0, bottom: window.innerHeight * 3 });
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const skeletons = useMemo(() => Array.from({ length: 12 }, (_, index) => ({ work_id: `skeleton-${index}`, media: { width: 4, height: index % 3 + 3 } })), []);
  const positions = useMemo(() => calculator.current.compute(loading ? skeletons : items, width, layout, language === "ar", listMaxWidth, CREATOR_ROW_HEIGHT,
    featured ? { height: featuredHeight, minWidth: featured.minWidth } : undefined),
    [items, width, layout, language, listMaxWidth, loading, skeletons, featured?.key, featured?.minWidth, featuredHeight]);
  const previousLayout = useRef<LayoutResult | null>(null);
  const previousWidth = useRef(0);
  const restored = useRef(false);
  const lastScroll = useRef(window.scrollY);
  const suspendedScroll = useRef<number | null>(null);
  const sentinelRef = useFeedSentinel(active && !loading && !loadingMore && !error && hasNextPage, loadMore);

  useLayoutEffect(() => {
    if (!active) {
      suspendedScroll.current = window.scrollY;
      lastScroll.current = window.scrollY;
    } else if (suspendedScroll.current !== null) {
      // Restore before the virtual range is measured, not after a blank frame.
      if (restoreScroll) window.scrollTo({ top: suspendedScroll.current, behavior: "instant" });
      suspendedScroll.current = null;
    }
  }, [active, restoreScroll]);

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    setWidth(container.getBoundingClientRect().width);
    let timer = 0;
    const observer = new ResizeObserver(([entry]) => {
      window.clearTimeout(timer);
      // Opened artwork reflows with zoom/resize instead of waiting for zoom to
      // settle. Ordinary feeds retain their existing resize scheduling.
      if (expanded) setWidth(entry.contentRect.width);
      else timer = window.setTimeout(() => setWidth(entry.contentRect.width), 80);
    });
    observer.observe(container);
    return () => { observer.disconnect(); window.clearTimeout(timer); };
  }, [expanded]);

  useLayoutEffect(() => {
    const element = featuredRef.current;
    if (!element || !featured || !width) return;
    const measure = () => {
      const height = element.getBoundingClientRect().height;
      setFeaturedHeight(current => Math.abs(current - height) < .5 ? current : height);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [width, featured?.key]);

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!active || !container || !width) return;
    const previous = previousLayout.current;
    if (previous && previousWidth.current !== width && !loading) {
      const top = -container.getBoundingClientRect().top;
      const anchor = visiblePositions(previous, top, top + window.innerHeight)[0];
      const next = anchor && positions.positions.find(position => position.id === anchor.id);
      const readingFeatured = previous.featured && top < previous.featured.height;
      if (anchor && next && top >= 0 && !readingFeatured) window.scrollBy({ top: next.y - anchor.y, behavior: "instant" });
    }
    previousLayout.current = positions;
    previousWidth.current = width;
  }, [width, positions, loading, active]);

  useLayoutEffect(() => {
    if (!active || !width || loading || restored.current) return;
    restored.current = true;
    lastScroll.current = scrollMemory.get(cacheKey) ?? 0;
    if (restoreScroll) window.scrollTo({ top: lastScroll.current, behavior: "instant" });
  }, [cacheKey, width, loading, restoreScroll, active]);

  useLayoutEffect(() => {
    return () => {
      if (!restored.current || !restoreScroll) return;
      scrollMemory.delete(cacheKey);
      scrollMemory.set(cacheKey, lastScroll.current);
      while (scrollMemory.size > 8) scrollMemory.delete(scrollMemory.keys().next().value!);
    };
  }, [cacheKey, restoreScroll]);

  useLayoutEffect(() => {
    if (!active) return;
    let frame: number | undefined;
    let measuredBucket = NaN, lastHeight = 0;
    // The mobile home feed already buffers two screens in each direction.
    // Keep that window steady as the browser's toolbar expands and collapses.
    const initialHeight = window.innerHeight;
    const measure = () => {
      frame = undefined;
      if (document.hidden) return;
      const scroll = window.scrollY;
      if (restored.current) lastScroll.current = scroll;
      const height = stableViewportHeight ? initialHeight : window.innerHeight;
      const step = Math.max(128, Math.floor(height / 2));
      const bucket = Math.floor(scroll / step);
      if (bucket !== measuredBucket || height !== lastHeight) {
        measuredBucket = bucket; lastHeight = height;
        const top = -(containerRef.current?.getBoundingClientRect().top ?? 0);
        // Two screens in each direction, with a practical minimum for small windows.
        // Round outwards so a half-screen scroll never outruns the rendered buffer.
        const buffer = Math.max(800, lastHeight * 2);
        const start = Math.floor(top / step) * step;
        setRange(current => current.top === start - buffer && current.bottom === start + step + lastHeight + buffer
          ? current : { top: start - buffer, bottom: start + step + lastHeight + buffer });
      }
    };
    const schedule = () => {
      if (restored.current) lastScroll.current = window.scrollY;
      if (frame === undefined && !document.hidden) frame = requestAnimationFrame(measure);
    };
    const resume = () => { measuredBucket = NaN; schedule(); };
    measure();
    window.addEventListener("scroll", schedule, { passive: true });
    if (!stableViewportHeight) window.addEventListener("resize", resume);
    document.addEventListener("visibilitychange", resume);
    return () => {
      if (frame !== undefined) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", resume);
      document.removeEventListener("visibilitychange", resume);
    };
  }, [width, cacheKey, positions, active, stableViewportHeight]);

  // Give the first row a head start only on a fresh home feed. Keep every
  // measured card and its controls mounted while waiting for those images.
  const [released, setReleased] = useState(() => !prioritizeFirstRow || Boolean(scrollMemory.get(cacheKey)));
  useLayoutEffect(() => {
    const container = containerRef.current;
    if (released || !container || loading || !width || !items.length || !active) return;
    const release = () => setReleased(true);
    const firstRow = container.querySelectorAll<HTMLImageElement>("img.feed-image[fetchpriority=high]");
    const check = () => {
      if (Array.from(firstRow).every(image => image.complete)) release();
    };
    check();
    firstRow.forEach(image => {
      image.addEventListener("load", check);
      image.addEventListener("error", release);
    });
    // A slow or failed origin must never hold up scrolling or the rest of the feed.
    const timer = window.setTimeout(release, 1000);
    window.addEventListener("scroll", release, { passive: true, once: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", release);
      firstRow.forEach(image => {
        image.removeEventListener("load", check);
        image.removeEventListener("error", release);
      });
    };
  }, [released, active, loading, width, items.length]);

  const visible = visiblePositions(positions, range.top, range.bottom);
  if (focusedId && !visible.some(position => position.id === focusedId)) {
    const focused = positions.positions.find(position => position.id === focusedId);
    if (focused) visible.push(focused);
  }
  const firstVisible = visible.find(position => position.y + position.height >= Math.max(0, range.top + Math.max(800, window.innerHeight * 2)))?.index ?? 0;
  const priorityCount = prioritizeFirstRow ? positions.columns.length : 2;
  const style = (position: Position) => ({ width: position.width, height: position.height,
    transform: `translate3d(${position.x}px, ${position.y}px, 0)` });

  return <>
    <div className={`artwork-virtual-feed artwork-virtual-feed--${layout}`} ref={containerRef} role="feed"
      aria-label={label ?? t("home.collectionTitle")} aria-busy={loading || loadingMore} style={{ height: width ? positions.height : 0 }}>
      {featured && <div ref={featuredRef} key={featured.key} className="feed-featured" data-full-width={positions.featured?.fullWidth ?? true}
        style={{ position: "absolute", top: 0, left: positions.featured?.x ?? 0, width: positions.featured?.width ?? "100%" }}>{featured.content}</div>}
      {width > 0 && visible.map(position => loading
        ? <div className="feed-position feed-skeleton" key={position.id} style={style(position)} aria-hidden="true" />
        : <article className="artwork-card feed-position" key={position.id} style={style(position)}
            aria-posinset={position.index + 1} aria-setsize={hasNextPage ? -1 : items.length}
            onFocusCapture={() => setFocusedId(position.id)} onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget)) setFocusedId(null); }}>
            {renderItem(items[position.index], position.width, position.index >= firstVisible && position.index < firstVisible + priorityCount,
              !released && position.y > 0)}
          </article>)}
    </div>
    {!loading && !error && items.length === 0 && <p className="gallery-state">{emptyMessage}</p>}
    <p className="sr-only" aria-live="polite" aria-atomic="true">{loading ? t("works.loading") : language === "ar" ? formatArabicCount("artworks", items.length) : `${items.length} ${t("feed.loaded")}`}</p>
    <div className="gallery-scroll-sentinel" ref={sentinelRef}>
      {loadingMore && <span role="status">{t("works.loadingMore")}</span>}
      {!loading && !error && !hasNextPage && items.length > 0 && <p>{t("feed.end")}</p>}
    </div>
    {error && <LoadError message={t("works.loadFailed")} busy={loadingMore} retry={retry}/>}
    {!error && !loading && hasNextPage && typeof IntersectionObserver === "undefined" && <button className="pagination-load-more" onClick={loadMore}>{t("works.loadMore")}</button>}
  </>;
});

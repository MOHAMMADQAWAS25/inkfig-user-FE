import { memo, useEffect, useState, type CSSProperties } from "react";
import { useQuery } from "@tanstack/react-query";
import { useI18n } from "../../i18n/I18nProvider";
import { artworkImageProtection } from "../works/artworkImageProtection";
import { getGalleryWallWorks, type GalleryWallWork } from "../works/worksApi";
import "./homeGalleryWall.css";

const frameSizes = "(max-width: 767px) 29vw, (max-width: 1023px) 23vw, 17vw";

// R2 signs exhibition thumbnails for five minutes. Refresh before they expire.
const refreshAfter = 4 * 60_000;

function WallFrame({ entry, index, onFailure }: {
  entry: GalleryWallWork; index: number; onFailure: () => void;
}) {
  const { language } = useI18n();
  const [failed, setFailed] = useState<string>();
  const { width, height, sizes, title, artist_name: artist } = entry;
  const ratio = width / height;
  const srcSet = sizes.map(({ url, w }) => `${url} ${w}w`).join(", ");
  const alt = language === "ar"
    ? `${title}، عمل فني من إبداع ${artist}`
    : `${title}, artwork by ${artist}`;

  return (
    <figure className="home-wall-frame" tabIndex={0} aria-label={alt}
      style={{ "--art-ratio": ratio } as CSSProperties}>
      <span className="home-wall-mat">
        {failed === srcSet ? <span className="home-wall-empty" aria-hidden="true"/> :
          <img {...artworkImageProtection} src={sizes[0].url}
            srcSet={srcSet}
            sizes={frameSizes}
            width={width} height={height} alt={alt}
            loading={index < 3 ? "eager" : "lazy"} decoding="async"
            onError={() => { setFailed(srcSet); onFailure(); }}/>}
      </span>
      <figcaption className="home-wall-caption"><strong><bdi>{title}</bdi></strong><bdi>{artist}</bdi></figcaption>
    </figure>
  );
}

export const HomeGalleryWall = memo(function HomeGalleryWall() {
  const { t } = useI18n();
  const [entries, setEntries] = useState<GalleryWallWork[]>([]);
  const { data: ranked, dataUpdatedAt, refetch } = useQuery({
    queryKey: ["home-wall-most-liked"],
    queryFn: ({ signal }) => getGalleryWallWorks(signal),
    staleTime: refreshAfter,
    refetchInterval: refreshAfter,
    retry: 1,
  });

  useEffect(() => {
    if (!ranked) return;
    setEntries(previous => {
      // Keep positions stable but always take fresh URLs and captions.
      const byId = new Map(ranked.map(entry => [entry.work_id, entry]));
      const previousIds = new Set(previous.map(entry => entry.work_id));
      const incoming = ranked.filter(entry => !previousIds.has(entry.work_id));
      const next = previous.flatMap(entry => {
        const replacement = byId.get(entry.work_id) ?? incoming.shift();
        return replacement ? [replacement] : [];
      });
      return [...next, ...incoming];
    });
  }, [ranked]);

  function renewStaleImages() {
    // A background tab can miss the refresh. Coalesce errors from multiple frames.
    if (Date.now() - dataUpdatedAt >= refreshAfter) void refetch({ cancelRefetch: false });
  }

  return (
    <div className="home-gallery-wall" data-count={entries.length} role={entries.length ? "group" : undefined}
      aria-label={entries.length ? t("home.hero.featuredWorks") : undefined} aria-hidden={!entries.length || undefined}>
      {entries.length
        ? entries.map((entry, index) => <WallFrame key={entry.work_id} entry={entry} index={index} onFailure={renewStaleImages}/>)
        : [0, 1, 2, 3, 4, 5].map(index => <span key={index} className="home-wall-frame home-wall-placeholder"><span className="home-wall-mat"><span className="home-wall-empty"/></span></span>)}
    </div>
  );
});

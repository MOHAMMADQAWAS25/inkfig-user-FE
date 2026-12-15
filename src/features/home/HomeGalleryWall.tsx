import { useEffect, useState, type CSSProperties } from "react";
import { useQuery } from "@tanstack/react-query";
import { useI18n } from "../../i18n/I18nProvider";
import { artworkImageProtection } from "../works/artworkImageProtection";
import { getGalleryWallWorks, type GalleryWallWork } from "../works/worksApi";
import "./homeGalleryWall.css";

const frameSizes = "(max-width: 767px) 29vw, (max-width: 1023px) 23vw, 17vw";

function WallFrame({ entry: nextEntry, index }: { entry: GalleryWallWork; index: number }) {
  const { language } = useI18n();
  const [failed, setFailed] = useState<string>();
  const [entry, setEntry] = useState(nextEntry);
  const nextSource = nextEntry.sizes[0].url;
  const nextSrcSet = nextEntry.sizes.map(({ url, w }) => `${url} ${w}w`).join(", ");

  useEffect(() => {
    if (entry.work_id === nextEntry.work_id) return;
    // Keep the current picture in the frame until its replacement has decoded.
    let active = true;
    const image = new Image();
    image.sizes = frameSizes;
    image.srcset = nextSrcSet;
    image.src = nextSource;
    void image.decode().then(() => {
      if (active) setEntry(nextEntry);
    }).catch(() => {});
    return () => { active = false; };
  }, [entry.work_id, nextEntry, nextSource, nextSrcSet]);
  const { width, height, sizes, title, artist_name: artist } = entry;
  const ratio = width / height;
  const alt = language === "ar"
    ? `${title}، عمل فني من إبداع ${artist}`
    : `${title}, artwork by ${artist}`;

  return (
    <figure className="home-wall-frame" tabIndex={0} aria-label={alt}
      style={{ "--art-ratio": ratio } as CSSProperties}>
      <span className="home-wall-mat">
        {failed === entry.work_id ? <span className="home-wall-empty" aria-hidden="true"/> :
          <img {...artworkImageProtection} src={sizes[0].url}
            srcSet={sizes.map(({ url, w }) => `${url} ${w}w`).join(", ")}
            sizes={frameSizes}
            width={width} height={height} alt={alt}
            loading={index < 3 ? "eager" : "lazy"} decoding="async"
            onError={() => setFailed(entry.work_id)}/>}
      </span>
      <figcaption className="home-wall-caption"><strong><bdi>{title}</bdi></strong><bdi>{artist}</bdi></figcaption>
    </figure>
  );
}

export function HomeGalleryWall() {
  const { t } = useI18n();
  const [entries, setEntries] = useState<GalleryWallWork[]>([]);
  const { data: ranked } = useQuery({
    queryKey: ["home-wall-most-liked"],
    queryFn: ({ signal }) => getGalleryWallWorks(signal),
    staleTime: 5 * 60_000,
    refetchInterval: 5 * 60_000,
  });

  useEffect(() => {
    if (!ranked) return;
    setEntries(previous => {
      const stillRanked = new Set(ranked.map(entry => entry.work_id));
      const previousIds = new Set(previous.map(entry => entry.work_id));
      const incoming = ranked.filter(entry => !previousIds.has(entry.work_id));
      if (previous.length === ranked.length && incoming.length === 0) return previous;
      const next = previous.flatMap(entry => {
        if (stillRanked.has(entry.work_id)) return [entry];
        const replacement = incoming.shift();
        return replacement ? [replacement] : [];
      });
      return [...next, ...incoming];
    });
  }, [ranked]);

  return (
    <div className="home-gallery-wall" data-count={entries.length} role={entries.length ? "group" : undefined}
      aria-label={entries.length ? t("home.hero.featuredWorks") : undefined} aria-hidden={!entries.length || undefined}>
      {entries.length
        ? entries.map((entry, index) => <WallFrame key={index} entry={entry} index={index}/>)
        : [0, 1, 2, 3, 4, 5].map(index => <span key={index} className="home-wall-frame home-wall-placeholder"><span className="home-wall-mat"><span className="home-wall-empty"/></span></span>)}
    </div>
  );
}

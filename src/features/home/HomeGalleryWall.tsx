import { memo, useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useI18n } from "../../i18n/I18nProvider";
import { artworkImageProtection } from "../works/artworkImageProtection";
import { artworkNavigationState, artworkPath } from "../works/artworkNavigation";
import inkfigLogo from "../../assets/inkfig-logo.svg";
import { getGalleryWallWorks, type GalleryWallWork } from "../works/worksApi";
import "./homeGalleryWall.css";

const frameSizes = "(max-width: 720px) 32vw, (max-width: 1650px) 18vw, 285px";

// R2 signs exhibition thumbnails for five minutes. Refresh before they expire.
const refreshAfter = 4 * 60_000;

function WallFrame({ entry, index, onFailure }: {
  entry: GalleryWallWork; index: number; onFailure: () => void;
}) {
  const { language } = useI18n();
  const location = useLocation();
  const navigate = useNavigate();
  const path = artworkPath(language, entry.work_id);
  const [failed, setFailed] = useState<string>();
  const { width, height, sizes, title, artist_name: artist } = entry;
  const srcSet = sizes.map(({ url, w }) => `${url} ${w}w`).join(", ");
  const alt = language === "ar"
    ? `${title}، عمل فني من إبداع ${artist}`
    : `${title}, artwork by ${artist}`;

  return (
    <figure className="home-wall-frame" data-rank={index + 1}>
      <Link to={path} className="home-wall-mat" aria-label={alt} onClick={event => {
        if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        navigate(path, { state: artworkNavigationState(location) });
      }}>
        {failed === srcSet ? <span className="home-wall-empty"><bdi>{title}</bdi></span> :
          <img {...artworkImageProtection} src={sizes[0].url}
            srcSet={srcSet}
            sizes={frameSizes}
            width={width} height={height} alt={alt}
            loading="eager" decoding="async"
            onError={() => { setFailed(srcSet); onFailure(); }}/>}
      </Link>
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
      // The server selects the winners. Keep equal scores stable when signed URLs renew.
      const positions = new Map(previous.map((entry, rank) => [entry.work_id, rank]));
      return ranked.slice(0, 3).sort((a, b) => b.like_count - a.like_count ||
        (positions.get(a.work_id) ?? 3) - (positions.get(b.work_id) ?? 3));
    });
  }, [ranked]);

  function renewStaleImages() {
    // A background tab can miss the refresh. Coalesce errors from multiple frames.
    if (Date.now() - dataUpdatedAt >= refreshAfter) void refetch({ cancelRefetch: false });
  }

  return (
    <div className="home-gallery-wall hero-stage" data-count={entries.length} role={entries.length ? "group" : undefined}
      aria-label={entries.length ? t("home.hero.featuredWorks") : undefined} aria-hidden={!entries.length || undefined}>
      {entries.length
        ? entries.map((entry, index) => <WallFrame key={entry.work_id} entry={entry} index={index} onFailure={renewStaleImages}/>)
        : <img src={inkfigLogo} className="home-wall-fallback" alt=""/>}
      <span className="hero-sparks" aria-hidden="true"/>
    </div>
  );
});

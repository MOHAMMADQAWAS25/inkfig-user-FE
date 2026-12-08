import { useCallback, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useI18n } from "../../i18n/I18nProvider";
import { useFeedSentinel } from "../feed/useFeedSentinel";
import { artworkNavigationState, artworkPath } from "./artworkNavigation";
import { artworkImageProtection } from "./artworkImageProtection";
import { useRelatedArtworks } from "./useRelatedArtworks";

export function OpenedArtworkRelated({ workId, viewer }: { workId: string; viewer: string }) {
  const { language, t } = useI18n();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const { items, isPending, isFetching, isFetchingNextPage, error, hasNextPage, fetchNextPage, refetch } =
    useRelatedArtworks(workId, viewer, open);
  const loadMore = useCallback(() => {
    if (hasNextPage && !isFetching) void fetchNextPage();
  }, [hasNextPage, isFetching, fetchNextPage]);
  const sentinel = useFeedSentinel(open && Boolean(hasNextPage) && !isFetching && !error, loadMore, ".artwork-modal-content");

  return <details className="opened-artwork-related" onToggle={event => setOpen(event.currentTarget.open)}>
    <summary>{t("artwork.related")}</summary>
    {open && <>
      {items.length > 0 && <ul>
        {items.map(item => <li key={item.work_id}>
          <Link to={artworkPath(language, item.work_id)} state={artworkNavigationState(location)}>
            {item.image_url && <img {...artworkImageProtection} src={item.media?.sizes[0]?.url || item.image_url} alt="" loading="lazy" decoding="async" />}
            <span>{item.title}</span>
          </Link>
        </li>)}
      </ul>}
      {(isPending || isFetchingNextPage) && <p role="status">{t("works.loading")}</p>}
      {error && <div role="alert">
        <p>{t("works.loadFailed")}</p>
        <button className="pagination-load-more" type="button" onClick={() => items.length ? loadMore() : void refetch()}>{t("feed.retry")}</button>
      </div>}
      {!isPending && !error && items.length === 0 && <p>{t("artwork.noRelated")}</p>}
      {!error && hasNextPage && <>
        <div ref={sentinel} aria-hidden="true" />
        <button className="pagination-load-more" type="button" disabled={isFetching} onClick={loadMore}>{t("works.loadMore")}</button>
      </>}
    </>}
  </details>;
}

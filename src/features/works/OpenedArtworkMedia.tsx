import { useMediaRenewal } from "./useMediaRenewal";
import type { TranslationKey } from "../../i18n/resources";
import { ArtworkPageMedia } from "./ArtworkPageMedia";
import type { FeedWork } from "./worksApi";

export function OpenedArtworkMedia({ work, t, variant, readOnly, track = false }: {
  work: FeedWork;
  t: (key: TranslationKey) => string;
  variant?: "page" | "popup";
  readOnly?: boolean;
  track?: boolean;
}) {
  const mediaRef = work.mediaRef ?? { workId: work.work_id };
  const { fresh, retry, stopped } = useMediaRenewal(work.image_url, mediaRef, "open");
  work = fresh ?? work;
  return <ArtworkPageMedia
    track={track && !readOnly ? work : undefined}
    mediaRef={mediaRef} renew={retry}
    url={work.video_url ?? work.image_url}
    poster={work.video_url ? work.image_url : undefined}
    title={work.title}
    mimeType={work.mime_type}
    dimensions={work.media ?? undefined}
    exhibitionWatermark={Boolean(work.has_exhibition || work.exhibitions?.length)}
    variant={variant}
    readOnly={readOnly}
    pendingLabel={t(stopped ? "artwork.exhibitionMediaDelayed" : "artwork.exhibitionMediaPreparing")}
    failureLabel={t("feed.imageFailed")}
    imageLabels={{
      retry: t("media.retryImage"),
      retryVideo: t("feed.retry"),
      expand: t("artwork.viewOriginal"),
      close: t("artwork.closeOriginal"),
      failed: t("feed.imageFailed"),
    }}
  />;
}

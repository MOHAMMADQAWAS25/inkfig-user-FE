import type { TranslationKey } from "../../i18n/resources";
import { ArtworkPageMedia } from "./ArtworkPageMedia";
import type { FeedWork } from "./worksApi";

export function OpenedArtworkMedia({ work, t, variant, readOnly }: {
  work: FeedWork;
  t: (key: TranslationKey) => string;
  variant?: "page" | "popup";
  readOnly?: boolean;
}) {
  return <ArtworkPageMedia
    url={work.video_url ?? work.image_url}
    poster={work.video_url ? work.image_url : undefined}
    title={work.title}
    mimeType={work.mime_type}
    dimensions={work.media ?? undefined}
    exhibitionWatermark={Boolean(work.has_exhibition || work.exhibitions?.length)}
    variant={variant}
    readOnly={readOnly}
    pendingLabel={t("artwork.exhibitionMediaPreparing")}
    failureLabel={t("feed.imageFailed")}
    imageLabels={{
      expand: t("artwork.viewOriginal"),
      close: t("artwork.closeOriginal"),
      fit: t("artwork.fitImage"),
      actual: t("artwork.actualSize"),
      failed: t("feed.imageFailed"),
    }}
  />;
}

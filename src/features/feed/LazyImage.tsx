import { useCallback, useState } from "react";
import { ArtworkThumbnail } from "../works/ArtworkThumbnail";
import type { FeedWork } from "../works/worksApi";
import { VideoCardPreview } from "../works/VideoCardPreview";

export function LazyImage({ work, width, priority = false, loadAhead = false, failureLabel }: { work: FeedWork; width: number; priority?: boolean; loadAhead?: boolean; failureLabel: string }) {
  const [settledPoster, setSettledPoster] = useState<string>();
  const settlePoster = useCallback(() => setSettledPoster(work.image_url), [work.image_url]);
  // The full-size viewer uses the original. Card previews need at most two pixels per CSS pixel.
  const thumbnailWidth = Math.ceil(width / Math.max(1, window.devicePixelRatio / 2 || 1));

  return <span className="feed-media" style={{ backgroundColor: work.media?.dominantColor ?? "#85866b" }}>
    <ArtworkThumbnail work={work} className="artwork-image feed-image" sizes={`${thumbnailWidth}px`}
      failureLabel={failureLabel} priority={priority} eager={loadAhead} onSettled={work.video_url ? settlePoster : undefined} />
    {work.video_url && <VideoCardPreview key={work.video_url} url={work.video_url} metadataReady={settledPoster === work.image_url} />}
  </span>;
}

import { useMediaRenewal, type MediaRef } from "../works/useMediaRenewal";
import { artworkImageProtection } from "../works/artworkImageProtection";
import { usePreviewImage, type PreviewSizes } from "../works/usePreviewImage";
import { useState } from "react";
import { ImageOff } from "lucide-react";
import { Link } from "react-router-dom";
import { VideoCardPreview } from "../works/VideoCardPreview";

export function SubmissionThumbnail({ url, variants, videoUrl, durationMs, mediaRef }: { url: string; mediaRef?: MediaRef; variants?: PreviewSizes; videoUrl?: string | null; durationMs?: number | null }) {
  const { fresh, retry } = useMediaRenewal(url, mediaRef);
  if (fresh) { url = fresh.image_url; variants = fresh.media?.sizes; videoUrl = fresh.video_url; }
  const preview = usePreviewImage(url, variants, "(max-width: 720px) 68px, 88px");
  const [loaded, setLoaded] = useState<{ url: string; gaps: boolean } | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  return <span className="exhibition-record-thumbnail" aria-hidden="true">
    {failed !== url && loaded?.url === url && loaded.gaps && <img {...artworkImageProtection} className="record-thumbnail-blur" {...preview.attributes} alt="" draggable={false}/>}
    {!url || failed === url ? <ImageOff size={24}/> : <img {...artworkImageProtection} className="record-thumbnail-original" {...preview.attributes} alt="" loading="lazy" decoding="async" onLoad={event => {
      const image = event.currentTarget;
      setLoaded({ url, gaps: image.naturalWidth > 0 && image.naturalHeight > 0 && Math.abs(image.naturalWidth - image.naturalHeight) > 1 });
    }} onError={() => retry(() => preview.onFailure(setFailed))}/>}
    {videoUrl && <VideoCardPreview mediaRef={mediaRef} key={videoUrl} url={videoUrl} durationMs={durationMs} />}
  </span>;
}

export function SubmissionArtist({ name, avatar, language, userId }: { name: string; avatar?: string | null; language: string; userId?: string }) {
  const [failed, setFailed] = useState<string | null>(null);
  const identity = <>
    {avatar && failed !== avatar ? <img src={avatar} alt="" loading="lazy" onError={() => setFailed(avatar)}/> : <span className="submission-artist-initial" aria-hidden="true">{name.trim().charAt(0).toLocaleUpperCase(language) || "I"}</span>}
    <span dir="auto" className="submission-artist-name">{name}</span>
  </>;
  if (!userId) return <span className="exhibition-record-artist">{identity}</span>;
  return <span className="submission-artist-profile">
    <Link className="exhibition-record-artist" to={`/${language}/profile/${userId}`}>{identity}</Link>
    <span className="submission-profile-preview" aria-hidden="true">
      {avatar && failed !== avatar ? <img src={avatar} alt="" loading="lazy" onError={() => setFailed(avatar)}/> : <span className="submission-artist-initial">{name.trim().charAt(0).toLocaleUpperCase(language) || "I"}</span>}
      <strong dir="auto">{name}</strong>
    </span>
  </span>;
}

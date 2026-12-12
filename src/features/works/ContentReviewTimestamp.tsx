import { Clock3 } from "lucide-react";
import { useI18n } from "../../i18n/I18nProvider";

export function ContentReviewTimestamp({ timestampMs }: { timestampMs?: number | null }) {
  const { t } = useI18n();
  if (timestampMs == null) return null;
  const wholeSeconds = Math.floor(timestampMs / 1000);
  const timestamp = String(Math.floor(wholeSeconds / 60)).padStart(2, "0")
    + ":" + String(wholeSeconds % 60).padStart(2, "0");
  return <button className="content-review-timestamp" type="button" onClick={event => {
    const player = event.currentTarget.closest("dialog")?.querySelector("video");
    if (!player) return;
    const jump = () => {
      const seconds = timestampMs / 1000;
      player.currentTime = Number.isFinite(player.duration) ? Math.min(seconds, player.duration) : seconds;
    };
    if (player.readyState >= HTMLMediaElement.HAVE_METADATA) jump();
    else player.addEventListener("loadedmetadata", jump, { once: true });
    player.scrollIntoView?.({ block: "nearest" });
    player.focus({ preventScroll: true });
  }}>
    <Clock3 size={15} aria-hidden="true"/>{t("contentReview.jumpTo").replace("{time}", timestamp)}
  </button>;
}

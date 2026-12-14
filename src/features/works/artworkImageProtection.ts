import type { SyntheticEvent } from "react";

// A lightweight interaction deterrent, not download or screenshot protection.
const preventArtworkImageDefault = (event: SyntheticEvent<HTMLImageElement>) => event.preventDefault();

export const artworkImageProtection = {
  draggable: false,
  // Keep the reserved layout without showing the browser's broken-image icon during renewal.
  onErrorCapture(event: SyntheticEvent<HTMLImageElement>) {
    const image = event.currentTarget;
    if (/[?&](X-Amz-Signature|token)=/i.test(image.currentSrc || image.src)) {
      image.dataset.renewing = "true";
      image.style.visibility = "hidden";
    }
  },
  onLoadCapture(event: SyntheticEvent<HTMLImageElement>) {
    const image = event.currentTarget;
    if (image.dataset.renewing) {
      delete image.dataset.renewing;
      image.style.removeProperty("visibility");
    }
  },
  onContextMenu: preventArtworkImageDefault,
  onDragStart: preventArtworkImageDefault,
} as const;

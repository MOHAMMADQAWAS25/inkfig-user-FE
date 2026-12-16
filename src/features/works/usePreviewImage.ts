import { previewCandidates, useDataSaver } from "../../lib/mediaPreference";
import { useState } from "react";
import type { ImageMedia } from "./worksApi";

export type PreviewSizes = ImageMedia["sizes"] | null;

// Both layers must use the same candidate. Only fall back to the URL supplied
// for this view, never to a guessed original or another exhibition's image.
export function usePreviewImage(src: string, variants?: PreviewSizes, sizes?: string) {
  const [fallback, setFallback] = useState<string>();
  const saving = useDataSaver();
  const srcSet = sizes && fallback !== src && variants?.length
    ? previewCandidates(variants, saving).map(({ w, url }) => `${url} ${w}w`).join(", ")
    : undefined;
  return {
    reset: () => setFallback(undefined),
    attributes: { sizes: srcSet ? sizes : undefined, srcSet, src },
    onFailure: (fail: (url: string) => void) => srcSet ? setFallback(src) : fail(src),
  };
}

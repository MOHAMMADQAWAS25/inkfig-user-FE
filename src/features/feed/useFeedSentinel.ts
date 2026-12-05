import { useEffect, useRef } from "react";

export function useFeedSentinel(enabled: boolean, loadMore: () => void, lookAhead = 1200) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const sentinel = ref.current;
    if (!enabled || !sentinel || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) loadMore();
    }, { rootMargin: `0px 0px ${lookAhead}px` });
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [enabled, loadMore, lookAhead]);
  return ref;
}

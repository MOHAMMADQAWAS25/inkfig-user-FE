import { mainApiBaseUrl } from "../../api/httpClient";

type Observation = { work_id: string; kind: "seen" | "photo" | "video"; duration_ms: number };
type Observer = (visible: boolean) => void;

// Merge only intervals actually played while visible. A seek never bridges a gap.
export class PlayedRanges {
  private spans: [number, number][] = [];
  add(start: number, end: number) {
    if (!(end > start && start >= 0 && Number.isFinite(end))) return;
    const next: [number, number][] = [];
    for (const [a, b] of this.spans) {
      if (b < start || a > end) next.push([a, b]);
      else { start = Math.min(start, a); end = Math.max(end, b); }
    }
    next.push([start, end]);
    this.spans = next;
  }
  get milliseconds() {
    return Math.floor(this.spans.reduce((sum, [a,b]) => sum + b - a, 0) * 1000);
  }
}

// One observer and one queue per signed-in session, independent of React renders.
export class EngagementTracker {
  private observer?: IntersectionObserver;
  private entries = new Map<Element, Observer>();
  private visible = new Set<Element>();
  private pending = new Map<string, Observation>();
  private snapshots = new Set<() => void>();
  private timer?: number;
  private active = false;

  constructor(readonly viewer: string) {}

  start() {
    this.active = true;
    const change = () => {
      for (const item of this.visible) this.entries.get(item)?.(this.foreground());
      if (!this.foreground()) this.flush(true);
    };
    const leave = () => {
      for (const item of this.visible) this.entries.get(item)?.(false);
      this.flush(true);
    };
    document.addEventListener("visibilitychange", change);
    window.addEventListener("focus", change);
    window.addEventListener("blur", change);
    window.addEventListener("pagehide", leave);
    window.addEventListener("pageshow", change);
    this.timer = window.setInterval(() => this.flush(false), 30_000);
    return () => {
      document.removeEventListener("visibilitychange", change);
      window.removeEventListener("focus", change);
      window.removeEventListener("blur", change);
      window.removeEventListener("pagehide", leave);
      window.removeEventListener("pageshow", change);
      window.clearInterval(this.timer);
      this.active = false;
      this.pending.clear();
      if (!this.entries.size) this.observer?.disconnect();
    };
  }

  private foreground() {
    return document.visibilityState === "visible" && document.hasFocus();
  }

  private enqueue(id: string, kind: Observation["kind"], ms = 0) {
    if (!this.active || (kind !== "seen" && ms < (kind === "photo" ? 3000 : 1))) return;
    const existing = this.pending.get(id);
    if (existing && existing.duration_ms >= ms) return;
    this.pending.set(id, { work_id: id, kind, duration_ms: Math.min(86_400_000, Math.floor(ms)) });
    if (this.pending.size >= 40) this.send(false);
  }

  private flush(leaving: boolean) {
    for (const snapshot of this.snapshots) snapshot();
    this.send(leaving);
  }

  private send(keepalive: boolean) {
    if (!this.pending.size) return;
    const events = [...this.pending.values()];
    this.pending.clear();
    // Passive telemetry is best effort. It must never refresh cookies or interrupt navigation.
    void fetch(mainApiBaseUrl.replace(/\/$/, "") + "/feed/engagement", {
      method: "POST", credentials: "include", keepalive,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ viewer_id: this.viewer, events }),
    }).catch(() => undefined);
  }

  private watch(node: Element, update: Observer) {
    if (typeof IntersectionObserver === "undefined") return () => {};
    this.observer ??= new IntersectionObserver(entries => {
      for (const entry of entries) {
        const notify = this.entries.get(entry.target);
        if (!notify) continue;
        const shown = entry.isIntersecting && entry.intersectionRatio >= 0.5;
        if (shown) this.visible.add(entry.target);
        else this.visible.delete(entry.target);
        notify(shown && this.foreground());
      }
    }, { threshold: [0, 0.5] });
    this.entries.set(node, update);
    this.observer.observe(node);
    return () => {
      this.observer?.unobserve(node);
      this.visible.delete(node);
      this.entries.delete(node);
    };
  }

  card(node: Element, id: string, owner: string) {
    if (owner === this.viewer) return;
    let timer: number | undefined;
    let recorded = false;
    const begin = () => {
      if (recorded || timer !== undefined || !this.visible.has(node) || !this.foreground()) return;
      const image = node.querySelector<HTMLImageElement>("img:not([aria-hidden=true])");
      if (!image?.naturalWidth || !image.complete) return;
      timer = window.setTimeout(() => {
        timer = undefined;
        if (!node.isConnected || !this.foreground() || !node.contains(image) ||
            document.querySelector('dialog[open], [aria-modal="true"]')) return;
        recorded = true;
        this.enqueue(id, "seen");
      }, 2000);
    };
    const stop = () => { window.clearTimeout(timer); timer = undefined; };
    const release = this.watch(node, shown => shown ? begin() : stop());
    node.addEventListener("load", begin, true);
    return () => { stop(); release(); node.removeEventListener("load", begin, true); };
  }

  detail(media: HTMLImageElement | HTMLVideoElement, id: string) {
    let shown = false;
    let since = 0;
    let accumulated = 0;
    let previous = 0;
    let last = 0;
    let sent = 0;
    let playing = false;
    const ranges = new PlayedRanges();
    const video = media instanceof HTMLVideoElement ? media : null;
    const advance = () => {
      if (!video || !playing || !shown || video.seeking) return;
      const now = performance.now();
      const elapsed = (now - last) / 1000;
      const jump = video.currentTime - previous;
      if (jump <= elapsed * Math.abs(video.playbackRate) + 0.15) ranges.add(previous, video.currentTime);
      previous = video.currentTime;
      last = now;
    };
    const resume = () => {
      if (!video) return;
      previous = video.currentTime;
      last = performance.now();
      playing = !video.paused && !video.seeking && !video.ended && video.readyState >= 2;
    };
    const pause = () => { advance(); playing = false; };
    const snapshot = () => {
      advance();
      const ms = video ? ranges.milliseconds :
        Math.min(30000, accumulated + (shown ? performance.now() - since : 0));
      if (ms > sent && (video || ms >= 3000)) {
        this.enqueue(id, video ? "video" : "photo", ms);
        sent = ms;
      }
    };
    const release = this.watch(media, visible => {
      if (shown === visible) return;
      if (shown) {
        snapshot();
        accumulated += performance.now() - since;
      }
      shown = visible;
      since = performance.now();
      if (shown) resume();
    });
    this.snapshots.add(snapshot);
    const listeners: [string, () => void][] = [
      ["playing", resume], ["seeked", resume], ["seeking", pause], ["waiting", pause],
      ["pause", pause], ["ended", pause], ["timeupdate", advance], ["ratechange", resume],
    ];
    for (const [name, callback] of listeners) video?.addEventListener(name, callback);
    return () => {
      snapshot();
      release();
      this.snapshots.delete(snapshot);
      for (const [name, callback] of listeners) video?.removeEventListener(name, callback);
    };
  }
}

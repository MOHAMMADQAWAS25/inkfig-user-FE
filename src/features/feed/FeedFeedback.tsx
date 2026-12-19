import { EyeOff, MoreHorizontal } from "lucide-react";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { mainApiBaseUrl, requestJson } from "../../api/httpClient";
import { useI18n } from "../../i18n/I18nProvider";
import { showActionError } from "../layout/ActionSuccessFeedback";
import "./feedFeedback.css";

const Hide = createContext<((id: string) => void) | null>(null);
const Hidden = createContext<ReadonlySet<string>>(new Set());
export const useFeedFeedback = () => useContext(Hide);
export const useHiddenWorks = () => useContext(Hidden);

export function FeedbackProvider({ viewer, children }: { viewer?: string; children: ReactNode }) {
  const { t } = useI18n();
  const [state, setState] = useState({ viewer, ids: new Set<string>() });
  const [undo, setUndo] = useState<{ viewer: string; id: string }>();
  const pending = useRef(new Set<string>());
  const current = useRef(viewer);
  useEffect(() => {
    current.current = viewer;
    setUndo(undefined);
    setState(previous => previous.viewer === viewer ? previous : { viewer, ids: new Set() });
  }, [viewer]);
  useEffect(() => {
    if (!undo) return;
    const timer = window.setTimeout(() => setUndo(undefined), 10000);
    return () => window.clearTimeout(timer);
  }, [undo]);
  const change = useCallback(async (id: string, hidden: boolean) => {
    if (!viewer || pending.current.has(id)) return;
    pending.current.add(id);
    try {
      await requestJson(mainApiBaseUrl, "POST", "/feed/feedback/" + encodeURIComponent(id),
        { body: { viewer_id: viewer, hidden } });
      if (current.current !== viewer) return;
      setState(previous => {
        const ids = new Set(previous.viewer === viewer ? previous.ids : []);
        if (hidden) ids.add(id); else ids.delete(id);
        return { viewer, ids };
      });
      setUndo(hidden ? { viewer, id } : undefined);
    } catch {
      if (current.current === viewer) showActionError(t("feed.feedbackError"));
    } finally { pending.current.delete(id); }
  }, [viewer, t]);
  const hide = useCallback((id: string) => void change(id, true), [change]);
  return <Hide.Provider value={viewer ? hide : null}>
    <Hidden.Provider value={state.viewer === viewer ? state.ids : new Set()}>{children}</Hidden.Provider>
    {undo && undo.viewer === viewer && createPortal(<div className="feed-undo" role="status">
      <span>{t("feed.hidden")}</span>
      <button type="button" onClick={() => void change(undo.id, false)}>{t("feed.undoHide")}</button>
    </div>, document.body)}
  </Hide.Provider>;
}

export function FeedbackMenu({ id }: { id: string }) {
  const { t } = useI18n();
  const hide = useFeedFeedback();
  const trigger = useRef<HTMLButtonElement>(null);
  const action = useRef<HTMLButtonElement>(null);
  const [position, setPosition] = useState<{ top: number; left: number }>();
  useEffect(() => {
    if (!position) return;
    action.current?.focus({ preventScroll: true });
    function close() { setPosition(undefined); }
    function outside(e: Event) {
      if (e.target instanceof Node && !action.current?.contains(e.target) && !trigger.current?.contains(e.target)) close();
    }
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape") { close(); trigger.current?.focus({ preventScroll: true }); }
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    window.addEventListener("resize", close);
    window.addEventListener("scroll", close, true);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
      window.removeEventListener("resize", close);
      window.removeEventListener("scroll", close, true);
    };
  }, [position]);
  if (!hide) return null;
  return <>
    <button ref={trigger} type="button" className="feed-options" aria-label={t("feed.feedbackMenu")}
      title={t("feed.feedbackMenu")} aria-expanded={!!position} onClick={event => {
        const rect = event.currentTarget.getBoundingClientRect();
        setPosition(position ? undefined : {
          top: rect.bottom + 60 < window.innerHeight ? rect.bottom + 4 : rect.top - 54,
          left: Math.max(8, Math.min(window.innerWidth - 192, rect.left + rect.width / 2 - 92)),
        });
      }}><MoreHorizontal size={18} aria-hidden="true"/></button>
    {position && createPortal(<button type="button" ref={action} className="feed-hide-action" style={position}
      onClick={() => { setPosition(undefined); hide(id); }}><EyeOff size={17} aria-hidden="true"/>
      {t("feed.notInterested")}</button>, document.body)}
  </>;
}

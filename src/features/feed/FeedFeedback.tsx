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

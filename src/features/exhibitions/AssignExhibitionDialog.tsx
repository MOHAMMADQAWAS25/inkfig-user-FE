import { describeActionError } from "../../api/describeActionError";
import { numberLocale } from "../../i18n/numberLocale";
import { useEffect, useState } from "react";
import { useI18n } from "../../i18n/I18nProvider";
import { ConfirmationDialog } from "../layout/ConfirmationDialog";
import { showActionSuccess } from "../layout/ActionSuccessFeedback";
import { getEligibleExhibitions, submitWork, type Exhibition } from "./exhibitionApi";

export function AssignExhibitionDialog({ workId, onClose }: { workId: string; onClose: () => void }) {
  const { language, t } = useI18n();
  const [items, setItems] = useState<Exhibition[]>([]);
  const [cursor, setCursor] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [selected, setSelected] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    getEligibleExhibitions(0, workId).then(page => {
      if (active) { setItems(page.items); setCursor(page.next_cursor); }
    }).catch(cause => { if (active) setError(describeActionError(cause, t, t("exhibitions.failed"))); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [workId, language]);
  async function more() {
    if (cursor === null || busy) return;
    setBusy(true); setError("");
    try {
      const page = await getEligibleExhibitions(cursor, workId);
      setItems(current => [...new Map([...current, ...page.items].map(item => [item.exhibition_id, item])).values()]);
      setCursor(page.next_cursor);
    } catch (cause) { setError(describeActionError(cause, t, t("exhibitions.failed"))); }
    finally { setBusy(false); }
  }
  async function assign() {
    if (!selected || busy) return;
    setBusy(true); setError("");
    try { await submitWork(selected, workId); showActionSuccess(t("exhibitions.submitted")); onClose(); }
    catch (cause) { setError(describeActionError(cause, t, t("exhibitions.failed"))); }
    finally { setBusy(false); }
  }
  return <ConfirmationDialog title={t("exhibitions.assign")} description={t("exhibitions.limitHint")}
    busy={busy} error={error} confirmDisabled={loading || !selected} confirmLabel={t("exhibitions.submit")}
    onConfirm={() => void assign()} onCancel={onClose}>
    {loading ? <p role="status">{t("exhibitions.loading")}</p> : !items.length ? <p>{t("exhibitions.noEligible")}</p> :
      <fieldset className="exhibition-choices"><legend>{t("exhibitions.chooseExhibition")}</legend>
        {items.map(item => <label key={item.exhibition_id}>
          <input type="radio" name="exhibition" value={item.exhibition_id} checked={selected === item.exhibition_id}
            onChange={() => setSelected(item.exhibition_id)} disabled={busy} />
          <span><strong>{item.name}</strong><small>{new Intl.DateTimeFormat(numberLocale(language), { dateStyle: "medium" }).format(new Date(item.event_at))}</small></span>
        </label>)}
      </fieldset>}
    {cursor !== null && <button disabled={busy} type="button" onClick={() => void more()}>{t("exhibitions.more")}</button>}
  </ConfirmationDialog>;
}

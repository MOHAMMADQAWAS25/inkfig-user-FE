import { MoreHorizontal, Pencil, Trash2, Trophy } from "lucide-react";
import type { TranslationKey } from "../../i18n/resources";
import { OriginalDownloadAction } from "./OriginalDownloadAction";
import "./openedArtworkOwnerActions.css";

type Props = {
  workId: string;
  onEdit?: () => void;
  onDelete?: () => void;
  onAssign?: () => void;
  busy?: boolean;
  t: (key: TranslationKey) => string;
};

export function OpenedArtworkOwnerActions({ workId, onEdit, onDelete, onAssign, busy, t }: Props) {
  return <>
    <OriginalDownloadAction key={workId} workId={workId} t={t} />
    {onAssign && <button type="button" onClick={onAssign}><Trophy size={16} aria-hidden="true" />{t("exhibitions.assign")}</button>}
    {(onEdit || onDelete) && <details className="artwork-owner-menu opened-artwork-owner-menu" onKeyDown={event => {
      if (event.key !== "Escape" || !event.currentTarget.open) return;
      event.preventDefault();
      event.stopPropagation();
      event.currentTarget.open = false;
      event.currentTarget.querySelector("summary")?.focus();
    }} onBlur={event => {
      if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
    }}>
      <summary aria-label={t("works.managePost")} title={t("works.managePost")}>
        <MoreHorizontal size={19} aria-hidden="true" />
      </summary>
      <div>
        {onEdit && <button type="button" onClick={event => {
          event.currentTarget.closest("details")?.removeAttribute("open");
          onEdit();
        }}><Pencil size={16} aria-hidden="true" />{t("works.editPost")}</button>}
        {onDelete && <button type="button" className="danger" disabled={busy} onClick={event => {
          event.currentTarget.closest("details")?.removeAttribute("open");
          onDelete();
        }}><Trash2 size={16} aria-hidden="true" />{t("works.deletePost")}</button>}
      </div>
    </details>}
  </>;
}

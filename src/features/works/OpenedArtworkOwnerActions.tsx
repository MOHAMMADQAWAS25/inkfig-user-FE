import { useRef, useState } from "react";
import { useDismissOnly } from "../layout/useDismissOnly";
import { MoreHorizontal, Pencil, Trash2, Trophy } from "lucide-react";
import type { TranslationKey } from "../../i18n/resources";
import { OriginalDownloadAction } from "./OriginalDownloadAction";
import "./openedArtworkOwnerActions.css";

type ActionsProps = {
  workId: string;
  onAssign?: () => void;
  t: (key: TranslationKey) => string;
};

type MenuProps = {
  onEdit?: () => void;
  onDelete?: () => void;
  busy?: boolean;
  t: (key: TranslationKey) => string;
};

export function OpenedArtworkOwnerActions({ workId, onAssign, t }: ActionsProps) {
  return <>
    <OriginalDownloadAction key={workId} workId={workId} t={t} />
    {onAssign && <button type="button" onClick={onAssign}><Trophy size={16} aria-hidden="true" />{t("exhibitions.assign")}</button>}
  </>;
}

export function OpenedArtworkOwnerMenu({ onEdit, onDelete, busy, t }: MenuProps) {
  const details = useRef<HTMLDetailsElement>(null);
  const [open, setOpen] = useState(false);
  function close() {
    if (details.current) details.current.open = false;
    setOpen(false);
  }
  useDismissOnly(open, target => Boolean(details.current?.contains(target)), close);
  if (!onEdit && !onDelete) return null;

  return <details ref={details} className="artwork-owner-menu opened-artwork-owner-menu"
    onToggle={event => setOpen(event.currentTarget.open)} onKeyDown={event => {
      if (event.key !== "Escape" || !event.currentTarget.open) return;
      event.preventDefault();
      event.stopPropagation();
      close();
      event.currentTarget.querySelector("summary")?.focus();
    }} onBlur={event => {
      if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) close();
    }}>
      <summary aria-label={t("works.managePost")} title={t("works.managePost")}>
        <MoreHorizontal size={19} aria-hidden="true" />
      </summary>
      <div>
        {onEdit && <button type="button" onClick={() => { close(); onEdit(); }}>
          <Pencil size={16} aria-hidden="true" />{t("works.editPost")}
        </button>}
        {onDelete && <button type="button" className="danger" disabled={busy} onClick={() => { close(); onDelete(); }}>
          <Trash2 size={16} aria-hidden="true" />{t("works.deletePost")}
        </button>}
      </div>
    </details>;
}

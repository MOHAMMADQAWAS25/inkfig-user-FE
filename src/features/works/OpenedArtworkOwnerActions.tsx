import { useId, useRef, useState } from "react";
import { AnimatedPresence } from "../layout/AnimatedPresence";
import { useDismissOnly } from "../layout/useDismissOnly";
import { EyeOff, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import type { TranslationKey } from "../../i18n/resources";
import { OriginalDownloadAction } from "./OriginalDownloadAction";
import "./openedArtworkOwnerActions.css";

type ActionsProps = {
  workId: string;
  t: (key: TranslationKey) => string;
};

type MenuProps = {
  onHide?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  onModerate?: () => void;
  busy?: boolean;
  t: (key: TranslationKey) => string;
};

export function OpenedArtworkOwnerActions({ workId, t }: ActionsProps) {
  return <div className="opened-artwork-owner-actions">
    <OriginalDownloadAction key={workId} workId={workId} t={t} />
  </div>;
}

export function OpenedArtworkOwnerMenu({ onHide, onEdit, onDelete, onModerate, busy, t }: MenuProps) {
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const optionsId = useId();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  useDismissOnly(open, target => Boolean(root.current?.contains(target)), close);
  if (!onHide && !onEdit && !onDelete && !onModerate) return null;

  return <div ref={root} className="opened-artwork-owner-menu" onKeyDown={event => {
    if (event.key !== "Escape" || !open) return;
    event.preventDefault();
    event.stopPropagation();
    close();
    trigger.current?.focus({ preventScroll: true });
  }} onBlur={event => {
    if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) close();
  }}>
    <button ref={trigger} className="opened-artwork-owner-trigger" type="button"
      aria-label={t("works.managePost")} title={t("works.managePost")}
      aria-expanded={open} aria-controls={open ? optionsId : undefined} onClick={() => setOpen(value => !value)}>
      <MoreHorizontal size={19} aria-hidden="true" />
    </button>
    <AnimatedPresence open={open}>
      <div id={optionsId} className="opened-artwork-owner-options">
        {onHide && <button type="button" onClick={() => { close(); onHide(); }}>
          <EyeOff size={16} aria-hidden="true" />{t("feed.notInterested")}
        </button>}
        {onEdit && <button type="button" onClick={() => { close(); onEdit(); }}>
          <Pencil size={16} aria-hidden="true" />{t("works.editPost")}
        </button>}
        {onDelete && <button type="button" className="danger" disabled={busy} onClick={() => { close(); onDelete(); }}>
          <Trash2 size={16} aria-hidden="true" />{t("works.deletePost")}
        </button>}
        {onModerate && <button type="button" className="danger moderation-action" disabled={busy} onClick={() => { close(); trigger.current?.focus({ preventScroll: true }); onModerate(); }}>
          <Trash2 size={16} aria-hidden="true" />{t("works.moderateDelete")}
        </button>}
      </div>
    </AnimatedPresence>
  </div>;
}

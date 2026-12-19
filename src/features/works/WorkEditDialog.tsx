import { LoadError } from "../layout/LoadError";
import { ApiError } from "../../api/httpClient";
import { showActionError, showActionSuccess } from "../layout/ActionSuccessFeedback";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { X } from "lucide-react";
import { describeActionError } from "../../api/describeActionError";
import { useI18n } from "../../i18n/I18nProvider";
import { useAuth } from "../auth/AuthContext";
import { ArtworkThumbnail } from "./ArtworkThumbnail";
import { WorkTypePicker } from "./WorkTypePicker";
import { canEditMetadata, canEditPendingSubmission } from "./workEditAccess";
import { MAX_WEB_WORK_LINKS, validateWorkLinks } from "./workLinkValidation";
import { getWorkTypes, updateWork, type FeedWork, type WorkLink, type WorkType } from "./worksApi";

type Props = {
  editing: FeedWork;
  exhibition?: boolean;
  pendingSubmissionId?: string;
  onEditClosed?: () => void;
  onClose: () => void;
  onSaved?: (updated: FeedWork) => void;
};

export function WorkEditDialog({ editing, exhibition, pendingSubmissionId, onEditClosed, onClose, onSaved }: Props) {
  const { session } = useAuth();
  const { t, language } = useI18n();
  const client = useQueryClient();
  const dialog = useRef<HTMLDialogElement>(null);
  const [types, setTypes] = useState<WorkType[]>([]);
  const [title, setTitle] = useState(editing.title);
  const [description, setDescription] = useState(editing.description);
  const [ids, setIds] = useState(() => editing.secondary_type_id
    ? [editing.type_id, editing.secondary_type_id] : [editing.type_id]);
  const [links, setLinks] = useState<WorkLink[]>(editing.links.length ? editing.links : [{url:"", label:null}]);
  const [busy, setBusy] = useState(false);
  const [linkError, setLinkError] = useState("");
  const [error, setError] = useState("");
  const [typesFailed, setTypesFailed] = useState(false);
  const [retry, setRetry] = useState(0);
  const isExhibition = Boolean(exhibition || editing.has_exhibition || editing.exhibitions?.length);
  const allowed = pendingSubmissionId ? canEditPendingSubmission(session, editing.owner_user_id)
    : canEditMetadata(session, editing.owner_user_id, isExhibition);
  useLayoutEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (element.showModal) element.showModal();
    else element.open = true;
    return () => element.close?.();
  }, [allowed]);
  useEffect(() => {
    if (!allowed) return;
    let active = true;
    setTypesFailed(false);
    void getWorkTypes().then(data => { if (active) setTypes(data); })
      .catch(() => { if (active) setTypesFailed(true); });
    return () => { active = false; };
  }, [allowed, retry]);
  if (!allowed) return null;
  const categories = [...types];
  for (const { type_id, name_en, name_ar } of [
    { type_id: editing.type_id, name_en: editing.type_name_en, name_ar: editing.type_name_ar },
    { type_id: editing.secondary_type_id, name_en: editing.secondary_type_name_en, name_ar: editing.secondary_type_name_ar },
  ]) {
    if (type_id && name_en && name_ar && ids.includes(type_id) && !types.some(type => type.type_id === type_id)) {
      categories.push({ type_id, code: "", name_en, name_ar });
    }
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setLinkError("");
    if (!allowed || busy || !ids.length) return;
    if (title.trim().length < 3 || title.trim().length > 60 || description.length > 1000) {
      setError(t("validation.artworkText"));
      return;
    }
    const issue = validateWorkLinks(links);
    if (issue) { setError(""); setLinkError(t(issue)); return; }
    setBusy(true);
    setError("");
    try {
      await updateWork(editing.work_id, { pendingSubmissionId, typeId: ids[0], secondaryTypeId: ids[1] ?? null, title, description, links });
      const primary = categories.find(item => item.type_id === ids[0]);
      const secondary = categories.find(item => item.type_id === ids[1]);
      const metadata = {
        title: title.trim(), description: description.trim(), type_id: ids[0], secondary_type_id: ids[1] ?? null,
        type_name_en: primary?.name_en ?? editing.type_name_en, type_name_ar: primary?.name_ar ?? editing.type_name_ar,
        secondary_type_name_en: secondary?.name_en ?? null, secondary_type_name_ar: secondary?.name_ar ?? null,
        links: links.filter(link => link.url.trim()).map(link => ({url: link.url.trim(), label: link.label?.trim() || null})),
      };
      // Private submissions have no public cache entries. Never copy signed media URLs.
      if (!pendingSubmissionId) {
        client.setQueriesData<FeedWork>({ predicate: query =>
          query.queryKey[0] === "artwork-detail" && query.queryKey[2] === editing.work_id },
          old => old ? { ...old, ...metadata } : old);
        client.removeQueries({ queryKey: ["profile-gallery"], type: "inactive" });
        void client.invalidateQueries({ predicate: query => {
          const key = query.queryKey[0];
          return key === "artwork-feed" || key === "related-artworks" ||
            (key === "work-types" && query.queryKey[1] === "feed") ||
            (isExhibition && (key === "exhibition-public-works" || key === "exhibition-leaderboard"));
        }});
      }
      onSaved?.({ ...editing, ...metadata });
      showActionSuccess(t("feedback.edit"));
      onClose();
    } catch (cause) {
      if (pendingSubmissionId && cause instanceof ApiError && [404, 409].includes(cause.status)) {
        onClose();
        onEditClosed?.();
        showActionError(t("works.pendingEditClosed"));
        return;
      }
      setError(describeActionError(cause, t, t("works.changeFailed")));
      setBusy(false);
    }
  }

  return <dialog ref={dialog} dir={language === "ar" ? "rtl" : "ltr"} className="work-edit-backdrop"
    aria-labelledby="work-edit-title" onCancel={event => { event.preventDefault(); if (!busy) onClose(); }}
    onKeyDown={event => event.stopPropagation()} onClick={event => event.stopPropagation()}
    onMouseDown={event => { event.stopPropagation(); if (!busy && event.target === event.currentTarget) onClose(); }}>
    <form className="work-edit-dialog" onSubmit={save}>
      <header><h2 id="work-edit-title">{t("works.editPost")}</h2>
        <button type="button" aria-label={t("works.closeEdit")} disabled={busy} onClick={onClose}><X size={20}/></button>
      </header>
      <ArtworkThumbnail src={editing.image_url} mediaRef={editing.mediaRef ?? { workId: editing.work_id }}
        variants={editing.media?.sizes} sizes="(max-width: 620px) 92vw, 574px" title={editing.title} failureLabel={t("feed.imageFailed")}/>
      <p className="work-edit-image-note">{t("works.imageCannotChange")}</p>
      <label>{t("works.title")}<input dir="auto" required disabled={busy} minLength={3} maxLength={60} value={title}
        onChange={event => setTitle(event.target.value)}/></label>
      <WorkTypePicker types={categories} value={ids} onChange={setIds} disabled={busy}/>
      <label>{t("works.description")}<textarea dir="auto" data-user-text="" disabled={busy} maxLength={1000} value={description}
        onChange={event => setDescription(event.target.value)}/></label>
      <fieldset disabled={busy} onChange={() => setLinkError("")}><legend>{t("works.links")}</legend>
        {linkError && <p className="error-message" role="alert">{linkError}</p>}
        {links.map((link,index) => <div className="work-edit-link" key={index}>
          <input dir="auto" type="text" maxLength={20} placeholder={t("works.linkLabel")} value={link.label ?? ""}
            onChange={event => setLinks(items => items.map((item,i) => i === index ? {...item,label:event.target.value} : item))}/>
          <input dir="ltr" type="url" placeholder={t("works.linkUrl")} value={link.url}
            onChange={event => setLinks(items => items.map((item,i) => i === index ? {...item,url:event.target.value} : item))}/>
          <button type="button" aria-label={t("works.removeLink")}
            onClick={() => { setLinkError(""); setLinks(items => items.filter((_,i) => i !== index)); }}><X size={17}/></button>
        </div>)}
        {links.length >= MAX_WEB_WORK_LINKS ? <small role="status">{t("works.linkLimit")}</small> :
          <button className="work-edit-add-link" type="button" onClick={() => setLinks(items => [...items,{url:"",label:null}])}>
            {t("works.addLink")}
          </button>}
      </fieldset>
      {typesFailed && <LoadError message={t("admin.categoryLoadFailed")} retry={() => setRetry(value => value + 1)}/>}
      {error && <p className="error-message" role="alert">{error}</p>}
      <button className="work-edit-save" type="submit" disabled={busy || !title.trim() || !ids.length}>
        {t(busy ? "works.savingChanges" : "works.saveChanges")}</button>
    </form>
  </dialog>;
}

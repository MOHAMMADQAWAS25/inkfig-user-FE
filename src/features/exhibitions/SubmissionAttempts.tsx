import { WorkTypeLabel } from "../works/WorkTypeLabel";
import { LoadError } from "../layout/LoadError";
import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { useI18n } from "../../i18n/I18nProvider";
import { describeActionError } from "../../api/describeActionError";
import { useMediaRenewal } from "../works/useMediaRenewal";
import type { FeedWork } from "../works/worksApi";
import { ExhibitionArtworkDialog } from "./ExhibitionArtworkDialog";
import { getAttempts, getSubmissionArtwork, type SubmissionAttempt } from "./exhibitionApi";
import "./submissionAttempts.css";

type Metadata = Pick<FeedWork, "title"|"description"|"type_id"|"secondary_type_id"|"links">;
function fields(work: Metadata) {
  return {
    title: work.title.trim(),
    description: work.description.trim(),
    categories: [work.type_id, work.secondary_type_id ?? null].join("|"),
    links: JSON.stringify(work.links.map(link=>[link.url.trim(),link.label?.trim() || ""])),
  };
}

export function changedMetadata(before: Metadata, after: Metadata) {
  return JSON.stringify(fields(before)) !== JSON.stringify(fields(after));
}

export function AttemptMedia({work,posterOnly=false}:{work:FeedWork;posterOnly?:boolean}) {
  const {t}=useI18n();
  const [failed,setFailed]=useState(false);
  const {fresh,retry}=useMediaRenewal(work.video_url || work.image_url,work.mediaRef);
  const current=fresh ?? work;
  const renew=()=>retry(()=>setFailed(true));
  if(failed)return <span role="alert">{t("exhibitions.failed")}</span>;
  return current.video_url && !posterOnly ?
    <video controls playsInline preload="none" src={current.video_url} poster={current.image_url} onError={renew}/> :
    <img src={current.image_url} alt={work.title} onError={renew}/>;
}

type Version = {attempt:SubmissionAttempt; work:FeedWork};
function VersionCard({version,previous}:{version:Version;previous?:FeedWork}){
  const {language,t}=useI18n();
  const {attempt,work}=version;
  const old=previous && fields(previous);
  const current=fields(work);

  return <article className="attempt-version">
    <header><strong>{t("attempts.attempt")} #{attempt.attempt_number}</strong>
      <span>{attempt.status==="removed"?t("exhibitions.status.deleted"):t(`exhibitions.status.${attempt.status}`)}</span>
    </header>
    <div data-changed={Boolean(previous && attempt.media_replaced)}>
      {attempt.media_removed ? <p>{t("exhibitions.mediaRemoved")}</p> : <AttemptMedia key={work.work_id} work={work}/>}
      {previous && <small>{t(attempt.media_replaced?"attempts.mediaChanged":"attempts.reuse")}</small>}
    </div>
    <dl>
      <div data-changed={old && old.title!==current.title}><dt>{t("works.title")}</dt><dd data-user-text="" dir="auto">{work.title}</dd></div>
      <div data-changed={old && old.description!==current.description}><dt>{t("works.description")}</dt><dd data-user-text="" dir="auto">{work.description || "—"}</dd></div>
      <div data-changed={old && old.categories!==current.categories}><dt>{t("attempts.categories")}</dt><dd><WorkTypeLabel nameEn={work.type_name_en} label={language === "ar" ? work.type_name_ar : work.type_name_en} />
        {(language === "ar" ? work.secondary_type_name_ar : work.secondary_type_name_en) && <> ? <WorkTypeLabel nameEn={work.secondary_type_name_en} label={language === "ar" ? work.secondary_type_name_ar : work.secondary_type_name_en} /></>}</dd></div>
      <div data-changed={old && old.links!==current.links}><dt>{t("attempts.links")}</dt>
        <dd>{work.links.length?work.links.map(link=><p key={link.url}><bdi>{link.label}</bdi> <bdi dir="ltr">{link.url}</bdi></p>):"—"}</dd>
      </div>
    </dl>
    {attempt.rejection_reason && <aside><strong>{t("exhibitions.rejectionReason")}</strong><p data-user-text="" dir="auto">{attempt.rejection_reason}</p>
      <small>{t(attempt.allow_resubmission ? "attempts.allowed" : "attempts.notAllowed")}</small></aside>}
    <footer>{attempt.reviewer_name && <bdi>{attempt.reviewer_name} · </bdi>}
      {new Date(attempt.reviewed_at ?? attempt.created_at).toLocaleString(language)}</footer>
  </article>;
}

export function SubmissionAttempts({id,source,scope,onClose}:{
  id:string; source:string; scope:"mine"|"manage"; onClose:()=>void;
}){
  const {t}=useI18n();
  const [history,setHistory]=useState<SubmissionAttempt[]>([]);
  const [selected,setSelected]=useState(source);
  const [versions,setVersions]=useState<Version[]>([]);
  const [error,setError]=useState("");
  const [retry,setRetry]=useState(0);
  useEffect(()=>{
    const controller=new AbortController();
    setError("");
    getAttempts(id,source,scope,controller.signal).then(rows=>{
      if(!controller.signal.aborted)setHistory(rows);
    }).catch(cause=>{if(!controller.signal.aborted)setError(describeActionError(cause,t,t("exhibitions.failed")));});
    return ()=>controller.abort();
  },[id,source,scope,retry]);
  useEffect(()=>{
    if(!history.length)return;
    const controller=new AbortController();
    const index=history.findIndex(row=>row.submission_id===selected);
    const pair=history.slice(Math.max(0,index-1),index+1);
    setVersions([]); setError("");
    void Promise.all(pair.map(async attempt=>({attempt,work:await getSubmissionArtwork(id,attempt.submission_id,scope,controller.signal)})))
      .then(result=>{if(!controller.signal.aborted)setVersions(result);})
      .catch(cause=>{if(!controller.signal.aborted)setError(describeActionError(cause,t,t("exhibitions.failed")));});
    return ()=>controller.abort();
  },[id,selected,history,scope]);
  return <ExhibitionArtworkDialog title={t("attempts.compare")} onClose={onClose}>
    <div className="attempt-overlay" onClick={e=>{if(e.currentTarget===e.target)onClose();}}>
      <section className="attempt-panel">
        <header>
          <div><h2>{t("attempts.compare")}</h2><small>{t("attempts.changes")}</small></div>
          <button className="artwork-modal-close" type="button" onClick={onClose} aria-label={t("exhibitions.backToExhibition")}><X/></button>
        </header>
        <nav aria-label={t("exhibitions.history")}>{history.map(attempt=>
          <button key={attempt.submission_id} type="button" aria-pressed={selected===attempt.submission_id}
            onClick={()=>setSelected(attempt.submission_id)}>
            #{attempt.attempt_number} · {attempt.status==="removed"?t("exhibitions.status.deleted"):t(`exhibitions.status.${attempt.status}`)}
          </button>)}</nav>
        {error?<LoadError message={error} retry={()=>setRetry(value=>value+1)}/>:!versions.length?<p role="status">{t("exhibitions.loading")}</p>:
          <div className="attempt-columns">{versions.map((version,i)=>
            <VersionCard key={version.work.work_id} version={version} previous={versions[i-1]?.work}/>
          )}</div>}
      </section>
    </div>
  </ExhibitionArtworkDialog>;
}

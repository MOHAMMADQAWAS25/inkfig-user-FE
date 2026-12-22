import { prepareArtwork, resizeArtwork } from "./prepareArtwork";
import { OptimizationError } from "./artworkSize";
import { ParticipationGate } from "../exhibitions/ParticipationGate";
import { isStudent } from "../auth/universityEmail";
import { LoadError } from "../layout/LoadError";
import { IMAGE_PICKER_ACCEPT, isConvertibleImage, normalizeUploadImage } from "../../lib/normalizeUploadImage";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useMobileViewport } from "../../lib/useMobileViewport";
import type { ChangeEvent, FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { LoaderCircle, CloudUpload, FileText, Image, ImagePlus, Link2, Plus, Trash2, Type, Video, X } from "lucide-react";
import { useAuth } from "../auth/AuthContext";
import { useI18n } from "../../i18n/I18nProvider";
import { getWorkTypes, refreshWorkTypes, validateWorkFile, MAX_WORK_FILE_SIZE, WORK_IMAGE_TYPES } from "./worksApi";
import { describeActionError } from "../../api/describeActionError";
import { MAX_WEB_WORK_LINKS, validateWorkLinks } from "./workLinkValidation";
import { showActionSuccess } from "../layout/ActionSuccessFeedback";
import { AttemptMedia, changedMetadata } from "../exhibitions/SubmissionAttempts";
import type { FeedWork, WorkType } from "./worksApi";
import { hasPermission } from "../../lib/permissions";
import { AppSidebar } from "../navigation/AppSidebar";
import { getAttempts, getSubmissionArtwork, resubmitOriginal, type SubmissionAttempt } from "../exhibitions/exhibitionApi";
import { WorkTypePicker, WorkTypePickerSkeleton } from "./WorkTypePicker";
import { readCachedWorkTypes } from "./workTypesCache";
import { VideoTrimEditor } from "./VideoTrimEditor";
import { useVideoUpload } from "./VideoUploadProvider";
import { MAX_VIDEO_SECONDS, MAX_VIDEO_SOURCE_SECONDS, MIN_TRIM_SECONDS, validTrim, type TrimRange } from "./videoTrim";
import { isMovSource, isMkvSource, isAviSource } from "./videoSource";
import type { VideoEditFrameMessage } from "./videoEditFrames.worker";

export function UploadWorkPage() {
 const location = useLocation();
 const {session} = useAuth();
 const {language,t} = useI18n();
 const exhibition = new URLSearchParams(location.search).get("exhibition");
 if (!session) return <Navigate replace to={`/${language}/login`} />;
 if (exhibition && !isStudent(session)) {
   return <main className="upload-page app-page-with-sidebar"><AppSidebar/>
     <section className="form-stack"><h1>{t("exhibitions.studentsOnly")}</h1>
       <Link to={`/${language}/exhibition/${encodeURIComponent(exhibition)}`}>{t("exhibitions.backToExhibition")}</Link>
     </section>
   </main>;
 }
 const key = JSON.stringify([session?.userId, location.search]);
 if (exhibition) {
   const source = new URLSearchParams(location.search).get("resubmit") || undefined;
   return <ParticipationGate key={key} exhibition={exhibition} source={source}>
     {name => <UploadForm exhibitionName={name}/>}
   </ParticipationGate>;
 }
 return <UploadForm key={key}/>;
}

function UploadForm({ exhibitionName }: { exhibitionName?: string }) {
 const mobile = useMobileViewport();
 const {session}=useAuth(); const {language,t}=useI18n(); const navigate=useNavigate();
 const [searchParams]=useSearchParams();const exhibitionId=searchParams.get('exhibition');
 const sourceId=searchParams.get("resubmit") || undefined;
 const [previous,setPrevious]=useState<{work:FeedWork;attempt:SubmissionAttempt}>();
 const [sending,setSending]=useState(false);
 const sendingRef=useRef(false);
 const recovered=useRef(false);
 useLayoutEffect(()=>{
   if(mobile)window.scrollTo({top:0,left:0,behavior:"instant"});
 },[mobile,exhibitionId]);
 const videoUpload = useVideoUpload();
 const videoRef = useRef<HTMLVideoElement>(null);
 const [videoDuration, setVideoDuration] = useState(0);
 const [trimRange, setTrimRange] = useState<TrimRange | null>(null);
 const [coverTime, setCoverTime] = useState<number | null>(null);
 const [poster, setPoster] = useState("");

 const [nativeFallback, setNativeFallback] = useState(false);
 function capturePoster(image: CanvasImageSource, width: number, height: number) {
   if (!width || !height) return;
   const canvas = document.createElement("canvas");
   const ratio = Math.min(1,720/Math.max(width,height));
   canvas.width = Math.max(1,Math.round(width*ratio));
   canvas.height = Math.max(1,Math.round(height*ratio));
   canvas.getContext("2d")?.drawImage(image,0,0,canvas.width,canvas.height);
   setPoster(canvas.toDataURL("image/jpeg",.84));
 }
 function captureFrame(force = false) {
   const v = videoRef.current;
   if (!v || v.readyState < 2 || v.seeking || v.duration > MAX_VIDEO_SOURCE_SECONDS) return;
   if (trimRange && ((!force && poster) || v.currentTime < trimRange.start ||
       v.currentTime > Math.max(trimRange.start, trimRange.end - 0.1))) return;
   capturePoster(v,v.videoWidth,v.videoHeight);
   setCoverTime(v.currentTime);
 }
 function changeNativeTrim(next: TrimRange) {
   if (!validTrim(next, videoDuration)) return;
   const lastCoverTime = Math.max(next.start, next.end - 0.1);
   const v = videoRef.current;
   if (coverTime !== null && coverTime >= next.start && coverTime <= lastCoverTime) {
     if (v && (v.currentTime < next.start || v.currentTime > next.end)) v.currentTime = next.start;
     return;
   }
   setPoster("");
   setCoverTime(null);
   if (!v) return;
   if (v.currentTime !== next.start) v.currentTime = next.start;
   else if (v.readyState >= 2 && !v.seeking) {
     capturePoster(v,v.videoWidth,v.videoHeight);
     setCoverTime(next.start);
   }
 }
 const [frame, setFrame] = useState("");
 const [frames, setFrames] = useState<string[]>([]);
 const [playing, setPlaying] = useState(false);
 const [dimensions, setDimensions] = useState({width:0,height:0});
 const [preparing, setPreparing] = useState(false);
 const [coverPending, setCoverPending] = useState(false);
 const frameWorker = useRef<Worker | null>(null);
 const requestId = useRef(0);
 const frameTimer = useRef<number | undefined>(undefined);
 const coverTarget = useRef<number | null>(null);

 function requestFrame(time: number, cover: boolean) {
   const worker=frameWorker.current;
   if(!worker)return;
   window.clearTimeout(frameTimer.current);
   const id=++requestId.current;
   // A scrub update may supersede the image request, but must not abandon a required cover.
   if(cover)coverTarget.current=time;
   const requiredCover=coverTarget.current;
   if(requiredCover!==null)setCoverPending(true);
   frameTimer.current=window.setTimeout(()=>{
     worker.postMessage({kind:"frame",time:requiredCover??time,id,cover:requiredCover!==null});
   },cover?0:65);
 }

 function changeTrim(next: TrimRange) {
   if(!validTrim(next,videoDuration))return;
   setTrimRange(next);
   if (nativeFallback) { changeNativeTrim(next); return; }
   const lastCoverTime=Math.max(next.start,next.end-.1);
   if(coverTime===null||coverTime<next.start||coverTime>lastCoverTime){
     setPoster("");
     setCoverTime(null);
     requestFrame(next.start,true);
   }else{
     requestFrame(next.start,false);
   }
 }
 const fileInputRef=useRef<HTMLInputElement>(null);
 const imageSelection = useRef(0);
 const [convertingImage, setConvertingImage] = useState(false);
 const [optimizing, setOptimizing] = useState(false);
 const imageTask = useRef<AbortController | null>(null);
 const aviPreparation = useRef<AbortController | null>(null);
 const [convertingAvi, setConvertingAvi] = useState(false);
 useEffect(() => () => {
   imageSelection.current++;
   imageTask.current?.abort();
   aviPreparation.current?.abort();
 }, []);
 async function chooseFile(selected: File) {
   const selection = ++imageSelection.current;
   imageTask.current?.abort();
   setOptimizing(false);
   setConvertingImage(false);
   aviPreparation.current?.abort();
   aviPreparation.current = null;
   setConvertingAvi(false);
   if (isAviSource(selected)) {
     const controller = new AbortController();
     aviPreparation.current = controller;
     setConvertingAvi(true);
     setError("");
     try {
       const { prepareAviSource } = await import("./prepareAviSource");
       const video = await prepareAviSource(selected, controller.signal);
       return selection === imageSelection.current && selectFile(video);
     } catch (cause) {
       if (selection === imageSelection.current && !controller.signal.aborted) {
         const reason = cause instanceof Error && "reason" in cause ? cause.reason : null;
         setError(t(reason === "duration" ? "works.videoSourceTooLong" :
           reason === "size" ? "works.aviSourceSize" : "works.aviProcessingFailed"));
       }
       return false;
     } finally {
       if (selection === imageSelection.current) {
         aviPreparation.current = null;
         setConvertingAvi(false);
       }
     }
   }
   if (isMovSource(selected) || isMkvSource(selected) || selected.type.startsWith("video/") ||
       !isConvertibleImage(selected)) {
     return selectFile(selected);
   }
   setError("");
   const task = new AbortController();
   imageTask.current = task;
   const optimizingStarted = () => { if (!task.signal.aborted) setOptimizing(true); };
   setConvertingImage(true);
   try {
     const image = WORK_IMAGE_TYPES.some(type => type === selected.type)
       ? await prepareArtwork(selected, MAX_WORK_FILE_SIZE, task.signal, optimizingStarted)
       : await normalizeUploadImage(selected, WORK_IMAGE_TYPES, MAX_WORK_FILE_SIZE, undefined,
           () => resizeArtwork(selected, MAX_WORK_FILE_SIZE, task.signal, optimizingStarted), task.signal);
     return selection === imageSelection.current && selectFile(image);
   } catch (cause) {
     if (selection === imageSelection.current) {
       setError(t(cause instanceof OptimizationError
         ? cause.issue === "animated" ? "works.animationTooLarge" : "works.resizeFailed"
         : "uploads.imageConversionFailed"));
     }
     return false;
   } finally {
     if (selection === imageSelection.current) {
       setConvertingImage(false);
       setOptimizing(false);
       imageTask.current = null;
     }
   }
 }
 const [previewFile,setPreviewFile]=useState<File|null>(null);
 const [preview,setPreview]=useState<{ file:File; url:string }|null>(null);
 const previewUrl=preview?.file===previewFile ? preview?.url ?? "" : "";
 const [dragging,setDragging]=useState(false);
 useEffect(()=>{
   if(!previewFile){setPreview(null);return;}
   const url=URL.createObjectURL(previewFile);
   setPreview({file:previewFile,url});
   return()=>URL.revokeObjectURL(url);
 },[previewFile]);
 const [linkError,setLinkError]=useState("");
 const [types,setTypes]=useState<WorkType[]>(()=>readCachedWorkTypes() ?? []); const [file,setFile]=useState<File|null>(null); const [selectedIds,setTypeIds]=useState<string[]>([]); const [title,setTitle]=useState(""); const [description,setDescription]=useState(""); const [links,setLinks]=useState([{label:"",url:""}]); const [error,setError]=useState("");
 function rejectLongVideo() {
   setFile(null);
   setPreviewFile(null);
   setPreparing(false);
   setError(t("works.videoSourceTooLong"));
   if (fileInputRef.current) fileInputRef.current.value = "";
 }
 const isVideo = Boolean(file && (file.type.startsWith("video/") || isMovSource(file) || isMkvSource(file)));
 const validVideoSelection = Boolean(!coverPending && poster && videoDuration >= MIN_TRIM_SECONDS &&
   (trimRange ? validTrim(trimRange, videoDuration) && coverTime !== null &&
     coverTime >= trimRange.start && coverTime <= Math.max(trimRange.start, trimRange.end - 0.1)
   : videoDuration <= MAX_VIDEO_SECONDS));
 useEffect(()=>{
   if(!file||!isVideo)return;
   if (typeof Worker === "undefined" || typeof VideoDecoder === "undefined" || typeof OffscreenCanvas === "undefined") {
     setNativeFallback(true);
     return;
   }
   let worker: Worker;
   try {
     worker = new Worker(new URL("./videoEditFrames.worker.ts", import.meta.url), { type: "module" });
   } catch {
     setNativeFallback(true);
     return;
   }
   frameWorker.current=worker;
   setPreparing(true);
   const useNativePreview = () => {
     frameWorker.current = null;
     window.clearTimeout(frameTimer.current);
     coverTarget.current = null;
     worker.terminate();
     setPreparing(false);
     setCoverPending(false);
     setNativeFallback(true);
   };
   worker.onerror = useNativePreview;
   worker.onmessage=({data}: MessageEvent<VideoEditFrameMessage>)=>{
     if(frameWorker.current!==worker)return;
     if(data.kind==="source-too-long"){
       rejectLongVideo();
     }else if(data.kind==="ready"){
       setVideoDuration(data.duration);
       setDimensions({width:data.width,height:data.height});
       if (data.duration < MIN_TRIM_SECONDS) setError(t("works.videoDurationAndPoster"));
       setTrimRange(data.duration>MAX_VIDEO_SECONDS?{start:0,end:MAX_VIDEO_SECONDS}:null);
       setPoster(data.image);setFrame(data.image);setCoverTime(data.time);
       setPreparing(false);
     }else if(data.kind==="strip"){
       setFrames(previous=>{const next=previous.slice();next[data.index]=data.image;return next;});
     }else if(data.kind==="frame"&&data.id===requestId.current){
       setFrame(data.image);
       if(data.cover){
         setPoster(data.image);setCoverTime(data.time);
         coverTarget.current=null;setCoverPending(false);setError("");
       }
     }else if(data.kind==="frame-error"&&data.id===requestId.current){
       coverTarget.current = null;
       setCoverPending(false);
       setError(t("works.videoFrameFailed"));
     } else if(data.kind==="error") useNativePreview();
   };
   worker.postMessage({kind:"init",file});
   return ()=>{
     window.clearTimeout(frameTimer.current);
     frameWorker.current=null;coverTarget.current=null;worker.terminate();
   };
 },[file,isVideo]);
 const takePhotoDraft = videoUpload?.takePhotoDraft;
 const { key: locationKey } = useLocation();
 useLayoutEffect(() => {
   const draft = takePhotoDraft?.(exhibitionId ?? undefined, sourceId);
   if (!draft || draft.resubmittedFromId !== sourceId) return;
   recovered.current=true;
   setFile(null);
   setPreviewFile(null);
   setError("");
   if (fileInputRef.current) fileInputRef.current.value = "";
   setTypeIds(draft.secondaryTypeId ? [draft.typeId, draft.secondaryTypeId] : [draft.typeId]);
   setTitle(draft.title);
   setDescription(draft.description);
   setLinks(draft.links.length ? draft.links : [{label:"",url:""}]);
 }, [exhibitionId, locationKey, takePhotoDraft, sourceId]);
 const [sourceRetry, setSourceRetry] = useState(0);
 useEffect(()=>{
   setPrevious(undefined);
   if(!sourceId || !exhibitionId || !session?.userId) return;
   const controller=new AbortController();
   const {signal}=controller;
   setError("");
   void Promise.all([
     getAttempts(exhibitionId,sourceId,"mine",signal),
     getSubmissionArtwork(exhibitionId,sourceId,"mine",signal)
   ]).then(([attempts,work])=>{
     if(signal.aborted)return;
     const attempt=attempts.find(entry=>entry.submission_id===sourceId);
     if(!attempt || attempt.status!=="rejected" || attempt.next_submission_id){
       setError(t("attempts.retryUnavailable")); return;
     }
     if(attempt.allow_resubmission !== true){
       setError(t("attempts.notAllowed")); return;
     }
     setPrevious({work,attempt});
     if(recovered.current)return;
     setTypeIds(work.secondary_type_id?[work.type_id,work.secondary_type_id]:[work.type_id]);
     setTitle(work.title);
     setDescription(work.description);
     setLinks(work.links.length?work.links.map(link=>({url:link.url,label:link.label??""})):[{label:"",url:""}]);
   }).catch(cause=>{if(!signal.aborted)setError(describeActionError(cause,t,t("exhibitions.failed")));});
   return ()=>controller.abort();
 },[exhibitionId,sourceId,session?.userId,sourceRetry]);
 // Restored selections may refer to categories retired since the original upload.
 // Use the same ordered set for the picker, submit validation and every payload.
 const typeIds = selectedIds.filter(id => types.some(type => type.type_id === id));
 const [typesStatus,setTypesStatus]=useState<"loading"|"ready"|"error">(()=>readCachedWorkTypes() ? "ready" : "loading");
 const [typesRequest,setTypesRequest]=useState(0);
 useEffect(()=>{
   let active=true;
   const refresh = Boolean(sourceId || recovered.current);
   if (refresh || !readCachedWorkTypes()) setTypesStatus("loading");
   const request = refresh ? refreshWorkTypes() : getWorkTypes();
   request.then(items=>{if(active){setTypes(items);setTypesStatus("ready");}})
     .catch(()=>{if(active)setTypesStatus("error");});
   return()=>{active=false;};
 },[typesRequest,sourceId]);
 if(!session) return <Navigate replace to={`/${language}/login`} />;
 if(!hasPermission(session.permissions,"works.upload")) return <Navigate replace to={`/${language}`} />;
 function fileErrorMessage(selectedFile:File){const issue=validateWorkFile(selectedFile);if(issue==="empty")return t("works.emptyFile");if(issue==="too-large")return t("works.fileTooLarge");if(issue==="unsupported")return t("works.unsupportedFile");return null;}
 function handleFileChange(event:ChangeEvent<HTMLInputElement>){
   const selected=event.target.files?.[0]??null;
   if(selected) void chooseFile(selected).then(accepted => { if(!accepted && event.target.files?.[0] === selected) event.target.value=""; });
 }
 function selectFile(selected:File){
   const convertibleContainer = isMovSource(selected) || isMkvSource(selected);
   const videoSource = convertibleContainer || selected.type.startsWith("video/");
   const validVideo = selected.size > 0 && (convertibleContainer || ["video/mp4","video/webm"].includes(selected.type));
   const message = videoSource ? (validVideo ? null : t("works.videoSourceFormat")) : fileErrorMessage(selected);
   if (message) { setError(message); return false; }
   if (selected === file) return true;
   setError("");
   setNativeFallback(false);
   setPoster("");
   setFrame("");
   setFrames([]);
   setPlaying(false);
   setPreparing(false);
   setCoverPending(false);
   setVideoDuration(0);
   setTrimRange(null);
   setCoverTime(null);
   setFile(selected);
   setPreviewFile(selected);
   return true;
 }
 function rejectImagePreview(){
   setError(t("works.invalidImage"));
   setFile(null);
   setPreviewFile(null);
   if(fileInputRef.current)fileInputRef.current.value="";
 }
 function updateLink(index:number,field:"label"|"url",value:string){setLinks(current=>current.map((link,i)=>i===index?{...link,[field]:value}:link));}
 const needsReplacement = previous?.attempt.media_removed === true;
 async function submit(event: FormEvent) {
   event.preventDefault();
   setLinkError("");
   if (sendingRef.current || typesStatus !== "ready" || (sourceId && (!previous || !exhibitionId)) || convertingAvi || convertingImage || !typeIds.length || (exhibitionId && !exhibitionName)) return;
   if (title.trim().length < 3 || title.trim().length > 60 || description.length > 1000) { setError(t("validation.artworkText")); return; }
   const used = links.filter(link => link.url.trim() || link.label.trim());
   const linkIssue = validateWorkLinks(used);
   if (linkIssue) {
     setError("");
     setLinkError(t(linkIssue));
     return;
   }
   if (!file && needsReplacement) { setError(t("attempts.newFile")); return; }
   if (!file && previous && exhibitionId && sourceId) {
     const input = {title:title.trim(),description:description.trim(),type_id:typeIds[0],secondary_type_id:typeIds[1],
       links:used.map(link=>({url:link.url.trim(), label:link.label.trim()||null}))};
     if(!changedMetadata(previous.work,input)){
       setError(t("attempts.retryChange")); return;
     }
     sendingRef.current=true;
     setSending(true);
     setError("");
     try {
       await resubmitOriginal(exhibitionId,sourceId,input);
       window.dispatchEvent(new Event("inkfig:exhibition-artwork-changed"));
       showActionSuccess(t("attempts.retrySuccess"));
       navigate("/"+language+"/exhibition/"+exhibitionId+"/submissions",{replace:true});
     } catch(cause) {
       setError(describeActionError(cause,t,t("exhibitions.failed")));
     } finally {
       sendingRef.current=false;
       setSending(false);
     }
     return;
   }
   if (!file) { setError(t("works.selectFile")); return; }
   if (isVideo) {
     if (!validVideoSelection) { setError(t("works.videoDurationAndPoster")); return; }
     const bytes = Uint8Array.from(atob(poster.split(",")[1]), character => character.charCodeAt(0));
     const video = videoRef.current;
     if (!videoUpload?.start({
       file, title, description, typeId: typeIds[0], secondaryTypeId: typeIds[1], links: used,
       poster: new Blob([bytes], { type: "image/jpeg" }),
       width: nativeFallback ? video?.videoWidth ?? 0 : dimensions.width,
       height: nativeFallback ? video?.videoHeight ?? 0 : dimensions.height,
       duration: trimRange ? Math.min(MAX_VIDEO_SECONDS, trimRange.end - trimRange.start) : videoDuration,
       trim: trimRange ?? undefined, resubmittedFromId: sourceId, exhibitionId: exhibitionId ?? undefined,
     })) {
       setError(t("works.backgroundBusy"));
       return;
     }
     video?.pause();
     navigate(exhibitionId ? `/${language}/exhibition/${exhibitionId}${sourceId?"/submissions":""}` : `/${language}`);
     return;
   }
   const message = fileErrorMessage(file);
   if (message) { setError(message); return; }
   if (!videoUpload?.start({ typeId: typeIds[0], secondaryTypeId: typeIds[1], title, description, links: used, file, resubmittedFromId: sourceId, exhibitionId: exhibitionId ?? undefined })) {
     setError(t("works.backgroundBusy"));
     return;
   }
   navigate(exhibitionId ? `/${language}/exhibition/${exhibitionId}${sourceId?"/submissions":""}` : `/${language}`);
 }
 const relatedLinks = (<fieldset className="work-links-field" onChange={()=>setLinkError("")}><legend><Link2 size={18} aria-hidden="true"/>{t("works.links")}</legend><small>{t("works.linksOptional")}</small>
         {linkError && <p className="error-message" role="alert">{linkError}</p>}
         {links.map((link,index)=><div className="work-link-row" key={index}><input dir="auto" aria-label={t("works.linkLabel")} maxLength={20} placeholder={t("works.linkLabel")} value={link.label} onChange={event=>updateLink(index,"label",event.target.value)}/><input aria-label={t("works.linkUrl")} dir="ltr" maxLength={2083} placeholder="https://example.com" type="url" value={link.url} onChange={event=>updateLink(index,"url",event.target.value)}/>{links.length>1&&<button aria-label={t("works.removeLink")} className="icon-button" type="button" onClick={()=>{setLinkError("");setLinks(current=>current.filter((_,i)=>i!==index));}}><Trash2 size={17} aria-hidden="true"/></button>}</div>)}
         {links.length >= MAX_WEB_WORK_LINKS && <small role="status">{t("works.linkLimit")}</small>}
         {links.length<MAX_WEB_WORK_LINKS&&<button className="text-button add-link-button" type="button" onClick={()=>setLinks(current=>[...current,{label:"",url:""}])}><Plus size={16} aria-hidden="true"/>{t("works.addLink")}</button>}
       </fieldset>);
 if(sourceId && !exhibitionId)return <Navigate replace to={`/${language}/exhibition`}/>;
 if(sourceId && !previous)return <main className="upload-page app-page-with-sidebar"><AppSidebar/>{error ? <LoadError message={error} retry={()=>setSourceRetry(value=>value+1)}/> : <p role="status">{t("exhibitions.loading")}</p>}</main>;
 return <main className="upload-page app-page-with-sidebar"><AppSidebar/>
   <form className="upload-workspace form-stack" onSubmit={submit} aria-labelledby="upload-title">
     <div className="upload-details-column"><section className="upload-card upload-details">
       <header className="upload-heading"><span className="upload-heading-icon"><ImagePlus size={34} aria-hidden="true"/></span><div><h1 id="upload-title">{t(sourceId?"attempts.resubmit":"works.uploadTitle")}</h1><p>{t("works.uploadDescription")}</p></div></header>
       {previous && <section className="attempt-notice">
         <strong>{t("attempts.attempt")} #{previous.attempt.attempt_number+1} · {exhibitionName}</strong>
         <p>{t("exhibitions.rejectionReason")} · <bdi>{previous.attempt.rejection_reason}</bdi></p>
         <small>{t(needsReplacement ? "attempts.newFile" : "attempts.retryChange")}</small>
       </section>}
       <label className="upload-field"><span><Type size={18} aria-hidden="true"/>{t("works.title")} <span aria-hidden="true">*</span></span><input dir="auto" required minLength={3} maxLength={60} value={title} onChange={event=>setTitle(event.target.value)}/><small className="upload-character-count" aria-hidden="true">{title.length}/60</small></label>
       {typesStatus==="ready" && types.length > 0 && typeIds.length < selectedIds.length &&
         <p className="form-message" role="status">{t("works.retiredSelection")}</p>}
       {typesStatus==="ready"&&(types.length ? <WorkTypePicker grouped types={types} value={typeIds} onChange={setTypeIds} disabled={false}/> : <p className="form-message error-message" role="status">{t("works.noTypes")}</p>)}
       {typesStatus==="loading"&&<WorkTypePickerSkeleton/>}
       {typesStatus==="error"&&<LoadError message={t("works.loadFailed")} retry={()=>{setTypesStatus("loading");setTypesRequest(value=>value+1);}}/>}
       <label className="upload-field"><span><FileText size={18} aria-hidden="true"/>{t("works.description")}</span><textarea dir="auto" data-user-text="" maxLength={1000} value={description} onChange={event=>setDescription(event.target.value)}/><small className="upload-character-count" aria-hidden="true">{description.length}/1000</small></label>
       {mobile&&relatedLinks}
       {videoUpload?.locked&&<p role="status">{t("works.backgroundBusy")}</p>}
       {error&&<p className="form-message error-message" role="alert">{error}</p>}
       <footer className="upload-actions"><button className="upload-cancel" type="button" onClick={()=>navigate(exhibitionId?`/${language}/exhibition/${exhibitionId}`:`/${language}`)}><X size={17} aria-hidden="true"/>{t("works.cancelUpload")}</button><button className="primary-button" disabled={convertingAvi||convertingImage||videoUpload?.locked||typesStatus!=="ready"||sending||(!file&&(!previous||needsReplacement))||(isVideo&&!validVideoSelection)||!typeIds.length||Boolean(exhibitionId&&!exhibitionName)} type="submit"><CloudUpload size={18} aria-hidden="true"/>{t(sourceId?"attempts.resubmit":exhibitionId?"exhibitions.submit":"works.publish")}</button></footer>
     </section>
       {exhibitionId&&<section className="upload-card exhibition-upload-context"><strong>{exhibitionName||t("exhibitions.loading")}</strong><p>{t("exhibitions.submissionHint")}</p><p>{t("exhibitions.pendingHint")}</p></section>}
     </div>
     <aside className="upload-media-panel">
       <div className="work-file-field" data-dragging={dragging} onDragOver={event=>{event.preventDefault();setDragging(true);}} onDragLeave={event=>{if(!event.currentTarget.contains(event.relatedTarget as Node|null))setDragging(false);}} onDrop={event=>{event.preventDefault();setDragging(false);const selected=event.dataTransfer.files[0];if(selected)void chooseFile(selected);}}>
         <label htmlFor="artwork-file"><ImagePlus size={18} aria-hidden="true"/>{t("works.file")}</label>
         <button className="work-file-preview" type="button" aria-describedby="upload-file-hint" aria-label={previous&&!needsReplacement?t("works.changeFile"):previewFile?`${t("works.changeFile")}: ${previewFile.name}`:t("works.chooseFile")} onClick={()=>fileInputRef.current?.click()}>
           {previewUrl?(isVideo?<span className="upload-video-stack" data-playing={playing || nativeFallback}>
           <video key={nativeFallback ? "native-" + previewUrl : previewUrl} ref={videoRef} src={previewUrl} muted playsInline
             preload={nativeFallback ? "auto" : "metadata"} aria-label={previewFile?.name}
             onLoadedMetadata={nativeFallback ? event=>{
               const duration=event.currentTarget.duration;
               if(!Number.isFinite(duration)||duration<MIN_TRIM_SECONDS){setError(t("works.videoDurationAndPoster"));return;}
               if(duration>MAX_VIDEO_SOURCE_SECONDS){rejectLongVideo();return;}
               setVideoDuration(duration);
               setTrimRange(duration>MAX_VIDEO_SECONDS?{start:0,end:MAX_VIDEO_SECONDS}:null);
             } : undefined}
             onLoadedData={nativeFallback ? ()=>captureFrame() : undefined}
             onSeeked={nativeFallback ? ()=>captureFrame() : undefined}
             onError={nativeFallback ? ()=>setError(t(file&&isMkvSource(file)?"works.mkvProcessingFailed":file&&isMovSource(file)?"works.movProcessingFailed":"works.unsupportedFile")) : undefined}
             onPlaying={()=>setPlaying(true)} onPause={()=>setPlaying(false)} onEnded={()=>setPlaying(false)} />
           {frame&&<img className="upload-video-still" src={frame} alt={language==="ar"?"معاينة الفيديو":"Video preview frame"}/>}
           </span>:<img key={previewUrl} src={previewUrl} alt={previewFile?.name??""} onError={rejectImagePreview}/>):previous&&!needsReplacement?<AttemptMedia work={previous.work} posterOnly/>:<span><CloudUpload size={54} aria-hidden="true"/><strong>{t("works.dropFile")}</strong><small>{t("works.browseFile")}</small></span>}
           {(previewFile||(previous&&!needsReplacement))&&<span className="work-file-change">{t("works.changeFile")}</span>}
         </button>
         <input ref={fileInputRef} className="sr-only" tabIndex={-1} id="artwork-file" accept={IMAGE_PICKER_ACCEPT + ",video/mp4,video/webm,video/quicktime,video/x-matroska,video/matroska,video/x-msvideo,.mov,.mkv,.avi"} type="file" onChange={handleFileChange}/>
         {file && previous && !needsReplacement && !convertingImage && <button type="button" className="upload-cancel" onClick={()=>{setError("");setFile(null);setPreviewFile(null);if(fileInputRef.current)fileInputRef.current.value="";}}>{t("attempts.reuse")}</button>}
         <ul className="work-file-requirements" id="upload-file-hint">
           <li><Image size={18} aria-hidden="true"/><span>{t("works.imageFormats")}</span></li>
           <li><Video size={18} aria-hidden="true"/><span>{t("works.videoFormats")}</span></li>
           <li><Image size={18} aria-hidden="true"/><span>{t("works.minimumDimensions")}</span></li>
         </ul>
         {convertingImage && <small role="status"><LoaderCircle size={16} aria-hidden="true"/> {t(optimizing ? "works.optimizing" : "works.photoPreparing")}</small>}
         {convertingAvi&&<small role="status">{t("works.aviPreparing")}</small>}
         {isVideo&&preparing&&<small role="status">{t("works.backgroundPreparing")}</small>}
         {previewFile&&<small className="work-file-name"><bdi>{previewFile.name}</bdi> · {(previewFile.size/1024/1024).toFixed(1)} MB</small>}
       </div>
       {isVideo&&trimRange&&previewUrl&&<VideoTrimEditor key={previewUrl} frames={frames} nativeFilmstripUrl={nativeFallback ? previewUrl : undefined} video={videoRef} duration={videoDuration} range={trimRange} coverTime={coverTime} poster={poster} language={language} disabled={false} onChange={changeTrim} onScrub={time=>{
         if(nativeFallback){if(videoRef.current)videoRef.current.currentTime=time;}
         else requestFrame(time,false);
       }} onCover={time=>nativeFallback ? captureFrame(true) : requestFrame(time,true)}/>}
       {isVideo&&!trimRange&&videoDuration>=MIN_TRIM_SECONDS&&videoDuration<=MAX_VIDEO_SECONDS&&<fieldset className="work-links-field">
         <legend>{language==="ar"?"صورة الفيديو المصغرة":"Video thumbnail"}</legend>
         <label>{language==="ar"?"اختر إطارًا":"Choose a frame"} <input type="range" min="0" max={Math.max(0,videoDuration-.05)} defaultValue="0" step=".05" onChange={event=>{const time=Number(event.target.value);if(nativeFallback){if(videoRef.current)videoRef.current.currentTime=time;}else requestFrame(time,true);}}/></label>
         {poster&&<img src={poster} alt={language==="ar"?"معاينة الصورة المصغرة":"Thumbnail preview"} style={{maxWidth:180,maxHeight:130,objectFit:"contain"}}/>}
       </fieldset>}
       {!mobile&&relatedLinks}
     </aside>
   </form>
 </main>;
}

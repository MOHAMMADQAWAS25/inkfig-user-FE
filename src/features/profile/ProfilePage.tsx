import { IMAGE_PICKER_ACCEPT, normalizeUploadImage } from "../../lib/normalizeUploadImage";
import { describeActionError, isExhibitionDeletionBlocked } from "../../api/describeActionError";
import { MAX_WEB_WORK_LINKS, validateWorkLinks } from "../works/workLinkValidation";
import { useConfirmAction } from "../layout/useConfirmAction";
import { OriginalDownloadAction } from "../works/OriginalDownloadAction";
import { VideoCardPreview } from "../works/VideoCardPreview";
import { VIDEO_ARTWORK_PUBLISHED, type VideoArtworkPublished } from "../works/VideoUploadProvider";
import { useRouteActivity } from "../../app/RouteActivity";
import { useWheelGlide } from "../layout/useWheelGlide";
import { ArtworkThumbnail } from "../works/ArtworkThumbnail";
import { ProfileAvatar } from "./ProfileAvatar";
import { likeCountLabel } from "../../lib/likeCount";
import { Bookmark, Camera, Flag, Grid2X2, Heart, Image, LogOut, MoreHorizontal, Pencil, Trash2, UserRound, X } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { ProfilePager } from "./ProfilePager";
import { Link, Navigate, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";

import { useI18n } from "../../i18n/I18nProvider";
import type { TranslationKey } from "../../i18n/resources";
import { canEditWork } from "../works/workEditAccess";
import { hasPermission } from "../../lib/permissions";
import { useAuth } from "../auth/AuthContext";
import { SmoothDetails } from "../layout/SmoothDetails";
import { AnimatedPresence } from "../layout/AnimatedPresence";
import { CardMedia } from "../feed/CardMedia";
import { WorkTypePicker } from "../works/WorkTypePicker";
import { useQueryClient } from "@tanstack/react-query";
import { artworkNavigationState, artworkPath } from "../works/artworkNavigation";
import { AppSidebar } from "../navigation/AppSidebar";
import { ReportDialog } from "../reports/ReportDialog";
import {
  deleteWork, getWork, getLikedWorks, getSavedWorks, getUserWorks, getWorkTypes, setWorkLike,
  setWorkSave, updateWork, type FeedWork, type Work, type WorkLink, type WorkPage, type WorkType,
} from "../works/worksApi";
import { workTypeTone } from "../works/workTypePresentation";
import { ProfileAvatarCropDialog } from "./ProfileAvatarCropDialog";
import {
  getProfileConnections, getPublicProfile, setProfileFollow,
  type ProfileAccount, type PublicProfile,
} from "./profileApi";
import { isValidProfileAvatarSource, PROFILE_AVATAR_ACCEPT, PROFILE_AVATAR_SOURCE_MAX_BYTES, removeProfileAvatar, uploadProfileAvatar } from "./profileAvatarUpload";

type Section = "posts" | "likes" | "saved";
type PageCursors = Record<Section,string|null>;

function ArtworkGrid({ canEdit, canLike, canManage, canSave, downloadOwnerId, empty, language, loadMedia, onDelete, onEdit, onLike, onSave, onSelect, t, works }: {
  canEdit:(work:Work)=>boolean; canLike:boolean; canManage:boolean; canSave:boolean; empty:string; language:string;
  downloadOwnerId?: string;
  loadMedia: boolean;
  onDelete:(work:Work)=>void; onEdit:(work:Work)=>void;
  onLike:(work:Work)=>void; onSave:(work:Work)=>void; onSelect:(work:Work)=>void;
  t:(key:TranslationKey)=>string; works:FeedWork[];
}) {
  const grid = useRef<HTMLDivElement>(null);
  const [layout, setLayout] = useState<{ width: number; first: Set<number>; visible: Set<number> }>();
  const [released, setReleased] = useState(false);
  useLayoutEffect(() => {
    const element = grid.current;
    if (!element || !loadMedia || !works.length) return;
    // CSS columns fill vertically. The first tile in each column can have
    // a nonconsecutive index, especially with mixed portrait/landscape media.
    const measure = () => {
      if (!element.isConnected || !element.childElementCount) return;
      const cards = Array.from(element.children);
      const first = new Set<number>();
      const { top, width } = cards[0].getBoundingClientRect();
      if (!width) { setReleased(true); return; }
      const visible = new Set<number>();
      cards.forEach((card, index) => {
        const rect = card.getBoundingClientRect();
        if (Math.abs(rect.top - top) < 1) first.add(index);
        if (rect.top < window.innerHeight && !(rect.bottom <= 0)) visible.add(index);
      });
      setLayout(previous => previous?.width === width && previous.first.size === first.size &&
        [...first].every(i => previous.first.has(i)) && previous.visible.size === visible.size &&
        [...visible].every(i => previous.visible.has(i)) ? previous : {width, first, visible});
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [loadMedia, works]);

  // The largest visible tile can be below the first row in a short masonry column.
  // Keep offscreen sources and video metadata out of its initial download window.
  useLayoutEffect(() => {
    if (!loadMedia || !layout || released || !grid.current) return;
    const images = Array.from(grid.current.querySelectorAll<HTMLImageElement>('img[fetchpriority="high"]'));
    const release = () => setReleased(true);
    const check = () => { if (images.every(image => image.complete)) release(); };
    check();
    images.forEach(image => {
      image.addEventListener("load", check);
      image.addEventListener("error", release);
    });
    const timer = window.setTimeout(release, 1000);
    window.addEventListener("scroll", release, { passive: true, once: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", release);
      images.forEach(image => {
        image.removeEventListener("load", check);
        image.removeEventListener("error", release);
      });
    };
  }, [layout, loadMedia, released]);

  if (!works.length) return <div className="profile-empty"><Image size={30}/><p>{empty}</p></div>;
  return <div className="profile-artwork-grid" ref={grid}>{works.map((work, index)=>{
    const { width, height } = work.media ?? {};
    const aspectRatio = width && height ? `auto ${width} / ${height}` : undefined;
    const canDownload = downloadOwnerId !== undefined && downloadOwnerId === work.owner_user_id;

    return <article className={`artwork-card ${canManage || canDownload ? "artwork-card-manageable" : ""}`} key={work.work_id}><CardMedia>
      <Link className="artwork-image-button" to={artworkPath(language, work.work_id)} aria-label={`${t("works.viewDetails")}: ${work.title}`} onClick={event=>{if(event.button===0&&!event.metaKey&&!event.ctrlKey&&!event.shiftKey&&!event.altKey){event.preventDefault();onSelect(work);}}}>
        <ArtworkThumbnail className="artwork-image" mediaRef={{ workId: work.work_id }} src={work.image_url} title={work.title}
          failureLabel={t("feed.imageFailed")} enabled={loadMedia && (released || !!layout?.visible.has(index) || !aspectRatio)}
          fetchPriority={layout?.visible.has(index) ? "high" : "auto"} variants={work.media?.sizes}
          sizes={layout ? Math.ceil(layout.width) + "px" : "(max-width: 650px) 46vw, 260px"}
          loading={layout?.first.has(index) ? "eager" : "lazy"}
          width={width} height={height} style={aspectRatio ? { aspectRatio } : undefined} />
        {loadMedia && released && work.video_url && <VideoCardPreview mediaRef={{ workId: work.work_id }} key={work.video_url} url={work.video_url} durationMs={work.video_duration_ms} />}
      </Link>
      <span className={`artwork-type-tag artwork-card-type-tag artwork-type-tag--${workTypeTone(work)}`}>{language === "ar" ? work.type_name_ar : work.type_name_en}</span>
      <button className={`artwork-pin-like ${work.liked_by_me?"liked":""}`} disabled={!canLike} aria-label={likeCountLabel(work.like_count,t)} type="button" onClick={()=>onLike(work)}><Heart size={18} fill={work.liked_by_me?"currentColor":"none"}/><span>{work.like_count}</span></button>
      {canSave&&<button className={`artwork-pin-save ${work.saved_by_me?"saved":""}`} aria-label={t(work.saved_by_me?"home.unsaveWork":"home.saveWork")} type="button" onClick={()=>onSave(work)}><Bookmark size={21} fill={work.saved_by_me?"currentColor":"none"}/></button>}
    </CardMedia>
      {(canManage || canDownload) && <SmoothDetails className="artwork-owner-menu">
        <summary aria-label={t("works.managePost")} title={t("works.managePost")}><MoreHorizontal size={19}/></summary>
        <div>
          {canDownload && <OriginalDownloadAction workId={work.work_id} t={t}/>}
          {canManage && <>
            {canEdit(work) && <button type="button" onClick={() => onEdit(work)}><Pencil size={16}/>{t("works.editPost")}</button>}
            <button className="danger" type="button" onClick={() => onDelete(work)}><Trash2 size={16}/>{t("works.deletePost")}</button>
          </>}
        </div>
      </SmoothDetails>}
    </article>;
  })}</div>;
}

const emptyTabs: Section[] = [];
type ProfileSnapshot = { loaded: Section[]; profile: PublicProfile; posts: Work[]; likes: Work[]; saved: Work[]; cursors: PageCursors; y: number; section: Section };
export function ProfilePage() {
  const client = useQueryClient(); const navigate = useNavigate(); const location = useLocation();
  const restoreY = useRef<number | null>(null);
  const routeActive = useRouteActivity();
  const {session,signOut}=useAuth();
  const canReadProfile=Boolean(session&&hasPermission(session.permissions,"profile.read_own"));
  const profileSurface = useRef<HTMLElement>(null);
  const confirmation = useConfirmAction();
  useWheelGlide(profileSurface, { enabled: canReadProfile });
  const {language,t}=useI18n();
  const {userId}=useParams();
  const [searchParams,setSearchParams]=useSearchParams();
  const profileUserId=userId??session?.userId??"";
  const ownProfile=Boolean(session&&profileUserId===session.userId);
  const [profile,setProfile]=useState<PublicProfile|null>(null);
  const [posts,setPosts]=useState<Work[]>([]);
  const [likes,setLikes]=useState<Work[]>([]);
  const [saved,setSaved]=useState<Work[]>([]);
  const requested=searchParams.get("section");
  const section: Section = ownProfile && (requested === "likes" || requested === "saved") ? requested : "posts";
  const [loaded, setLoaded] = useState<Section[]>(emptyTabs);
  const [tabError, setTabError] = useState<Section | null>(null);
  const [retry, setRetry] = useState(0);
  const generation = useRef(0);
  const restoredTabs = useRef<Section[]>(emptyTabs);
  const saveRequests = useRef(new Set<string>());
  const [connectionKind,setConnectionKind]=useState<"followers"|"following"|null>(null);
  const [accounts,setAccounts]=useState<ProfileAccount[]>([]);
  const [connectionsLoading,setConnectionsLoading]=useState(false);
  const [connectionsCursor,setConnectionsCursor]=useState<number|null>(null);
  const [connectionsLoadingMore,setConnectionsLoadingMore]=useState(false);
  const [followBusy,setFollowBusy]=useState<string|null>(null);
  const [loading,setLoading]=useState(true);
  const [loadingMore,setLoadingMore]=useState(false);
  const [paginationFailed,setPaginationFailed]=useState<Section | null>(null);
  const [cursors,setCursors]=useState<PageCursors>({posts:null,likes:null,saved:null});
  const [failed,setFailed]=useState(false);
  const [avatarError,setAvatarError]=useState(false);
  const [avatarUploadError,setAvatarUploadError]=useState(false);
  const [avatarBusy,setAvatarBusy]=useState(false);
  const [avatarCropFile,setAvatarCropFile]=useState<File|null>(null);
  const [workTypes,setWorkTypes]=useState<WorkType[]>([]);
  const [editing,setEditing]=useState<FeedWork|null>(null);
  const [editTitle,setEditTitle]=useState("");
  const [editDescription,setEditDescription]=useState("");
  const [editTypeIds,setEditTypeIds]=useState<string[]>([]);
  const editCategories = [...workTypes];
  if (editing) {
    const assigned = [
      { type_id: editing.type_id, name_en: editing.type_name_en, name_ar: editing.type_name_ar },
      { type_id: editing.secondary_type_id, name_en: editing.secondary_type_name_en, name_ar: editing.secondary_type_name_ar },
    ];
    for (const { type_id, name_en, name_ar } of assigned) {
      if (type_id && name_en && name_ar && editTypeIds.includes(type_id) && !workTypes.some(type => type.type_id === type_id)) {
        editCategories.push({ type_id, code: "", name_en, name_ar });
      }
    }
  }
  const [editLinks,setEditLinks]=useState<WorkLink[]>([]);
  const [mutationBusy,setMutationBusy]=useState(false);
  const [mutationError,setMutationError]=useState("");
  const [reportingUser,setReportingUser]=useState(false);
  const avatarInputRef=useRef<HTMLInputElement>(null);

  const [visibilityRevision, setVisibilityRevision] = useState(0);
  useEffect(() => {
    const refresh = () => setVisibilityRevision(value => value + 1);
    window.addEventListener("inkfig:artwork-visibility-changed", refresh);
    return () => window.removeEventListener("inkfig:artwork-visibility-changed", refresh);
  }, []);

  useLayoutEffect(() => {
    if (!routeActive || !session || !profileUserId || !canReadProfile) return;
    const cached = client.getQueryData<ProfileSnapshot>(["profile-gallery", session.userId, profileUserId]);
    const current = ++generation.current;
    restoreY.current = cached?.y ?? null;
    setProfile(cached?.profile ?? null);
    setPosts(cached?.posts ?? []);
    setLikes(cached?.likes ?? []);
    setSaved(cached?.saved ?? []);
    setCursors(cached?.cursors ?? {posts:null,likes:null,saved:null});
    restoredTabs.current = cached?.loaded ?? emptyTabs;
    setLoaded(restoredTabs.current);
    setLoading(!cached);
    setTabError(null);
    setFailed(false);
    setLoadingMore(false);
    setPaginationFailed(null);
    void client.fetchQuery({
      queryKey: ["profile-header", session.userId, profileUserId, visibilityRevision],
      queryFn: () => getPublicProfile(profileUserId, session.userId), retry: false, gcTime: 0, staleTime: 0,
    }).then(value => {
      if (current === generation.current) setProfile(value);
    }).catch(() => {
      if (!cached && current === generation.current) setFailed(true);
    }).finally(() => {
      if (current === generation.current) setLoading(false);
    });
    return () => { generation.current++; };
  }, [routeActive, profileUserId, session?.userId, client, canReadProfile, visibilityRevision]);

  useEffect(() => {
    if (!routeActive || !session || !profileUserId || !canReadProfile || loaded.includes(section)) return;
    // Layout effects restore cached tabs before passive effects see the new state.
    if (restoredTabs.current.includes(section)) return;
    const current = generation.current;
    let active = true;
    setTabError(null);
    void client.fetchQuery<WorkPage>({
      queryKey: ["profile-tab", session.userId, profileUserId, section, visibilityRevision],
      queryFn: () => section === "posts" ? getUserWorks(profileUserId) :
        section === "likes" ? getLikedWorks() : getSavedWorks(),
      retry: false, gcTime: 0, staleTime: 0,
    }).then(page => {
      if (!active || current !== generation.current) return;
      const setItems = section === "posts" ? setPosts : section === "likes" ? setLikes : setSaved;
      setItems(page.items);
      setCursors(prev => ({ ...prev, [section]: String(page.next_cursor ?? "") || null }));
      setLoaded(prev => [...prev, section]);
    }).catch(() => {
      if (active && current === generation.current) setTabError(section);
    });
    return () => { active = false; };
  }, [client, routeActive, session?.userId, profileUserId, canReadProfile, section, loaded, visibilityRevision, retry]);

  useEffect(() => {
    const refresh = (event: Event) => {
      if ((event as CustomEvent<VideoArtworkPublished>).detail.ownerId === profileUserId) {
        restoredTabs.current = restoredTabs.current.filter(tab => tab !== "posts");
        setLoaded(prev => prev.includes("posts") ? prev.filter(tab => tab !== "posts") : prev);
      }
    };
    window.addEventListener(VIDEO_ARTWORK_PUBLISHED, refresh);
    return () => window.removeEventListener(VIDEO_ARTWORK_PUBLISHED, refresh);
  }, [profileUserId]);
  useEffect(()=>{setAvatarError(false);setAvatarUploadError(false);},[profileUserId]);
  useEffect(()=>{if(editing&&ownProfile&&canReadProfile)void getWorkTypes().then(setWorkTypes).catch(()=>setWorkTypes([]));},[editing,ownProfile,canReadProfile]);
  useEffect(()=>{
    const dismissMenus=(event:PointerEvent)=>{
      if(!(event.target instanceof Node))return;
      document.querySelectorAll<HTMLDetailsElement>(".profile-page .artwork-owner-menu[open], .profile-page .profile-avatar-camera[open]").forEach(menu=>{
        if(!menu.contains(event.target as Node))menu.open=false;
      });
    };
    document.addEventListener("pointerdown",dismissMenus,true);
    return()=>document.removeEventListener("pointerdown",dismissMenus,true);
  },[]);
  useLayoutEffect(() => {
    if (!loading && restoreY.current !== null) { window.scrollTo({ top: restoreY.current, behavior: "instant" }); restoreY.current = null; }
  }, [loading]);
  useEffect(() => {
    const id = searchParams.get("edit");
    if (!id || !ownProfile || !session || !canReadProfile || !hasPermission(session.permissions,"works.upload")) return;
    let cancelled = false;
    getWork(id).then(work => {
      if (!cancelled && canEditWork(work, session)) {
        setEditing(work); setEditTitle(work.title); setEditDescription(work.description); setEditTypeIds(work.secondary_type_id ? [work.type_id, work.secondary_type_id] : [work.type_id]);
        setEditLinks(work.links.length ? work.links : [{url:"",label:null}]);
        const next = new URLSearchParams(searchParams); next.delete("edit"); setSearchParams(next,{replace:true});
      }
    }).catch(()=>{ if(!cancelled)setMutationError(t("works.changeFailed")); });
    return () => { cancelled = true; };
  }, [searchParams, ownProfile, session?.userId, session?.permissions, canReadProfile]);
  const avatarSelection = useRef(0);
  useEffect(() => () => { avatarSelection.current++; }, []);
  if(!session)return <Navigate replace to={`/${language}/login`}/>;
  if(!canReadProfile)return <Navigate replace to={`/${language}`}/>;

  function openArtwork(work: Work, page: Section) {
    if (profile) client.setQueryData(["profile-gallery", session!.userId, profileUserId], { loaded, profile, posts, likes, saved, cursors, y: window.scrollY, section } satisfies ProfileSnapshot);
    navigate(artworkPath(language, work.work_id), { state: artworkNavigationState(location, { section: ownProfile ? page : "posts", userId: profileUserId }) });
  }
  async function toggleProfileFollow(){
    if(!profile||profile.is_self||followBusy)return;
    const previous=profile;const next=!profile.is_following;setFollowBusy(profile.user_id);
    setProfile({...profile,is_following:next,follower_count:profile.follower_count+(next?1:-1)});
    try{await setProfileFollow(profile.user_id,next);}catch{setProfile(previous);}finally{setFollowBusy(null);}
  }
  async function toggleAccountFollow(account:ProfileAccount){
    if(account.user_id===session?.userId||followBusy)return;
    const next=!account.is_following;setFollowBusy(account.user_id);
    setAccounts(current=>current.map(item=>item.user_id===account.user_id?{...item,is_following:next}:item));
    try{await setProfileFollow(account.user_id,next);}catch{setAccounts(current=>current.map(item=>item.user_id===account.user_id?account:item));}finally{setFollowBusy(null);}
  }
  async function openConnections(kind:"followers"|"following"){
    setConnectionKind(kind);setConnectionsLoading(true);
    try{const page=await getProfileConnections(profileUserId,kind);setAccounts(page.items);setConnectionsCursor(page.next_cursor);}catch{setAccounts([]);setConnectionsCursor(null);}finally{setConnectionsLoading(false);}
  }
  async function loadMoreConnections(){if(!connectionKind||connectionsCursor===null||connectionsLoadingMore)return;setConnectionsLoadingMore(true);try{const page=await getProfileConnections(profileUserId,connectionKind,connectionsCursor);setAccounts(current=>{const known=new Set(current.map(account=>account.user_id));return [...current,...page.items.filter(account=>!known.has(account.user_id))];});setConnectionsCursor(page.next_cursor);}finally{setConnectionsLoadingMore(false);}}
  async function toggleLike(work:Work){
    const next=!work.liked_by_me;const update=(item:Work)=>item.work_id===work.work_id?{...item,liked_by_me:next,like_count:item.like_count+(next?1:-1)}:item;
    setPosts(current=>current.map(update));setLikes(current=>next?current.map(update):current.filter(item=>item.work_id!==work.work_id));setSaved(current=>current.map(update));
    try{await setWorkLike(work.work_id,next);}catch{setPosts(current=>current.map(item=>item.work_id===work.work_id?work:item));setSaved(current=>current.map(item=>item.work_id===work.work_id?work:item));if(!next)setLikes(current=>[work,...current.filter(item=>item.work_id!==work.work_id)]);}
  }
  async function toggleSave(work:Work){
    if (saveRequests.current.has(work.work_id)) return;
    saveRequests.current.add(work.work_id);
    const next=!work.saved_by_me;
    const apply = (saved: boolean) => {
      const update = (item: Work) => item.work_id === work.work_id ? { ...item, saved_by_me: saved } : item;
      setPosts(current => current.map(update));
      setLikes(current => current.map(update));
      setSaved(current => saved
        ? (current.some(item => item.work_id === work.work_id) ? current.map(update) : [update(work), ...current])
        : current.filter(item => item.work_id !== work.work_id));
    };
    apply(next);
    try { await setWorkSave(work.work_id, next); }
    catch { apply(!next); }
    finally { saveRequests.current.delete(work.work_id); }
  }
  async function loadMore(){
    const currentGeneration=generation.current;
    const cursor = cursors[section];
    if (!cursor || loadingMore) return;
    setLoadingMore(true);
    setPaginationFailed(null);
    try {
      const page = section === "posts" ? await getUserWorks(profileUserId, cursor) :
        section === "likes" ? await getLikedWorks(cursor) : await getSavedWorks(cursor);
      if (currentGeneration !== generation.current) return;
      const setItems = section === "posts" ? setPosts : section === "likes" ? setLikes : setSaved;
      setItems(current => {
        const known = new Set(current.map(work => work.work_id));
        return [...current, ...page.items.filter(work => !known.has(work.work_id))];
      });
      setCursors(current => ({...current, [section]: String(page.next_cursor ?? "") || null}));
    } catch {
      if (currentGeneration === generation.current) setPaginationFailed(section);
    } finally {
      if (currentGeneration === generation.current) setLoadingMore(false);
    }
  }
  function selectSection(next:Section){setPaginationFailed(null);setSearchParams(next==="posts"?{}:{section:next},{replace:true});}
  async function chooseAvatar(file: File | undefined) {
    if (!file) return;
    const selection = ++avatarSelection.current;
    if (isValidProfileAvatarSource(file)) {
      setAvatarError(false);
      setAvatarUploadError(false);
      setAvatarCropFile(file);
      return;
    }
    setAvatarError(false);
    setAvatarUploadError(false);
    try {
      const image = await normalizeUploadImage(file, PROFILE_AVATAR_ACCEPT.split(","), PROFILE_AVATAR_SOURCE_MAX_BYTES);
      if (!isValidProfileAvatarSource(image)) throw new Error("Invalid avatar source");
      if (selection === avatarSelection.current) setAvatarCropFile(image);
    } catch {
      if (selection === avatarSelection.current) setAvatarError(true);
    }
  }
  function closeAvatarCrop(){setAvatarCropFile(null);if(avatarInputRef.current)avatarInputRef.current.value="";}
  async function saveCroppedAvatar(file:File){setAvatarBusy(true);setAvatarUploadError(false);try{const avatar_url=await uploadProfileAvatar(file);setProfile(current=>current?{...current,avatar_url}:current);setAvatarError(false);closeAvatarCrop();}catch{setAvatarUploadError(true);}finally{setAvatarBusy(false);}}
  function removeAvatar() {
    if (!profile?.avatar_url || avatarBusy) return;
    confirmation.request({
      title: t("profile.removePicture"), description: t("profile.removePictureConfirm"), confirmLabel: t("profile.removePicture"),
      danger: true, failure: t("profile.removePictureError"), success: t("confirmation.pictureRemoved"),
      run: async () => {
        await removeProfileAvatar();
        setProfile(current => current ? { ...current, avatar_url: null } : current);
      },
    });
  }
  function beginEdit(work:Work){setEditing(work);setEditTitle(work.title);setEditDescription(work.description);setEditTypeIds(work.secondary_type_id ? [work.type_id, work.secondary_type_id] : [work.type_id]);setEditLinks(work.links.length?work.links:[{url:"",label:null}]);setMutationError("");}
  async function saveEdit(event:React.FormEvent){event.preventDefault();if(!editing||!canEditWork(editing, session)||mutationBusy||!editTypeIds.length)return;if(editTitle.trim().length<3||editTitle.trim().length>60||editDescription.length>1000){setMutationError(t("validation.artworkText"));return;}const linkIssue=validateWorkLinks(editLinks);if(linkIssue){setMutationError(t(linkIssue));return;}setMutationBusy(true);setMutationError("");try{await updateWork(editing.work_id,{typeId:editTypeIds[0],secondaryTypeId:editTypeIds[1]??null,title:editTitle,description:editDescription,links:editLinks});const type=editCategories.find(item=>item.type_id===editTypeIds[0]);const secondary=editCategories.find(item=>item.type_id===editTypeIds[1]);const update=(work:Work):Work=>work.work_id===editing.work_id?{...work,title:editTitle.trim(),description:editDescription.trim(),type_id:editTypeIds[0],secondary_type_id:editTypeIds[1]??null,secondary_type_name_en:secondary?.name_en??null,secondary_type_name_ar:secondary?.name_ar??null,type_name_en:type?.name_en??work.type_name_en,type_name_ar:type?.name_ar??work.type_name_ar,links:editLinks.filter(link=>link.url.trim()).map(link=>({url:link.url.trim(),label:link.label?.trim()||null}))}:work;setPosts(current=>current.map(update));setLikes(current=>current.map(update));setSaved(current=>current.map(update));setEditing(null);}catch(cause){setMutationError(describeActionError(cause,t,t("works.changeFailed")));}finally{setMutationBusy(false);}}
  function removeWork(work: Work) {
    if (mutationBusy) return;
    confirmation.request({
      title: t("works.deletePost"), subject: work.title, description: t("works.deleteConfirm"), confirmLabel: t("works.deletePost"),
      danger: true, failure: t("works.changeFailed"), dismissOnFailure: isExhibitionDeletionBlocked, success: t("confirmation.artworkDeleted"),
      run: async () => {
        await deleteWork(work.work_id);
        const withoutWork = (items: Work[]) => items.filter(item => item.work_id !== work.work_id);
        setPosts(withoutWork); setLikes(withoutWork); setSaved(withoutWork);
      },
    });
  }

  return <main ref={profileSurface} className="profile-page app-page-with-sidebar"><AppSidebar/>
    {loading?<p className="profile-state">{t("profile.loading")}</p>:failed||!profile?<p className="profile-state error-message">{t("profile.loadFailed")}</p>:<>
      <section className="profile-intro"><div className={`profile-avatar ${ownProfile?"editable":""}`}><ProfileAvatar name={profile.full_name} url={profile.avatar_url} language={language} className="" loading="eager"/>{ownProfile&&<><div className="profile-avatar-actions"><button type="button" disabled={avatarBusy} aria-label={t("profile.changePicture")} title={t("profile.changePicture")} onClick={()=>avatarInputRef.current?.click()}><Camera aria-hidden="true" size={22}/><span>{t("profile.changePicture")}</span></button>{profile.avatar_url&&<button className="remove" type="button" disabled={avatarBusy} aria-label={t("profile.removePicture")} title={t("profile.removePicture")} onClick={()=>void removeAvatar()}><Trash2 aria-hidden="true" size={20}/><span>{t("profile.removePicture")}</span></button>}</div><SmoothDetails className="profile-avatar-camera"><summary aria-label={t("profile.changePicture")}><Camera aria-hidden="true" size={19}/></summary><div><button type="button" disabled={avatarBusy} onClick={event=>{event.currentTarget.closest("details")?.removeAttribute("open");avatarInputRef.current?.click();}}><Camera aria-hidden="true" size={17}/>{t("profile.changePicture")}</button>{profile.avatar_url&&<button type="button" disabled={avatarBusy} onClick={event=>{event.currentTarget.closest("details")?.removeAttribute("open");void removeAvatar();}}><Trash2 aria-hidden="true" size={17}/>{t("profile.removePicture")}</button>}</div></SmoothDetails><input ref={avatarInputRef} className="sr-only" type="file" accept={IMAGE_PICKER_ACCEPT} onChange={event=>chooseAvatar(event.target.files?.[0])}/></>}</div><div className="profile-identity"><div className="profile-name-row"><h1>{profile.full_name}</h1></div>{avatarError&&<p className="profile-avatar-error" role="alert">{t("profile.cropSourceError")}</p>}{avatarUploadError&&<p className="profile-avatar-error" role="alert">{t("profile.pictureUploadError")}</p>}<div className="profile-social-stats">
        <button type="button" onClick={()=>openConnections("followers")}><strong>{profile.follower_count}</strong><span>{t("profile.followers")}</span></button>
        <button type="button" onClick={()=>openConnections("following")}><strong>{profile.following_count}</strong><span>{t("profile.following")}</span></button>
        <div><strong>{profile.like_count}</strong><span>{t("profile.totalLikes")}</span></div>
      </div></div>{ownProfile?<button className="profile-logout" type="button" aria-label={t("nav.logout")} onClick={signOut}><LogOut aria-hidden="true" size={18}/><span>{t("nav.logout")}</span></button>:<div className="profile-actions"><button className={`profile-follow-button ${profile.is_following?"following":""}`} disabled={followBusy===profile.user_id} type="button" onClick={toggleProfileFollow}>{t(profile.is_following?"profile.unfollow":"profile.follow")}</button>{hasPermission(session.permissions,"reports.create")&&<button className="profile-report-button" aria-label={t("reports.reportUser")} type="button" onClick={()=>setReportingUser(true)}><Flag aria-hidden="true" size={17}/><span>{t("reports.reportUser")}</span></button>}</div>}</section>
      {ownProfile&&<nav className="profile-tabs" role="tablist" aria-label={t("profile.navigation")} style={{"--profile-tab-index":["posts","saved","likes"].indexOf(section)} as CSSProperties}>
        <button role="tab" type="button" aria-selected={section==="posts"} className={section==="posts"?"active":""} aria-label={t("profile.posts")} title={t("profile.posts")} onClick={()=>selectSection("posts")}><Grid2X2 className="profile-posts-outline" aria-hidden="true" size={28}/><svg className="profile-posts-filled" aria-hidden="true" viewBox="0 0 24 24"><rect x="3" y="3" width="8" height="8" rx="1"/><rect x="13" y="3" width="8" height="8" rx="1"/><rect x="3" y="13" width="8" height="8" rx="1"/><rect x="13" y="13" width="8" height="8" rx="1"/></svg><span>{loaded.includes("posts") ? posts.length : "\u2014"}</span></button>
        <button role="tab" type="button" aria-selected={section==="saved"} className={section==="saved"?"active":""} aria-label={t("profile.saved")} title={t("profile.saved")} onClick={()=>selectSection("saved")}><Bookmark aria-hidden="true" size={28}/><span>{loaded.includes("saved") ? saved.length : "\u2014"}</span></button>
        <button role="tab" type="button" aria-selected={section==="likes"} className={section==="likes"?"active":""} aria-label={t("profile.likes")} title={t("profile.likes")} onClick={()=>selectSection("likes")}><Heart aria-hidden="true" size={28}/><span>{loaded.includes("likes") ? likes.length : "\u2014"}</span></button>
      </nav>}
      <ProfilePager section={section} select={selectSection} enabled={ownProfile}>{(page, loadMedia) => !loaded.includes(page) ?
        (page !== section ? null : tabError === page ?
          <div role="alert">{t("works.loadFailed")} <button type="button" className="pagination-load-more" onClick={() => setRetry(value => value+1)}>{t("feed.retry")}</button></div> :
          <p role="status" className="profile-state">{t("profile.loading")}</p>) :
        <><ArtworkGrid canEdit={work => canEditWork(work, session)} loadMedia={loadMedia} downloadOwnerId={ownProfile && page === "posts" ? session.userId : undefined} canLike={hasPermission(session.permissions,"works.like")} canManage={ownProfile&&page==="posts"&&hasPermission(session.permissions,"works.upload")} canSave={hasPermission(session.permissions,"works.save")} empty={t(page==="posts"?"profile.noPosts":page==="likes"?"profile.noLikes":"profile.noSaved")} language={language} works={page==="posts"?posts:page==="likes"?likes:saved} onSelect={work => openArtwork(work, page)} onEdit={beginEdit} onDelete={work=>void removeWork(work)} onLike={toggleLike} onSave={toggleSave} t={t}/>{mutationError&&<p className="pagination-error" role="alert">{t("works.changeFailed")}</p>}{cursors[page]&&<button className="pagination-load-more" type="button" disabled={loadingMore} onClick={loadMore}>{t(loadingMore?"works.loadingMore":"works.loadMore")}</button>}{paginationFailed===page&&<p className="pagination-error" role="alert">{t("works.loadFailed")}</p>}</>}</ProfilePager>
    </>}
    <AnimatedPresence open={Boolean(connectionKind)}>{connectionKind&&<div className="profile-connections-backdrop" role="presentation" onMouseDown={event=>event.target===event.currentTarget&&setConnectionKind(null)}><section className="profile-connections-dialog" role="dialog" aria-modal="true" aria-labelledby="connections-title"><header><h2 id="connections-title">{t(connectionKind==="followers"?"profile.followers":"profile.following")}</h2><button type="button" aria-label={t("profile.closeConnections")} onClick={()=>setConnectionKind(null)}><X size={20}/></button></header>{connectionsLoading?<p>{t("profile.loadingConnections")}</p>:!accounts.length?<p>{t("profile.noConnections")}</p>:<div className="profile-account-list">{accounts.map(account=><div className="profile-account-row" key={account.user_id}><Link to={`/${language}/profile/${account.user_id}`} onClick={()=>setConnectionKind(null)}><span>{account.full_name.charAt(0).toUpperCase()}</span><strong>{account.full_name}</strong></Link>{account.user_id!==session.userId&&<button type="button" disabled={followBusy===account.user_id} className={account.is_following?"following":""} onClick={()=>toggleAccountFollow(account)}>{t(account.is_following?"profile.unfollow":"profile.follow")}</button>}</div>)}{connectionsCursor!==null&&<button className="pagination-load-more" type="button" disabled={connectionsLoadingMore} onClick={()=>void loadMoreConnections()}>{t(connectionsLoadingMore?"works.loadingMore":"works.loadMore")}</button>}</div>}</section></div>}</AnimatedPresence>
    <AnimatedPresence open={Boolean(avatarCropFile)}>{avatarCropFile&&<ProfileAvatarCropDialog busy={avatarBusy} file={avatarCropFile} onCancel={closeAvatarCrop} onSave={saveCroppedAvatar} t={t}/>}</AnimatedPresence>
    <AnimatedPresence open={Boolean(reportingUser&&profile)}>{reportingUser&&profile&&<ReportDialog targetType="user" targetUserId={profile.user_id} onClose={()=>setReportingUser(false)} t={t}/>}</AnimatedPresence>
    <AnimatedPresence open={Boolean(editing && canEditWork(editing, session))}>{editing&&<div className="work-edit-backdrop" role="presentation" onMouseDown={event=>event.target===event.currentTarget&&!mutationBusy&&setEditing(null)}><form className="work-edit-dialog" role="dialog" aria-modal="true" aria-labelledby="work-edit-title" onSubmit={saveEdit}><header><h2 id="work-edit-title">{t("works.editPost")}</h2><button type="button" aria-label={t("works.closeEdit")} disabled={mutationBusy} onClick={()=>setEditing(null)}><X size={20}/></button></header><ArtworkThumbnail src={editing.image_url} mediaRef={{ workId: editing.work_id }} variants={editing.media?.sizes} sizes="(max-width: 620px) 92vw, 574px" title={editing.title} failureLabel={t("feed.imageFailed")}/><p className="work-edit-image-note">{t("works.imageCannotChange")}</p><label>{t("works.title")}<input required minLength={3} maxLength={60} value={editTitle} onChange={event=>setEditTitle(event.target.value)}/></label><WorkTypePicker types={editCategories} value={editTypeIds} onChange={setEditTypeIds} disabled={mutationBusy}/><label>{t("works.description")}<textarea maxLength={1000} value={editDescription} onChange={event=>setEditDescription(event.target.value)}/></label><fieldset><legend>{t("works.links")}</legend>{editLinks.map((link,index)=><div className="work-edit-link" key={index}><input type="text" maxLength={20} placeholder={t("works.linkLabel")} value={link.label??""} onChange={event=>setEditLinks(items=>items.map((item,itemIndex)=>itemIndex===index?{...item,label:event.target.value}:item))}/><input type="url" placeholder={t("works.linkUrl")} value={link.url} onChange={event=>setEditLinks(items=>items.map((item,itemIndex)=>itemIndex===index?{...item,url:event.target.value}:item))}/><button type="button" aria-label={t("works.removeLink")} onClick={()=>setEditLinks(items=>items.filter((_,itemIndex)=>itemIndex!==index))}><X size={17}/></button></div>)}{editLinks.length>=MAX_WEB_WORK_LINKS&&<small role="status">{t("works.linkLimit")}</small>}{editLinks.length<MAX_WEB_WORK_LINKS&&<button className="work-edit-add-link" type="button" onClick={()=>setEditLinks(items=>[...items,{url:"",label:null}])}>{t("works.addLink")}</button>}</fieldset>{mutationError&&<p className="error-message" role="alert">{mutationError}</p>}<button className="work-edit-save" type="submit" disabled={mutationBusy||!editTitle.trim()||!editTypeIds.length}>{t(mutationBusy?"works.savingChanges":"works.saveChanges")}</button></form></div>}</AnimatedPresence>
    {confirmation.dialog}
  </main>;
}

import { useEngagement } from "../feed/EngagementProvider";
import { askGuest } from "../auth/GuestSignInDialog";
import { useInfiniteQuery } from "@tanstack/react-query";
import { WorkTypeLabel } from "../works/WorkTypeLabel";
import { withInteractionFeedback } from "../layout/interactionFeedback";
import { LoadError } from "../layout/LoadError";
import { showActionSuccess } from "../layout/ActionSuccessFeedback";
import { IMAGE_PICKER_ACCEPT, normalizeUploadImage } from "../../lib/normalizeUploadImage";
import { describeActionError, isExhibitionDeletionBlocked } from "../../api/describeActionError";
import { WorkEditDialog } from "../works/WorkEditDialog";
import { useConfirmAction } from "../layout/useConfirmAction";
import { OriginalDownloadAction } from "../works/OriginalDownloadAction";
import { VideoCardPreview } from "../works/VideoCardPreview";
import { VIDEO_ARTWORK_PUBLISHED, type VideoArtworkPublished } from "../works/VideoUploadProvider";
import { useRouteActivity } from "../../app/RouteActivity";
import { useWheelGlide } from "../layout/useWheelGlide";
import { ArtworkThumbnail } from "../works/ArtworkThumbnail";
import { ProfileAvatar } from "./ProfileAvatar";
import { mobileAvatarKey } from "./mobileAvatarKey";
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
import { MobileProfilePostMenu } from "./MobileProfilePostMenu";
import { useMobileViewport } from "../../lib/useMobileViewport";
import { AnimatedPresence } from "../layout/AnimatedPresence";
import { CardMedia } from "../feed/CardMedia";
import { useQueryClient } from "@tanstack/react-query";
import { artworkNavigationState, artworkPath } from "../works/artworkNavigation";
import { AppSidebar } from "../navigation/AppSidebar";
import { ReportDialog } from "../reports/ReportDialog";
import {
  deleteWork, getWork, getLikedWorks, getSavedWorks, getUserWorks, setWorkLike,
  setWorkSave, type FeedWork, type Work, type WorkPage,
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

function setPixel(element: HTMLElement, name: string, value: number) {
  const next = value + "px";
  if (element.style.getPropertyValue(name) !== next) element.style.setProperty(name, next);
}

function packProfileCards(grid: HTMLDivElement, cards: HTMLElement[]) {
  const style = getComputedStyle(grid);
  const tracks = style.gridTemplateColumns.split(" ").filter(track => track.endsWith("px"));
  if (tracks.length < 2 || !grid.clientWidth) {
    grid.removeAttribute("data-packed");
    return;
  }

  const width = parseFloat(tracks[0]);
  const gap = parseFloat(style.columnGap) || 0;
  setPixel(grid, "--profile-card-width", width);
  if (!grid.hasAttribute("data-packed")) grid.setAttribute("data-packed", "");

  // Measure the real card at its column width, including media without stored dimensions.
  const cardHeights = cards.map(card => card.getBoundingClientRect().height);
  // Keep the API order (newest first). Start each card at the earliest open position.
  const heights = tracks.map(() => 0);
  cards.forEach((card, index) => {
    const column = heights.indexOf(Math.min(...heights));
    setPixel(card, "--profile-card-inline-start", column * (width + gap));
    setPixel(card, "--profile-card-top", heights[column]);
    heights[column] += cardHeights[index] + gap;
  });
  setPixel(grid, "--profile-masonry-height", Math.max(0, Math.max(...heights) - gap));
}

function ArtworkGrid({ canEdit, canLike, canManage, canSave, downloadOwnerId, empty, language, loadMedia, onDelete, onEdit, onLike, onSave, onSelect, t, works }: {
  canEdit:(work:Work)=>boolean; canLike:boolean; canManage:boolean; canSave:boolean; empty:string; language:string;
  downloadOwnerId?: string;
  loadMedia: boolean;
  onDelete:(work:Work)=>void; onEdit:(work:Work)=>void;
  onLike:(work:Work)=>void; onSave:(work:Work)=>void; onSelect:(work:Work)=>void;
  t:(key:TranslationKey)=>string; works:FeedWork[];
}) {
  const mobile = useMobileViewport();
  const tracker = useEngagement();
  const grid = useRef<HTMLDivElement>(null);
  const [layout, setLayout] = useState<{ width: number; first: Set<number>; visible: Set<number> }>();
  const [released, setReleased] = useState(false);
  useLayoutEffect(() => {
    const element = grid.current;
    if (!element || !loadMedia || !works.length) return;
    // Measure actual positions so the visible cards receive media priority.
    const measure = () => {
      if (!element.isConnected || !element.childElementCount) return;
      const cards = Array.from(element.children) as HTMLElement[];
      packProfileCards(element, cards);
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
    // Keep the initial pre-paint layout. Coalesce later card and container changes.
    let frame: number | undefined;
    const observer = new ResizeObserver(() => {
      if (frame !== undefined) return;
      frame = requestAnimationFrame(() => {
        frame = undefined;
        measure();
      });
    });
    observer.observe(element);
    Array.from(element.children).forEach(card => observer.observe(card));
    return () => {
      observer.disconnect();
      if (frame !== undefined) cancelAnimationFrame(frame);
    };
  }, [loadMedia, mobile, works]);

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

    const editable = canEdit(work);
    const postActions = (dismiss?: () => void) => <>
      {canDownload && <OriginalDownloadAction workId={work.work_id} t={t}/>}
      {editable && <button type="button" onClick={() => { dismiss?.(); onEdit(work); }}><Pencil size={16}/>{t("works.editPost")}</button>}
      {canManage && <button className="danger" type="button" onClick={() => { dismiss?.(); onDelete(work); }}><Trash2 size={16}/>{t("works.deletePost")}</button>}
    </>;
    return <article className={`artwork-card ${canManage || canDownload || editable ? "artwork-card-manageable" : ""}`} key={work.work_id}><CardMedia>
      <Link ref={node => { if(node && loadMedia) return tracker?.card(node, work.work_id, work.owner_user_id); }} className="artwork-image-button" to={artworkPath(language, work.work_id)} aria-label={`${t("works.viewDetails")}: ${work.title}`} onClick={event=>{if(event.button===0&&!event.metaKey&&!event.ctrlKey&&!event.shiftKey&&!event.altKey){event.preventDefault();onSelect(work);}}}>
        <ArtworkThumbnail className="artwork-image" mediaRef={{ workId: work.work_id }} src={work.image_url} title={work.title}
          failureLabel={t("feed.imageFailed")} retryLabel={t("media.retryImage")} enabled={loadMedia && (released || !!layout?.visible.has(index) || !aspectRatio)}
          fetchPriority={layout?.visible.has(index) ? "high" : "auto"} variants={work.media?.sizes}
          sizes={layout ? Math.ceil(layout.width) + "px" : "(max-width: 650px) 46vw, 260px"}
          loading={layout?.first.has(index) ? "eager" : "lazy"}
          width={width} height={height} style={aspectRatio ? { aspectRatio } : undefined} />
        {loadMedia && released && work.video_url && <VideoCardPreview mediaRef={{ workId: work.work_id }} key={work.video_url} url={work.video_url} durationMs={work.video_duration_ms} />}
      </Link>
      <span className={`artwork-type-tag artwork-card-type-tag artwork-type-tag--${workTypeTone(work)}`}><WorkTypeLabel nameEn={work.type_name_en} label={language === "ar" ? work.type_name_ar : work.type_name_en} /></span>
      <button className={`artwork-pin-like ${work.liked_by_me?"liked":""}`} disabled={!canLike} aria-label={likeCountLabel(work.like_count,t)} type="button" onClick={()=>onLike(work)}><Heart size={18} fill={work.liked_by_me?"currentColor":"none"}/><span>{work.like_count}</span></button>
      {canSave&&<button className={`artwork-pin-save ${work.saved_by_me?"saved":""}`} aria-label={t(work.saved_by_me?"home.unsaveWork":"home.saveWork")} type="button" onClick={()=>onSave(work)}><Bookmark size={21} fill={work.saved_by_me?"currentColor":"none"}/></button>}
    </CardMedia>
      {(canManage || canDownload || editable) && (mobile
        ? <MobileProfilePostMenu label={t("works.managePost")}>{postActions}</MobileProfilePostMenu>
        : <SmoothDetails className="artwork-owner-menu">
          <summary aria-label={t("works.managePost")} title={t("works.managePost")}><MoreHorizontal size={19}/></summary>
          <div>{postActions()}</div>
        </SmoothDetails>)}
    </article>;
  })}</div>;
}

const emptyTabs: Section[] = [];
type ProfileSnapshot = { loaded: Section[]; profile: PublicProfile; posts: Work[]; likes: Work[]; saved: Work[]; cursors: PageCursors; section: Section };
export function ProfilePage() {
  const { session } = useAuth();
  const { userId } = useParams();
  return !session && userId ? <GuestArtist key={userId} id={userId}/> : <MemberProfilePage/>;
}

// The profile header and social graph require authentication. Guest identity
// comes from the same public works as the gallery, or a public search result.
function GuestArtist({ id }: { id: string }) {
  const { language, t } = useI18n();
  const navigate = useNavigate();
  const location = useLocation();
  const active = useRouteActivity();
  const surface = useRef<HTMLElement>(null);
  useWheelGlide(surface, { enabled: active });
  const artist = location.state?.artist;
  const hint = artist?.id === id && typeof artist.name === "string" ? artist : undefined;
  const query = useInfiniteQuery({
    queryKey: ["guest-artist-works", id],
    enabled: active,
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam }) => getUserWorks(id, pageParam),
    getNextPageParam: page => page.next_cursor ? String(page.next_cursor) : undefined,
    retry: false,
  });
  const works = query.data?.pages.flatMap(page => page.items) ?? [];
  const first = works[0];
  const name = first?.artist_name ?? hint?.name;
  const avatar = first?.artist_avatar_url;
  const open = (work: Work) => navigate(artworkPath(language, work.work_id), {
    state: artworkNavigationState(location, { section: "posts", userId: id }),
  });

  return <main ref={surface} className="profile-page app-page-with-sidebar"><AppSidebar/>
    {query.isPending ? <p className="profile-state" role="status">{t("profile.loading")}</p>
      : query.isError && !first ? <LoadError message={t("profile.loadFailed")} retry={() => void query.refetch()}/>
      : <>
        {name && <section className="profile-intro">
          <div className="profile-avatar"><ProfileAvatar name={name} url={avatar ?? null} language={language} className="" loading="eager"/></div>
          <div className="profile-identity"><div className="profile-name-row"><h1 data-user-text="" dir="auto">{name}</h1></div></div>
          <div className="profile-actions guest-artist-actions">
            <button type="button" className="profile-follow-button" onClick={() => askGuest("follow")}>{t("profile.follow")}</button>
            <button type="button" className="profile-report-button" aria-label={t("reports.reportUser")} onClick={() => askGuest("reportUser")}>
              <Flag aria-hidden="true" size={17}/><span>{t("reports.reportUser")}</span>
            </button>
          </div>
        </section>}
        <div className="profile-sections">
          <ArtworkGrid works={works} canEdit={() => false} canLike canManage={false} canSave loadMedia
            empty={t("profile.noArtistPosts")} language={language} t={t} onSelect={open}
            onDelete={() => {}} onEdit={() => {}} onLike={() => askGuest("like")} onSave={() => askGuest("save")}/>
          {query.isFetchNextPageError
            ? <LoadError message={t("works.loadFailed")} retry={() => void query.fetchNextPage()}/>
            : query.hasNextPage && <button type="button" className="pagination-load-more" disabled={query.isFetching}
              onClick={() => void query.fetchNextPage()}>{t(query.isFetchingNextPage ? "works.loadingMore" : "works.loadMore")}</button>}
        </div>
      </>}
  </main>;
}

function MemberProfilePage() {
  const client = useQueryClient(); const navigate = useNavigate(); const location = useLocation();
  const mobile = useMobileViewport();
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
  const [headerRetry, setHeaderRetry] = useState(0);
  const [connectionsFailed, setConnectionsFailed] = useState(false);
  const [retry, setRetry] = useState(0);
  const generation = useRef(0);
  const restoredTabs = useRef<Section[]>(emptyTabs);
  const likeRequests = useRef(new Set<string>());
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
  const [editing,setEditing]=useState<FeedWork|null>(null);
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
  }, [routeActive, profileUserId, session?.userId, client, canReadProfile, visibilityRevision, headerRetry]);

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
        if (ownProfile && routeActive && canReadProfile) {
          const current = generation.current;
          void getPublicProfile(profileUserId, profileUserId).then(({ section_counts }) => {
            if (current === generation.current && section_counts) {
              setProfile(prev => prev?.is_self ? { ...prev, section_counts } : prev);
            }
          }).catch(() => { /* Keep the last known totals until the next profile load. */ });
        }
        restoredTabs.current = restoredTabs.current.filter(tab => tab !== "posts");
        setLoaded(prev => prev.includes("posts") ? prev.filter(tab => tab !== "posts") : prev);
      }
    };
    window.addEventListener(VIDEO_ARTWORK_PUBLISHED, refresh);
    return () => window.removeEventListener(VIDEO_ARTWORK_PUBLISHED, refresh);
  }, [profileUserId, ownProfile, routeActive, canReadProfile]);
  useEffect(()=>{setAvatarError(false);setAvatarUploadError(false);},[profileUserId]);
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
  useEffect(() => {
    const id = searchParams.get("edit");
    if (!id || !ownProfile || !session || !canReadProfile || !(hasPermission(session.permissions,"works.edit_own") || hasPermission(session.permissions,"exhibition_works.edit"))) return;
    let cancelled = false;
    getWork(id).then(work => {
      if (!cancelled && canEditWork(work, session)) {
        setEditing(work);
        const next = new URLSearchParams(searchParams); next.delete("edit"); setSearchParams(next,{replace:true});
      }
    }).catch(()=>{ if(!cancelled)setMutationError(t("works.changeFailed")); });
    return () => { cancelled = true; };
  }, [searchParams, ownProfile, session?.userId, session?.permissions, canReadProfile]);
  const avatarSelection = useRef(0);
  useEffect(() => () => { avatarSelection.current++; }, []);
  const mobileEditId = location.state?.profilePostEditor;
  const editorEntry = useRef<string | null>(null);
  useLayoutEffect(() => {
    editorEntry.current = mobileEditId ? location.key : null;
    return () => { editorEntry.current = null; };
  }, [location.key, mobileEditId]);

  if(!session)return <Navigate replace to={`/${language}/login`}/>;
  if(!canReadProfile)return <Navigate replace to={`/${language}`}/>;

  function openArtwork(work: Work, page: Section) {
    if (profile) client.setQueryData(["profile-gallery", session!.userId, profileUserId], { loaded, profile, posts, likes, saved, cursors, section } satisfies ProfileSnapshot);
    navigate(artworkPath(language, work.work_id), { state: artworkNavigationState(location, { section: ownProfile ? page : "posts", userId: profileUserId }) });
  }
  async function toggleProfileFollow(){
    if(!profile||profile.is_self||followBusy)return;
    const previous=profile;const next=!profile.is_following;setFollowBusy(profile.user_id);
    setProfile({...profile,is_following:next,follower_count:profile.follower_count+(next?1:-1)});
    try{await withInteractionFeedback(t, "follow", next, setProfileFollow(profile.user_id,next));}catch{setProfile(previous);}finally{setFollowBusy(null);}
  }
  async function toggleAccountFollow(account:ProfileAccount){
    if(account.user_id===session?.userId||followBusy)return;
    const next=!account.is_following;setFollowBusy(account.user_id);
    setAccounts(current=>current.map(item=>item.user_id===account.user_id?{...item,is_following:next}:item));
    try{await withInteractionFeedback(t, "follow", next, setProfileFollow(account.user_id,next));}catch{setAccounts(current=>current.map(item=>item.user_id===account.user_id?account:item));}finally{setFollowBusy(null);}
  }
  async function openConnections(kind:"followers"|"following"){
    setConnectionKind(kind);setConnectionsLoading(true);setConnectionsFailed(false);
    try{const page=await getProfileConnections(profileUserId,kind);setAccounts(page.items);setConnectionsCursor(page.next_cursor);}catch{setConnectionsFailed(true);setAccounts([]);setConnectionsCursor(null);}finally{setConnectionsLoading(false);}
  }
  async function loadMoreConnections(){if(!connectionKind||connectionsCursor===null||connectionsLoadingMore)return;setConnectionsLoadingMore(true);setConnectionsFailed(false);try{const page=await getProfileConnections(profileUserId,connectionKind,connectionsCursor);setAccounts(current=>{const known=new Set(current.map(account=>account.user_id));return [...current,...page.items.filter(account=>!known.has(account.user_id))];});setConnectionsCursor(page.next_cursor);}catch{setConnectionsFailed(true);}finally{setConnectionsLoadingMore(false);}}
  function adjustCounts(delta: Partial<Record<Section, number>>) {
    if (!ownProfile) return;
    setProfile(current => {
      const counts = current?.section_counts;
      if (!current?.is_self || current.user_id !== profileUserId || !counts) return current;
      return { ...current, section_counts: {
        posts: Math.max(0, counts.posts + (delta.posts ?? 0)),
        saved: Math.max(0, counts.saved + (delta.saved ?? 0)),
        likes: Math.max(0, counts.likes + (delta.likes ?? 0)),
      }};
    });
  }
  async function toggleLike(work:Work){
    if (likeRequests.current.has(work.work_id)) return;
    likeRequests.current.add(work.work_id);
    const next=!work.liked_by_me;const update=(item:Work)=>item.work_id===work.work_id?{...item,liked_by_me:next,like_count:item.like_count+(next?1:-1)}:item;
    setPosts(current=>current.map(update));setLikes(current=>next?current.map(update):current.filter(item=>item.work_id!==work.work_id));setSaved(current=>current.map(update));
    try {
      await withInteractionFeedback(t, "like", next, setWorkLike(work.work_id, next));
      adjustCounts({ likes: next ? 1 : -1 });
      if (next && loaded.includes("likes")) {
        setLikes(current => current.some(item => item.work_id === work.work_id) ? current : [update(work), ...current]);
      }
    } catch {setPosts(current=>current.map(item=>item.work_id===work.work_id?work:item));setSaved(current=>current.map(item=>item.work_id===work.work_id?work:item));if(!next)setLikes(current=>[work,...current.filter(item=>item.work_id!==work.work_id)]);}
    finally { likeRequests.current.delete(work.work_id); }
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
    try {
      await withInteractionFeedback(t, "save", next, setWorkSave(work.work_id, next));
      adjustCounts({ saved: next ? 1 : -1 });
    }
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
  async function saveCroppedAvatar(file:File){setAvatarBusy(true);setAvatarUploadError(false);try{const avatar_url=await uploadProfileAvatar(file);const key=mobileAvatarKey(profileUserId);await client.cancelQueries({queryKey:key});client.setQueryData(key,avatar_url);setProfile(current=>current?{...current,avatar_url}:current);setAvatarError(false);closeAvatarCrop();showActionSuccess(t("feedback.avatar"));}catch{setAvatarUploadError(true);}finally{setAvatarBusy(false);}}
  function removeAvatar() {
    if (!profile?.avatar_url || avatarBusy) return;
    confirmation.request({
      title: t("profile.removePicture"), description: t("profile.removePictureConfirm"), confirmLabel: t("profile.removePicture"),
      danger: true, failure: t("profile.removePictureError"), success: t("confirmation.pictureRemoved"),
      run: async () => {
        await removeProfileAvatar();
        const key = mobileAvatarKey(profileUserId);
        await client.cancelQueries({ queryKey: key });
        client.setQueryData(key, null);
        setProfile(current => current ? { ...current, avatar_url: null } : current);
      },
    });
  }
  const mobileEditing = posts.find(work => work.work_id === mobileEditId && canEditWork(work, session));
  function beginEdit(work: Work) {
    if (mobile) {
      navigate({ pathname: location.pathname, search: location.search, hash: location.hash }, {
        state: { profilePostEditor: work.work_id },
      });
    } else setEditing(work);
    setMutationError("");
  }
  function savedEdit(updated: FeedWork) {
    const update = (work: FeedWork) => work.work_id === updated.work_id ? updated : work;
    setPosts(current => current.map(update));
    setLikes(current => current.map(update));
    setSaved(current => current.map(update));
  }
  function removeWork(work: Work) {
    if (mutationBusy) return;
    confirmation.request({
      title: t("works.deletePost"), subject: work.title, description: t("works.deleteConfirm"), confirmLabel: t("works.deletePost"),
      danger: true, failure: t("works.changeFailed"), dismissOnFailure: isExhibitionDeletionBlocked, success: t("confirmation.artworkDeleted"),
      run: async () => {
        await deleteWork(work.work_id);
        adjustCounts({ posts: -1, saved: work.saved_by_me ? -1 : 0, likes: work.liked_by_me ? -1 : 0 });
        const withoutWork = (items: Work[]) => items.filter(item => item.work_id !== work.work_id);
        setPosts(withoutWork); setLikes(withoutWork); setSaved(withoutWork);
      },
    });
  }

  return <main ref={profileSurface} className="profile-page app-page-with-sidebar"><AppSidebar/>
    {loading?<p className="profile-state">{t("profile.loading")}</p>:failed||!profile?<LoadError message={t("profile.loadFailed")} retry={()=>setHeaderRetry(value=>value+1)}/>:<>
      <section className="profile-intro"><div className={`profile-avatar ${ownProfile?"editable":""}`}><ProfileAvatar name={profile.full_name} url={profile.avatar_url} language={language} className="" loading="eager"/>{ownProfile&&<><div className="profile-avatar-actions"><button type="button" disabled={avatarBusy} aria-label={t("profile.changePicture")} title={t("profile.changePicture")} onClick={()=>avatarInputRef.current?.click()}><Camera aria-hidden="true" size={22}/><span>{t("profile.changePicture")}</span></button>{profile.avatar_url&&<button className="remove" type="button" disabled={avatarBusy} aria-label={t("profile.removePicture")} title={t("profile.removePicture")} onClick={()=>void removeAvatar()}><Trash2 aria-hidden="true" size={20}/><span>{t("profile.removePicture")}</span></button>}</div><SmoothDetails className="profile-avatar-camera"><summary aria-label={t("profile.changePicture")}><Camera aria-hidden="true" size={19}/></summary><div><button type="button" disabled={avatarBusy} onClick={event=>{event.currentTarget.closest("details")?.removeAttribute("open");avatarInputRef.current?.click();}}><Camera aria-hidden="true" size={17}/>{t("profile.changePicture")}</button>{profile.avatar_url&&<button type="button" disabled={avatarBusy} onClick={event=>{event.currentTarget.closest("details")?.removeAttribute("open");void removeAvatar();}}><Trash2 aria-hidden="true" size={17}/>{t("profile.removePicture")}</button>}</div></SmoothDetails><input ref={avatarInputRef} className="sr-only" type="file" accept={IMAGE_PICKER_ACCEPT} onChange={event=>chooseAvatar(event.target.files?.[0])}/></>}</div><div className="profile-identity"><div className="profile-name-row"><h1 dir="auto" data-user-text="">{profile.full_name}</h1></div>{avatarError&&<p className="profile-avatar-error" role="alert">{t("profile.cropSourceError")}</p>}{avatarUploadError&&<p className="profile-avatar-error" role="alert">{t("profile.pictureUploadError")}</p>}<div className="profile-social-stats">
        <button type="button" onClick={()=>openConnections("followers")}><strong>{profile.follower_count}</strong><span>{t("profile.followers")}</span></button>
        <button type="button" onClick={()=>openConnections("following")}><strong>{profile.following_count}</strong><span>{t("profile.following")}</span></button>
        <div><strong>{profile.like_count}</strong><span>{t("profile.totalLikes")}</span></div>
      </div></div>{ownProfile?<button className="profile-logout" type="button" aria-label={t("nav.logout")} onClick={signOut}><LogOut aria-hidden="true" size={18}/><span>{t("nav.logout")}</span></button>:<div className="profile-actions profile-visitor-actions"><button className={`profile-follow-button ${profile.is_following?"following":""}`} disabled={followBusy===profile.user_id} type="button" onClick={toggleProfileFollow}>{t(profile.is_following?"profile.unfollow":"profile.follow")}</button>{hasPermission(session.permissions,"reports.create")&&<button className="profile-report-button" aria-label={t("reports.reportUser")} type="button" onClick={()=>setReportingUser(true)}><Flag aria-hidden="true" size={17}/><span>{t("reports.reportUser")}</span></button>}</div>}</section>
      {ownProfile&&<nav className="profile-tabs" role="tablist" aria-label={t("profile.navigation")} style={{"--profile-tab-index":["posts","saved","likes"].indexOf(section)} as CSSProperties}>
        <button role="tab" type="button" aria-selected={section==="posts"} className={section==="posts"?"active":""} aria-label={t("profile.posts")} title={t("profile.posts")} onClick={()=>selectSection("posts")}><Grid2X2 className="profile-posts-outline" aria-hidden="true" size={28}/><svg className="profile-posts-filled" aria-hidden="true" viewBox="0 0 24 24"><rect x="3" y="3" width="8" height="8" rx="1"/><rect x="13" y="3" width="8" height="8" rx="1"/><rect x="3" y="13" width="8" height="8" rx="1"/><rect x="13" y="13" width="8" height="8" rx="1"/></svg><span>{profile.section_counts?.posts ?? (loaded.includes("posts") ? posts.length : "\u2014")}</span></button>
        <button role="tab" type="button" aria-selected={section==="saved"} className={section==="saved"?"active":""} aria-label={t("profile.saved")} title={t("profile.saved")} onClick={()=>selectSection("saved")}><Bookmark aria-hidden="true" size={28}/><span>{profile.section_counts?.saved ?? (loaded.includes("saved") ? saved.length : "\u2014")}</span></button>
        <button role="tab" type="button" aria-selected={section==="likes"} className={section==="likes"?"active":""} aria-label={t("profile.likes")} title={t("profile.likes")} onClick={()=>selectSection("likes")}><Heart aria-hidden="true" size={28}/><span>{profile.section_counts?.likes ?? (loaded.includes("likes") ? likes.length : "\u2014")}</span></button>
      </nav>}
      <ProfilePager section={section} select={selectSection} enabled={ownProfile}>{(page, loadMedia) => !loaded.includes(page) ?
        (page !== section ? null : tabError === page ?
          <LoadError message={t("works.loadFailed")} retry={() => setRetry(value => value+1)}/> :
          <p role="status" className="profile-state">{t("profile.loading")}</p>) :
        <><ArtworkGrid canEdit={work => page === "posts" && work.owner_user_id === profileUserId && canEditWork(work, session)} loadMedia={loadMedia} downloadOwnerId={ownProfile && page === "posts" ? session.userId : undefined} canLike={hasPermission(session.permissions,"works.like")} canManage={ownProfile&&page==="posts"&&hasPermission(session.permissions,"works.delete_own")} canSave={hasPermission(session.permissions,"works.save")} empty={t(page==="posts"?(ownProfile?"profile.noPosts":"profile.noArtistPosts"):page==="likes"?"profile.noLikes":"profile.noSaved")} language={language} works={page==="posts"?posts:page==="likes"?likes:saved} onSelect={work => openArtwork(work, page)} onEdit={beginEdit} onDelete={work=>void removeWork(work)} onLike={toggleLike} onSave={toggleSave} t={t}/>{mutationError&&<p className="pagination-error" role="alert">{t("works.changeFailed")}</p>}{cursors[page]&&paginationFailed!==page&&<button className="pagination-load-more" type="button" disabled={loadingMore} onClick={loadMore}>{t(loadingMore?"works.loadingMore":"works.loadMore")}</button>}{paginationFailed===page&&<LoadError message={t("works.loadFailed")} busy={loadingMore} retry={()=>void loadMore()}/>}</>}</ProfilePager>
    </>}
    <AnimatedPresence open={Boolean(connectionKind)}>{connectionKind&&<div className="profile-connections-backdrop" role="presentation" onMouseDown={event=>event.target===event.currentTarget&&setConnectionKind(null)}><section className="profile-connections-dialog" role="dialog" aria-modal="true" aria-labelledby="connections-title"><header><h2 id="connections-title">{t(connectionKind==="followers"?"profile.followers":"profile.following")}</h2><button type="button" aria-label={t("profile.closeConnections")} onClick={()=>setConnectionKind(null)}><X size={20}/></button></header>{connectionsLoading?<p>{t("profile.loadingConnections")}</p>:connectionsFailed&&!accounts.length?<LoadError message={t("feedback.connections")} retry={()=>void openConnections(connectionKind)}/>:!accounts.length?<p>{t("profile.noConnections")}</p>:<div className="profile-account-list">{accounts.map(account=><div className="profile-account-row" key={account.user_id}><Link to={`/${language}/profile/${account.user_id}`} onClick={()=>setConnectionKind(null)}><span dir="auto">{account.full_name.charAt(0).toUpperCase()}</span><strong dir="auto">{account.full_name}</strong></Link>{account.user_id!==session.userId&&<button type="button" disabled={followBusy===account.user_id} className={account.is_following?"following":""} onClick={()=>toggleAccountFollow(account)}>{t(account.is_following?"profile.unfollow":"profile.follow")}</button>}</div>)}{connectionsFailed&&<LoadError message={t("feedback.connections")} retry={()=>void loadMoreConnections()}/>}{connectionsCursor!==null&&!connectionsFailed&&<button className="pagination-load-more" type="button" disabled={connectionsLoadingMore} onClick={()=>void loadMoreConnections()}>{t(connectionsLoadingMore?"works.loadingMore":"works.loadMore")}</button>}</div>}</section></div>}</AnimatedPresence>
    <AnimatedPresence open={Boolean(avatarCropFile)}>{avatarCropFile&&<ProfileAvatarCropDialog busy={avatarBusy} file={avatarCropFile} onCancel={closeAvatarCrop} onSave={saveCroppedAvatar} t={t}/>}</AnimatedPresence>
    <AnimatedPresence open={Boolean(reportingUser&&profile)}>{reportingUser&&profile&&<ReportDialog targetType="user" targetUserId={profile.user_id} onClose={()=>setReportingUser(false)} t={t}/>}</AnimatedPresence>
    {mobileEditing && <WorkEditDialog key={location.key} editing={mobileEditing} onSaved={savedEdit}
      onClose={() => { if (editorEntry.current === location.key) navigate(-1); }}/>}
    {editing && <WorkEditDialog key={editing.work_id} editing={editing} onSaved={savedEdit} onClose={() => setEditing(null)}/>}
    {confirmation.dialog}
  </main>;
}

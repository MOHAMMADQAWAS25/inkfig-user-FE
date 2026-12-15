import { WorkTypeLabel } from "../works/WorkTypeLabel";
import { withInteractionFeedback } from "../layout/interactionFeedback";
import { LayoutGrid, LogIn, LogOut, UserRound } from "lucide-react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { useScrollHeader } from "./useScrollHeader";
import { prepareHomeFeedScroll, scrollToHomeFeed } from "./homeFeedScroll";
import { useWheelGlide } from "../layout/useWheelGlide";
import { HomeTypographyHero } from "./HomeTypographyHero";
import { GallerySearch, artworkQuery } from "./GallerySearch";
import { FirstLoginBackupPrompt } from "./FirstLoginBackupPrompt";
import { workCategories } from "../works/workCategories";
import { useAuth } from "../auth/AuthContext";
import { useI18n } from "../../i18n/I18nProvider";
import { getWorkTypes, setWorkLike, setWorkSave } from "../works/worksApi";
import type { Work } from "../works/worksApi";
import { feedViewer, useInfiniteFeed } from "../feed/useInfiniteFeed";
import { Feed } from "../feed/Feed";
import { PostCard } from "../feed/PostCard";
import type { FeedWork } from "../works/worksApi";
import { artworkNavigationState, artworkPath } from "../works/artworkNavigation";
import { hasPermission } from "../../lib/permissions";
import { AppSidebar } from "../navigation/AppSidebar";
import { LanguageToggle } from "../../i18n/LanguageToggle";
import { ThemeToggle } from "../../theme/ThemeToggle";
import { ProfileAvatar } from "../profile/ProfileAvatar";
import { getPublicProfile } from "../profile/profileApi";
import { SmoothDetails } from "../layout/SmoothDetails";


export function HomePage() {
  useScrollHeader();
  const { session, signOut } = useAuth();
  const { language, t } = useI18n();
  const { data: availableTypes } = useQuery({ queryKey: ["work-types"], queryFn: getWorkTypes, staleTime: 300_000 });
  const location = useLocation();
  const navigate = useNavigate();

  const [searchParams,setSearchParams]=useSearchParams();
  const activeCategory = searchParams.get("category") ?? "all";
  const selectedType = availableTypes?.find(type => activeCategory === type.type_id || activeCategory === type.code);
  const activeGroup = activeCategory.startsWith("group:") ? activeCategory.slice(6) : selectedType?.group?.group_id;
  const groups = [...new Map((availableTypes ?? []).flatMap(type =>
    type.group ? [[type.group.group_id, type.group] as const] : [],
  )).values()];
  const artistId = searchParams.get("artist");
  const submittedAccount = artistId ? { full_name: searchParams.get("artistName") ?? "" } : null;
  const normalizedArtworkSearch = artworkQuery(searchParams.get("q") ?? "", submittedAccount);
  const [searchActive, setSearchActive] = useState(false);
  const wasSearching = useRef(false);
  const hasSubmittedSearch = Boolean(artistId || searchParams.get("q")?.trim());
  useLayoutEffect(() => {
    if (searchActive && !wasSearching.current && !hasSubmittedSearch) {
      scrollToHomeFeed();
    }
    wasSearching.current = searchActive;
  }, [searchActive, hasSubmittedSearch]);
  const profileMenuRef = useRef<HTMLDetailsElement>(null);
  const galleryFeedRef = useRef<HTMLElement>(null);
  const interactionRequests = useRef(new Set<string>());
  const [profileAvatar, setProfileAvatar] = useState<string | null>(null);
  useWheelGlide(galleryFeedRef, { enabled: !artistId && normalizedArtworkSearch.length < 3 });
  const feed = useInfiniteFeed({
    category: activeCategory === "all" ? undefined : activeCategory,
    search: normalizedArtworkSearch.length >= 3 && normalizedArtworkSearch.length <= 60 ? normalizedArtworkSearch : undefined,
    ownerId: artistId ?? undefined,
    viewer: feedViewer(session),
  });
  const { items: works, setItems: setWorks } = feed;
  function selectCategory(category:string){
    prepareHomeFeedScroll();
    const next=new URLSearchParams(searchParams);
    if(category==="all")next.delete("category");else next.set("category",category);
    setSearchParams(next, { state: { scrollToFeed: true } });
  }
  useEffect(()=>{function closeProfileMenu(event:PointerEvent){const menu=profileMenuRef.current;if(menu?.open&&event.target instanceof Node&&!menu.contains(event.target))menu.removeAttribute("open");}document.addEventListener("pointerdown",closeProfileMenu);return()=>document.removeEventListener("pointerdown",closeProfileMenu);},[]);
  useEffect(()=>{let active=true;if(!session){setProfileAvatar(null);return;}getPublicProfile(session.userId, session.userId).then(profile=>{if(active)setProfileAvatar(profile.avatar_url)}).catch(()=>{if(active)setProfileAvatar(null)});return()=>{active=false};},[session]);
  useEffect(() => {
    const legacy = searchParams.get("work");
    if (!legacy) return;
    const previous = new URLSearchParams(searchParams); previous.delete("work");
    navigate(artworkPath(language, legacy), { replace: true, state: { returnTo: `/${language}${previous.size ? `?${previous}` : ""}` } });
  }, [searchParams, navigate, language]);
  const openWork = useCallback((work: Work) => {
    navigate(artworkPath(language, work.work_id), { state: artworkNavigationState(location) });
  }, [language, navigate, location]);
  const toggleLike = useCallback(async (work:Work)=>{
    const key=`like:${work.work_id}`;
    if(!session || !hasPermission(session.permissions,"works.like") || interactionRequests.current.has(key))return;
    interactionRequests.current.add(key);
    const next=!work.liked_by_me;
    const patch={liked_by_me:next,like_count:work.like_count+(next?1:-1)};
    setWorks(current=>current.map(item=>item.work_id===work.work_id?{...item,...patch}:item));
    try{await withInteractionFeedback(t, "like", next, setWorkLike(work.work_id,next));}catch{
      const previous={liked_by_me:work.liked_by_me,like_count:work.like_count};
      setWorks(current=>current.map(item=>item.work_id===work.work_id?{...item,...previous}:item));
    }finally{interactionRequests.current.delete(key);}
  }, [session, setWorks, t]);
  const toggleSave = useCallback(async (work:Work)=>{
    const key=`save:${work.work_id}`;
    if(!session || !hasPermission(session.permissions,"works.save") || interactionRequests.current.has(key))return;
    interactionRequests.current.add(key);
    const next=!work.saved_by_me;
    setWorks(current=>current.map(item=>item.work_id===work.work_id?{...item,saved_by_me:next}:item));
    try{await withInteractionFeedback(t, "save", next, setWorkSave(work.work_id,next));}catch{
      setWorks(current=>current.map(item=>item.work_id===work.work_id?{...item,saved_by_me:work.saved_by_me}:item));
    }finally{interactionRequests.current.delete(key);}
  }, [session, setWorks, t]);
  const renderCard = useCallback((work:FeedWork,width:number,priority:boolean,deferMedia:boolean)=><PostCard deferMedia={deferMedia} work={work} width={width} priority={priority} onOpen={openWork} onLike={toggleLike} onSave={toggleSave}/>, [openWork, toggleLike, toggleSave]);

  return (
    <main className="gallery-home">
      <div className="mobile-gallery-background" aria-hidden="true" />
      <FirstLoginBackupPrompt ready={!feed.loading} />
      <AppSidebar />
      <header className="gallery-header">
        <span className="mobile-header-menu" id="mobile-menu-slot" />
        <span className="mobile-header-notifications" id="mobile-notifications-slot" />
        <GallerySearch inFeed onSearchActiveChange={setSearchActive} />
        <div className="gallery-header-actions">
          <SmoothDetails className="gallery-profile-menu" ref={profileMenuRef}>
            <summary aria-label={t("home.profileMenu")} title={t("home.profileMenu")}>
              {session ? <ProfileAvatar name={session.fullName} url={profileAvatar} language={language} className=""/> : <UserRound aria-hidden="true" size={20}/>}
            </summary>
            <div className="gallery-profile-popover">
              {session ? <Link className="gallery-profile-identity" to={`/${language}/profile`}>
                <ProfileAvatar name={session.fullName} url={profileAvatar} language={language} className=""/>
                <div><strong>{session.fullName}</strong><small><bdi dir="ltr">{session.email}</bdi></small></div>
              </Link> : <Link to={`/${language}/login`}><LogIn aria-hidden="true" size={18}/>{t("auth.signIn")}</Link>}
              <div className="gallery-profile-preferences"><span>{t("home.preferences")}</span><div><LanguageToggle/><ThemeToggle/></div></div>
              {session && <button type="button" onClick={signOut}><LogOut aria-hidden="true" size={18}/>{t("nav.logout")}</button>}
            </div>
          </SmoothDetails>
        </div>
      </header>

      <section ref={galleryFeedRef} className="gallery-feed" aria-label={t("home.collectionTitle")}>
        {!searchActive && !hasSubmittedSearch && (
          <HomeTypographyHero/>
        )}
        <div id="home-artwork-filters" className="gallery-filters" role="group" aria-label={t("home.filters")}>
          <div className="gallery-filter-row">
          <button className={activeCategory === "all" ? "active" : ""} type="button" aria-pressed={activeCategory === "all"} onClick={() => selectCategory("all")}><LayoutGrid aria-hidden="true" />{t("home.filter.all")}</button>
          {!availableTypes && workCategories.map((category) => (
            <button className={activeCategory === category.code ? "active" : ""} type="button" aria-pressed={activeCategory === category.code} key={category.code} onClick={() => selectCategory(category.code)}><WorkTypeLabel code={category.code} label={t(category.label)} /></button>
          ))}
          {groups.map(group => {
            const selected = activeGroup === group.group_id;
            return <button key={group.group_id} type="button" className={selected ? "active" : ""} aria-pressed={selected}
              onClick={() => selectCategory(`group:${group.group_id}`)}>
              <WorkTypeLabel nameEn={group.name_en} label={language === "ar" ? group.name_ar : group.name_en} />
            </button>;
          })}
          {availableTypes?.filter(type => !type.group).map(type => {
            const selected = activeCategory === type.type_id || activeCategory === type.code;
            return <button className={selected ? "active" : ""} type="button" aria-pressed={selected}
              key={type.type_id} onClick={() => selectCategory(type.type_id)}><WorkTypeLabel code={type.code} nameEn={type.name_en} label={language === "ar" ? type.name_ar : type.name_en} /></button>;
          })}
          </div>
          {activeGroup && <div className="gallery-filter-row gallery-filter-categories">
            {availableTypes?.filter(type => type.group?.group_id === activeGroup).map(type => (
              <button key={type.type_id} type="button" className={selectedType === type ? "active" : ""}
                aria-pressed={selectedType === type} onClick={() => selectCategory(type.type_id)}>
                <WorkTypeLabel code={type.code} nameEn={type.name_en} label={language === "ar" ? type.name_ar : type.name_en} />
              </button>
            ))}
          </div>}
        </div>
        <div className="home-feed-results">
          <Feed key={feed.cacheKey} restoreScroll={false} cacheKey={feed.cacheKey} items={works} loading={feed.loading} loadingMore={feed.loadingMore}
            error={feed.error} hasNextPage={feed.hasNextPage} loadMore={feed.loadMore} retry={feed.retry}
            emptyMessage={normalizedArtworkSearch.length>=3 && normalizedArtworkSearch.length<=60||submittedAccount?t("home.noSearchResults"):t("works.empty")}
            prioritizeFirstRow renderItem={renderCard} />
        </div>

      </section>



    </main>
  );
}

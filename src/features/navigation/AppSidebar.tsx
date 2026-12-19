import { guestLink } from "../auth/GuestSignInDialog";
import { LoadError } from "../layout/LoadError";
import { numberLocale } from "../../i18n/numberLocale";
import { createPortal } from "react-dom";
import { Bell, Bookmark, Flag, House, LogOut, Plus, Search, Settings, ShieldCheck, Trophy, X } from "lucide-react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { memo, useEffect, useLayoutEffect, useRef, useState, type SetStateAction, type MouseEvent } from "react";
import { usePageScrollLock } from "../layout/usePageScrollLock";

import inkfigLogo from "../../assets/inkfig-logo.svg";
import { useI18n } from "../../i18n/I18nProvider";
import { hasPermission } from "../../lib/permissions";
import { useAuth } from "../auth/AuthContext";
import { notificationTarget } from "../notifications/notificationApi";
import { ProfileAvatar } from "../profile/ProfileAvatar";
import { ArtworkDisclosure } from "../works/ArtworkDisclosure";
import { RestrictionNotice } from "../notifications/RestrictionNotice";
import { ModeratedArtworkNotification } from "../notifications/ModeratedArtworkNotification";
import { ExhibitionDeleteNotificationDetails } from "../notifications/ExhibitionDeleteNotificationDetails";
import { useNotificationInbox } from "../notifications/useNotificationInbox";
import { useExhibitionCounts } from "../exhibitions/useExhibitionCounts";
import { useContentReviewCount } from "../reports/useContentReviewCount";
import { useReportCount } from "../reports/useReportCount";
import { searchProfilesPage } from "../profile/profileApi";
import type { ProfileSearchResult } from "../profile/profileApi";
import { useMobileViewport } from "../../lib/useMobileViewport";
import { SEARCH_DEBOUNCE_MS } from "../../lib/useDebouncedSearch";
import { MobileNavigation } from "./MobileNavigation";
import { useDismissOnly } from "../layout/useDismissOnly";
import { useRouteActivity } from "../../app/RouteActivity";

export const AppSidebar = memo(function AppSidebar() {
  const routeActive = useRouteActivity();
  const mobile = useMobileViewport();
  const { language, t } = useI18n();
  const { session, signOut } = useAuth();
  const canReadProfile = session?.permissions.includes("profile.read_own");
  const location = useLocation();
  // Keep the exact Home link active when a direct load retains a trailing slash.
  const homePath = location.pathname === `/${language}/` ? location.pathname : `/${language}`;
  const navigate = useNavigate();
  const navigationTimerRef=useRef<number|undefined>(undefined);
  const [showAccounts,setAccountsOpenRaw]=useState(false);
  const accountsOpen = Boolean(session && showAccounts);
  const [showNotifications,setNotificationsOpenRaw]=useState(false);
  const notificationsOpen = Boolean(session && showNotifications);
  const [closingPanels,setClosingPanels]=useState({accounts:false,notifications:false});
  const panelStateRef=useRef({accounts:false,notifications:false});
  const panelTimersRef=useRef<Partial<Record<"accounts"|"notifications",number>>>({});






  const [accountQuery,setAccountQuery]=useState("");
  const [accounts,setAccounts]=useState<ProfileSearchResult[]>([]);
  const [nextCursor,setNextCursor]=useState<number|null>(null);
  const [loading,setLoading]=useState(false);
  const [loadingMore,setLoadingMore]=useState(false);
  const [searchRetry,setSearchRetry]=useState(0);
  const [searchFailed,setSearchFailed]=useState(false);
  const searchInputRef=useRef<HTMLInputElement>(null);
  const accountSearchGeneration=useRef(0);


  const savedActive = location.pathname === `/${language}/profile` && new URLSearchParams(location.search).get("section") === "saved";
  const items = [
    { to: homePath, label: t("nav.home"), icon: House, className: "mobile-nav-home", end: true },
    { to: `/${language}/exhibition`, label: t("nav.exhibition"), icon: Trophy, className: "mobile-nav-exhibition" },
    ...(!session || hasPermission(session.permissions, "works.upload") ? [
      { to: `/${language}/upload`, label: t("nav.upload"), icon: Plus, className: "mobile-nav-upload", onClick: session ? undefined : guestLink("upload") },
    ] : []),
  ];
  const adminPath = session && (hasPermission(session.permissions, "users.read") ? "users"
    : session.permissions.some(code => code.startsWith("work_types.") || code === "work_type_groups.manage") ? "artwork-categories"
    : session.permissions.includes("suggestions.manage") ? "suggestions"
    : session.role === "system_administrator" ? "roles" : null);
  const showUserManagement = Boolean(adminPath);
  const showReportAdministration=Boolean(session&&hasPermission(session.permissions,"reports.manage"));
  const normalizedQuery=accountQuery.trim();
  const inbox=useNotificationInbox(routeActive && canReadProfile ? session?.userId : undefined,notificationsOpen&&!closingPanels.notifications);
  const {items:notifications,unread:unreadCount,loading:notificationsLoading,cursor:notificationsCursor,loadingMore:notificationsLoadingMore}=inbox;
  const exhibitionCounts=useExhibitionCounts();
  const pendingReports = useReportCount();
  const pendingContent = useContentReviewCount()?.pending;
  const reportCount = (pendingReports ?? 0) + (pendingContent ?? 0);
  const activePanel = accountsOpen ? "account-discovery-panel" : notificationsOpen ? "notifications-panel" : null;
  usePageScrollLock(activePanel !== null);
  useLayoutEffect(() => {
    if (!activePanel) return;
    const panel = document.getElementById(activePanel);
    if (!panel) return;
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-modal", "true");
    const previous = document.activeElement as HTMLElement | null;
    const controls = () => Array.from(panel.querySelectorAll<HTMLElement>('input,button:not(:disabled),a[href],[tabindex="0"]'))
      .sort((a,b) => a === b ? 0 : a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1);
    if (!document.querySelector('dialog[open]')) (panel.querySelector<HTMLInputElement>('input') ?? controls()[0])?.focus({ preventScroll: true });
    const keydown = (event: KeyboardEvent) => {
      if (event.key !== "Tab" || document.querySelector('dialog[open]')) return;
      const nodes = controls(), first = nodes[0], last = nodes[nodes.length - 1];
      if (!panel.contains(document.activeElement) || (event.shiftKey && document.activeElement === first)) { event.preventDefault(); (event.shiftKey ? last : first)?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    const focus = (event: FocusEvent) => {
      if (document.querySelector('dialog[open]')) return;
      if (event.target instanceof Element && !panel.contains(event.target) && !event.target.closest(`[aria-controls="${activePanel}"]`)) controls()[0]?.focus({ preventScroll: true });
    };
    document.addEventListener("keydown", keydown, true);
    document.addEventListener("focusin", focus);
    return () => { document.removeEventListener("keydown", keydown, true); document.removeEventListener("focusin", focus); panel.removeAttribute("role"); panel.removeAttribute("aria-modal"); if (previous?.isConnected && !document.querySelector('dialog[open]')) previous.focus({ preventScroll: true }); };
  }, [activePanel]);
  function transitionPanel(kind:"accounts"|"notifications",value:SetStateAction<boolean>){
    const current=panelStateRef.current[kind];
    const next=typeof value==="function"?value(current):value;
    if(!current&&!next)return;
    const raw=kind==="accounts"?setAccountsOpenRaw:setNotificationsOpenRaw;
    const timer=panelTimersRef.current[kind];
    if(timer!==undefined)window.clearTimeout(timer);
    panelStateRef.current[kind]=next;
    if(current&&!next){
      setClosingPanels(state=>({...state,[kind]:true}));
      panelTimersRef.current[kind]=window.setTimeout(()=>{
        raw(false);setClosingPanels(state=>({...state,[kind]:false}));
      },280);
    }else if(next){
      setClosingPanels(state=>({...state,[kind]:false}));raw(true);
    }
  }
  useEffect(()=>()=>{for(const timer of Object.values(panelTimersRef.current))window.clearTimeout(timer);},[]);
  function navigateAfterClosing(event:MouseEvent<HTMLElement>){
    if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    const link=event.target instanceof Element?event.target.closest("a"):null;
    if(!link||!(panelStateRef.current.accounts||panelStateRef.current.notifications))return;
    const href=link.getAttribute("href");if(!href||link.target==="_blank")return;
    event.preventDefault();setAccountsOpen(false);setNotificationsOpen(false);
    if(navigationTimerRef.current!==undefined)window.clearTimeout(navigationTimerRef.current);
    navigationTimerRef.current=window.setTimeout(()=>navigate(href,{state:{resetScroll:true}}),280);
  }
  useEffect(()=>()=>{if(navigationTimerRef.current!==undefined)window.clearTimeout(navigationTimerRef.current);},[]);
  function setAccountsOpen(value:SetStateAction<boolean>){transitionPanel("accounts",value);}
  function setNotificationsOpen(value:SetStateAction<boolean>){transitionPanel("notifications",value);}
  useEffect(()=>{if(!accountsOpen){return;}window.setTimeout(()=>searchInputRef.current?.focus(),0);},[accountsOpen]);
  useEffect(()=>{accountSearchGeneration.current+=1;setLoadingMore(false);if(!accountsOpen||!normalizedQuery.length || normalizedQuery.length>60){setAccounts([]);setNextCursor(null);setLoading(false);setSearchFailed(false);return;}let active=true;const controller=new AbortController();setAccounts([]);setNextCursor(null);setLoading(true);setSearchFailed(false);const timer=window.setTimeout(()=>{searchProfilesPage(normalizedQuery,undefined,20,controller.signal).then(page=>{if(active){setAccounts(page.items);setNextCursor(page.next_cursor)}}).catch(()=>{if(active){setAccounts([]);setNextCursor(null);setSearchFailed(true)}}).finally(()=>{if(active)setLoading(false)});},SEARCH_DEBOUNCE_MS);return()=>{active=false;controller.abort();accountSearchGeneration.current+=1;window.clearTimeout(timer)};},[accountsOpen,normalizedQuery,searchRetry]);
  useEffect(()=>{setAccountsOpen(false);setNotificationsOpen(false);},[location.pathname,location.search]);
  useEffect(()=>{if(!accountsOpen&&!notificationsOpen)return;const close=(event:KeyboardEvent)=>{if(event.key==="Escape"&&!document.querySelector('dialog[open]')){if(accountsOpen)closeAccounts();if(notificationsOpen)closeNotifications();}};window.addEventListener("keydown",close);return()=>window.removeEventListener("keydown",close);},[accountsOpen,notificationsOpen]);
  function closeAccounts(){setAccountsOpen(false);}
  useDismissOnly(accountsOpen || notificationsOpen, target => Boolean(
    target.closest('dialog[open]') ||
    (accountsOpen && target.closest('#account-discovery-panel, [aria-controls="account-discovery-panel"]')) ||
    (notificationsOpen && target.closest('#notifications-panel, [aria-controls="notifications-panel"]'))
  ), () => { setAccountsOpen(false); setNotificationsOpen(false); });
  function closeNotifications(){setNotificationsOpen(false);}
  async function loadMoreAccounts(){if(nextCursor===null||loading||loadingMore)return;const generation=accountSearchGeneration.current;setLoadingMore(true);setSearchFailed(false);try{const page=await searchProfilesPage(normalizedQuery,nextCursor);if(generation!==accountSearchGeneration.current)return;setAccounts(current=>{const known=new Set(current.map(account=>account.user_id));return [...current,...page.items.filter(account=>!known.has(account.user_id))];});setNextCursor(page.next_cursor);}catch{if(generation===accountSearchGeneration.current)setSearchFailed(true);}finally{if(generation===accountSearchGeneration.current)setLoadingMore(false)}}


  return <>{mobile ? <MobileNavigation unreadCount={unreadCount} notificationsOpen={notificationsOpen} onNotifications={()=>{setAccountsOpen(false);setNotificationsOpen(open=>!open);}} onAccounts={()=>{setNotificationsOpen(false);setAccountsOpen(true);}} administration={showUserManagement} adminPath={adminPath ?? undefined} reports={showReportAdministration} exhibitionCount={exhibitionCounts?.total??0} reportCount={reportCount??0} onNavigateCapture={navigateAfterClosing}/> : <aside className="app-sidebar" onClickCapture={navigateAfterClosing} aria-label={t("nav.primary")}>
    <Link className="app-sidebar-logo" to={`/${language}`} state={{resetScroll:true}} aria-label={t("app.name")}><img src={inkfigLogo} alt="" /></Link>
    <nav className="app-sidebar-nav">
      {items.map(({to,label,icon:Icon,className,end,onClick})=><NavLink className={className} onClick={onClick} key={to} to={to} state={{resetScroll:true}} end={end} aria-label={label} data-tooltip={label}><Icon aria-hidden="true" size={24}/>{className==="mobile-nav-exhibition"&&(exhibitionCounts?.total??0)>0&&<span className="notification-badge">{exhibitionCounts!.total>99?"99+":exhibitionCounts!.total}</span>}</NavLink>)}
      {canReadProfile && <button className={`app-sidebar-panel-button${notificationsOpen?" active":""}`} type="button" aria-label={t("nav.notifications")} data-tooltip={t("nav.notifications")} aria-expanded={notificationsOpen} aria-controls="notifications-panel" onClick={()=>{setAccountsOpen(false);setNotificationsOpen(open=>!open);}}><Bell aria-hidden="true" size={24}/>{unreadCount>0&&<span className="notification-badge">{unreadCount>99?"99+":unreadCount}</span>}</button>}
      {showUserManagement&&<NavLink state={{resetScroll:true}} className="mobile-nav-admin" to={`/${language}/admin/${adminPath}`} aria-label={t("nav.administration")} data-tooltip={t("nav.administration")}><ShieldCheck aria-hidden="true" size={24}/></NavLink>}
      {showReportAdministration&&<NavLink state={{resetScroll:true}} className="mobile-nav-reports" to={`/${language}/admin/reports`} aria-label={t("nav.reports")} data-tooltip={t("nav.reports")}><Flag aria-hidden="true" size={24}/>{(reportCount??0)>0&&<span className="notification-badge">{reportCount!>99?"99+":reportCount}</span>}</NavLink>}
      {session && <button className={`app-sidebar-people-search${accountsOpen?" active":""}`} type="button" aria-label={t("accounts.findUsers")} data-tooltip={t("accounts.findUsers")} aria-expanded={accountsOpen} aria-controls="account-discovery-panel" onClick={()=>{setNotificationsOpen(false);setAccountsOpen(open=>!open);}}><span className="app-sidebar-people-icon" aria-hidden="true"/></button>}
      {(!session || canReadProfile) && <Link state={{resetScroll:true}} onClick={!session ? guestLink("saved") : undefined} className={`mobile-nav-saved${savedActive?" active":""}`} to={`/${language}/profile?section=saved`} aria-label={t("nav.saved")} data-tooltip={t("nav.saved")}><Bookmark aria-hidden="true" size={24}/></Link>}
    </nav>
    {session && !canReadProfile ? <button type="button" className="app-sidebar-settings" onClick={signOut} aria-label={t("nav.logout")} data-tooltip={t("nav.logout")}><LogOut aria-hidden="true" size={24}/></button> : <NavLink state={{resetScroll:true}} className="app-sidebar-settings" onClick={!session ? guestLink("settings") : undefined} to={`/${language}/settings`} aria-label={t("nav.settings")} data-tooltip={t("nav.settings")}><Settings aria-hidden="true" size={24}/></NavLink>}
  </aside>}{createPortal(<>{canReadProfile&&notificationsOpen&&<><button className={`account-discovery-backdrop sidebar-panel-enter${closingPanels.notifications?" sidebar-panel-exit":""}`} type="button" aria-label={t("notifications.close")} onClick={()=>setNotificationsOpen(false)}/><section className={`account-discovery-panel notifications-panel sidebar-panel-enter${closingPanels.notifications?" sidebar-panel-exit":""}`} id="notifications-panel" onClickCapture={navigateAfterClosing} aria-label={t("nav.notifications")}><header><h2>{t("nav.notifications")}</h2><button type="button" aria-label={t("notifications.close")} onClick={()=>setNotificationsOpen(false)}><X aria-hidden="true" size={20}/></button></header>{notificationsLoading?<p className="notifications-status">{t("notifications.loading")}</p>:inbox.failure==="list"?<LoadError message={t("feedback.inbox")} retry={inbox.retry}/>:notifications.length===0?<div className="notifications-empty"><Bell aria-hidden="true" size={30}/><h3>{t("notifications.emptyTitle")}</h3><p>{t("notifications.emptyDescription")}</p></div>:<div className="notifications-list">{notifications.map(item=><article key={item.notification_id} className={item.read?"":"unread"}><Link className="notification-avatar" to={`/${language}/profile/${item.actor_user_id}`} aria-label={item.actor_name}><ProfileAvatar name={item.actor_name} url={item.actor_avatar_url} language={language} className=""/></Link><div className="notification-content"><ArtworkDisclosure kind="notification">{item.event_type === "restriction" ? <RestrictionNotice item={item}/> : item.event_type === "work_deleted" ? <ModeratedArtworkNotification item={item}/> : <Link className="notification-message" to={notificationTarget(item,language)}><strong dir="auto">{item.actor_name}</strong> {t(`notifications.${item.event_type}` )}{item.event_type==="withdrawal_rejected"?<ExhibitionDeleteNotificationDetails item={item}/>:<>{item.work_title&&<b dir="auto" className="notification-work-title">{item.work_title}</b>}{item.exhibition_name&&<b dir="auto" className="notification-work-title">{item.exhibition_name}</b>}{item.decision_reason&&<small dir="auto">{item.decision_reason}</small>}{item.event_type==="submission_rejected"&&typeof item.allow_resubmission==="boolean"&&<small>{t(item.allow_resubmission?"attempts.allowed":"attempts.notAllowed")}</small>}</>}</Link>}</ArtworkDisclosure><small>{new Intl.DateTimeFormat(numberLocale(language),{dateStyle:"medium",timeStyle:"short"}).format(new Date(item.created_at))}</small></div></article>)}{inbox.failure?<LoadError message={t(inbox.failure==="read"?"feedback.read":"feedback.inbox")} retry={inbox.retry}/>:notificationsCursor!==null&&<button className="account-discovery-load-more" type="button" disabled={notificationsLoadingMore} onClick={()=>void inbox.more()}>{t(notificationsLoadingMore?"accounts.loadingMore":"accounts.loadMore")}</button>}</div>}</section></>}
  {accountsOpen&&<><button className={`account-discovery-backdrop sidebar-panel-enter${closingPanels.accounts?" sidebar-panel-exit":""}`} type="button" aria-label={t("accounts.closeSearch")} onClick={()=>setAccountsOpen(false)}/><section className={`account-discovery-panel sidebar-panel-enter${closingPanels.accounts?" sidebar-panel-exit":""}`} id="account-discovery-panel" onClickCapture={navigateAfterClosing} aria-label={t("accounts.title")}><header><h2>{t("accounts.title")}</h2><button type="button" aria-label={t("accounts.closeSearch")} onClick={()=>setAccountsOpen(false)}><X aria-hidden="true" size={20}/></button></header><label className="account-discovery-input"><Search aria-hidden="true" size={19}/><span className="sr-only">{t("accounts.searchLabel")}</span><input dir="auto" ref={searchInputRef} type="search" maxLength={60} value={accountQuery} placeholder={t("accounts.searchPlaceholder")} onChange={event=>setAccountQuery(event.target.value)}/></label><div className="account-discovery-results" aria-live="polite">{!normalizedQuery.length || normalizedQuery.length>60?<p>{t("accounts.startTyping")}</p>:loading?<p>{t("accounts.searching")}</p>:searchFailed&&accounts.length===0?<LoadError message={t("accounts.searchFailed")} retry={()=>setSearchRetry(n=>n+1)}/>:accounts.length===0?<p>{t("accounts.empty")}</p>:<>{accounts.map(account=><Link key={account.user_id} to={`/${language}/profile/${account.user_id}`} onClick={()=>setAccountsOpen(false)}><ProfileAvatar name={account.full_name} url={account.avatar_url} language={language} className=""/><strong dir="auto">{account.full_name}</strong></Link>)}{nextCursor!==null&&!searchFailed&&<button className="account-discovery-load-more" type="button" disabled={loadingMore} onClick={loadMoreAccounts}>{t(loadingMore?"accounts.loadingMore":"accounts.loadMore")}</button>}{searchFailed&&<LoadError message={t("accounts.searchFailed")} retry={loadMoreAccounts}/>}</>}</div></section></>}</>, document.body)}</>
});

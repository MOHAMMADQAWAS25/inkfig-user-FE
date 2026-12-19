import { isolateText } from "../../i18n/isolateText";
import { VerificationDialog } from "./VerificationDialog";
import { BlockDuration, type Duration } from "./BlockDuration";
import { LoadError } from "../layout/LoadError";
import { describeActionError } from "../../api/describeActionError";
import { ConfirmationDialog } from "../layout/ConfirmationDialog";
import { showActionSuccess } from "../layout/ActionSuccessFeedback";
import { Ban, ChevronLeft, ChevronRight, Pencil, Search, ShieldCheck, UserCheck, Users, UserX, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Navigate } from "react-router-dom";

import { formatArabicCount } from "../../i18n/formatArabicCount";
import { useI18n } from "../../i18n/I18nProvider";
import { hasPermission } from "../../lib/permissions";
import { useDebouncedSearch } from "../../lib/useDebouncedSearch";
import type { AuthSession } from "../../shared/types";
import { useAuth } from "../auth/AuthContext";
import { AppSidebar } from "../navigation/AppSidebar";
import { ProfileAvatar } from "../profile/ProfileAvatar";
import { getManagedUsersPage, setManagedUserRole, setManagedUserStatus } from "./administrationApi";
import type { ManagedUser, ManagedUserPage } from "./administrationApi";
import { RestrictionsDialog } from "./RestrictionsDialog";
import { ManagedProfileDialog } from "./ManagedProfileDialog";
import { requestJson, userApiBaseUrl } from "../../api/httpClient";
import { AdministrationTabs } from "./AdministrationTabs";

const PAGE_SIZE=10;
const lowerRoles: readonly AuthSession["role"][] = ["viewer", "user", "supervisor"];
const builtins: readonly AuthSession["role"][] = [...lowerRoles, "admin", "system_administrator"];
type StatusFilter="all"|"active"|"suspended";
type PendingAction={kind:"role";user:ManagedUser;role:AuthSession["role"]}|{kind:"status";user:ManagedUser;isActive:boolean};

export function AdminUsersPage(){
 const {session}=useAuth();const {language,t}=useI18n();
 const client=useQueryClient();const [error,setError]=useState("");
 const [query,setQuery]=useState("");const [roleFilter,setRoleFilter]=useState<"all"|AuthSession["role"]>("all");const [statusFilter,setStatusFilter]=useState<StatusFilter>("all");
 const settledQuery=useDebouncedSearch(query).trim();
 const scope=JSON.stringify([session?.userId,settledQuery,roleFilter,statusFilter]);
 const [pagination,setPagination]=useState({scope:"",page:1});
 const page=pagination.scope===scope?pagination.page:1;
 const setPage=(value:number|((previous:number)=>number))=>setPagination({scope,page:typeof value==="function"?value(page):value});
 const [duration,setDuration]=useState<Duration>();
 const [statusReason,setStatusReason]=useState("");
 const [pending,setPending]=useState<PendingAction|null>(null);const [changing,setChanging]=useState(false);
 const [restricting,setRestricting]=useState<ManagedUser|null>(null);
 const [verifying,setVerifying]=useState<ManagedUser|null>(null);
 const [editing,setEditing]=useState<ManagedUser|null>(null);
 const canEdit=Boolean(session&&hasPermission(session.permissions,"users.profile.edit"));
 const canRead=Boolean(session&&hasPermission(session.permissions,"users.read"));
 const canChangeRoles=Boolean(session&&hasPermission(session.permissions,"users.role.manage"));const canChangeStatus=Boolean(session&&hasPermission(session.permissions,"users.status.manage"));
 const options=useQuery({queryKey:["admin-role-options",session?.userId],enabled:canRead,retry:false,
   queryFn:async ({signal})=>(await requestJson<{code:AuthSession["role"];name:string}[]>(userApiBaseUrl,"GET","/admin/roles/options",{signal})).data});
 const custom = Array.isArray(options.data) ? options.data.filter(item=>item.code.startsWith("custom_")) : [];
 const roles = [...builtins, ...custom.map(item=>item.code)];
 const roleLabel = (role:AuthSession["role"]) => role.startsWith("custom_")
   ? custom.find(item=>item.code===role)?.name ?? (language==="ar"?"\u062f\u0648\u0631 \u0645\u062e\u0635\u0635":"Custom role")
   : t(("admin.role."+role) as "admin.role.admin");
 const canViewVerification=canChangeStatus||Boolean(session?.permissions.includes("users.verify"));
 const manageableRoles: readonly AuthSession["role"][] = session?.role === "system_administrator" ? roles :
   session?.role === "admin" || session?.role.startsWith("custom_") ? lowerRoles :
   session?.role === "supervisor" ? ["viewer", "user"] : session?.role === "user" ? ["viewer"] : [];
 const assignableRoles: readonly AuthSession["role"][] = manageableRoles.filter(role => role !== "viewer");
 const canManageUser = (user: ManagedUser) => Boolean(session && user.user_id !== session.userId &&
   manageableRoles.includes(user.role));
 const directory=useQuery<ManagedUserPage>({queryKey:["admin-users",scope,page],enabled:canRead,placeholderData:previous=>previous,
   queryFn:({signal})=>getManagedUsersPage((page-1)*PAGE_SIZE,{limit:PAGE_SIZE,query:settledQuery,role:roleFilter==="all"?undefined:roleFilter,isActive:statusFilter==="all"?undefined:statusFilter==="active"},signal),retry:false});
 const users=directory.data?.items??[];const visibleUsers=users;
 const total=directory.data?.total??0;const summary=directory.data?.summary??{total:0,active:0,administrators:0};
 const loading=directory.isFetching;const loadUsers=()=>directory.refetch();
 const pageCount=Math.max(1,Math.ceil(total/PAGE_SIZE));const activeCount=summary.active;const elevatedCount=summary.administrators;
 useEffect(()=>{if(directory.data&&page>pageCount)setPage(pageCount);},[directory.data,page,pageCount]);
 if(!session)return <Navigate replace to={`/${language}/login`}/>;if(!canRead)return <Navigate replace to={`/${language}`}/>;
 async function confirmAction(){if (!pending || changing || !canManageUser(pending.user)) return;
  if (pending.kind === "role" ? !canChangeRoles || !assignableRoles.includes(pending.role) : !canChangeStatus) return;
  setChanging(true);setError("");try{if(pending.kind==="role")await setManagedUserRole(pending.user.user_id,pending.role);else await setManagedUserStatus(pending.user.user_id,pending.isActive,pending.isActive?undefined:statusReason.trim(),duration);await client.invalidateQueries({queryKey:["admin-users"]});showActionSuccess(t(pending.kind==="role"?"admin.roleChanged":pending.isActive?"admin.activatedAccount":"admin.suspendedAccount"));setPending(null);}catch(cause){setError(describeActionError(cause,t,t(pending.kind==="role"?"admin.roleChangeFailed":"admin.statusChangeFailed")));}finally{setChanging(false)}}
 return <main className="admin-page users-admin-page app-page-with-sidebar"><AppSidebar/><section className="admin-shell">
  <AdministrationTabs />
  <section className="admin-stats" aria-label={t("admin.overview")}><article><Users/><div><strong>{summary.total}</strong><span>{t("admin.totalUsers")}</span></div></article><article><UserCheck/><div><strong>{activeCount}</strong><span>{t("admin.activeUsers")}</span></div></article><article><UserX/><div><strong>{summary.total-activeCount}</strong><span>{t("admin.suspendedUsers")}</span></div></article><article><ShieldCheck/><div><strong>{elevatedCount}</strong><span>{t("admin.administrators")}</span></div></article></section>
  <section className="admin-directory admin-user-directory"><header><div><h2>{t("admin.directory")}</h2><p>{t("admin.directoryDescription")}</p></div><span>{language === "ar" ? formatArabicCount("results", total) : t("admin.results").replace("{count}",String(total))}</span></header>
   <div className="admin-filters"><label className="admin-search"><Search size={18}/><span className="sr-only">{t("admin.search")}</span><input dir="auto" type="search" maxLength={60} value={query} placeholder={t("admin.searchPlaceholder")} onChange={event=>setQuery(event.target.value)}/>{query&&<button type="button" aria-label={t("admin.clearSearch")} onClick={()=>setQuery("")}><X size={16}/></button>}</label><label><span className="sr-only">{t("admin.filterRole")}</span><select value={roleFilter} onChange={event=>setRoleFilter(event.target.value as typeof roleFilter)}><option value="all">{t("admin.allRoles")}</option>{roles.filter(role => role !== "viewer").map(role=><option key={role} value={role}>{roleLabel(role)}</option>)}</select></label><label><span className="sr-only">{t("admin.filterStatus")}</span><select value={statusFilter} onChange={event=>setStatusFilter(event.target.value as StatusFilter)}><option value="all">{t("admin.allStatuses")}</option><option value="active">{t("admin.active")}</option><option value="suspended">{t("admin.inactive")}</option></select></label></div>
   {((error&&!pending)||directory.error)&&<LoadError message={error||t("admin.loadFailed")} label={t("admin.tryAgain")} retry={()=>void loadUsers()}/>}
   {loading?<div className="admin-loading" aria-label={t("admin.loading")}>{Array.from({length:5},(_,index)=><span key={index}/>)}</div>:directory.error?null:visibleUsers.length===0?<div className="admin-empty"><Users size={34}/><h3>{t("admin.noUsers")}</h3><p>{t("admin.noUsersDescription")}</p></div>:<div className="admin-user-list">{visibleUsers.map(user=>{const ownAccount=user.user_id===session.userId;const canManage=canManageUser(user);
     const ownerOnly = user.account_state === "self_deactivated" || user.account_state === "unverified";
     const statusLabel = user.account_state === "self_deactivated" ? "admin.selfDeactivated"
       : user.account_state === "unverified" ? "admin.unverified" : user.is_active ? "admin.active" : "admin.suspended";
     return <article className="admin-user-row" key={user.user_id}><div className="admin-user-identity"><span className="admin-user-avatar"><ProfileAvatar className="admin-user-avatar-content" name={user.full_name} url={user.avatar_url} language={language}/></span><div><strong>{user.full_name.includes("_") ? <>
       <bdi className="admin-user-name-original">{user.full_name}</bdi>
       <bdi className="admin-user-name-mobile">{user.full_name.replace(/_+/g, " ").trim() || user.full_name}</bdi>
     </> : <bdi>{user.full_name}</bdi>}{ownAccount&&<small>{t("admin.you")}</small>}</strong><span dir="ltr">{user.email}</span></div>
     <div className="admin-user-tools">
     {canManage && canViewVerification && <button type="button" className="admin-profile-trigger view-proof" disabled={changing}
       title={t("admin.verification.title")} aria-label={`${t("admin.verification.title")}: ${user.full_name}`}
       onClick={()=>setVerifying(user)}><ShieldCheck size={18}/></button>}
     {canManage && canEdit && <button type="button" className="admin-profile-trigger" disabled={changing}
       aria-label={t("admin.editProfile") + ": " + user.full_name} title={t("admin.editProfile")}
       onClick={()=>setEditing(user)}><Pencil size={17} aria-hidden="true"/></button>}
     {canManage && canChangeStatus && <button type="button" className="admin-profile-trigger restrictions-trigger" disabled={changing}
       aria-label={t("blocks.title") + ": " + user.full_name} title={t("blocks.title")}
       onClick={()=>setRestricting(user)}><Ban size={17} aria-hidden="true"/></button>}
     </div>
    </div><span className={`admin-status ${user.is_active?"active":"suspended"}`} data-status-label={statusLabel}><i/>{t(statusLabel)}</span><label className="admin-role-control"><span>{t("admin.roleLabel")}</span><select aria-label={`${t("admin.roleLabel")}: ${user.full_name}`} value={user.role} disabled={!canManage||!canChangeRoles||changing} onChange={event=>setPending({kind:"role",user,role:event.target.value as AuthSession["role"]})}>
      {!assignableRoles.includes(user.role) && <option disabled value={user.role}>{roleLabel(user.role)}</option>}
      {assignableRoles.map(role => <option key={role} value={role}>{roleLabel(role)}</option>)}
    </select></label><button type="button" disabled={ownerOnly||!canManage||!canChangeStatus||changing} title={ownerOnly?t(statusLabel):undefined} className={user.is_active?"admin-suspend":"admin-activate"} onClick={()=>{setStatusReason("");setDuration(undefined);setPending({kind:"status",user,isActive:!user.is_active});}}>{user.is_active?<UserX size={17}/>:<UserCheck size={17}/>}<span>{t(user.is_active?"admin.suspend":"admin.activate")}</span></button></article>})}</div>}
   {!loading&&total>PAGE_SIZE&&<nav className="admin-pagination" aria-label={t("admin.pagination")}><button type="button" disabled={page===1} onClick={()=>setPage(current=>current-1)}><ChevronLeft size={18}/><span>{t("admin.previous")}</span></button><span>{t("admin.pageOf").replace("{page}",String(page)).replace("{pages}",String(pageCount))}</span><button type="button" disabled={page===pageCount} onClick={()=>setPage(current=>current+1)}><span>{t("admin.next")}</span><ChevronRight size={18}/></button></nav>}
  </section>
 </section>
 {restricting && canChangeStatus && canManageUser(restricting) &&
   <RestrictionsDialog key={restricting.user_id} userId={restricting.user_id} name={restricting.full_name}
     onClose={()=>setRestricting(null)}/>}
 {verifying && canViewVerification && canManageUser(verifying) &&
   <VerificationDialog key={verifying.user_id} user={verifying} actorId={session.userId}
     onClose={()=>setVerifying(null)} onSaved={()=>void client.invalidateQueries({queryKey:["admin-users"]})}/>}
 {editing && canEdit && canManageUser(editing) && <ManagedProfileDialog key={editing.user_id}
   user={editing} onClose={()=>setEditing(null)} onSaved={()=>{
     setEditing(null);
     void client.invalidateQueries({queryKey:["admin-users"]});
     showActionSuccess(t("admin.profileUpdated"));
   }}/>}
 {pending && <ConfirmationDialog alert busy={changing} danger={pending.kind === "status" && !pending.isActive}
   title={t(pending.kind === "role" ? "admin.confirmRoleTitle" : pending.isActive ? "admin.confirmActivateTitle" : "admin.confirmSuspendTitle")}
   description={t(pending.kind === "role" ? "admin.confirmRoleDescription" : pending.isActive ? "admin.confirmActivateDescription" : "admin.confirmSuspendDescription")
     .replace("{name}", isolateText(pending.user.full_name)).replace("{role}", pending.kind === "role" ? roleLabel(pending.role) : "")}
   confirmLabel={t("admin.confirm")} busyLabel={t("admin.applying")} onConfirm={() => void confirmAction()}
   confirmDisabled={pending.kind === "status" && !pending.isActive && statusReason.trim().length < 3}
   onCancel={() => { setPending(null); setError(""); }} error={error}>
   {pending.kind === "status" && !pending.isActive && <BlockDuration value={duration} onChange={setDuration}/>}
   {pending.kind === "status" && !pending.isActive && <label>{t("exhibitions.reason")}
     <textarea dir="auto" data-user-text="" aria-label={t("exhibitions.reason")} required minLength={3} maxLength={255} value={statusReason} onChange={event=>setStatusReason(event.target.value)}/>
     <small>{t("blocks.shared")}</small></label>}
 </ConfirmationDialog>}
</main>;
}

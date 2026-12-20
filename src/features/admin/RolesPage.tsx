import { useEffect, useRef, useState } from "react";
import { useInfiniteQuery, useQuery, useQueryClient } from "@tanstack/react-query";
import { Navigate } from "react-router-dom";
import { ChevronRight, Crown, Eye, Flag, History, Image, LockKeyhole, Plus, Search, Shapes, ShieldCheck, Trash2, Trophy, UserRound, Users, X } from "lucide-react";
import { ApiError, requestJson, userApiBaseUrl } from "../../api/httpClient";
import { useI18n } from "../../i18n/I18nProvider";
import { useAuth } from "../auth/AuthContext";
import { AppSidebar } from "../navigation/AppSidebar";
import { showActionSuccess } from "../layout/ActionSuccessFeedback";
import { AdministrationTabs } from "./AdministrationTabs";
import { canDeleteRole, groups, isRoleReadOnly, toggleGrant, type Catalog, type HistoryPage, type RoleRow } from "./roleCatalog";
import "./roleEditor.css";

const base = "/admin/roles";
const glyphs = { Trophy, Image, Flag, Shapes, Users, ShieldCheck };
const filters = [["All","الكل"],["Granted","ممنوحة"],["Off","غير ممنوحة"]];
const builtins:Record<string, string[]> = { user:["User","مستخدم"], viewer:["Viewer","مشاهد"], supervisor:["Supervisor","مشرف"], admin:["Admin","مسؤول"], system_administrator:["System administrator","مسؤول النظام"] };
const roleIcons:Record<string,typeof Eye> = {viewer:Eye,user:UserRound,supervisor:ShieldCheck,admin:Users,system_administrator:Crown};

export default function RolesPage() {
  const {session}=useAuth();
  const {language}=useI18n();
  if (!session) return <Navigate replace to={"/"+language+"/login"}/>;
  if (session.role!=="system_administrator")
    return <Navigate replace to={"/"+language}/>;
  return <RoleEditor key={session.userId} actor={session.userId}/>;
}

function RoleEditor({actor}:{actor:string}) {
  const {language}=useI18n();
  const lang=language==="ar"?1:0;
  const say=(en:string,ar:string)=>lang?ar:en;
  const client=useQueryClient();
  const catalog=useQuery({queryKey:["role-catalog",actor],retry:false,gcTime:0,
    queryFn:async({signal})=>(await requestJson<Catalog>(userApiBaseUrl,"GET",base,{signal})).data});
  const [selection,select]=useState("supervisor");
  const [draft,change]=useState<{original:RoleRow;grants:string[]}|null>(null);
  const [query,setQuery]=useState("");
  const [filter,setFilter]=useState(0);
  const [history,showHistory]=useState(false);
  const [modal,open]=useState<"create"|"save"|"discard"|{deleting:RoleRow}|null>(null);
  const [nextRole,queueRole]=useState("");
  const [name,setName]=useState("");
  const [error,setError]=useState("");
  const [busy,setBusy]=useState(false);
  const dialog=useRef<HTMLDialogElement>(null);
  const log=useInfiniteQuery({queryKey:["role-history",actor],initialPageParam:0,enabled:history,retry:false,gcTime:0,
    queryFn:async({pageParam,signal})=>(await requestJson<HistoryPage>(userApiBaseUrl,"GET",base+"/history"+(pageParam?"?before="+pageParam:""),{signal})).data,
    getNextPageParam:last=>last.next_cursor??undefined});
  useEffect(()=>{ if(modal)dialog.current?.showModal();else dialog.current?.close(); },[modal]);
  useEffect(()=>{
    if(!draft)return;
    const warn=(event:BeforeUnloadEvent)=>{event.preventDefault();event.returnValue=true;};
    window.addEventListener("beforeunload",warn);
    return ()=>window.removeEventListener("beforeunload",warn);
  },[draft]);
  const data=catalog.data;
  // Keep the role and member count shown at confirmation, even if the catalog refreshes.
  const deleting=modal && typeof modal==="object"?modal.deleting:null;
  const role=deleting??draft?.original??data?.roles.find(r=>r.code===selection)??data?.roles.find(r=>r.code==="user");
  const selected=role?.code??selection;
  const shell=(node:React.ReactNode)=><main className="admin-page users-admin-page app-page-with-sidebar roles-preview"><AppSidebar/><section className="admin-shell"><AdministrationTabs/>{node}</section></main>;
  const retry=say("Reload","إعادة التحميل");
  if(!data||!role)return shell(catalog.isPending?<p role="status">{say("Loading roles…","جارٍ تحميل الأدوار…")}</p>:
    <button onClick={()=>void catalog.refetch()}>{say("Could not load roles.","تعذر تحميل الأدوار.")} {retry}</button>);
  const title=(code:string)=>builtins[code]?.[lang]??data.roles.find(r=>r.code===code)?.name??code;
  const labels=new Map<string,string>();
  for(const group of groups)for(const row of group.items)labels.set(row[0],row[lang+1]);
  const label=(code:string)=>labels.get(code)??code;
  const readOnly=isRoleReadOnly(role);
  const readOnlyLabel=say("Read-only","\u0644\u0644\u0642\u0631\u0627\u0621\u0629 \u0641\u0642\u0637");
  const grants=draft?.grants??role.grants;
  const added=grants.filter(c=>!role.grants.includes(c)), removed=role.grants.filter(c=>!grants.includes(c));
  const delta=added.length+removed.length;
  const members=(n:number)=>say(n===1?"1 account":n+" accounts",n+" حساب");
  const needle=query.toLowerCase().trim();
  // Preserve the full grants in updates, dependency confirmations and audit history.
  const visibleCodes=data.permissions.filter(code=>code!=="suggestions.manage");
  const permissions=groups.map(group=>{
    const items=group.items.filter(([code])=>visibleCodes.includes(code));
    return {...group,items,rows:items.filter(([code,en,ar])=>
    (!filter||grants.includes(code)===(filter===1)) &&
    [code,en,ar,...group.title].some(text=>text.toLowerCase().includes(needle)))};
  }).filter(group=>group.rows.length);
  const choose=(code:string)=>{
    change(null);select(code);setFilter(0);setQuery("");showHistory(false);setError("");open(null);
  };
  function toggle(code:string) {
    if(!role||!data||readOnly)return;
    const next=toggleGrant(grants,code,data.dependencies);
    const same=next.length===role.grants.length&&next.every(c=>role.grants.includes(c));
    change(same?null:{original:role,grants:next});
  }
  async function save(){
    if(busy||!role||!modal)return;
    if(deleting && (!canDeleteRole(deleting)||draft||error))return;
    if(!deleting && modal!=="create" && (!draft||readOnly))return;
    setBusy(true);setError("");
    try{
      let code=role.code;
      if(deleting){
        await requestJson(userApiBaseUrl,"DELETE",base+"/"+deleting.code+"?affected="+deleting.members);
        code="user";
        client.setQueryData<Catalog>(["role-catalog",actor], old=>old && {
          ...old, roles:old.roles.filter(r=>r.code!==deleting.code),
        });
        await client.invalidateQueries({queryKey:["admin-users"]});
      }else if(modal==="create"){
        code=(await requestJson<{code:string}>(userApiBaseUrl,"POST",base,{body:{name:name.trim()}})).data.code;
      }else{
        await requestJson(userApiBaseUrl,"PUT",base+"/"+code+"/permissions",{body:{permissions:grants,expected:role.grants,affected:role.members}});
      }
      if (modal==="save" && role.code==="system_administrator") {
        window.dispatchEvent(new Event("inkfig:access-changed"));
      }
      await Promise.all([catalog.refetch(),client.invalidateQueries({queryKey:["role-history"]}),client.invalidateQueries({queryKey:["admin-role-options"]})]);
      showActionSuccess(deleting?say("Role deleted.","تم حذف الدور."):modal==="create"?say("Role created with no permissions.","تم إنشاء الدور دون صلاحيات."):say("Role permissions updated.","تم تحديث صلاحيات الدور."));
      choose(code);
    }catch(err){
      const status=err instanceof ApiError?err.status:0;
      if(deleting && status===404){
        setError(say("Role unavailable. Reload the list to check its current status.","الدور غير متاح. أعد تحميل القائمة للتحقق من حالته."));
        return;
      }
      setError(status===409?(modal==="create"?say("This role name is in use or the custom role limit was reached.","الاسم مستخدم أو تم بلوغ الحد الأقصى للأدوار."):say("Permissions or membership changed. Reload and review the role.","تغيرت الصلاحيات أو العضوية. أعد تحميل الدور وراجعه.")):
        status===422?say("Choose a unique name using 2–40 letters, numbers, spaces, hyphens or underscores.","اختر اسماً فريداً من حرفين إلى 40 حرفاً باستخدام الأحرف والأرقام والمسافات والشرطات."):
        status===403?say("This change is not permitted.","هذا التغيير غير مسموح."):say("Could not confirm the change. Reload to check the current role.","تعذر تأكيد التغيير. أعد التحميل للتحقق من الدور."));
    }finally{setBusy(false);}
  }
  const historyTitle=say("History","السجل");
  const create=say("Create role","إنشاء دور");
  const deleteLabel=say("Delete role","حذف الدور");
  const review=say("Review changes","مراجعة التغييرات");
  const discard=say("Discard","تجاهل");
  return shell(<div className="workbench">
    <aside className="rolelist">
      <div className="rower rolehead"><h2>{say("Roles","الأدوار")}</h2>
        <button className="solid tiny" disabled={!!draft} onClick={()=>{setError("");setName("");open("create");}}><Plus/>{create}</button></div>
      <div className="options">{data.roles.map(r=>{
        const Icon=roleIcons[r.code]??ShieldCheck;
        return <button className="option" key={r.code} aria-pressed={r.code===selected} onClick={()=>{
          if(r.code===selected){showHistory(false);return;}
          if(draft){queueRole(r.code);open("discard");}else choose(r.code);
        }}><span className="roleicon"><Icon/></span><span><strong dir="auto">{title(r.code)}</strong><small>{members(r.members)}</small></span>
          {isRoleReadOnly(r)?<LockKeyhole aria-label={readOnlyLabel}/>:<ChevronRight className="flip"/>}</button>;
      })}</div>
      <p className="rolefoot minor">{say("Assign roles in User Management.","عيّن الأدوار من إدارة المستخدمين.")}</p>
    </aside>
    <section className="roleeditor">
      <div className="summary rower"><div><div className="cluster"><h2 dir="auto">{title(selected)}</h2>
        <span className="counter"><bdi dir="ltr">{visibleCodes.filter(c=>grants.includes(c)).length} / {visibleCodes.length}</bdi> {say("granted","ممنوحة")}</span></div>
        <p className="minor">{readOnly?readOnlyLabel:say("Changes apply to everyone with this role.","تسري التغييرات على كل من يحمل هذا الدور.")}</p></div>
        <div className="cluster actions"><button className="tiny" aria-pressed={history} onClick={()=>showHistory(!history)}><History/>{history?say("Permissions","الصلاحيات"):historyTitle}</button>
        {canDeleteRole(role)&&<button className="tiny role-delete" disabled={!!draft||busy}
          onClick={()=>{setError("");open({deleting:role});}}><Trash2 aria-hidden="true"/>{deleteLabel}</button>}
        {!readOnly&&<button className="solid" disabled={!delta} onClick={()=>{setError("");open("save");}}>{review}{delta?" ("+delta+")":""}</button>}</div>
      </div>
      {history?<section className="rolepanel rolehistory"><h3>{say("All role changes","سجل تغييرات الأدوار")}</h3>
        {log.isPending&&<article>{say("Loading…","جارٍ التحميل…")}</article>}
        {log.isError&&<button onClick={()=>void log.refetch()}>{retry}</button>}
        {log.data?.pages[0].items.length===0&&<article>{say("No changes recorded yet.","لا توجد تغييرات مسجلة بعد.")}</article>}
        {log.data?.pages.flatMap(p=>p.items).map(row=><article key={row.id}>
          <div className="rower"><strong><bdi>{row.actor??"—"}</bdi> · {row.action==="deleted"?say("Deleted","حذف"):row.action==="created"?say("Created","أنشأ"):row.action==="assigned"?say("Assigned","عيّن"):say("Updated","عدّل")} <bdi>{row.role_name??title(row.role_code)}</bdi></strong>
          <time dateTime={row.created_at}>{new Date(row.created_at).toLocaleString(language)}</time></div>
          {row.action==="assigned"?<div><bdi>{row.target}</bdi> · <bdi>{row.previous_role_name??(row.previous_role&&title(row.previous_role))}</bdi> → <bdi>{row.role_name??title(row.role_code)}</bdi></div>:<div className="minor">{members(row.affected_users)}{row.action==="deleted"&&row.affected_users>0&&" → "+title("user")}</div>}
          {row.added.map(c=><div key={c} className="add">+ {label(c)}</div>)}
          {row.removed.map(c=><div key={c} className="removed">− {label(c)}</div>)}
        </article>)}
        {log.hasNextPage&&<button disabled={log.isFetchingNextPage} onClick={()=>void log.fetchNextPage()}>{say("Load more","عرض المزيد")}</button>}
      </section>:<>
        <div className="rower tools"><label className="searchbar"><Search/><input type="search" aria-label={say("Search permissions","بحث في الصلاحيات")} placeholder={say("Search permissions…","ابحث في الصلاحيات…")} value={query} onChange={e=>setQuery(e.target.value)}/></label>
        <div className="filters">{filters.map((pair,i)=><button key={i} className={filter===i?"sel":""} aria-pressed={filter===i} onClick={()=>setFilter(i)}>{pair[lang]}</button>)}</div></div>
        <div className="rolepanels">{permissions.map(group=>{
          const Icon=glyphs[group.icon];
          return <section key={group.icon} className="rolepanel"><h3><Icon/>{group.title[lang]}<small dir="ltr">{group.items.filter(r=>grants.includes(r[0])).length} / {group.items.length}</small></h3>
            {group.rows.map(([code])=>{
              return <label className="perm" key={code} title={code}>
                <span>{label(code)}{grants.includes(code)!==role.grants.includes(code)&&<i className="changed"/>}</span>
                <input type="checkbox" role="switch" disabled={readOnly} checked={grants.includes(code)} onChange={()=>toggle(code)}/><span className="switch" />
              </label>;
            })}
          </section>;
        })}{!permissions.length&&<p className="empty">{say("No matching permissions.","لا توجد صلاحيات مطابقة.")}</p>}</div>
      </>}
      {draft&&<div className="savebar rower"><strong>{say("Unsaved changes","تغييرات غير محفوظة")} · {delta}</strong><div className="cluster">
        <button onClick={()=>change(null)}>{discard}</button><button className="solid" onClick={()=>{setError("");open("save");}}>{review}</button></div></div>}
    </section>
    <dialog ref={dialog} className="role-dialog" aria-labelledby="role-action" onCancel={event=>{event.preventDefault();if(!busy)open(null);}}>
      <form onSubmit={e=>{e.preventDefault();if(modal==="discard")choose(nextRole);else void save();}}>
        <div className="rower"><h2 id="role-action">{deleting?say("Delete this role?","حذف هذا الدور؟"):modal==="create"?create:modal==="discard"?say("Discard changes?","تجاهل التغييرات؟"):review}</h2>
          <button type="button" className="dismiss" disabled={busy} aria-label={say("Close","إغلاق")} onClick={()=>open(null)}><X/></button></div>
        {deleting?<div className="delete-impact">
          <strong><bdi dir="auto">{deleting.name}</bdi></strong>
          <p>{deleting.members===0?say("No accounts have this role.","لا توجد حسابات بهذا الدور."):
            say(`${members(deleting.members)} will move to the User role immediately. Their permissions will change. No accounts will be deleted.`,
              `سيتم نقل الحسابات المرتبطة بهذا الدور (عددها ${deleting.members}) إلى دور مستخدم فوراً، وستتغير صلاحياتها. لن يُحذف أي حساب.`)}</p>
          <p className="minor">{say("Deleting the role cannot be undone.","لا يمكن التراجع عن حذف الدور.")}</p>
        </div>:modal==="create"?<>
          <label>{say("Role name","اسم الدور")}<input autoFocus required minLength={2} maxLength={40} placeholder={say("Exhibition reviewer","مراجع المعرض")} dir="auto" value={name} onChange={e=>setName(e.target.value)}/></label>
          <p className="minor">{say("The role starts with no permissions. Select what it can do after you create it.","سيبدأ الدور دون صلاحيات. حدد صلاحياته بعد إنشائه.")}</p>
        </>:modal==="discard"?<p>{say("Your edits to this role will be lost.","ستفقد التعديلات على هذا الدور.")}</p>:<>
          <p className="minor"><bdi>{title(selected)}</bdi> · {members(role.members)}</p>
          {selected==="user" && added.length>0 && <p className="minor">{say("New accounts also receive these permissions when they sign up.","\u062a\u0633\u0631\u064a \u0647\u0630\u0647 \u0627\u0644\u0635\u0644\u0627\u062d\u064a\u0627\u062a \u0639\u0644\u0649 \u0627\u0644\u062d\u0633\u0627\u0628\u0627\u062a \u0627\u0644\u062c\u062f\u064a\u062f\u0629 \u0623\u064a\u0636\u0627.")}</p>}
          <div className="group">{added.map(c=><div className="good" key={c}>+ {label(c)}</div>)}{removed.map(c=><div className="bad" key={c}>− {label(c)}</div>)}</div>
          <p className="minor">{say("This includes any required permission changes. Access updates immediately.","تشمل القائمة الصلاحيات المرتبطة. يتغير الوصول فور الحفظ.")}</p>
        </>}
        {error&&<p className="role-error" role="alert">{error} {(deleting||modal==="save")&&<button type="button" onClick={()=>{choose(selected);void catalog.refetch();}}>{retry}</button>}</p>}
        <div className="cluster end"><button type="button" disabled={busy} onClick={()=>open(null)}>{say("Cancel","إلغاء")}</button>
          <button className={deleting?"confirm-role-delete":"solid"} disabled={busy||!!(deleting&&error)||!!(modal==="create"&&name.trim().length<2)}>{busy?"…":deleting?deleteLabel:modal==="create"?create:modal==="discard"?discard:say("Save changes","حفظ التغييرات")}</button></div>
      </form>
    </dialog>
  </div>);
}

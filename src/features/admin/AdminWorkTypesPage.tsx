import { WorkTypeIcon, WorkTypeLabel } from "../works/WorkTypeLabel";
import { LoadError } from "../layout/LoadError";
import { showActionError, showActionSuccess } from "../layout/ActionSuccessFeedback";
import { describeFormError } from "../../api/describeActionError";
import { Plus } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { flushSync } from "react-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Navigate } from "react-router-dom";
import { ApiError } from "../../api/httpClient";
import { useI18n } from "../../i18n/I18nProvider";
import { hasPermission } from "../../lib/permissions";
import { useAuth } from "../auth/AuthContext";
import { AppSidebar } from "../navigation/AppSidebar";
import { ConfirmationDialog } from "../layout/ConfirmationDialog";
import {
  createWorkType, deleteWorkType, refreshWorkTypes, editWorkType, getWorkTypeGroups, saveWorkTypeGroup, deleteWorkTypeGroup,
  type WorkType, type WorkTypeGroup,
} from "../works/worksApi";
import { sortWorkTypes } from "../works/workCategories";
import { AdministrationTabs } from "./AdministrationTabs";

export function AdminWorkTypesPage() {
  const { session } = useAuth();
  const { language, t } = useI18n();
  const client = useQueryClient();
  const dialog = useRef<HTMLDialogElement>(null);
  const saving = useRef(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  const [deleting, setDeleting] = useState<WorkType | null>(null);
  const [deletingGroup, setDeletingGroup] = useState<WorkTypeGroup | null>(null);
  const [editing, setEditing] = useState<WorkType | null>(null);
  const [groupForm, setGroupForm] = useState<{ group?: WorkTypeGroup } | null>(null);
  const canCreate = Boolean(session && hasPermission(session.permissions, "work_types.create"));
  const canEdit = Boolean(session && hasPermission(session.permissions, "work_types.edit"));
  const canDelete = Boolean(session && hasPermission(session.permissions, "work_types.delete"));
  const canManageGroups = Boolean(session && hasPermission(session.permissions, "work_type_groups.manage"));
  const allowed = canCreate || canEdit || canDelete || canManageGroups;
  const queryKey = ["work-types"] as const;
  const groupsKey = ["work-type-groups"] as const;
  const types = useQuery({ queryKey, queryFn: refreshWorkTypes, enabled: allowed, staleTime: 300_000 });
  const groups = useQuery({ queryKey: groupsKey, queryFn: getWorkTypeGroups, enabled: canCreate || canEdit || canManageGroups, staleTime: 300_000 });
  const english = t("admin.categoryEnglish");
  const arabic = t("admin.categoryArabic");
  const nameFields = language === "ar" ? ["ar", "en"] as const : ["en", "ar"] as const;

  if (!session) return <Navigate replace to={`/${language}/login`} />;
  if (!allowed) return <Navigate replace to={`/${language}`} />;

  function openForm(type: WorkType | null, group: { group?: WorkTypeGroup } | null = null) {
    flushSync(() => {
      setEditing(type);
      setGroupForm(group);
      setError("");
    });
    dialog.current?.showModal();
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!(groupForm ? canManageGroups : editing ? canEdit : canCreate && canManageGroups) || saving.current) return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    const nameEn = String(fields.get("en") ?? "").trim();
    const nameAr = String(fields.get("ar") ?? "").trim();
    const groupId = String(fields.get("group") ?? editing?.group?.group_id ?? "");
    if (!nameAr || !/[a-z0-9]/i.test(nameEn.normalize("NFKD"))) {
      setError(t("admin.categoryNamesRequired"));
      return;
    }
    if (!groupForm && !groupId) {
      setError(t("admin.categoryGroupRequired"));
      return;
    }

    saving.current = true;
    setPending(true);
    setError("");

    try {
      if (groupForm) {
        const position = Number(fields.get("position"));
        const saved = await saveWorkTypeGroup({ name_en: nameEn, name_ar: nameAr, position }, groupForm.group?.group_id);
        client.setQueryData<WorkType[]>(queryKey, current => current && sortWorkTypes(current.map(type =>
          type.group?.group_id === saved.group_id ? { ...type, group: saved } : type)));
        void client.invalidateQueries({ queryKey: groupsKey });
        showActionSuccess(t(groupForm.group ? "admin.categoryGroupUpdated" : "admin.categoryGroupCreated"));
      } else {
        const saved = editing
          ? await editWorkType(editing.type_id, nameEn, nameAr, groupId)
          : await createWorkType(nameEn, nameAr, groupId);
        client.setQueryData<WorkType[]>(queryKey, current => current
          ? sortWorkTypes([...current.filter(type => type.type_id !== saved.type_id), saved])
          : current);
        showActionSuccess(t(editing ? "admin.categoryUpdated" : "admin.categoryAdded"));
      }
      void client.invalidateQueries({ queryKey });
      form.reset();
      dialog.current?.close();
    } catch (cause) {
      setError(describeFormError(cause, t, t(groupForm ? "admin.categoryGroupSaveFailed" : editing ? "admin.categoryEditFailed" : "admin.categoryCreateFailed")));
    } finally {
      saving.current = false;
      setPending(false);
    }
  }

  async function confirmDelete() {
    if (!canDelete || !deleting || saving.current) return;
    saving.current = true;
    setPending(true);

    setError("");
    try {
      await deleteWorkType(deleting.type_id);
      client.setQueryData<WorkType[]>(queryKey, current => current?.filter(type => type.type_id !== deleting.type_id));
      void client.invalidateQueries({ queryKey });
      setDeleting(null);
      showActionSuccess(t("admin.categoryDeleted"));
    } catch (cause) {
      setError(describeFormError(cause, t, t("admin.categoryDeleteFailed")));
    } finally {
      saving.current = false;
      setPending(false);
    }
  }

  async function confirmGroupDelete() {
    if (!canManageGroups || !deletingGroup || saving.current) return;
    saving.current = true;
    setPending(true);
    setError("");
    try {
      await deleteWorkTypeGroup(deletingGroup.group_id);
      client.setQueryData<WorkTypeGroup[]>(groupsKey, current => current?.filter(group => group.group_id !== deletingGroup.group_id));
      void client.invalidateQueries({ queryKey: groupsKey });
      void client.invalidateQueries({ queryKey });
      setDeletingGroup(null);
      showActionSuccess(t("admin.categoryGroupDeleted"));
    } catch (cause) {
      if (cause instanceof ApiError && (cause.status === 404 || cause.status === 409)) {
        // Another administrator may have removed the group or changed its membership.
        void client.invalidateQueries({ queryKey: groupsKey });
        void client.invalidateQueries({ queryKey });
        setDeletingGroup(null);
        showActionError(t(cause.status === 404 ? "admin.categoryGroupMissing" : "admin.categoryGroupNotEmpty"));
      } else {
        setError(describeFormError(cause, t, t("admin.categoryGroupDeleteFailed")));
      }
    } finally {
      saving.current = false;
      setPending(false);
    }
  }

  return <main className="admin-page users-admin-page app-page-with-sidebar">
    <AppSidebar />
    <section className="admin-shell">
      <AdministrationTabs />
      <section className="admin-directory admin-categories">
        <header>
          <div><h2>{t("admin.artworkCategories")}</h2><p>{t("admin.artworkCategoriesDescription")}</p></div>
          {canCreate && canManageGroups && <button type="button" className="primary-button" disabled={!groups.data?.length} onClick={() => openForm(null)}>
            <Plus size={18} aria-hidden="true" />{t("admin.addCategory")}
          </button>}
        </header>
        {canManageGroups && <section className="admin-work-type-groups">
          <h3>{t("admin.categoryGroups")}</h3>
          <button type="button" className="admin-category-edit" onClick={() => openForm(null, {})}>{t("admin.addCategoryGroup")}</button>
          {groups.data?.map(group => <button type="button" className="admin-category-edit" key={group.group_id}
            onClick={() => openForm(null, { group })}>
            <WorkTypeLabel nameEn={group.name_en} label={language === "ar" ? group.name_ar : group.name_en} />
          </button>)}
        </section>}
        {groups.isError && <LoadError message={t("admin.categoryGroupsLoadFailed")} label={t("admin.tryAgain")} retry={() => void groups.refetch()} busy={groups.isFetching}/>}
        {types.isPending && <p role="status">{t("works.loadingTypes")}</p>}
        {types.isError && <LoadError message={t("admin.categoryLoadFailed")} label={t("admin.tryAgain")} retry={() => void types.refetch()} busy={types.isFetching}/>}
        {types.data && <table>
          <thead><tr>{nameFields.map(field => <th key={field} scope="col">{field === "ar" ? arabic : english}</th>)}<th scope="col">{t("admin.categoryGroup")}</th>{(canEdit || canDelete) && <th className="admin-category-delete-cell" scope="col">{t("admin.categoryActions")}</th>}</tr></thead>
          <tbody>{types.data.map(type => <tr key={type.type_id}>
            {nameFields.map(field => <td key={field}><span className="work-type-label">
              <WorkTypeIcon code={type.code} nameEn={type.name_en} />
              <bdi dir={field === "ar" ? "rtl" : "ltr"}>{field === "ar" ? type.name_ar : type.name_en}</bdi>
            </span></td>)}
            <td data-label={type.group ? t("admin.categoryGroup") : undefined}><WorkTypeLabel nameEn={type.group?.name_en} label={language === "ar" ? type.group?.name_ar : type.group?.name_en} /></td>
            {(canEdit || canDelete) && <td className="admin-category-delete-cell">
              {canEdit && <button type="button" className="admin-category-edit"
                disabled={canManageGroups && !groups.data?.length}
                onClick={() => openForm(type)}>{t("admin.editCategory")}</button>}
              {canDelete && <button type="button" className="admin-category-delete"
                aria-label={t("admin.deleteCategoryNamed").replace("{name}", language === "ar" ? type.name_ar : type.name_en)}
                onClick={() => { setError(""); setDeleting(type); }}>{t("admin.deleteCategory")}</button>}
            </td>}
          </tr>)}</tbody>
        </table>}

      </section>
    </section>
    <dialog ref={dialog} className="admin-category-dialog" aria-labelledby="add-category-title"
      onCancel={event => { if (saving.current) event.preventDefault(); }}
      onClose={() => { setEditing(null); setGroupForm(null); }}>
      <form key={groupForm ? groupForm.group?.group_id ?? "new-group" : editing?.type_id ?? "new"} onSubmit={submit}>
        <h2 id="add-category-title">{t(groupForm ? groupForm.group ? "admin.editCategoryGroup" : "admin.addCategoryGroup" : editing ? "admin.editCategory" : "admin.addCategory")}</h2>
        {nameFields.map(field => <label key={field}>{field === "ar" ? arabic : english}
          <input name={field} dir={field === "ar" ? "rtl" : "ltr"} required maxLength={120} disabled={pending}
            defaultValue={field === "ar" ? (groupForm?.group ?? editing)?.name_ar : (groupForm?.group ?? editing)?.name_en} />
        </label>)}
        {groupForm ? <label>{t("admin.categoryGroupOrder")}
          <input name="position" type="number" min={0} max={10000} required disabled={pending}
            defaultValue={groupForm.group?.position ?? Math.min(10000, Math.max(-1, ...(groups.data ?? []).map(group => group.position)) + 1)} />
        </label> : <label>{t("admin.categoryGroup")}
          <select name="group" defaultValue={editing?.group?.group_id ?? ""} required disabled={pending || Boolean(editing && !canManageGroups)}>
            <option value="" disabled>{t("admin.categoryGroupRequired")}</option>
            {groups.data?.map(group => <option key={group.group_id} value={group.group_id}>{language === "ar" ? group.name_ar : group.name_en}</option>)}
          </select>
        </label>}
        {error && !deletingGroup && !deleting && <p role="alert" className="form-message error-message">{error}</p>}
        <div className="admin-category-actions">
          {groupForm?.group && <button type="button" className="admin-category-delete" disabled={pending} onClick={() => {
            setDeletingGroup(groupForm.group ?? null);
            setError("");
            dialog.current?.close();
          }}>{t("admin.deleteCategoryGroup")}</button>}
          <button type="button" disabled={pending} onClick={() => dialog.current?.close()}>{t("exhibitions.cancel")}</button>
          <button type="submit" className="primary-button" disabled={pending || (!groupForm && !groups.data?.length && !(editing && !canManageGroups && editing.group))}>{t(pending ? "admin.applying" : groupForm ? "admin.saveCategoryGroup" : editing ? "admin.saveCategory" : "admin.addCategory")}</button>
        </div>
      </form>
    </dialog>
    {deleting && <ConfirmationDialog danger alert busy={pending} error={error}
      title={t("admin.deleteCategoryTitle")} description={t("admin.deleteCategoryDescription")}
      subject={<WorkTypeLabel code={deleting.code} nameEn={deleting.name_en} label={language === "ar" ? deleting.name_ar : deleting.name_en} />}
      confirmLabel={t("admin.deleteCategory")} busyLabel={t("admin.applying")}
      onConfirm={() => void confirmDelete()} onCancel={() => setDeleting(null)} />}
    {deletingGroup && <ConfirmationDialog danger alert busy={pending} error={error}
      title={t("admin.deleteCategoryGroup")} description={t("admin.deleteCategoryGroupDescription")}
      subject={language === "ar" ? deletingGroup.name_ar : deletingGroup.name_en}
      confirmLabel={t("admin.deleteCategoryGroup")} busyLabel={t("admin.applying")}
      onConfirm={() => void confirmGroupDelete()} onCancel={() => setDeletingGroup(null)} />}
  </main>;
}

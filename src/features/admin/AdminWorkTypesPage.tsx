import { WorkTypeIcon, WorkTypeLabel } from "../works/WorkTypeLabel";
import { LoadError } from "../layout/LoadError";
import { showActionSuccess } from "../layout/ActionSuccessFeedback";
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
import { createWorkType, deleteWorkType, getWorkTypes, editWorkType, type WorkType } from "../works/worksApi";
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
  const [editing, setEditing] = useState<WorkType | null>(null);
  const canCreate = Boolean(session && hasPermission(session.permissions, "work_types.create"));
  const canEdit = Boolean(session && hasPermission(session.permissions, "work_types.edit"));
  const canDelete = Boolean(session && hasPermission(session.permissions, "work_types.delete"));
  const allowed = canCreate || canEdit || canDelete;
  const queryKey = ["work-types"] as const;
  const types = useQuery({ queryKey, queryFn: getWorkTypes, enabled: allowed, staleTime: 300_000 });
  const english = t("admin.categoryEnglish");
  const arabic = t("admin.categoryArabic");
  const nameFields = language === "ar" ? ["ar", "en"] as const : ["en", "ar"] as const;

  if (!session) return <Navigate replace to={`/${language}/login`} />;
  if (!allowed) return <Navigate replace to={`/${language}`} />;

  function openCategoryForm(type: WorkType | null) {
    flushSync(() => {
      setEditing(type);
      setError("");
    });
    dialog.current?.showModal();
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!(editing ? canEdit : canCreate) || saving.current) return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    const nameEn = String(fields.get("en") ?? "").trim();
    const nameAr = String(fields.get("ar") ?? "").trim();
    if (!nameAr || !/[a-z0-9]/i.test(nameEn.normalize("NFKD"))) {
      setError(t("admin.categoryNamesRequired"));
      return;
    }

    saving.current = true;
    setPending(true);
    setError("");

    try {
      const saved = editing
        ? await editWorkType(editing.type_id, nameEn, nameAr)
        : await createWorkType(nameEn, nameAr);
      client.setQueryData<WorkType[]>(queryKey, current => current
        ? sortWorkTypes([...current.filter(type => type.type_id !== saved.type_id), saved])
        : current);
      void client.invalidateQueries({ queryKey });
      form.reset();
      dialog.current?.close();
      showActionSuccess(t(editing ? "admin.categoryUpdated" : "admin.categoryAdded"));
    } catch (cause) {
      setError(cause instanceof ApiError && cause.status === 409 ? t("admin.categoryDuplicate")
        : describeFormError(cause, t, t(editing ? "admin.categoryEditFailed" : "admin.categoryCreateFailed")));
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

  return <main className="admin-page users-admin-page app-page-with-sidebar">
    <AppSidebar />
    <section className="admin-shell">
      <AdministrationTabs />
      <section className="admin-directory admin-categories">
        <header>
          <div><h2>{t("admin.artworkCategories")}</h2><p>{t("admin.artworkCategoriesDescription")}</p></div>
          {canCreate && <button type="button" className="primary-button" onClick={() => openCategoryForm(null)}>
            <Plus size={18} aria-hidden="true" />{t("admin.addCategory")}
          </button>}
        </header>
        {types.isPending && <p role="status">{t("works.loadingTypes")}</p>}
        {types.isError && <LoadError message={t("admin.categoryLoadFailed")} label={t("admin.tryAgain")} retry={() => void types.refetch()} busy={types.isFetching}/>}
        {types.data && <table>
          <thead><tr>{nameFields.map(field => <th key={field} scope="col">{field === "ar" ? arabic : english}</th>)}{(canEdit || canDelete) && <th className="admin-category-delete-cell" scope="col">{t("admin.categoryActions")}</th>}</tr></thead>
          <tbody>{types.data.map(type => <tr key={type.type_id}>
            {nameFields.map(field => <td key={field}><span className="work-type-label">
              <WorkTypeIcon code={type.code} nameEn={type.name_en} />
              <bdi dir={field === "ar" ? "rtl" : "ltr"}>{field === "ar" ? type.name_ar : type.name_en}</bdi>
            </span></td>)}
            {(canEdit || canDelete) && <td className="admin-category-delete-cell">
              {canEdit && <button type="button" className="admin-category-edit"
                onClick={() => openCategoryForm(type)}>{t("admin.editCategory")}</button>}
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
      onClose={() => setEditing(null)}>
      <form key={editing?.type_id ?? "new"} onSubmit={submit}>
        <h2 id="add-category-title">{t(editing ? "admin.editCategory" : "admin.addCategory")}</h2>
        {nameFields.map(field => <label key={field}>{field === "ar" ? arabic : english}
          <input name={field} dir={field === "ar" ? "rtl" : "ltr"} required maxLength={120} disabled={pending}
            defaultValue={field === "ar" ? editing?.name_ar : editing?.name_en} />
        </label>)}
        {error && <p role="alert" className="form-message error-message">{error}</p>}
        <div className="admin-category-actions">
          <button type="button" disabled={pending} onClick={() => dialog.current?.close()}>{t("exhibitions.cancel")}</button>
          <button type="submit" className="primary-button" disabled={pending}>{t(pending ? "admin.applying" : editing ? "admin.saveCategory" : "admin.addCategory")}</button>
        </div>
      </form>
    </dialog>
    {deleting && <ConfirmationDialog danger alert busy={pending} error={error}
      title={t("admin.deleteCategoryTitle")} description={t("admin.deleteCategoryDescription")}
      subject={<WorkTypeLabel code={deleting.code} nameEn={deleting.name_en} label={language === "ar" ? deleting.name_ar : deleting.name_en} />}
      confirmLabel={t("admin.deleteCategory")} busyLabel={t("admin.applying")}
      onConfirm={() => void confirmDelete()} onCancel={() => setDeleting(null)} />}
  </main>;
}

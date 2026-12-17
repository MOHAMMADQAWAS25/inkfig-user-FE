import { NavLink } from "react-router-dom";
import { useI18n } from "../../i18n/I18nProvider";
import { hasAnyPermission, hasPermission } from "../../lib/permissions";
import { useAuth } from "../auth/AuthContext";
import "./administrationTabs.css";

export function AdministrationTabs() {
  const { session } = useAuth();
  const { language, t } = useI18n();
  if (!session || !hasAnyPermission(session.permissions, ["work_types.create", "work_types.edit", "work_types.delete", "work_type_groups.manage"])) return null;

  return <header className="administration-header">
    <h1>{t("nav.administration")}</h1>
    <nav className="administration-tabs" aria-label={t("nav.administration")}>
      {hasPermission(session.permissions, "users.read") && <NavLink to={`/${language}/admin/users`}>{t("admin.directory")}</NavLink>}
      <NavLink to={`/${language}/admin/artwork-categories`}>{t("admin.artworkCategories")}</NavLink>
      {(session.role === "admin" || session.role === "system_administrator") &&
        <NavLink to={"/" + language + "/admin/suggestions"}>{t("suggest.admin")}</NavLink>}
    </nav>
  </header>;
}

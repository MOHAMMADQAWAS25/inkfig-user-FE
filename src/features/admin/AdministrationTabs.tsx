import { NavLink } from "react-router-dom";
import { useI18n } from "../../i18n/I18nProvider";
import { hasAnyPermission, hasPermission } from "../../lib/permissions";
import { useAuth } from "../auth/AuthContext";
import "./administrationTabs.css";

export function AdministrationTabs() {
  const { session } = useAuth();
  const { language, t } = useI18n();
  if (!session) return null;
  const categories = hasAnyPermission(session.permissions, ["work_types.create", "work_types.edit", "work_types.delete", "work_type_groups.manage"]);

  return <header className="administration-header">
    <h1>{t("nav.administration")}</h1>
    <nav className="administration-tabs" aria-label={t("nav.administration")}>
      {hasPermission(session.permissions, "users.read") && <NavLink to={`/${language}/admin/users`}>{t("admin.directory")}</NavLink>}
      {categories && <NavLink to={`/${language}/admin/artwork-categories`}>{t("admin.artworkCategories")}</NavLink>}
      {(session.role === "admin" || session.role === "system_administrator") &&
        <NavLink to={"/" + language + "/admin/suggestions"}>{t("suggest.admin")}</NavLink>}
      {session.role === "system_administrator" && hasPermission(session.permissions, "system.manage") &&
        <NavLink to={"/" + language + "/admin/roles"}>{language === "ar" ? "\u0627\u0644\u0623\u062f\u0648\u0627\u0631 \u0648\u0627\u0644\u0635\u0644\u0627\u062d\u064a\u0627\u062a" : "Roles & Permissions"}</NavLink>}
    </nav>
  </header>;
}

import { hasAnyPermission, hasPermission } from "../../lib/permissions";
import type { AuthSession } from "../../shared/types";

export function canManageCategories(permissions: readonly string[]) {
  return hasAnyPermission(permissions, [
    "work_types.create", "work_types.edit", "work_types.delete", "work_type_groups.manage",
  ]);
}

export function administrationPath(session: Pick<AuthSession, "permissions" | "role"> | null) {
  if (!session) return null;
  if (hasPermission(session.permissions, "users.read")) return "users";
  if (canManageCategories(session.permissions)) return "artwork-categories";
  return session.role === "system_administrator" ? "roles" : null;
}

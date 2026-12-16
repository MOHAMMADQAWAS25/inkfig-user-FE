import { hasPermission } from "../../lib/permissions";
import type { Work } from "./worksApi";

type Editor = { userId: string; permissions: readonly string[] };

export function canEditWork(work: Work, editor: Editor | null | undefined): boolean {
  return canEditMetadata(editor, work.owner_user_id, Boolean(work.has_exhibition || work.exhibitions?.length));
}

export function canEditMetadata(editor: Editor | null | undefined, ownerId: string | undefined, exhibition: boolean) {
  if (!editor?.permissions || !hasPermission(editor.permissions, "works.upload")) return false;
  if (editor.userId === ownerId) return !exhibition || hasPermission(editor.permissions, "exhibition_works.edit");
  return hasPermission(editor.permissions, exhibition ? "exhibition_works.edit_any" : "works.edit_any");
}

export function canEditPendingSubmission(editor: Editor | null | undefined, ownerId: string | undefined): boolean {
  return Boolean(editor && editor.userId === ownerId &&
    hasPermission(editor.permissions, "works.upload") && hasPermission(editor.permissions, "exhibitions.participate"));
}

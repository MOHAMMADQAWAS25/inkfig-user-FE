import { hasPermission } from "../../lib/permissions";
import type { Work } from "./worksApi";

type Editor = { userId: string; permissions: readonly string[] };

export function canEditWork(work: Work, editor: Editor | null | undefined): boolean {
  return canEditMetadata(editor, work.owner_user_id, Boolean(work.has_exhibition || work.exhibitions?.length));
}

export function canEditMetadata(editor: Editor | null | undefined, ownerId: string | undefined, exhibition: boolean) {
  if (!editor?.permissions) return false;
  if (editor.userId === ownerId) return hasPermission(editor.permissions, exhibition ? "exhibition_works.edit" : "works.edit_own");
  return hasPermission(editor.permissions, exhibition ? "exhibition_works.edit_any" : "works.edit_any");
}

export function canEditPendingSubmission(editor: Editor | null | undefined, ownerId: string | undefined): boolean {
  return Boolean(editor && editor.userId === ownerId &&
    hasPermission(editor.permissions, "works.edit_own") && hasPermission(editor.permissions, "exhibitions.participate"));
}

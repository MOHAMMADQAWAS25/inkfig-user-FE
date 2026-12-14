import { hasPermission } from "../../lib/permissions";
import type { Work } from "./worksApi";

type Editor = { userId: string; permissions: readonly string[] };

export function canEditWork(work: Work, editor: Editor | null | undefined): boolean {
  if (!editor || editor.userId !== work.owner_user_id || !hasPermission(editor.permissions, "works.upload")) return false;
  const exhibitionWork = work.has_exhibition || Boolean(work.exhibitions?.length);
  return !exhibitionWork || hasPermission(editor.permissions, "exhibition_works.edit");
}

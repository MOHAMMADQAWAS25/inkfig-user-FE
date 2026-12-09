import type { TranslationKey } from "../../i18n/resources";
import { isValidWorkUrl } from "./worksApi";

export const MAX_WEB_WORK_LINKS = 5;

export function validateWorkLinks(
  links: readonly { url: string; label?: string | null }[],
): TranslationKey | null {
  const used = links.filter(link => link.url.trim() || link.label?.trim());
  if (used.length > MAX_WEB_WORK_LINKS) return "works.linkLimit";
  if (used.some(link => (link.label?.trim().length ?? 0) > 20)) return "validation.linkLabel";
  const urls = used.map(link => link.url.trim());
  if (urls.some(url => !url)) return "works.missingLinkUrl";
  if (urls.some(url => !isValidWorkUrl(url))) return "works.invalidLink";
  if (new Set(urls).size !== urls.length) return "works.duplicateLink";
  return null;
}

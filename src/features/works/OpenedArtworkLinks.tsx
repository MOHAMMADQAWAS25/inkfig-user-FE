import { Link2 } from "lucide-react";
import { useI18n } from "../../i18n/I18nProvider";
import { ArtworkDisclosure } from "./ArtworkDisclosure";
import type { WorkLink } from "./worksApi";

export function OpenedArtworkLinks({ links, className }: { links: WorkLink[]; className?: string }) {
  const { t } = useI18n();
  return <ArtworkDisclosure kind="links" className={className}>
    <div className="artwork-related-links">
      {links.map((link, index) => <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer">
        <Link2 size={16} aria-hidden="true" />
        <span dir="auto">{link.label?.trim() || t("works.openLink") + " " + (index + 1)}</span>
      </a>)}
    </div>
  </ArtworkDisclosure>;
}

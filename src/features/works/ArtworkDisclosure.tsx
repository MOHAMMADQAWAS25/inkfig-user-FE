import { useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { useI18n } from "../../i18n/I18nProvider";

import "./artworkDisclosure.css";

export function ArtworkDisclosure({ kind, className, children, onExpandedChange }: {
  kind: "tags" | "description" | "links" | "notification";
  onExpandedChange?: (expanded: boolean) => void;
  className?: string;
  children: ReactNode;
}) {
  const { t } = useI18n();
  const content = useRef<HTMLDivElement>(null);
  const id = useId();
  const [expanded, setExpanded] = useState(false);
  const [limit, setLimit] = useState<number | null>(null);

  useLayoutEffect(() => {
    const node = content.current;
    if (!node) return;
    const measure = () => {
      if (kind === "description" || kind === "notification") {
        const paragraph = node.querySelector<HTMLElement>(kind === "description" ? "p" : ".notification-message");
        if (!paragraph) return;
        const style = window.getComputedStyle(paragraph);
        const lineHeight = Number.parseFloat(style.lineHeight) || Number.parseFloat(style.fontSize) * 1.2;
        const height = Math.ceil(lineHeight * (kind === "description" ? 3 : 2));
        setLimit(paragraph.scrollHeight > height + 1 ? height : null);
        return;
      }

      let rows = 0;
      let rowBottom = 0;
      let visibleBottom = 0;
      const rowLimit = kind === "links" ? 1 : 2;
      const tags = node.querySelectorAll<HTMLElement>(kind === "links"
        ? ".artwork-related-links a"
        : ".artwork-page-category, .artwork-modal-type-tag, .work-exhibition-tag");
      for (const tag of tags) {
        const top = tag.offsetTop;
        const bottom = top + tag.offsetHeight;
        if (tag.offsetHeight && (rows === 0 || top >= rowBottom)) rows++;
        rowBottom = Math.max(rowBottom, bottom);
        if (rows <= rowLimit) visibleBottom = Math.max(visibleBottom, bottom);
        tag.inert = !expanded && rows > rowLimit;
      }
      setLimit(rows > rowLimit ? visibleBottom : null);
    };
    measure();
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
    observer?.observe(node);
    window.addEventListener("resize", measure);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [children, expanded, kind]);

  const collapsed = limit !== null && !expanded;
  return <div className={className}>
    <div className="artwork-disclosure-viewport" data-collapsed={collapsed}
      style={collapsed ? { maxHeight: limit } : undefined}>
      <div id={id} ref={content} className="artwork-disclosure-content">{children}</div>
    </div>
    {limit !== null && <button className="artwork-disclosure-toggle" type="button"
      aria-controls={id} aria-expanded={expanded}
      onClick={() => {
        setExpanded(!expanded);
        onExpandedChange?.(!expanded);
      }}>
      {t(expanded ? "artwork.showLess" : "artwork.showMore")}
      <ChevronDown size={16} aria-hidden="true" />
    </button>}
  </div>;
}

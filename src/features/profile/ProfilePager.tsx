import { useEffect, useState, type ReactNode } from "react";
import { useMobileViewport } from "../../lib/useMobileViewport";
import { useProfileSwipe } from "./useProfileSwipe";
import { useI18n } from "../../i18n/I18nProvider";

type Section = "posts" | "saved" | "likes";
const sections: Section[] = ["posts", "saved", "likes"];

export function ProfilePager({ section, select, enabled, children }: { section: Section; select: (section: Section) => void; enabled: boolean; children: (section: Section, loadMedia: boolean) => ReactNode }) {
  const mobile = useMobileViewport();
  const { language } = useI18n();
  const rtl = language === "ar";
  const swipe = useProfileSwipe(enabled, section, select, rtl);
  const [visited, setVisited] = useState<ReadonlySet<Section>>(() => new Set());
  useEffect(() => {
    if (mobile && enabled) setVisited(previous => previous.has(section) ? previous : new Set([...previous, section]));
  }, [mobile, enabled, section]);
  if (!mobile || !enabled) return <div key={section} className="profile-sections">{children(section, true)}</div>;
  return <div className="profile-swipe-area" {...swipe}>
    <div className="profile-swipe-track" dir="ltr">
      {sections.map((page, index) => <div key={page} className="profile-swipe-slide" dir={rtl ? "rtl" : "ltr"} style={{ left: `${(rtl ? sections.length - 1 - index : index) * 100}%` }} data-active={section === page} aria-hidden={section !== page} inert={section !== page}>
        <div className="profile-sections">{children(page, page === section || visited.has(page))}</div>
      </div>)}
    </div>
  </div>;
}

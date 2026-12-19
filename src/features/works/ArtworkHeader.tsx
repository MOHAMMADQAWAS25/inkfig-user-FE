import { LogIn, LogOut, UserRound } from "lucide-react";
import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "../auth/AuthContext";
import { useI18n } from "../../i18n/I18nProvider";
import { getPublicProfile } from "../profile/profileApi";
import { ProfileAvatar } from "../profile/ProfileAvatar";
import { GallerySearch } from "../home/GallerySearch";
import { SmoothDetails } from "../layout/SmoothDetails";
import { useDismissOnly } from "../layout/useDismissOnly";
import { ThemeToggle } from "../../theme/ThemeToggle";
import { LanguageToggle } from "../../i18n/LanguageToggle";

/** Search delegates to the existing home results route; account selection keeps its scope. */
export function ArtworkHeader() {
  const { session, signOut } = useAuth(), { language, t } = useI18n();
  const [menuOpen, setMenuOpen] = useState(false);
  const menu = useRef<HTMLDetailsElement>(null);
  useDismissOnly(menuOpen, target => Boolean(menu.current?.contains(target)), () => menu.current?.removeAttribute("open"));
  const profile = useQuery({ queryKey: ["artwork-header-profile", session?.userId], enabled: session?.permissions.includes("profile.read_own") ?? false, queryFn: () => getPublicProfile(session!.userId, session!.userId), staleTime: 60_000 });
  return <header className="artwork-header">
    <GallerySearch />
    <SmoothDetails className="gallery-profile-menu artwork-header-menu" ref={menu} onToggle={event => setMenuOpen(event.currentTarget.open)}>
      <summary aria-label={t("home.profileMenu")} title={t("home.profileMenu")}>{session ? <ProfileAvatar name={session.fullName || "InkFig"} url={profile.data?.avatar_url} language={language}/> : <UserRound size={22} aria-hidden="true"/>}</summary>
      {menuOpen && <div className="gallery-profile-popover">
        {session && !session.permissions.includes("profile.read_own") ? <span className="gallery-profile-identity" dir="auto">{session.fullName}</span> : session ? <Link className="gallery-profile-identity" to={`/${language}/profile`}><ProfileAvatar name={session.fullName || "InkFig"} url={profile.data?.avatar_url} language={language}/><div><strong dir="auto">{session.fullName}</strong><small dir="auto"><bdi dir="ltr">{session.email}</bdi></small></div></Link> : <Link to={`/${language}/login`}><LogIn aria-hidden="true" size={18}/>{t("auth.signIn")}</Link>}
        <div className="gallery-profile-preferences"><span>{t("home.preferences")}</span><div><LanguageToggle/><ThemeToggle/></div></div>
        {session && <button type="button" onClick={signOut}><LogOut aria-hidden="true" size={18}/>{t("nav.logout")}</button>}
      </div>}
    </SmoothDetails>
  </header>;
}

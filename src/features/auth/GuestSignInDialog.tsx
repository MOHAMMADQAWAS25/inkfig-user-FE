import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Heart, Bookmark, UserRoundPlus, Star, Images, Flag, Settings, Upload, X } from "lucide-react";
import { useI18n } from "../../i18n/I18nProvider";
import { usePageScrollLock } from "../layout/usePageScrollLock";
import { useAuth } from "./AuthContext";
import "./guestSignIn.css";

const icons = {
  like: Heart,
  save: Bookmark,
  follow: UserRoundPlus,
  rate: Star,
  participate: Images,
  submissions: Images,
  reportUser: Flag,
  report: Flag,
  upload: Upload,
  saved: Bookmark,
  settings: Settings,
};
type Action = keyof typeof icons;
const promptEvent = "inkfig:guest-sign-in";

export function askGuest(action: Action) {
  window.dispatchEvent(new CustomEvent(promptEvent, { detail: action }));
}

export function guestLink(action: Action) {
  return (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    askGuest(action);
  };
}

export function GuestSignInDialog() {
  const { session } = useAuth();
  const { language, t } = useI18n();
  const navigate = useNavigate();
  const { key } = useLocation();
  const dialog = useRef<HTMLDialogElement>(null);
  const [action, setAction] = useState<Action | null>(null);
  usePageScrollLock(Boolean(action));

  useEffect(() => {
    setAction(null);
    if (session) return;
    function show(event: Event) {
      const next = (event as CustomEvent<Action>).detail;
      if (Object.hasOwn(icons, next)) setAction(next);
    }
    window.addEventListener(promptEvent, show);
    return () => window.removeEventListener(promptEvent, show);
  }, [session, key]);

  useLayoutEffect(() => {
    const node = dialog.current;
    if (!node || !action) return;
    node.showModal();
    node.querySelector<HTMLButtonElement>(".guest-primary")?.focus({ preventScroll: true });
    return () => node.close();
  }, [action]);

  if (!action) return null;
  const Icon = icons[action];
  const close = () => setAction(null);
  return <dialog className="guest-sign-in" ref={dialog} dir={language === "ar" ? "rtl" : "ltr"}
    aria-labelledby="guest-title" aria-describedby="guest-description"
    onCancel={event => { event.preventDefault(); close(); }}
    onClick={event => { if (event.target === event.currentTarget) close(); }}
    onKeyDown={event => {
      if (event.key === "Escape") { event.stopPropagation(); event.preventDefault(); close(); }
    }}>
    <div className="guest-inner">
      <button type="button" aria-label={t("guest.close")} className="guest-close" onClick={close}><X size={18}/></button>
      <div className="guest-symbol"><Icon size={30} strokeWidth={1.8} aria-hidden/></div>
      <h2 id="guest-title">{t(`guest.${action}.title`)}</h2>
      <p id="guest-description">{t(`guest.${action}.detail`)}</p>
      <button type="button" className="guest-primary" onClick={() => navigate(`/${language}/login`)}>{t("auth.signIn")}</button>
      <button type="button" className="guest-secondary" onClick={() => navigate(`/${language}/signup`)}>{t("auth.createAccount")}</button>
    </div>
  </dialog>;
}

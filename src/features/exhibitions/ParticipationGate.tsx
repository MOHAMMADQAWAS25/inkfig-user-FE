import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, MailCheck, ShieldCheck, X } from "lucide-react";
import { ApiError } from "../../api/httpClient";
import { useI18n } from "../../i18n/I18nProvider";
import type { TranslationKey } from "../../i18n/resources";
import { participation, type ParticipationStatus } from "./participationApi";
import "./participationGate.css";

const reasons: Record<string, TranslationKey> = {
  closed: "participation.closed", blocked: "participation.blocked",
  not_eligible: "participation.denied", college: "exhibitions.collegeMismatch",
  capacity: "participation.capacity", resubmission: "participation.resubmission",
  invalid: "participation.invalid", expired: "participation.expired",
  attempts: "participation.attempts", limited: "participation.limited",
  changed: "participation.changed", delivery: "participation.delivery",
};
function clock(seconds: number) {
  return Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
}

export function ParticipationGate({ exhibition, source, children }: {
  exhibition: string; source?: string; children: (name: string) => ReactNode;
}) {
  const { language, t } = useI18n();
  const navigate = useNavigate();
  const back = "/" + language + "/exhibition/" + encodeURIComponent(exhibition) + (source ? "/submissions" : "");
  const [status, setStatus] = useState<ParticipationStatus>();
  const [error, setError] = useState<TranslationKey>();
  const [busy, setBusy] = useState(true);
  const [code, setCode] = useState("");
  const [expires, setExpires] = useState(0);
  const [retry, setRetry] = useState(0);
  const [now, setNow] = useState(Date.now);
  const inflight = useRef<AbortController | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const waiting = Math.max(0, Math.ceil((retry - now) / 1000));
  const remaining = Math.max(0, Math.ceil((expires - now) / 1000));
  const open = status?.verified === false;
  const ticking = open && (remaining > 0 || waiting > 0);

  const run = useCallback(async (action: "status" | "send" | "verify", digits?: string) => {
    if (inflight.current) return;
    const controller = new AbortController();
    inflight.current = controller;
    setBusy(true);
    setError(undefined);
    try {
      const next = await participation(exhibition, source, action, digits, controller.signal);
      if (controller.signal.aborted) return;
      const time = Date.now();
      setNow(time);
      setCode("");
      setStatus(next);
      setExpires(next.expires_in_seconds ? time + next.expires_in_seconds * 1000 : 0);
      setRetry(time + next.resend_after_seconds * 1000);
    } catch (cause) {
      if (controller.signal.aborted) return;
      const api = cause instanceof ApiError ? cause : undefined;
      if (api?.retryAfterSeconds) {
        setNow(Date.now());
        setRetry(Date.now() + api.retryAfterSeconds * 1000);
      }
      if (api?.status === 403 || api?.status === 401 || api?.status === 422) setStatus(undefined);
      if (api?.message === "expired" || api?.message === "attempts") setExpires(0);
      if (action === "verify") setCode("");
      setError((api && Object.hasOwn(reasons, api.message)) ? reasons[api.message]
        : api?.status === 403 ? "participation.denied" : "participation.error");
    } finally {
      if (!controller.signal.aborted) {
        inflight.current = null;
        setBusy(false);
      }
    }
  }, [exhibition, source]);

  useEffect(() => {
    const id = window.setTimeout(() => void run("status"), 0);
    return () => {
      clearTimeout(id);
      inflight.current?.abort();
      inflight.current = null;
    };
  }, [run]);
  useEffect(() => {
    if (!ticking) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [ticking]);
  useEffect(() => {
    if (open && dialog.current) {
      dialog.current.showModal();
      dialog.current.querySelector("h1")?.focus();
    }
  }, [open]);
  useEffect(() => {
    if (expires && !busy) input.current?.focus();
  }, [expires, busy]);

  if (status?.verified === true) return <>{children(status.exhibition_name)}</>;
  if (!open) return <main className="participation-screen">
    <section className="participation-note">
      <p role="status">{t(error ?? "participation.checking")}</p>
      {error && <div>
        {error === "participation.error" && <button className="primary-button" onClick={() => void run("status")}>{t("participation.retry")}</button>}
        <Link to={back} replace>{t("exhibitions.backToExhibition")}</Link>
      </div>}
    </section>
  </main>;
  const cancel = () => navigate(back, { replace: true });
  return <main className="participation-screen">
    <dialog ref={dialog} className="participation-modal" aria-labelledby="participation-title"
      aria-describedby="participation-description" onCancel={event => { event.preventDefault(); cancel(); }}>
      <button className="participation-close" onClick={cancel} aria-label={t("participation.cancel")}><X size={19}/></button>
      <div className="participation-symbol"><MailCheck size={28}/></div>
      <p className="participation-event" dir="auto">{status.exhibition_name}</p>
      <h1 id="participation-title" tabIndex={-1}>{t(remaining ? "participation.enter" : "participation.title")}</h1>
      <p id="participation-description">{t(remaining ? "participation.sent" : "participation.intro")}</p>
      <strong dir="ltr">{status.masked_email}</strong>
      <form onSubmit={event => {
        event.preventDefault();
        if (busy) return;
        if (remaining && code.length === 6) void run("verify", code);
        if (!remaining && !waiting) void run("send");
      }}>
        {!!remaining && <>
          <input ref={input} type="text" dir="ltr" autoComplete="one-time-code" inputMode="numeric"
            aria-label={t("auth.verificationCode")} pattern="[0-9]{6}" required readOnly={busy}
            placeholder="000000" value={code} onChange={event => setCode(event.target.value
              .replace(/[٠-٩۰-۹]/g, digit => String(digit.charCodeAt(0) & 15)).replace(/[^0-9]/g, "").slice(0, 6))}/>
          <small>{t("participation.expires")} <bdi>{clock(remaining)}</bdi></small>
        </>}
        {(error || (!!expires && !remaining)) && <p role="alert">{t(error ?? "participation.expired")}</p>}
        <button className="primary-button" disabled={busy || (remaining ? code.length !== 6 : waiting > 0)}>
          {remaining ? <ShieldCheck size={19}/> : <ArrowRight size={18}/>}
          {t(busy ? "participation.wait" : remaining ? "participation.verify" : "participation.send")}
        </button>
        {(!!remaining || !!waiting) && <button type="button" disabled={busy || waiting > 0} className="participation-resend" onClick={() => void run("send")}>
          {t("participation.resend")}{waiting > 0 && <> · <bdi>{clock(waiting)}</bdi></>}
        </button>}
        <button type="button" className="participation-cancel" onClick={cancel}>{t("participation.cancel")}</button>
      </form>
    </dialog>
  </main>;
}

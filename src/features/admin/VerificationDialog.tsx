import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { describeActionError } from "../../api/describeActionError";
import { ApiError } from "../../api/httpClient";
import { useI18n } from "../../i18n/I18nProvider";
import { resendVerification } from "../auth/registrationApi";
import { showActionSuccess } from "../layout/ActionSuccessFeedback";
import { ConfirmationDialog } from "../layout/ConfirmationDialog";
import { ProfileAvatar } from "../profile/ProfileAvatar";
import { getVerification, verifySignup, type ManagedUser, type VerificationDetails } from "./administrationApi";
import "./verification.css";

interface Props {
  user: ManagedUser;
  actorId: string;
  onClose: () => void;
  onSaved: () => void;
}

export function VerificationDialog({ user, actorId, onClose, onSaved }: Props) {
  const { language, t } = useI18n();
  const [reason, setReason] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState<VerificationDetails>();
  const [retryAt, setRetryAt] = useState(0);
  const [sent, setSent] = useState(false);
  const query = useQuery({
    queryKey: ["managed-verification", actorId, user.user_id],
    queryFn: ({ signal }) => getVerification(user.user_id, signal),
    gcTime: 0, retry: false, refetchOnWindowFocus: false, refetchOnReconnect: false,
  });
  useEffect(() => {
    if (!retryAt) return;
    const timer = window.setTimeout(() => { setRetryAt(0); setSent(false); }, Math.max(0, retryAt - Date.now()));
    return () => window.clearTimeout(timer);
  }, [retryAt]);

  const data = saved ?? query.data;
  const pending = data?.method === "pending";
  const manual = pending && data.can_verify;
  const valid = confirmed && reason.trim().length >= 3;

  async function submit() {
    if (!manual || !valid || busy) return;
    setBusy(true);
    setError("");
    try {
      const result = await verifySignup(user, reason.trim(), confirmed);
      setSaved(result);
      onSaved();
      if (result.notification_sent === false) setError(t("admin.verification.noticeFailed"));
      else showActionSuccess(t("admin.verification.success"));
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        setError(t("admin.verification.conflict"));
        onSaved();
        void query.refetch();
      } else setError(describeActionError(err, t, t("admin.verification.saveFailed")));
    } finally { setBusy(false); }
  }

  async function resend() {
    if (!pending || busy || retryAt) return;
    setBusy(true);
    setError("");
    try {
      const result = await resendVerification(user.email);
      setRetryAt(Date.now() + result.resend_after_seconds * 1000);
      setSent(true);
    } catch (err) {
      if (err instanceof ApiError && err.status === 429) {
        if (err.retryAfterSeconds) setRetryAt(Date.now() + err.retryAfterSeconds * 1000);
        setError(t("admin.verification.wait"));
      } else if (err instanceof ApiError && err.status === 404) {
        setError(t("admin.verification.conflict"));
        onSaved();
        void query.refetch();
      } else setError(describeActionError(err, t, t("admin.verification.sendFailed")));
    } finally { setBusy(false); }
  }

  return <ConfirmationDialog
    title={t("admin.verification.title")} subject={user.full_name} description={user.email}
    onCancel={onClose} onConfirm={manual ? submit : onClose} busy={busy}
    confirmLabel={manual ? t("admin.verification.verify") : t("admin.verification.close")}
    closeOnly={!manual} confirmDisabled={manual && !valid} inlineError error={error}>
    <div className="proof-info">
      {query.isPending && <p role="status">{t("admin.verification.loading")}</p>}
      {query.isError && <><p role="alert">{describeActionError(query.error, t, t("admin.verification.failed"))}</p>
        <button type="button" className="restriction-change-button" onClick={() => void query.refetch()}>{t("admin.tryAgain")}</button></>}
      {data && <div><span>{t("admin.verification.status")}</span>
        <span className={pending ? "admin-status suspended" : "admin-status active"}><i/>
          {pending ? t("admin.verification.pending") : t("admin.verification.verified")}
        </span>
      </div>}
      {data && data.method !== "pending" && <>
        <div><span>{t("admin.verification.method")}</span><b>{t(`admin.verification.${data.method}`)}</b></div>
        {data.reviewer_name && <div><span>{t("admin.verification.by")}</span>
          <b className="proof-user"><span className="admin-user-avatar">
            <ProfileAvatar name={data.reviewer_name} url={data.reviewer_avatar} language={language} className="admin-user-avatar-content"/>
          </span><bdi>{data.reviewer_name}</bdi></b></div>}
        {data.verified_at && <div><span>{t("admin.verification.at")}</span>
          <b>{new Intl.DateTimeFormat(language === "ar" ? "ar-PS-u-nu-latn" : "en-US", {
            day:"numeric", month:"short", year:"numeric", hour:"numeric", minute:"2-digit",
          }).format(new Date(data.verified_at))}</b></div>}
      </>}
    </div>
    {data?.reason && <div className="proof-note"><strong>{t("admin.verification.reason")}</strong>
      <blockquote data-user-text="" dir="auto">{data.reason}</blockquote></div>}
    {pending && <button type="button" className="restriction-change-button" disabled={busy || !!retryAt}
      onClick={resend}>{sent ? t("admin.verification.sent") : t("admin.verification.resend")}</button>}
    {manual && <>
      <label>{t("admin.verification.explain")}<textarea dir="auto" data-user-text="" maxLength={255} disabled={busy}
        placeholder={t("admin.verification.placeholder")} value={reason} onChange={e => setReason(e.target.value)}/></label>
      <label className="proof-checkbox"><input type="checkbox" disabled={busy} checked={confirmed}
        onChange={e => setConfirmed(e.target.checked)}/>{t("admin.verification.confirm")}</label>
      <small className="confirmation-description">{t("admin.verification.hint")}</small>
    </>}
  </ConfirmationDialog>;
}

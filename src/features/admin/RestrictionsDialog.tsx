import { LoadError } from "../layout/LoadError";
import { useState } from "react";
import { useInfiniteQuery, useQuery, useQueryClient } from "@tanstack/react-query";
import { describeActionError } from "../../api/describeActionError";
import { useI18n } from "../../i18n/I18nProvider";
import { hasPermission } from "../../lib/permissions";
import { useAuth } from "../auth/AuthContext";
import { blockParticipant, getParticipantBlocks, unblockParticipant } from "../exhibitions/exhibitionApi";
import { showActionSuccess } from "../layout/ActionSuccessFeedback";
import { ConfirmationDialog } from "../layout/ConfirmationDialog";
import { setReporterRestriction } from "../reports/reportsApi";
import { getRestrictions, setManagedUserStatus, setRestriction, type Restrictions } from "./administrationApi";
import "./restrictions.css";

type Scope = "publishing" | "participation" | "reporting" | "single" | "account";
type Props = { userId: string; name: string; participationOnly?: Restrictions; onClose: () => void };

export function RestrictionsDialog({userId, name, participationOnly, onClose}: Props) {
  const { session } = useAuth();
  const { t, language } = useI18n();
  const client = useQueryClient();
  const [scope, setScope] = useState<Scope | null>(participationOnly ? "participation" : null);
  const [selected, setSelected] = useState("");
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const grants = session?.permissions ?? [];
  const access = useQuery({
    enabled: !participationOnly,
    queryKey: ["user-restrictions", session?.userId, userId],
    queryFn: ({signal}) => getRestrictions(userId, signal),
    gcTime: 0, retry: false, refetchOnWindowFocus: false,
  });
  // Confirm the exact action selected in the reviewer menu, even if another admin acts.
  const state = participationOnly ?? access.data;
  const canReport = state && ["user", "supervisor"].includes(state.role) && hasPermission(grants, "reports.manage");
  const canBlockOne = hasPermission(grants, "exhibitions.manage");
  const exhibitions = useInfiniteQuery({
    queryKey: ["participant-blocks", session?.userId, userId],
    queryFn: ({pageParam, signal}) => getParticipantBlocks(userId, pageParam, signal),
    initialPageParam: 0, getNextPageParam: page => page.next_cursor ?? undefined,
    enabled: !!state && canBlockOne && scope === "single", retry: false, gcTime: 0,
    refetchOnWindowFocus: false,
  });
  const choices = exhibitions.data?.pages.flatMap(page => page.items) ?? [];
  const exhibition = choices.find(item => item.exhibition_id === selected);
  const scopes: Scope[] = participationOnly ? ["participation"] : ["publishing", "participation"];
  if (!participationOnly) {
    if (canReport) scopes.push("reporting");
    if (canBlockOne) scopes.push("single");
    scopes.push("account");
  }
  const flags = {
    publishing: state?.publishing_blocked, participation: state?.participation_blocked,
    reporting: state?.reporting_blocked, single: exhibition ? exhibition.reason !== null : undefined,
    account: state ? !state.is_active : undefined,
  };
  const blocked = scope && flags[scope];
  const ready = !!state && scope && scopes.includes(scope) && typeof blocked === "boolean" &&
    (scope !== "single" || (exhibition && (blocked || reason.trim().length >= 3)));
  const label = scope === "account" ? t(blocked ? "admin.activate" : "admin.suspend")
    : t(blocked ? "blocks.restore" : "blocks.block");

  async function save() {
    if (!ready || busy || !scope) return;
    setBusy(true);
    setError("");
    try {
      if (scope === "account") await setManagedUserStatus(userId, !!blocked);
      else if (scope === "reporting") await setReporterRestriction(userId, !blocked);
      else if (scope === "single") {
        if (blocked) await unblockParticipant(selected, userId);
        else await blockParticipant(selected, userId, reason.trim());
        window.dispatchEvent(new Event("inkfig:exhibition-artwork-changed"));
      } else await setRestriction(userId, scope, !blocked);
      if (scope === "account") void client.invalidateQueries({queryKey: ["admin-users"]});
      showActionSuccess(t("blocks.updated"));
      onClose();
    } catch (cause) {
      setError(describeActionError(cause, t, t("admin.statusChangeFailed")));
    } finally { setBusy(false); }
  }

  return <ConfirmationDialog title={participationOnly
    ? t(participationOnly.participation_blocked ? "blocks.unblockAll" : "blocks.blockAll")
    : t("blocks.title")} subject={name}
    confirmLabel={ready ? label : t("exhibitions.confirm")} confirmDisabled={!ready}
    busy={busy} danger={!!ready && !blocked} onConfirm={() => void save()} onCancel={onClose}
    error={error}>
    {!participationOnly && access.isPending && <p role="status">{t("admin.loading")}</p>}
    {!participationOnly && access.isError && <LoadError message={describeActionError(access.error, t, t("admin.loadFailed"))}
      label={t("admin.tryAgain")} busy={access.isFetching} retry={() => void access.refetch()}/>}
    {state && <fieldset disabled={busy} className="restriction-options">
      {scopes.map(key => <label key={key} className="restriction-option">
        <input type="radio" name="scope" checked={scope === key} onChange={() => { setScope(key); setError(""); }}/>
        <span>{t(`blocks.${key}`)}</span>
        {typeof flags[key] === "boolean" && <small data-blocked={flags[key]}>{t(flags[key] ? "blocks.blocked" : "blocks.allowed")}</small>}
      </label>)}
      {scope === "single" && <>
        <select aria-label={t("blocks.choose")} value={selected} onChange={e => {
          setSelected(e.target.value); setReason(""); setError("");
        }}>
          <option value="">{t(exhibitions.isPending ? "admin.loading" : "blocks.choose")}</option>
          {choices.map(item => <option key={item.exhibition_id} value={item.exhibition_id}>
            {item.name} · {new Date(item.event_at).toLocaleDateString(language)}{item.reason ? " · " + t("blocks.blocked") : ""}
          </option>)}
        </select>
        {exhibitions.isError ? <LoadError message={t("admin.loadFailed")} label={t("admin.tryAgain")}
          busy={exhibitions.isFetching} retry={() => exhibitions.isFetchNextPageError ? void exhibitions.fetchNextPage() : void exhibitions.refetch()}/>
          : exhibitions.hasNextPage && <button type="button" className="restriction-more"
            disabled={exhibitions.isFetching} onClick={() => void exhibitions.fetchNextPage()}>{t("exhibitions.more")}</button>}
        {exhibition && (blocked ? <blockquote dir="auto">{exhibition.reason}</blockquote> :
          <label>{t("exhibitions.reason")}<textarea required minLength={3} maxLength={255} value={reason}
            onChange={e => setReason(e.target.value)}/></label>)}
      </>}
      {scope && <p className="confirmation-description">{scope === "account"
        ? t(blocked ? "admin.confirmActivateDescription" : "admin.confirmSuspendDescription").replace("{name}", name)
        : scope === "participation" && blocked ? t("blocks.unblockAllHint")
        : t(`blocks.${scope}Hint`)}</p>}
    </fieldset>}
  </ConfirmationDialog>;
}

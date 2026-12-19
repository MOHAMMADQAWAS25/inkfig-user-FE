import { BlockDuration, Deadline, type Duration } from "./BlockDuration";
import { isolateText } from "../../i18n/isolateText";
import { BlockLevelPicker, type BlockChoice } from "../exhibitions/ExhibitionRestriction";
import { LoadError } from "../layout/LoadError";
import { useState } from "react";
import { SlidersHorizontal } from "lucide-react";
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
type Props = { userId: string; name: string; participationOnly?: Restrictions; publishingOnly?: boolean; onSaved?: () => void; onClose: () => void };

export function RestrictionsDialog({userId, name, participationOnly, publishingOnly, onSaved, onClose}: Props) {
  const { session } = useAuth();
  const { t, language } = useI18n();
  const client = useQueryClient();
  const [selectedScope, setScope] = useState<Scope | null>(publishingOnly ? "publishing" : participationOnly ? "participation" : null);
  const [selected, setSelected] = useState("");
  const [choice, setChoice] = useState<BlockChoice>();
  const [duration,setDuration] = useState<Duration>();
  const [editDuration,setEditDuration] = useState(false);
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
  const canBlockExhibitions = state?.role === "user";
  const canBlockOne = canBlockExhibitions && hasPermission(grants, "exhibitions.manage");
  const scopes: Scope[] = participationOnly ? [] : ["publishing"];
  // Promotions must not strand an existing restriction or allow it to be extended.
  if (!publishingOnly && (canBlockExhibitions || state?.participation_blocked)) scopes.push("participation");
  if (!participationOnly && !publishingOnly) {
    if (canReport) scopes.push("reporting");
    if (canBlockOne) scopes.push("single");
    if (state?.account_state !== "unverified" && state?.account_state !== "self_deactivated") {
      scopes.push("account");
    }
  }
  const scope = selectedScope && scopes.includes(selectedScope) ? selectedScope : null;
  const exhibitions = useInfiniteQuery({
    queryKey: ["participant-blocks", session?.userId, userId],
    queryFn: ({pageParam, signal}) => getParticipantBlocks(userId, pageParam, signal),
    initialPageParam: 0, getNextPageParam: page => page.next_cursor ?? undefined,
    enabled: !!state && canBlockOne && scope === "single", retry: false, gcTime: 0,
    refetchOnWindowFocus: false,
  });
  const choices = exhibitions.data?.pages.flatMap(page => page.items) ?? [];
  const exhibition = choices.find(item => item.exhibition_id === selected);
  const flags = {
    publishing: state?.publishing_blocked, participation: state?.participation_blocked,
    reporting: state?.reporting_blocked, single: exhibition ? exhibition.reason !== null : undefined,
    account: state ? !state.is_active : undefined,
  };
  const blocked = scope && flags[scope];
  const isExhibition = scope === "participation" || scope === "single";
  const current = !blocked ? undefined : scope === "single" ? exhibition?.level ?? "full"
    : state?.participation_full ? "full" : "participation";
  const level = !canBlockExhibitions ? "none" : choice ?? (blocked ? "none" : scope === "single" ? "full" : "participation");
  const lifting = isExhibition ? level === "none" : !!blocked && !editDuration;
  const deadline = scope === "single" ? exhibition?.expires_at : scope ? state?.deadlines?.[scope] : null;
  const ready = !!state && scope && typeof blocked === "boolean" &&
    (lifting || reason.trim().length >= 3);
  const label = blocked && !lifting ? t("blocks.change") : scope === "account" ? t(blocked ? "admin.activate" : "admin.suspend")
    : t(lifting ? "blocks.restore" : blocked ? "blocks.change" : "blocks.block");

  async function save() {
    if (!ready || busy || !scope) return;
    setBusy(true);
    setError("");
    try {
      const message = lifting ? undefined : reason.trim();
      if (scope === "account") await setManagedUserStatus(userId, lifting, message, lifting ? undefined : duration);
      else if (scope === "reporting") await setReporterRestriction(userId, !lifting, message, lifting ? undefined : duration);
      else if (scope === "single") {
        if (level === "none") await unblockParticipant(selected, userId);
        else await blockParticipant(selected, userId, reason.trim(), level, duration);
      } else if (scope === "participation") {
        if (level === "none") await setRestriction(userId, scope, false);
        else await setRestriction(userId, scope, true, message, level, duration);
      } else await setRestriction(userId, scope, !lifting, message, undefined, lifting ? undefined : duration);
      if (isExhibition) {
        window.dispatchEvent(new Event("inkfig:exhibition-artwork-changed"));
        void client.invalidateQueries({queryKey:["user-restrictions",session?.userId,userId]});
      }
      onSaved?.();
      if (scope === "account") void client.invalidateQueries({queryKey: ["admin-users"]});
      const result = {
        account: lifting ? "admin.activatedAccount" : "admin.suspendedAccount",
        reporting: lifting ? "blocks.reportingRestored" : "blocks.reportingBlocked",
        publishing: lifting ? "blocks.publishingRestored" : "blocks.publishingBlocked",
        participation: `blocks.participation.${level}`,
        single: `blocks.single.${level}`,
      } as const;
      showActionSuccess(t(result[scope]));
      onClose();
    } catch (cause) {
      setError(describeActionError(cause, t, t("blocks.updateFailed")));
    } finally { setBusy(false); }
  }

  return <ConfirmationDialog title={participationOnly
    ? t(participationOnly.participation_blocked ? "blocks.unblockAll" : "blocks.blockAll")
    : t("blocks.title")} subject={name}
    confirmLabel={scope && typeof blocked === "boolean" ? label : t("exhibitions.confirm")} confirmDisabled={!ready}
    busy={busy} danger={!lifting} onConfirm={() => void save()} onCancel={onClose}
    error={error}>
    {!participationOnly && access.isPending && <p role="status">{t("admin.loading")}</p>}
    {!participationOnly && access.isError && <LoadError message={describeActionError(access.error, t, t("admin.loadFailed"))}
      label={t("admin.tryAgain")} busy={access.isFetching} retry={() => void access.refetch()}/>}
    {state && <fieldset disabled={busy} className="restriction-options">
      {scopes.map(key => <label key={key} className="restriction-option">
        <input type="radio" name="scope" checked={scope === key} onChange={() => { setScope(key); setReason(""); setChoice(undefined); setEditDuration(false); setDuration(undefined); setError(""); }}/>
        <span>{t(key === "participation" && !canBlockExhibitions ? "blocks.unblockAll" : `blocks.${key}`)}</span>
        {typeof flags[key] === "boolean" && <small data-blocked={flags[key]}>{t(flags[key] ? "blocks.blocked" : "blocks.allowed")}</small>}
      </label>)}
      {scope === "single" && <>
        <select aria-label={t("blocks.choose")} value={selected} onChange={e => {
          setSelected(e.target.value); setChoice(undefined); setEditDuration(false); setDuration(undefined); setReason(""); setError("");
        }}>
          <option value="">{t(exhibitions.isPending ? "admin.loading" : "blocks.choose")}</option>
          {choices.map(item => <option dir="auto" key={item.exhibition_id} value={item.exhibition_id}>
            {item.name} · {new Date(item.event_at).toLocaleDateString(language)}{item.reason ? " · " + t("blocks.blocked") : ""}
          </option>)}
        </select>
        {exhibitions.isError ? <LoadError message={t("admin.loadFailed")} label={t("admin.tryAgain")}
          busy={exhibitions.isFetching} retry={() => exhibitions.isFetchNextPageError ? void exhibitions.fetchNextPage() : void exhibitions.refetch()}/>
          : exhibitions.hasNextPage && <button type="button" className="restriction-more"
            disabled={exhibitions.isFetching} onClick={() => void exhibitions.fetchNextPage()}>{t("exhibitions.more")}</button>}
        {exhibition?.reason && <blockquote data-user-text="" dir="auto">{exhibition.reason}</blockquote>}
      </>}
      {scope === "participation" && state.participation_reason && <blockquote data-user-text="" dir="auto">{state.participation_reason}</blockquote>}
      {canBlockExhibitions && isExhibition && typeof blocked === "boolean" && <BlockLevelPicker current={current} value={level}
        onChange={next => { setChoice(next); setReason(""); }}/>}
      {blocked && <Deadline until={deadline}/>}
      {blocked && !isExhibition && <button type="button" className="restriction-change-button" aria-expanded={editDuration}
        onClick={() => { setEditDuration(!editDuration); setReason(""); setDuration(undefined); }}>
        <SlidersHorizontal size={17} aria-hidden="true"/>
        {t("blocks.change")}
      </button>}
      {scope && typeof blocked === "boolean" && !lifting && <BlockDuration value={duration} onChange={setDuration}/>}
      {scope && typeof blocked === "boolean" && !lifting && <label>{t("exhibitions.reason")}
        <textarea dir="auto" data-user-text="" aria-label={t("exhibitions.reason")} required minLength={3} maxLength={255} value={reason} onChange={event => setReason(event.target.value)}/>
        <small>{t("blocks.shared")}</small></label>}
      {scope && !isExhibition && <p dir="auto" data-user-text="" className="confirmation-description">{scope === "account"
        ? t(lifting ? "admin.confirmActivateDescription" : "admin.confirmSuspendDescription").replace("{name}", isolateText(name))
        : t(`blocks.${scope}Hint`)}</p>}
    </fieldset>}
  </ConfirmationDialog>;
}

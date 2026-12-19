import { LoadError } from "../layout/LoadError";
import { useId, useRef, useState } from "react";
import { useInfiniteQuery, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, FileImage, ShieldAlert, Video, X } from "lucide-react";
import { Link } from "react-router-dom";
import { useI18n } from "../../i18n/I18nProvider";
import { ReportDate } from "./ReportDate";
import { useConfirmAction } from "../layout/useConfirmAction";
import { getRestrictions, setRestriction } from "../admin/administrationApi";
import { RestrictionsDialog } from "../admin/RestrictionsDialog";
import { ProfileAvatar } from "../profile/ProfileAvatar";
import { artworkImageProtection } from "../works/artworkImageProtection";
import { ArtworkThumbnail } from "../works/ArtworkThumbnail";
import { ContentReviewHint } from "../works/ContentReviewHint";
import { ContentReviewTimestamp } from "../works/ContentReviewTimestamp";
import { ReportDetailsDialog } from "./ReportDetailsDialog";
import { decideContentReview, getContentReview, reviewThumbnailUrl, type ContentReviewCounts, type ContentReviewItem, type ContentReviewStatus } from "./contentReviewApi";

const statuses = ["pending", "approved", "rejected"] as const;

function ContentReviewUploader({ item, language }: { item: ContentReviewItem; language: string }) {
  const identity = <>
    <ProfileAvatar name={item.artist_name} url={item.artist_avatar_url} language={language}
      className="content-review-uploader-avatar"/>
    <strong dir="auto">{item.artist_name}</strong>
  </>;
  const className = "moderation-reporter content-review-uploader";
  return item.owner_user_id ? <Link className={className}
    to={`/${language}/profile/${item.owner_user_id}`} onClick={event => event.stopPropagation()}>
    {identity}
  </Link> : <span className={className}>{identity}</span>;
}

export function ContentReviewQueue({ reviewerId, counts, canManagePublishing }: {
  reviewerId: string;
  counts?: ContentReviewCounts;
  canManagePublishing?: boolean;
}) {
  const { language, t } = useI18n();
  const id = useId();
  const [status, setStatus] = useState<ContentReviewStatus>("pending");
  const [activeId, setActiveId] = useState<string | null>(null);
  const [managingWorkId, setManagingWorkId] = useState<string | null>(null);
  const confirmation = useConfirmAction();
  const client = useQueryClient();
  const query = useInfiniteQuery({
    queryKey: ["content-review", reviewerId, status],
    initialPageParam: 0,
    queryFn: ({ pageParam, signal }) => getContentReview(status, pageParam, signal),
    getNextPageParam: page => page.next_cursor ?? undefined,
    staleTime: 30_000,
  });
  const items = query.data?.pages.flatMap(page => page.items) ?? [];
  const selected = items.find(item => item.work_id === activeId);
  const ownerId = selected?.owner_user_id;
  const restrictionKey = ["user-restrictions", reviewerId, ownerId];
  const restrictions = useQuery({
    queryKey: restrictionKey,
    enabled: Boolean(canManagePublishing && ownerId && ownerId !== reviewerId),
    queryFn: ({ signal }) => getRestrictions(ownerId!, signal),
    retry: false,
  });
  const blockLabel = t("contentReview.blockPublishing");
  function blockPublishing(item: ContentReviewItem, owner: string) {
    confirmation.request({
      title: blockLabel,
      subject: item.artist_name,
      description: t("blocks.publishingHint"),
      confirmLabel: blockLabel,
      danger: true,
      requireBlockReason: true,
      keepActionsInline: true,
      success: t("blocks.publishingBlocked"),
      failure: t("reports.actionFailed"),
      run: async (reason, duration) => {
        await setRestriction(owner, "publishing", true, reason, undefined, duration);
        await client.invalidateQueries({ queryKey: ["user-restrictions", reviewerId, owner] });
      },
    });
  }
  const refreshed = useRef(0);
  function renewPreview() {
    if (selected?.status !== "pending" || Date.now() - refreshed.current < 10_000) return;
    refreshed.current = Date.now();
    void query.refetch();
  }

  function decide(item: ContentReviewItem, decision: "approved" | "rejected") {
    const reject = decision === "rejected";
    confirmation.request({
      title: t(reject ? "contentReview.rejectTitle" : "contentReview.approveTitle"),
      subject: item.title,
      description: t(reject ? "contentReview.rejectDescription" : "contentReview.approveDescription"),
      confirmLabel: t(reject ? "exhibitions.reject" : "exhibitions.approve"),
      danger: reject,
      success: t(reject ? "contentReview.rejected" : "contentReview.approved"),
      failure: t("reports.actionFailed"),
      run: async () => {
        await decideContentReview(item.work_id, decision);
        setActiveId(null);
        await Promise.all([
          client.invalidateQueries({ queryKey: ["content-review", reviewerId] }),
          client.invalidateQueries({ queryKey: ["content-review-count", reviewerId] }),
        ]);
      },
    });
  }

  return <section className="moderation-dashboard" aria-label={t("contentReview.title")}>
    <div className="moderation-toolbar">
      <div className="moderation-tabs review-status-tabs" role="tablist" aria-label={t("contentReview.title")}>
        {statuses.map((value, index) => (
          <button type="button" role="tab" key={value} id={`${id}-${value}`}
            aria-selected={status === value} aria-controls={`${id}-panel`}
            tabIndex={status === value ? 0 : -1} className={status === value ? "active" : undefined}
            onClick={() => { setActiveId(null); setStatus(value); }}
            onKeyDown={event => {
              // Arrow keys move focus only. Enter and Space activate without prefetching the other queues.
              const forward = language === "ar" ? -1 : 1;
              let next: number;
              switch (event.key) {
                case "Home": next = 0; break;
                case "End": next = statuses.length - 1; break;
                case "ArrowLeft": next = index - forward; break;
                case "ArrowRight": next = index + forward; break;
                default: return;
              }
              event.preventDefault();
              const target = statuses[(next + statuses.length) % statuses.length];
              document.getElementById(`${id}-${target}`)?.focus();
            }}>
            {t(`contentReview.status.${value}`)}
            {counts?.[value] !== undefined && <>{" "}<span dir="ltr">{counts[value]}</span></>}
          </button>
        ))}
      </div>
    </div>
    <div className="moderation-table-panel" role="tabpanel" id={`${id}-panel`}
      aria-labelledby={`${id}-${status}`} aria-busy={query.isFetching} tabIndex={0}>
      {query.isPending ? <p className="reports-state" role="status">{t("reports.loading")}</p> :
        query.isError && items.length === 0 ? <LoadError message={t("reports.loadFailed")} retry={() => void query.refetch()} busy={query.isFetching}/> :
        items.length === 0 ? <div className="admin-empty"><ShieldAlert size={30}/><h3>{t("contentReview.empty")}</h3></div> :
        <div className="moderation-table-scroll"><table className="moderation-table"><thead><tr>
          <th>{t("reports.type.work")}</th><th>{t("reports.typeLabel")}</th><th>{t("contentReview.flag")}</th>
          <th>{t("contentReview.uploader")}</th><th>{t(status === "pending" ? "reports.date" : "reports.decisionDate")}</th><th>{t("reports.statusLabel")}</th>
        </tr></thead><tbody>{items.map(item => <tr key={item.work_id} onClick={() => setActiveId(item.work_id)}>
          <td><button type="button" className="moderation-target" aria-haspopup="dialog" onClick={() => setActiveId(item.work_id)}>
            <span className="moderation-target-icon work">{item.image_url ?
              <ArtworkThumbnail src={reviewThumbnailUrl(item) ?? ""} title="" failureLabel={t("feed.imageFailed")}
                variants={item.status === "approved" ? item.preview_sizes : undefined} sizes="60px"/> : <FileImage size={25}/>}</span>
            <span><strong dir="auto">{item.title}</strong></span>
          </button></td>
          <td><span className="moderation-type work">{item.is_video ? <Video size={18}/> : <FileImage size={18}/>}<small>{t(item.is_video ? "contentReview.video" : "contentReview.photo")}</small></span></td>
          <td>{item.status === "pending" ? <ContentReviewHint/> : t("reports.status.reviewed")}</td>
          <td data-label={t("contentReview.uploader")}><ContentReviewUploader item={item} language={language}/></td>
          <td>{item.status === "pending"
            ? <ReportDate value={item.created_at} language={language} dateOnly />
            : item.reviewed_at
              ? <ReportDate value={item.reviewed_at} language={language} dateOnly />
              : t("contentReview.decisionUnavailable")}</td>
          <td><span className={`report-status ${item.status === "rejected" ? "content-review-rejected-status" : item.status === "pending" ? "pending" : "reviewed"}`}>{t(`contentReview.status.${item.status}`)}</span></td>
        </tr>)}</tbody></table></div>}
      {query.isError && items.length > 0 && <LoadError message={t("reports.loadFailed")} busy={query.isFetching}
        retry={() => query.isFetchNextPageError ? void query.fetchNextPage() : void query.refetch()}/>}
      {query.hasNextPage && !query.isError ? <footer className="moderation-table-footer">
        <button className="pagination-load-more" type="button" disabled={query.isFetchingNextPage}
          onClick={() => void query.fetchNextPage()}>{t(query.isFetchingNextPage ? "reports.loading" : "reports.loadMore")}</button>
      </footer> : null}
    </div>
    {selected ? <ReportDetailsDialog title={t("contentReview.title")} closeLabel={t("reports.closeDetails")} busy={confirmation.busy}
      onClose={() => setActiveId(null)}>
      <div className="moderation-detail-columns content-review-details">
        <div className="moderation-detail-media" dir={language === "ar" ? "rtl" : "ltr"}>{selected.video_url ?
          <video onError={renewPreview} className="moderation-preview" src={selected.video_url} poster={selected.image_url ?? undefined}
            controls playsInline preload="none" aria-label={selected.title}/> : selected.image_url ?
          <img {...artworkImageProtection} className="moderation-preview" src={selected.image_url} alt={selected.title}
            onError={renewPreview}/>: <FileImage size={30}/>}</div>
        <div className="moderation-detail-content" dir={language === "ar" ? "rtl" : "ltr"}>
          <h2 data-user-text="" dir="auto">{selected.title}</h2>
          <ContentReviewUploader item={selected} language={language}/>
          <section className="moderation-detail-box content-review-summary">
            <div className="content-review-row-status">
              <span className="report-status content-review-decision" data-decision={selected.status}>
                {t(`contentReview.status.${selected.status}`)}
              </span>
              {selected.status === "pending" && <ContentReviewHint/>}
            </div>
            <dl>
              <div><dt>{t("reports.typeLabel")}</dt><dd>{t(selected.is_video ? "contentReview.video" : "contentReview.photo")}</dd></div>
              <div>
                <dt>{t("contentReview.uploadedAt")}</dt><dd><ReportDate value={selected.created_at} language={language} /></dd>
              </div>
              {selected.status !== "pending" && <>
                <div><dt>{t("exhibitions.decidedBy")}</dt><dd dir="auto" data-user-text=""><bdi>{selected.reviewer_name ?? t("contentReview.decisionUnavailable")}</bdi></dd></div>
                <div><dt>{t("reports.decisionDate")}</dt><dd>{selected.reviewed_at
                  ? <ReportDate value={selected.reviewed_at} language={language} />
                  : t("contentReview.decisionUnavailable")}</dd></div>
              </>}
            </dl>
            {selected.status === "pending" && <>
              {selected.video_url && <ContentReviewTimestamp timestampMs={selected.video_timestamp_ms}/>}
              <p className="moderation-message">{t("contentReview.visibility")}</p>
            </>}
          </section>
          {selected.status === "pending" &&
            <div className="moderation-actions">
              <button className="danger" type="button" disabled={confirmation.busy} onClick={() => decide(selected, "rejected")}><X size={17}/>{t("exhibitions.reject")}</button>
              <button className="content-review-approve" type="button" disabled={confirmation.busy} onClick={() => decide(selected, "approved")}><Check size={17}/>{t("exhibitions.approve")}</button>
            </div>
          }
          {canManagePublishing && ownerId && ownerId !== reviewerId && restrictions.isSuccess &&
            <div className="moderation-actions content-review-restriction">
              {restrictions.data.publishing_blocked ? <>
                <p className="moderation-message">{t("blocks.publishingBlocked")}</p>
                <button type="button" aria-haspopup="dialog" disabled={confirmation.busy}
                  onClick={() => setManagingWorkId(selected.work_id)}>
                  <ShieldAlert size={17} aria-hidden="true"/>
                  {t("blocks.title")}
                </button>
              </> : <button className="danger" type="button" disabled={confirmation.busy}
                onClick={() => blockPublishing(selected, ownerId)}>
                <ShieldAlert size={17} aria-hidden="true"/>
                {blockLabel}
              </button>}
            </div>}
        </div>
      </div>
    </ReportDetailsDialog> : null}
    {canManagePublishing && selected && selected.work_id === managingWorkId && ownerId && ownerId !== reviewerId &&
      <RestrictionsDialog key={selected.work_id} userId={ownerId} name={selected.artist_name} publishingOnly
        onClose={() => setManagingWorkId(null)}
        onSaved={() => void client.invalidateQueries({ queryKey: restrictionKey })}/>}
    {confirmation.dialog}
  </section>;
}

import { isStudent } from "../auth/universityEmail";
import { useMobileViewport } from "../../lib/useMobileViewport";
import { useRestrictionRevision } from "../notifications/restrictionChanges";
import { LoadError } from "../layout/LoadError";
import { showActionSuccess } from "../layout/ActionSuccessFeedback";
import { IMAGE_PICKER_ACCEPT, normalizeUploadImage } from "../../lib/normalizeUploadImage";
import { describeActionError } from "../../api/describeActionError";
import { numberLocale } from "../../i18n/numberLocale";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useWheelGlide } from "../layout/useWheelGlide";
import type { FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  ArrowRight,
  Plus,
  Trophy,
  CalendarDays,
  ImagePlus,
  Save,
} from "lucide-react";
import "./exhibitionEditor.css";

import { ApiError } from "../../api/httpClient";
import { useAuth } from "../auth/AuthContext";
import { useI18n } from "../../i18n/I18nProvider";
import { AppSidebar } from "../navigation/AppSidebar";
import { CollegeSelector, SubmissionColleges } from "./ExhibitionColleges";
import { ExhibitionSchedule } from "./ExhibitionSchedule";
import { ExhibitionCard } from "./ExhibitionCard";
import { useExhibitionCounts } from "./useExhibitionCounts";
import { ExhibitionBackButton } from "./ExhibitionBackButton";
import { ExhibitionToolbar } from "./ExhibitionToolbar";
import { DeleteExhibitionDialog } from "./DeleteExhibitionDialog";
import { useExhibitionGallery } from "./useExhibitionGallery";
import { exhibitionEnd, exhibitionPeriod, type ExhibitionPeriod } from "./exhibitionPeriod";
import { ExhibitionArtworkCard } from "./ExhibitionArtworkCard";
import { ExhibitionArtworkPopup } from "./ExhibitionArtworkPopup";
import { useExhibitionArtworkNavigation } from "./useExhibitionArtworkNavigation";
import {
  listExhibitions,
  saveExhibition,
  getEligibleExhibitions,
  uploadBanner,
  prepareExhibitionLogo,
} from "./exhibitionApi";
import type {
  Exhibition,
  ExhibitionInput,
} from "./exhibitionApi";

function localDate(value: string) {
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
}

export function ExhibitionsPage({ creating = false }: { creating?: boolean } = {}) {
  const { session } = useAuth();
  const { language, t } = useI18n();
  const { exhibitionId } = useParams();
  const pendingCounts = useExhibitionCounts();
  const pendingByExhibition = new Map(pendingCounts?.items.map(item => [
    item.exhibition_id, item.submissions + item.withdrawals,
  ]));
  useLayoutEffect(() => { if (exhibitionId || creating) window.scrollTo({top:0,behavior:"instant"}); }, [exhibitionId, creating]);
  const popupScope = JSON.stringify([exhibitionId, session?.userId ?? "guest"]);
  const artworkPopup = useExhibitionArtworkNavigation(popupScope);
  const exhibitionSurface = useRef<HTMLElement>(null);
  useWheelGlide(exhibitionSurface, { enabled: !artworkPopup.workId });
  const openArtwork = artworkPopup.open;
  const navigate = useNavigate();
  const [deleting, setDeleting] = useState(false);
  const canAdminister = Boolean(session?.permissions.includes("exhibitions.organize"));
  const canDelete = Boolean(session?.permissions.includes("exhibitions.delete"));
  const manage = Boolean(
    session &&
    session.permissions.includes("exhibitions.manage"),
  );
  const [items, setItems] = useState<Record<ExhibitionPeriod,Exhibition[]>>({current:[],upcoming:[],past:[]});
  const gallery = useExhibitionGallery(exhibitionId, session?.userId ?? "guest");
  const { selected, now, started, submissions } = gallery;
  const mobile = useMobileViewport();
  const { search } = useLocation();
  useEffect(() => {
    if (selected) document.title = `${selected.name} | InkFig`;
  }, [selected?.name, search]);
  const [cursor, setCursor] = useState<number | null>(null);
  const [pastCursor, setPastCursor] = useState<number | null>(null);
  const [currentCursor, setCurrentCursor] = useState<number | null>(null);
  const hasParticipationAccess = Boolean(session?.permissions.includes("exhibitions.participate"));
  const canParticipate = hasParticipationAccess && isStudent(session);
  const [admission, setAdmission] = useState<"eligible" | "college" | "unavailable">("unavailable");
  const collegeScope = selected?.allowed_colleges?.join(",");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [preparingAsset, setPreparingAsset] = useState(false);
  const [error, setError] = useState("");
  const [editorError, setEditorError] = useState("");
  const [listRetry, setListRetry] = useState(0);
  const [eligibilityRetry, setEligibilityRetry] = useState(0);
  const restrictionRevision = useRestrictionRevision("participation", exhibitionId);
  const [eligibilityFailed, setEligibilityFailed] = useState(false);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<ExhibitionInput>({
    name: "",
    description: "",
    event_at: "",
    event_ends_at: "",
    participation_opens_at: "",
    participation_closes_at: "",
  });
  const [logo, setLogo] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  useEffect(() => {
    if (!logo) {
      setLogoPreview(null);
      return;
    }
    const url = URL.createObjectURL(logo);
    setLogoPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [logo]);
  const displayedLogo = logoPreview ?? selected?.logo_url;
  const [banner, setBanner] = useState<File | null>(null);
  const [bannerPreview, setBannerPreview] = useState<string | null>(null);
  useEffect(() => {
    if (!banner) { setBannerPreview(null); return; }
    const url = URL.createObjectURL(banner);
    setBannerPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [banner]);
  const [createdId, setCreatedId] = useState<string | undefined>();
  useEffect(() => {
    if (editing)
      document
        .querySelector(".exhibition-editor")
        ?.scrollIntoView?.({ behavior: "smooth", block: "start" });
  }, [editing]);
  function failure(cause: unknown) {
    setError(describeActionError(cause, t, t("exhibitions.failed")));
  }
  async function loadSections() {
    const [upcoming, past, current] = await Promise.all([
      listExhibitions(0, "upcoming"),
      listExhibitions(0, "past"),
      listExhibitions(0, "current"),
    ]);
    return {
      items: {upcoming:upcoming.items,past:past.items,current:current.items},
      upcomingCursor: upcoming.next_cursor,
      pastCursor: past.next_cursor,
      currentCursor: current.next_cursor,
    };
  }
  useEffect(() => {
    let active = true;
    setLoading(!exhibitionId);
    setError("");
    setEditing(false);
    if (exhibitionId || creating) return;
    const request = loadSections().then((page) => {
          if (active) {
            setItems(page.items);
            setCursor(page.upcomingCursor);
            setPastCursor(page.pastCursor);
            setCurrentCursor(page.currentCursor);
          }
        });
    request
      .catch((cause) => {
        if (active) failure(cause);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [exhibitionId, creating, listRetry]);
  useEffect(() => {
    setAdmission("unavailable");
    setEligibilityFailed(false);
    if (!canParticipate || !exhibitionId || !selected) return;
    let active = true;
    getEligibleExhibitions(0, exhibitionId).then(page => {
      if (active) setAdmission(page.items.length ? "eligible" : page.college_mismatch ? "college" : "unavailable");
    }).catch(() => { if (active) setEligibilityFailed(true); });
    return () => { active = false; };
  }, [session?.userId, canParticipate, exhibitionId, selected?.participation_open, collegeScope, eligibilityRetry, restrictionRevision]);
  async function run(task: () => Promise<void>) {
    setBusy(true);
    setError("");

    try {
      await task();
    } catch (cause) {
      failure(cause);
    } finally {
      setBusy(false);
    }
  }
  async function refresh() {
    await gallery.refresh();
  }
  async function chooseAsset(input: HTMLInputElement, kind: "logo" | "banner") {
    const file = input.files?.[0];
    if (!file) return;
    input.value = "";
    setPreparingAsset(true);
    setEditorError("");
    try {
      // Preview and save the same converted file, including on browsers without HEIC support.
      if (kind === "logo") {
        setLogo(await normalizeUploadImage(file, ["image/png", "image/webp"], 2 * 1024 * 1024, 2048));
      } else {
        setBanner(await normalizeUploadImage(file, ["image/jpeg", "image/png", "image/webp"], 10 * 1024 * 1024));
      }
    } catch {
      setEditorError(t("uploads.imageConversionFailed"));
    } finally {
      setPreparingAsset(false);
    }
  }
  async function save(event: FormEvent) {
    event.preventDefault();
    if (preparingAsset || busy) return;
    setEditorError("");
    const nameLength = form.name.trim().length;
    const descriptionLength = form.description.trim().length;
    if (nameLength < 3 || nameLength > 80 || descriptionLength < 3 || descriptionLength > 1000) {
      setEditorError(t("validation.exhibitionText"));
      return;
    }
    if (form.allowed_colleges?.length === 0) {
      setEditorError(t("exhibitions.chooseColleges"));
      return;
    }
    const starts = new Date(form.event_at);
    const ends = new Date(form.event_ends_at || "");
    const opens = new Date(form.participation_opens_at);
    const closes = new Date(form.participation_closes_at);
    if ([starts, ends, opens, closes].some(value => !Number.isFinite(value.getTime()))) {
      setEditorError(t("exhibitions.invalidDates"));
      return;
    }
    if (ends <= starts) {
      setEditorError(t("exhibitions.endAfterStart"));
      return;
    }
    if (opens >= closes || closes > starts) {
      setEditorError(t("exhibitions.participationDates"));
      return;
    }
    const existingId = selected?.exhibition_id ?? createdId;
    if (!existingId && !logo) {
      setEditorError(t("exhibitions.logoRequired"));
      return;
    }

    setBusy(true);
    setError("");

    try {
      const logoPath = !existingId && logo ? await prepareExhibitionLogo(logo) : undefined;
      const data = {
        ...form,
        allowed_colleges: form.allowed_colleges ?? null,
        event_at: starts.toISOString(),
        event_ends_at: ends.toISOString(),
        participation_opens_at: opens.toISOString(),
        participation_closes_at: closes.toISOString(),
        logo_object_path: logoPath,
      };
      const saved = await saveExhibition(
        data,
        existingId,
      );
      setCreatedId(saved.exhibition_id);
      if (logoPath) setLogo(null);
      if (banner) await uploadBanner(saved.exhibition_id, banner);
      if (existingId && logo) await uploadBanner(saved.exhibition_id, logo, "logo");

      setEditing(false);
      setBanner(null); setLogo(null);
      setCreatedId(undefined);
      showActionSuccess(t(creating ? "exhibitions.created" : "exhibitions.updated"));
      if (creating) {
        navigate(`/${language}/exhibition/${saved.exhibition_id}`, { replace: true });
        return;
      }
      if (exhibitionId) await refresh();
      else {
        const page = await loadSections();
        setItems(page.items);
        setCursor(page.upcomingCursor);
        setPastCursor(page.pastCursor);
        setCurrentCursor(page.currentCursor);
      }
    } catch (cause) {
      if (cause instanceof ApiError && cause.status === 422) {
        setEditorError(t("exhibitions.invalidDetails"));
      } else {
        setEditorError(describeActionError(cause, t, t("exhibitions.failed")));
      }
    } finally {
      setBusy(false);
    }
  }
  function edit() {
    setEditorError("");
    setCreatedId(undefined);
    setBanner(null); setLogo(null);
    setForm(
      selected
        ? {
            allowed_colleges: selected.allowed_colleges ?? null,
            name: selected.name,
            description: selected.description,
            event_at: localDate(selected.event_at),
            event_ends_at: localDate(exhibitionEnd(selected)),
            participation_opens_at: localDate(selected.participation_opens_at),
            participation_closes_at: localDate(
              selected.participation_closes_at,
            ),
          }
        : {
            name: "",
            description: "",
            event_at: "",
            event_ends_at: "",
            participation_opens_at: "",
            participation_closes_at: "",
          },
    );
    setEditing(true);
  }
  const date = (value: string) =>
    new Intl.DateTimeFormat(numberLocale(language), {
      month: "short", day: "numeric",
      year: new Date(value).getFullYear() === new Date(now).getFullYear() ? undefined : "numeric",
      hour: "numeric", minute: "2-digit",
    }).format(new Date(value));
  const participationHeading = mobile && !started && Boolean(selected?.participation_open);
  const galleryHeading = selected && (started || participationHeading) ? (
    <header className="exhibition-gallery-heading">
      <span className={participationHeading ? "exhibition-status open" : "exhibition-status"}>
        {t(participationHeading ? "exhibitions.open" : exhibitionPeriod(selected, now) === "current" ? "exhibitions.currentBadge" : "exhibitions.past")}
      </span>
      <h1 dir="auto" data-user-text="">{selected.name}</h1>
    </header>
  ) : undefined;

  if (creating && !canAdminister) return <Navigate replace to={`/${language}/exhibition`}/>;
  const EditorTitle = creating ? "h1" : "h2";
  return (
    <main ref={exhibitionSurface} className={`exhibitions-page app-page-with-sidebar${exhibitionId ? " exhibition-detail-page" : ""}`}>
      <AppSidebar />
      <div className="exhibitions-shell">
        {creating && <div className="exhibition-create-back"><ExhibitionBackButton to={`/${language}/exhibition`} label={t("exhibitions.title")} showLabel/></div>}
        {!creating && <>
        {!selected && !exhibitionId && <header className="exhibitions-heading">
          <div>
            <Trophy aria-hidden="true" />
            <h1>{t("exhibitions.title")}</h1>
          </div>
          {canAdminister && !exhibitionId && (
            <Link className="primary-button exhibition-create-button" to={`/${language}/exhibition/create`}>
              <Plus size={20} aria-hidden="true" />
              <span>{t("exhibitions.create")}</span>
            </Link>
          )}
        </header>}
        {exhibitionId && (selected || gallery.loading) && <ExhibitionToolbar mobileHeading={mobile ? galleryHeading : undefined} pendingDetails={!selected} id={exhibitionId} manage={manage} signedIn={Boolean(session)} canParticipate={canParticipate} showSubmissions={hasParticipationAccess} registrationOpen={selected?.participation_open} available={admission === "eligible"} started={started} busy={busy} onEdit={canAdminister ? edit : undefined} onDelete={canDelete ? () => setDeleting(true) : undefined}/>}
        {deleting && selected && canDelete && <DeleteExhibitionDialog id={selected.exhibition_id} name={selected.name} onClose={() => setDeleting(false)} onDeleted={() => { setDeleting(false); navigate(`/${language}/exhibition`, { replace: true }); }}/>}
        {eligibilityFailed && <LoadError message={t("exhibitions.eligibilityFailed")} retry={() => setEligibilityRetry(n => n + 1)}/>}
        {!exhibitionId && error && <LoadError message={error} busy={loading || busy} retry={() => setListRetry(n => n + 1)}/>}
        {exhibitionId && !gallery.selected && gallery.error && <LoadError
          message={describeActionError(gallery.error, t, t("exhibitions.failed"))}
          busy={gallery.loading || busy} retry={() => void run(gallery.refresh)}/>}
        {exhibitionId && selected && error && !gallery.error && <p className="error-message" role="alert">{error}</p>}
        {(exhibitionId ? gallery.loading : loading) ? (
          <div className="exhibition-loading" role="status">
            <span className="sr-only">{t("exhibitions.loading")}</span>
            <div className="exhibition-loading-heading" aria-hidden="true" />
            <div className="exhibition-artwork-grid" aria-hidden="true">
              {[0, 1, 2, 3].map(slot => <div className="exhibition-loading-card" key={slot}>
                <span /><span />
              </div>)}
            </div>
          </div>
        ) : !selected && !exhibitionId ? (
          <div className="exhibitions-list">
            <p>{t("exhibitions.intro")}</p>
            {(["current", "upcoming", "past"] as const).map((period: ExhibitionPeriod) => {
              const past = period === "past";
              const entries = items[period];
              const next = past ? pastCursor : period === "current" ? currentCursor : cursor;
              if (!entries.length && next === null) return null;
              return (
                <section
                  className="exhibition-period-section"
                  key={period}
                  aria-label={t(past ? "exhibitions.past" : period === "current" ? "exhibitions.current" : "exhibitions.upcoming")}
                >
                  <div className="exhibitions-grid">
                    {entries.map((item) => (
                      <ExhibitionCard
                        key={item.exhibition_id}
                        exhibition={item}
                        past={past}
                        current={period === "current"}
                        pendingCount={pendingByExhibition.get(item.exhibition_id)}
                      />
                    ))}
                  </div>
                  {next !== null && (
                    <button
                      disabled={busy}
                      className="pagination-load-more"
                      aria-label={t(
                        period === "current" ? "exhibitions.moreCurrent" : past
                          ? "exhibitions.morePast"
                          : "exhibitions.moreUpcoming",
                      )}
                      onClick={() =>
                        void run(async () => {
                          const page = await listExhibitions(next, period);
                          setItems((current) => ({...current,[period]:[
                            ...new Map(
                              [...current[period], ...page.items].map((item) => [
                                item.exhibition_id,
                                item,
                              ]),
                            ).values(),
                          ]}));
                          if (past) setPastCursor(page.next_cursor);
                          else if (period === "current") setCurrentCursor(page.next_cursor);
                          else setCursor(page.next_cursor);
                        })
                      }
                    >
                      {t("exhibitions.more")}
                    </button>
                  )}
                </section>
              );
            })}
          </div>
        ) : (
          selected && (
            <>
              {!started && <SubmissionColleges colleges={selected.allowed_colleges}
                mismatch={selected.participation_open && canParticipate && admission === "college"}/>}
              {started ? (!mobile && galleryHeading) : <ExhibitionCard exhibition={selected} past={false} detail showHeading={!participationHeading}>
              <section className="exhibition-summary">
                <div className="exhibition-date-rows">
                  {([
                    ["exhibitions.scheduleParticipation", "exhibitions.scheduleOpens", selected.participation_opens_at, "exhibitions.scheduleCloses", selected.participation_closes_at],
                    ["exhibitions.scheduleExhibition", "exhibitions.scheduleStarts", selected.event_at, "exhibitions.scheduleEnds", exhibitionEnd(selected)],
                  ] as const).map(([heading, startLabel, start, endLabel, end]) => (
                    <div className="exhibition-date-row" key={heading}>
                      <h2>{t(heading)}</h2>
                      <dl>
                        <div><dt>{t(startLabel)}</dt><dd><time dateTime={start}>{date(start)}</time></dd></div>
                        <div>
                          <dt>{t(endLabel)}</dt>
                          <dd>
                            <ArrowRight className="exhibition-date-arrow" size={18} aria-hidden="true"/>
                            <time dateTime={end}>{date(end)}</time>
                          </dd>
                        </div>
                      </dl>
                    </div>
                  ))}
                </div>
              </section>
              </ExhibitionCard>}
              {Date.parse(selected.event_at) <= now && <section className="exhibition-public-works" aria-label={t("exhibitions.works")}>
              <div className="exhibition-artwork-grid">
                {submissions.map(item => <ExhibitionArtworkCard key={`${session?.userId ?? "guest"}:${item.submission_id}`} item={item} exhibitionId={selected.exhibition_id} votingOpen={exhibitionPeriod(selected, now) === "current"} onOpen={openArtwork}/>)}
              </div>
              {!submissions.length && !gallery.works.isError && <p>{t("exhibitions.noSubmissions")}</p>}
              {gallery.works.isError ? <LoadError message={t("works.loadFailed")} busy={busy || gallery.works.isFetching}
                retry={() => void run(async () => {
                  if (gallery.works.isFetchNextPageError) await gallery.works.fetchNextPage({ throwOnError: true });
                  else await gallery.works.refetch({ throwOnError: true });
                })}/> : gallery.works.hasNextPage && (
                <button className="pagination-load-more" disabled={busy || gallery.works.isFetching}
                  onClick={() => void run(async () => { await gallery.works.fetchNextPage({ throwOnError: true }); })}>
                  {t("exhibitions.more")}
                </button>
              )}
              </section>}
            </>
          )
        )}
        {artworkPopup.workId && <ExhibitionArtworkPopup key={`${popupScope}:${artworkPopup.workId}`} workId={artworkPopup.workId} origin={artworkPopup.origin} exhibitionId={exhibitionId} rating={submissions.find(item => item.work_id === artworkPopup.workId)?.rating} votingOpen={Boolean(selected && exhibitionPeriod(selected, now) === "current")} onClose={artworkPopup.close}/>}
        </>}
        {(creating || editing) && canAdminister && (
          <section className="exhibition-editor">
            <header className="exhibition-editor-heading"><span><CalendarDays size={28} aria-hidden="true"/></span><div>
              <EditorTitle>{t(creating ? "exhibitions.create" : "exhibitions.edit")}</EditorTitle>
              <p>{t(creating ? "exhibitions.setDetails" : "exhibitions.updateDetails")}</p>
            </div></header>
            <form className="form-stack exhibition-editor-grid" onSubmit={(event) => void save(event)}>
              <div className="exhibition-editor-banner-panel">
                <div className="exhibition-editor-preview">
                  {bannerPreview || selected?.banner_url ? <img src={bannerPreview || selected?.banner_url || ""} alt={language === "ar" ? "معاينة صورة المعرض" : "Exhibition banner preview"}/> : <div className="exhibition-editor-image-placeholder"><ImagePlus size={44} aria-hidden="true"/><span>{language === "ar" ? "أضف صورة للمعرض" : "Add an exhibition image"}</span></div>}
                  <label className="exhibition-editor-image-picker"><ImagePlus size={18} aria-hidden="true"/><span>{t(creating ? "exhibitions.selectImage" : "exhibitions.changeImage")}</span>
                    <input className="sr-only" aria-label={t("exhibitions.banner")} type="file" accept={IMAGE_PICKER_ACCEPT} disabled={busy || preparingAsset} onChange={event => void chooseAsset(event.currentTarget, "banner")}/>
                  </label>
                </div>
                <div className="exhibition-editor-banner-hint"><small>{t("exhibitions.banner")}</small>
                {banner && <small dir="auto" className="exhibition-editor-file-name">{banner.name}</small>}</div>
                <div className="exhibition-editor-logo">
                  <span>{t("exhibitions.logoLabel")}{!selected && !createdId && <span className="exhibition-editor-required" aria-hidden="true"> *</span>}</span>
                  <div className="exhibition-editor-logo-preview">
                    {displayedLogo ? (
                      <img src={displayedLogo} alt={t("exhibitions.logoPreview")} />
                    ) : (
                      <ImagePlus size={36} aria-hidden="true" />
                    )}
                    <label className="exhibition-editor-image-picker">
                      <input type="file" accept={IMAGE_PICKER_ACCEPT} disabled={busy || preparingAsset}
                        aria-describedby="exhibition-editor-logo-hint"
                        aria-required={!selected && !createdId}
                        onChange={event => void chooseAsset(event.currentTarget, "logo")} />
                      {displayedLogo
                        ? t("exhibitions.logoReplace")
                        : t("exhibitions.logoChoose")}
                    </label>
                  </div>
                  <small id="exhibition-editor-logo-hint">{t("exhibitions.logoHint")}</small>
                  {logo && <small dir="auto" className="exhibition-editor-file-name">{logo.name}</small>}
                </div>
              </div>
              <div className="exhibition-editor-fields">
              <label>
                <span>{t("exhibitions.name")} <span className="exhibition-editor-required" aria-hidden="true">*</span></span>
                <input dir="auto"
                  required
                  minLength={3}
                  maxLength={80}
                  value={form.name}
                  onChange={(event) =>
                    setForm({ ...form, name: event.target.value })
                  }
                />
              </label>
              <label>
                {t("exhibitions.description")}
                <textarea dir="auto" data-user-text=""
                  aria-label={t("exhibitions.description")}
                  required
                  minLength={3}
                  maxLength={1000}
                  value={form.description}
                  onChange={(event) =>
                    setForm({ ...form, description: event.target.value })
                  }
                />
                <small className="exhibition-editor-counter">{new Intl.NumberFormat(numberLocale(language)).format(form.description.length)} / {new Intl.NumberFormat(numberLocale(language)).format(1000)}</small>
              </label>
              <ExhibitionSchedule values={form} language={language} hint={t("exhibitions.dateHint")}
                onChange={(field, value) => setForm(current => ({ ...current, [field]: value }))}/>
              <CollegeSelector value={form.allowed_colleges ?? null} disabled={busy}
                onChange={allowed_colleges => {
                  setEditorError("");
                  setForm(current => ({ ...current, allowed_colleges }));
                }}/>
              </div>
              <div className="exhibition-actions exhibition-editor-actions">
                {editorError && <p className="form-message error-message exhibition-editor-alert" role="alert">{editorError}</p>}
                {preparingAsset && <small role="status">{t("works.photoPreparing")}</small>}
                <button disabled={busy || preparingAsset} className="primary-button">
                  <Save size={18} aria-hidden="true"/>
                  {t(busy ? "exhibitions.saving" : "exhibitions.save")}
                </button>
                <button
                  type="button"
                  disabled={busy || preparingAsset}
                  onClick={() => { if (creating) navigate(`/${language}/exhibition`); else { setEditing(false); setBanner(null); setLogo(null); } }}
                >
                  {t("exhibitions.cancel")}
                </button>
              </div>
            </form>
          </section>
        )}
      </div>
    </main>
  );
}

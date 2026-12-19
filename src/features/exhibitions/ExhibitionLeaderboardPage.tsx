import { WorkTypeLabel } from "../works/WorkTypeLabel";
import { LoadError } from "../layout/LoadError";
import { numberLocale } from "../../i18n/numberLocale";
import { VideoCardPreview } from "../works/VideoCardPreview";
import { ExhibitionWorkMenu } from "./ExhibitionWorkMenu";
import { useEffect, useRef, useState } from "react";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { useLocation, useParams } from "react-router-dom";
import { ChevronRight, Star, Trophy, Users } from "lucide-react";
import { mainApiBaseUrl, requestJson } from "../../api/httpClient";
import { useI18n } from "../../i18n/I18nProvider";
import { AppSidebar } from "../navigation/AppSidebar";
import { ArtworkThumbnail } from "../works/ArtworkThumbnail";
import { ProfileAvatar } from "../profile/ProfileAvatar";
import { ExhibitionArtworkPopup } from "./ExhibitionArtworkPopup";
import { useExhibitionArtworkNavigation } from "./useExhibitionArtworkNavigation";
import { ExhibitionToolbar } from "./ExhibitionToolbar";
import { useExhibitionClock } from "./useExhibitionGallery";
import { useAuth } from "../auth/AuthContext";
import { getWorkTypes } from "../works/worksApi";
import { ThemedSelect } from "../../components/ThemedSelect";
import { usePageScrollLock } from "../layout/usePageScrollLock";
import { useWheelGlide } from "../layout/useWheelGlide";
import type { PreviewSizes } from "../works/usePreviewImage";
import type { Exhibition } from "./exhibitionApi";
import "./exhibitionLeaderboard.css";

type Entry = { unavailable?: boolean; rank: number; work_id: string; title: string; artist_name: string; artist_avatar_url: string | null; image_url: string; preview_sizes?: PreviewSizes; video_url?: string | null; video_duration_ms?: number | null; type_name_en: string; type_name_ar: string; vote_count: number; leaderboard_score?: number };
type Leaderboard = { exhibition: Exhibition; fetched_at: string; started: boolean; voting_open: boolean; total: number; items: Entry[]; next_cursor: number | null };

export function ExhibitionLeaderboardPage() {
  const { exhibitionId = "" } = useParams();
  const { language, t } = useI18n();
  const ar = language === "ar";
  const { session } = useAuth();
  const [category, setCategory] = useState("");
  const rankingPanel = useRef<HTMLDivElement>(null);
  usePageScrollLock(true);
  useEffect(() => { if (rankingPanel.current) rankingPanel.current.scrollTop = 0; }, [category, exhibitionId]);
  const types = useQuery({ queryKey:["work-types"], queryFn:getWorkTypes, staleTime:300_000 });
  const artworkPopup = useExhibitionArtworkNavigation(JSON.stringify([exhibitionId, session?.userId ?? "guest", "leaderboard"]));
  const opened = artworkPopup.workId;
  useWheelGlide(rankingPanel, { enabled: !opened, scrollContainer: true });
  // Each category has its own pages; changing categories starts at page one.
  const query = useInfiniteQuery({
    queryKey: ["exhibition-leaderboard", exhibitionId, category], initialPageParam: 0,
    queryFn: async ({ pageParam, signal }) => (await requestJson<Leaderboard>(mainApiBaseUrl, "GET", `/exhibitions/${exhibitionId}/leaderboard?limit=20&cursor=${pageParam}${category ? `&type_id=${encodeURIComponent(category)}` : ""}`, { signal })).data,
    getNextPageParam: page => page.next_cursor ?? undefined,
    refetchOnWindowFocus: false, refetchOnReconnect: false, staleTime: 0, retry: false,
  });
  const first = query.data?.pages[0];
  const start = first?.exhibition.event_at;
  const now = useExhibitionClock(start);
  const startReached = Boolean(first && !first.started && start && Date.parse(start) <= now);
  const { refetch } = query;
  useEffect(() => {
    if (startReached) void refetch();
  }, [startReached, refetch]);
  const seen = new Set<string>();
  const entries = query.data?.pages.flatMap(page => page.items).filter(item => {
    if (item.unavailable) return true;
    if (seen.has(item.work_id)) return false;
    seen.add(item.work_id); return true;
  }) ?? [];
  const number = new Intl.NumberFormat(numberLocale(language), { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const integer = new Intl.NumberFormat(numberLocale(language));
  const label = t("exhibitions.leaderboard");
  const exhibitionName = first?.exhibition.name;
  const { search } = useLocation();
  useEffect(() => {
    if (exhibitionName) document.title = `${label} · ${exhibitionName} | InkFig`;
  }, [exhibitionName, label, search]);
  return <main className="exhibitions-page app-page-with-sidebar exhibition-leaderboard-page">
    <AppSidebar/>
    <div className="exhibitions-shell exhibition-leaderboard">
      <ExhibitionToolbar id={exhibitionId} manage={false} signedIn={Boolean(session)} started={Boolean(first?.started)} backToGallery/>
      <header className="exhibition-leaderboard-heading">
        <span className="exhibition-leaderboard-emblem"><Trophy aria-hidden="true"/></span>
        <h1>{ar ? "الأعمال الفنية الأعلى تقييمًا" : "Top Rated Artworks"}</h1>
        <p>{ar ? "مرتّبة بحسب تقييمات المجتمع" : "Ranked by community rating"}</p>
      </header>
      <div className="exhibition-leaderboard-filter"><ThemedSelect label={ar ? "الفئة" : "Category"} value={category} onChange={setCategory} disabled={types.isPending || types.isError} options={[
        {value:"",label:ar ? "كل الفئات" : "All categories"},
        ...(types.data ?? []).map(type => {
          const label = ar ? type.name_ar : type.name_en;
          return { value: type.type_id, label, display: <WorkTypeLabel code={type.code} nameEn={type.name_en} label={label} /> };
        }),
      ]}/>
      {types.isError && <LoadError message={t("admin.categoryLoadFailed")} retry={() => void types.refetch()} busy={types.isFetching}/>}</div>
      <div ref={rankingPanel} className="exhibition-leaderboard-board" role="region" aria-label={label} tabIndex={0}>
      {query.isPending && <p role="status">{t("works.loading")}</p>}
      {query.isError && <LoadError message={t("works.loadFailed")} busy={query.isFetching}
        retry={() => query.isFetchNextPageError ? void query.fetchNextPage() : void query.refetch()}/>}
      {first && !query.isError && !entries.length && <p className="exhibition-leaderboard-empty" role="status">
        {t(!first.started ? "exhibitions.leaderboardNotStarted" : category ? "exhibitions.leaderboardCategoryEmpty" : "exhibitions.leaderboardEmpty")}
      </p>}
      <div className="exhibition-leaderboard-columns" aria-hidden="true"><span>#</span><span>{ar ? "العمل الفني" : "Artwork"}</span><span>{ar ? "الفنان" : "Artist"}</span><span>{ar ? "الفئة" : "Category"}</span><span>{ar ? "التقييم" : "Rating"}</span><span>{ar ? "الأصوات" : "Votes"}</span></div>
      <ol className="exhibition-leaderboard-list" aria-label={label}>
        {entries.map((entry,index) => {
          const score = entry.leaderboard_score === undefined ? undefined : number.format(entry.leaderboard_score);
          if (entry.unavailable) return <li key={`unavailable-${index}`}>
            <div className="exhibition-leaderboard-entry unavailable" data-rank={entry.rank <= 3 ? entry.rank : undefined}>
              <span className="exhibition-leaderboard-rank">{integer.format(entry.rank)}</span>
              <strong className="exhibition-leaderboard-artwork">{t("blocks.unavailable")}</strong>
              <span className="exhibition-leaderboard-score">{score} / 5</span>
              <span className="exhibition-leaderboard-votes">{integer.format(entry.vote_count)}</span>
            </div>
          </li>;
          const scoreDescriptionId = score === undefined ? undefined : `leaderboard-score-${entry.work_id}`;
          return <li key={entry.work_id}>
          <button type="button" className="exhibition-leaderboard-entry" data-rank={entry.rank <= 3 ? entry.rank : undefined} onClick={() => artworkPopup.open(entry.work_id)} aria-label={`${ar ? "عرض العمل" : "View artwork"}: ${entry.title}`} aria-describedby={scoreDescriptionId}>
            {score !== undefined ? <span className="exhibition-leaderboard-ranking-score">
              <span className="sr-only" id={scoreDescriptionId}>{`${t("exhibitions.rankingScore")} ${score}`}</span>
              <Star size={12} fill="currentColor" aria-hidden="true"/>
              <strong aria-hidden="true">{score}</strong>
            </span> : null}
            <span className="exhibition-leaderboard-rank"><span>{integer.format(entry.rank)}</span>{entry.rank <= 3 && <Trophy size={14} aria-hidden="true"/>}</span>
            <span className="exhibition-leaderboard-artwork"><span className="exhibition-leaderboard-image"><ArtworkThumbnail mediaRef={{ workId: entry.work_id, exhibitionId }} src={entry.image_url} variants={entry.preview_sizes} sizes="(max-width: 720px) clamp(56px, 19vw, 104px), (max-width: 1150px) 68px, 104px" title="" failureLabel={t("feed.imageFailed")}/>{entry.video_url && <VideoCardPreview mediaRef={{ workId: entry.work_id, exhibitionId }} key={entry.video_url} url={entry.video_url} durationMs={entry.video_duration_ms} />}</span><strong dir="auto">{entry.title}</strong></span>
            <span className="exhibition-leaderboard-artist"><ProfileAvatar name={entry.artist_name} url={entry.artist_avatar_url} language={language}/><span dir="auto">{entry.artist_name}</span></span>
            <span className="exhibition-leaderboard-category"><WorkTypeLabel nameEn={entry.type_name_en} label={ar ? entry.type_name_ar : entry.type_name_en} /></span>
            <span className="exhibition-leaderboard-score"><span className="exhibition-leaderboard-stars" aria-hidden="true">{[1,2,3,4,5].map(star => <span className="exhibition-leaderboard-star" key={star}><Star size={17}/><span style={{width:`${Math.max(0,Math.min(1,(entry.leaderboard_score ?? 0)-star+1))*100}%`}}><Star size={17} fill="currentColor"/></span></span>)}</span><span>{score === undefined ? "—" : ar ? `${score} من 5` : `${score} / 5`}</span></span>
            <span className="exhibition-leaderboard-votes"><Users size={18} aria-hidden="true"/><span>{integer.format(entry.vote_count)}<span className="exhibition-leaderboard-vote-label"> {ar ? "صوت" : entry.vote_count === 1 ? "vote" : "votes"}</span></span></span>
            <ChevronRight className="exhibition-leaderboard-chevron" size={18} aria-hidden="true"/>
          </button>
          <ExhibitionWorkMenu exhibitionId={exhibitionId} item={entry}/>
          </li>;
        })}
      </ol>
      {query.hasNextPage && <button type="button" className="primary-button" disabled={query.isFetching} onClick={() => void query.fetchNextPage()}>{query.isFetchingNextPage ? t("works.loading") : ar ? "تحميل المزيد" : "Load more"}</button>}
      </div>
    </div>
    {opened && <ExhibitionArtworkPopup key={opened} workId={opened} exhibitionId={exhibitionId} votingOpen={Boolean(first?.voting_open)} onClose={artworkPopup.close}/>}
  </main>;
}

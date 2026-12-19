import { useState } from "react";
import { Navigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiError, mainApiBaseUrl, requestJson } from "../../api/httpClient";
import { useI18n } from "../../i18n/I18nProvider";
import { useAuth } from "../auth/AuthContext";
import { normalizePhrase } from "../home/useSuggestions";
import { showActionError, showActionSuccess } from "../layout/ActionSuccessFeedback";
import { AppSidebar } from "../navigation/AppSidebar";
import { AdministrationTabs } from "./AdministrationTabs";
import "./adminSuggestions.css";

type Entry = {
  phrase: string;
  state: "active" | "pending" | "hidden" | "blocked" | "curated" | "tag" | "retired";
  searches: number;
  engagements: number;
  tag_key: string | null;
};
type Change = { phrase: string; action: "seed" | "block" | "approve" | "hide"; tag_key?: string };
const path = "/works/suggestions/manage";

export default function AdminSuggestions() {
  const { session } = useAuth();
  const { language, t } = useI18n();
  const client = useQueryClient();
  const [phrase, setPhrase] = useState("");
  const [tag, setTag] = useState("");
  const [filter, setFilter] = useState("");
  const [limit, setLimit] = useState(20);
  const allowed = session?.role === "admin" || session?.role === "system_administrator";
  const queryKey = ["admin-suggestions", session?.userId];
  const catalog = useQuery({
    queryKey, enabled: allowed, retry: false, gcTime: 0,
    queryFn: async ({ signal }) => (await requestJson<Entry[]>(mainApiBaseUrl, "GET", path, { signal })).data,
  });
  const change = useMutation({
    mutationFn: (body: Change) => requestJson(mainApiBaseUrl, "POST", path, { body }),
    onSuccess: async (_, body) => {
      if (body.phrase === phrase.trim()) { setPhrase(""); setTag(""); }
      showActionSuccess(t("suggest.saved"));
      await Promise.all([client.invalidateQueries({queryKey}), client.invalidateQueries({queryKey: ["work-suggestions"]})]);
    },
    onError: err => showActionError(t(err instanceof ApiError && err.status === 422 ? "suggest.invalid" : "suggest.failed")),
  });
  if (!allowed) return <Navigate replace to={"/" + language + (session ? "" : "/login")} />;
  const rows = catalog.data ?? [];
  const term = normalizePhrase(filter);
  const matches = rows.filter(row => normalizePhrase(row.phrase).includes(term));
  const busy = change.isPending;
  const valid = phrase.trim().length >= 3;
  return <main className="admin-page users-admin-page app-page-with-sidebar">
    <AppSidebar />
    <section className="admin-shell">
      <AdministrationTabs />
      <section className="admin-directory suggestion-panel">
        <header><div><h2>{t("suggest.admin")}</h2><p>{t("suggest.intro")}</p></div></header>
        <form onSubmit={event => {
          event.preventDefault();
          if (valid && tag && !busy) change.mutate({phrase: phrase.trim(), tag_key: tag, action: "seed"});
        }}>
          <input dir="auto" required maxLength={40} aria-label={t("suggest.phrase")} placeholder={t("suggest.phrase")}
            value={phrase} onChange={e => setPhrase(e.target.value)} />
          <select value={tag} aria-label={t("suggest.source")} onChange={e => setTag(e.target.value)}>
            <option value="">{t("suggest.source")}</option>
            {rows.filter(row => row.tag_key).map(row =>
              <option dir="auto" key={row.phrase} value={row.tag_key!}>{row.phrase}</option>)}
          </select>
          <button className="primary-button" disabled={busy || !valid || !tag}>{t("suggest.seed")}</button>
          <button type="button" className="secondary-button" disabled={busy || !valid}
            onClick={() => change.mutate({phrase: phrase.trim(), action:"block"})}>{t("suggest.block")}</button>
        </form>
        <input type="search" dir="auto" aria-label={t("suggest.filter")} placeholder={t("suggest.filter")}
          value={filter} onChange={e => { setFilter(e.target.value); setLimit(20); }} />
        {catalog.isPending ? <p role="status">{t("suggest.loading")}</p>
          : catalog.isError ? <button className="secondary-button" onClick={() => void catalog.refetch()}>{t("suggest.error")}</button>
          : matches.length === 0 && <p role="status">{t("suggest.empty")}</p>}
        {matches.slice(0,limit).map(row => <article key={row.phrase}>
          <div><strong dir="auto">{row.phrase}</strong> <span>{t(`suggest.${row.state}`)}</span>
            <small>{t("suggest.searches")} {row.searches} · {t("suggest.engagements")} {row.engagements}</small>
          </div>
          <div className="suggestion-controls">
            {(["approve","hide","block"] as const).map(action =>
              (action === "approve" ? ["hidden","blocked","retired","pending"].includes(row.state)
                : action === "hide" ? !["hidden","blocked"].includes(row.state) : row.state !== "blocked") &&
                <button className="secondary-button" key={action} disabled={busy}
                  onClick={() => change.mutate({phrase:row.phrase, action})}>{t(`suggest.${action}`)}</button>)}
          </div>
        </article>)}
        {matches.length > limit && <button className="secondary-button" onClick={() => setLimit(limit+20)}>{t("suggest.more")}</button>}
      </section>
    </section>
  </main>;
}

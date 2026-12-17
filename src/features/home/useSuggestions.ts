import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { mainApiBaseUrl, requestJson } from "../../api/httpClient";
import { setCategoryFilter } from "../works/worksApi";
import type { SearchEntry } from "./useSearchHistory";

export type Suggestion = { phrase: string; trending: boolean; score: number };
export type Completion = Suggestion & { history?: SearchEntry };

export function normalizePhrase(value: string) {
  return value.normalize("NFKC").toLowerCase().replace(/[أإآٱ]/g,"ا").replace(/ى/g,"ي")
    .replace(/[ـًٌٍَُِّْٰ]/g,"").trim().replace(/\s+/g," ");
}

export function mergeSuggestions(prefix: string, history: SearchEntry[], remote: Suggestion[], artist?: string) {
  const rows = new Map<string, Completion>();
  for (const item of remote) {
    if (typeof item.phrase === "string") rows.set(normalizePhrase(item.phrase), item);
  }
  for (const entry of history) {
    if ((entry.artist_user_id ?? undefined) !== artist) continue;
    const phrase = artist ? entry.query.replace(`@${entry.artist_name}`, "").trim() : entry.query;
    const key = normalizePhrase(phrase);
    if (!key.startsWith(prefix) || phrase.length < 3 || phrase.length > 60 || rows.get(key)?.history) continue;
    const existing = rows.get(key);
    const textScore = .4 * (.8 + .2 * prefix.length / key.length);
    rows.set(key, { phrase, trending: false, history: entry, score: .2 + (existing?.score ?? textScore) });
  }
  return Array.from(rows.values()).sort((a,b) => b.score - a.score).slice(0,8);
}

export function useSuggestions(value: string, viewer: string | undefined, category: string | null, artist?: string) {
  const prefix = normalizePhrase(value);
  const valid = prefix.length >= 2 && prefix.length <= 60 && /^[a-zء-ي0-9 '-]+$/.test(prefix);
  const client = useQueryClient();
  const [settled, setSettled] = useState("");
  useEffect(() => {
    if (!valid) { setSettled(""); return; }
    const id = window.setTimeout(() => setSettled(prefix), 200);
    return () => window.clearTimeout(id);
  }, [prefix, valid]);
  const result = useQuery({
    queryKey: ["work-suggestions", viewer ?? "guest", category, artist, valid ? prefix : ""],
    enabled: valid && prefix === settled,
    queryFn: async ({signal}) => {
      const params = new URLSearchParams({query: prefix});
      if (category && category !== "all") setCategoryFilter(params, category);
      if (artist) params.set("owner_user_id", artist);
      const { data } = await requestJson<Suggestion[]>(mainApiBaseUrl,"GET",`/works/suggestions?${params}`,{signal});
      return data;
    },
    staleTime: 30_000, gcTime: 60_000, retry: false, refetchOnWindowFocus: false, refetchOnReconnect: false,
  });
  useEffect(() => {
    if (!valid) return;
    const cache = client.getQueryCache();
    const queries = cache.findAll({queryKey: ["work-suggestions"], type: "inactive"});
    for (const q of queries.slice(0, Math.max(0,queries.length - 40))) {
      if (!q.getObserversCount()) cache.remove(q);
    }
  }, [client, prefix, valid]);
  return valid && Array.isArray(result.data) ? result.data : [];
}

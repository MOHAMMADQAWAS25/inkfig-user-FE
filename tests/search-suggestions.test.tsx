import React from "react";
import { act, cleanup, renderHook } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, expect, it, vi } from "vitest";
import { requestJson } from "../src/api/httpClient";
import { mergeSuggestions, normalizePhrase, useSuggestions } from "../src/features/home/useSuggestions";

vi.mock("../src/api/httpClient", () => ({ mainApiBaseUrl: "api", requestJson: vi.fn() }));
afterEach(() => { cleanup(); vi.useRealTimers(); vi.clearAllMocks(); });

it("normalizes Arabic and ranks private history without duplicating catalog matches", () => {
  expect(normalizePhrase(" أَزْهَــار ")).toBe("ازهار");
  const entry = { query: "Moon", normalized_query: "moon", last_searched_at: "", search_history_id: "id" };
  const remote = Array.from({length:10}, (_,i) => ({phrase: i ? "moon"+i : "moon", score:.4, trending:true}));
  const items = mergeSuggestions("mo", [entry], remote);
  expect(items).toHaveLength(8);
  expect(items[0].history).toEqual(entry);
  expect(items.filter(item => normalizePhrase(item.phrase)==="moon")).toHaveLength(1);
  const scoped = {...entry, artist_user_id:"a", artist_name:"Name", query:"@Name Moon"};
  expect(mergeSuggestions("mo", [scoped], [])).toEqual([]);
  expect(mergeSuggestions("mo", [scoped], [], "a")[0].phrase).toBe("Moon");
});

it("debounces prefixes, cancels stale requests and caches by account and filter", async () => {
  vi.useFakeTimers();
  const client = new QueryClient();
  const wrapper = ({children}:React.PropsWithChildren) => <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  const api = vi.mocked(requestJson);
  api.mockImplementationOnce(() => new Promise(() => {})).mockResolvedValue({status:200,data:[]});
  const {rerender,unmount} = renderHook(({value,viewer}) => useSuggestions(value,viewer,"group:123","artist"),
    {wrapper, initialProps:{value:"m",viewer:"one"}});
  const advance = (ms:number) => act(async () => { await vi.advanceTimersByTimeAsync(ms); });
  await advance(300);
  rerender({value:"mo",viewer:"one"});
  await advance(199);
  expect(api).not.toHaveBeenCalled();
  await advance(1);
  expect(api.mock.calls[0][2]).toBe("/works/suggestions?query=mo&group_id=123&owner_user_id=artist");
  rerender({value:"moon",viewer:"one"});
  expect(api.mock.calls[0][3]?.signal?.aborted).toBe(true);
  await advance(220);
  rerender({value:"@mo",viewer:"one"});
  await advance(240);
  rerender({value:"Moon",viewer:"one"});
  await advance(220);
  expect(api).toHaveBeenCalledTimes(2);
  rerender({value:"moon",viewer:"two"});
  await advance(220);
  expect(api).toHaveBeenCalledTimes(3);
  unmount();
  client.clear();
});

import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { cacheWorkTypes, readCachedWorkTypes } from "../src/features/works/workTypesCache";
import { getFeed, getFeedWorkTypes, getWorkTypes } from "../src/features/works/worksApi";
import { requestJson } from "../src/api/httpClient";
vi.mock("../src/api/httpClient",()=>({mainApiBaseUrl:"/api",requestJson:vi.fn()}));
const types=[{type_id:"official-id",code:"digital-art",name_en:"Digital Art",name_ar:"فن رقمي"}];
beforeEach(()=>{sessionStorage.clear();vi.clearAllMocks();});
afterEach(()=>{sessionStorage.clear();vi.restoreAllMocks();});
it("reuses official public types across a refresh without a second network request",async()=>{
  vi.mocked(requestJson).mockResolvedValue({data:types,status:200});
  expect(await getWorkTypes()).toEqual(types);
  expect(readCachedWorkTypes()).toEqual(types);
  expect(await getWorkTypes()).toEqual(types);
  expect(requestJson).toHaveBeenCalledOnce();
  expect(sessionStorage.getItem("inkfig.work-types.v3")).not.toMatch(/userId|password|token/);
});
it("deduplicates in-flight reference-data requests and releases failures for retry",async()=>{
  let resolve!:(value:unknown)=>void;
  vi.mocked(requestJson).mockImplementationOnce(()=>new Promise(done=>{resolve=done;}));
  const first=getWorkTypes(),second=getWorkTypes();expect(first).toBe(second);
  resolve({data:types,status:200});await first;expect(requestJson).toHaveBeenCalledOnce();
  sessionStorage.clear();vi.mocked(requestJson).mockRejectedValueOnce(new Error("Offline"));
  await expect(getWorkTypes()).rejects.toThrow("Offline");
  vi.mocked(requestJson).mockResolvedValueOnce({data:types,status:200});
  expect(await getWorkTypes()).toEqual(types);
});
it("expires after five minutes and rejects future, malformed and duplicate cache records",()=>{
  const now=Date.now();vi.spyOn(Date,"now").mockReturnValue(now);cacheWorkTypes(types);
  vi.mocked(Date.now).mockReturnValue(now+300_000);expect(readCachedWorkTypes()).toBeNull();
  vi.mocked(Date.now).mockReturnValue(now-1);expect(readCachedWorkTypes()).toBeNull();
  vi.mocked(Date.now).mockReturnValue(now);
  sessionStorage.setItem("inkfig.work-types.v3","invalid");expect(readCachedWorkTypes()).toBeNull();
  sessionStorage.setItem("inkfig.work-types.v3",JSON.stringify({savedAt:now,items:[...types,...types]}));expect(readCachedWorkTypes()).toBeNull();
  sessionStorage.setItem("inkfig.work-types.v3",JSON.stringify({savedAt:now,items:[{...types[0],type_id:1}]}));expect(readCachedWorkTypes()).toBeNull();
});
it("supports empty catalogs and storage-disabled browsers without blocking network results",async()=>{
  cacheWorkTypes([]);expect(readCachedWorkTypes()).toEqual([]);
  vi.spyOn(Storage.prototype,"getItem").mockImplementation(()=>{throw new Error("Private mode");});
  vi.spyOn(Storage.prototype,"setItem").mockImplementation(()=>{throw new Error("Quota");});
  vi.mocked(requestJson).mockResolvedValueOnce({data:types,status:200});
  expect(await getWorkTypes()).toEqual(types);
});

it("keeps empty feed filters separate from the full upload catalog", async () => {
  cacheWorkTypes(types);
  vi.mocked(requestJson).mockResolvedValueOnce({data:[],status:200});
  expect(await getFeedWorkTypes()).toEqual([]);
  expect(requestJson).toHaveBeenCalledWith("/api", "GET", "/works/types?feed_only=true");
  expect(await getWorkTypes()).toEqual(types);
  expect(requestJson).toHaveBeenCalledOnce();
});

it("sends one filter per request for group, category and legacy links", async () => {
  const id = "8dbde1c3-ee52-4799-b2cb-e318d6a03301";
  vi.mocked(requestJson).mockResolvedValue({ data: { items: [], nextCursor: null, hasNextPage: false }, status: 200 });
  await getFeed(id);
  await getFeed(`group:${id}`);
  await getFeed("flat-art");
  expect(vi.mocked(requestJson).mock.calls.map(call => call[2])).toEqual([
    `/feed?limit=20&type_id=${id}`, `/feed?limit=20&group_id=${id}`, "/feed?limit=20&type_code=flat-art",
  ]);
});

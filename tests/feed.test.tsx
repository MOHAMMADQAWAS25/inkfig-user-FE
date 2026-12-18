import React, { type ReactNode } from "react";
import { setDataSaver } from "../src/lib/mediaPreference";
import { act, cleanup, fireEvent, render, renderHook, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { I18nProvider } from "../src/i18n/I18nProvider";
import { FeedLayout, columnCount, visiblePositions } from "../src/features/feed/feedLayout";
import { feedViewer, primeHomeFeed, useInfiniteFeed } from "../src/features/feed/useInfiniteFeed";
import { useFeedSentinel } from "../src/features/feed/useFeedSentinel";
import { LazyImage } from "../src/features/feed/LazyImage";
import { Feed } from "../src/features/feed/Feed";
import { RouteActivity } from "../src/app/RouteActivity";
import { getFeed, searchWorks, type FeedWork, type InfiniteFeedPage } from "../src/features/works/worksApi";

vi.mock("../src/features/works/worksApi", () => ({ getFeed: vi.fn(), searchWorks: vi.fn() }));
const clients: QueryClient[] = [];
const observers: Observer[] = [];
class Observer {
  callback: IntersectionObserverCallback;
  options?: IntersectionObserverInit;
  observe = vi.fn(); disconnect = vi.fn();
  constructor(callback: IntersectionObserverCallback, options?: IntersectionObserverInit) {
    this.callback = callback; this.options = options; observers.push(this);
  }
  intersect() { this.callback([{ isIntersecting: true } as IntersectionObserverEntry], this as unknown as IntersectionObserver); }
}
function wrapper() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } }); clients.push(client);
  return { client, Wrapper: ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider> };
}
function work(id: number, width = 400, height = 600): FeedWork {
  return { work_id: String(id), title: `Art ${id}`, owner_user_id: "artist", artist_name: "Artist", type_id: "type",
    type_name_en: "Digital art", type_name_ar: "فن رقمي", description: "", links: [], image_url: `/art-${id}.png`,
    mime_type: "image/png", created_at: "2026-10-11T12:00:00Z", like_count: 0, liked_by_me: false, saved_by_me: false,
    media: { width, height, url: `/art-${id}.png`, dominantColor: "#123456", sizes: [{ w: 236, url: "/small.webp" }, { w: 736, url: "/large.webp" }] } };
}
function page(items: FeedWork[], nextCursor: string | null = null): InfiniteFeedPage { return { items, nextCursor, hasNextPage: nextCursor !== null }; }
beforeEach(() => {
  vi.clearAllMocks(); observers.length = 0;
  vi.stubGlobal("IntersectionObserver", Observer);
  vi.stubGlobal("ResizeObserver", class { observe = vi.fn(); disconnect = vi.fn(); });
  vi.spyOn(window, "scrollTo").mockImplementation(() => undefined);
  vi.spyOn(window, "scrollBy").mockImplementation(() => undefined);
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({ width: 1000, top: 0, height: 500 } as DOMRect);
});
afterEach(() => { cleanup(); clients.forEach(client => client.clear()); clients.length = 0; vi.unstubAllGlobals(); });

describe("precomputed masonry", () => {
  it("keeps the measured detail block mounted across recommendation loading, reactions and resizing",()=>{
    let featuredHeight=600;
    const callbacks=new Map<Element,()=>void>();
    vi.stubGlobal("ResizeObserver",class {constructor(private callback:()=>void){}observe(element:Element){callbacks.set(element,this.callback);}disconnect(){}});
    vi.spyOn(HTMLElement.prototype,"getBoundingClientRect").mockImplementation(function(this:HTMLElement){return {width:1400,height:this.classList.contains("feed-featured")?featuredHeight:2000,top:0} as DOMRect;});
    const props={items:Array.from({length:1000},(_,i)=>work(i)),cacheKey:"featured-dom",loading:true,loadingMore:false,error:null,hasNextPage:false,loadMore:vi.fn(),retry:vi.fn(),emptyMessage:"Empty",renderItem:(item:FeedWork)=><button>{item.title}</button>,
      restoreScroll:false,featured:{key:"detail",content:<article><input aria-label="Featured field"/></article>},label:"Related"};
    const wrap=(loading:boolean)=><MemoryRouter initialEntries={["/en"]}><I18nProvider><Feed {...props} loading={loading}/></I18nProvider></MemoryRouter>;
    const view=render(wrap(true)),field=screen.getByRole<HTMLInputElement>("textbox",{name:"Featured field"});
    fireEvent.change(field,{target:{value:"Retained"}});
    view.rerender(wrap(false));
    expect(screen.getByRole("textbox",{name:"Featured field"})).toBe(field);
    expect(field.value).toBe("Retained");
    expect(view.container.querySelectorAll(".feed-position").length).toBeLessThan(70);
    expect(screen.getByRole("feed",{name:"Related"})).toBeTruthy();
    const featured=view.container.querySelector(".feed-featured")!;
    const oldHeight=parseFloat((screen.getByRole("feed") as HTMLElement).style.height);
    featuredHeight=900;act(()=>callbacks.get(featured)!());
    expect(parseFloat((screen.getByRole("feed") as HTMLElement).style.height)).toBeGreaterThan(oldHeight);
    expect(screen.getByRole("textbox",{name:"Featured field"})).toBe(field);
  });
  it("does not jump to recommendation anchors when resizing while reading the featured detail",()=>{
    let width=1400;
    const callbacks=new Map<Element,ResizeObserverCallback>();
    vi.stubGlobal("ResizeObserver",class {constructor(private callback:ResizeObserverCallback){}observe(element:Element){callbacks.set(element,this.callback);}disconnect(){}});
    vi.spyOn(HTMLElement.prototype,"getBoundingClientRect").mockImplementation(function(this:HTMLElement){return {width,height:this.classList.contains("feed-featured")?700:2000,top:-250} as DOMRect;});
    const props={items:Array.from({length:40},(_,i)=>work(i)),cacheKey:"featured-resize-anchor",loading:false,loadingMore:false,error:null,hasNextPage:false,loadMore:vi.fn(),retry:vi.fn(),emptyMessage:"Empty",renderItem:(item:FeedWork)=><p>{item.title}</p>,restoreScroll:false,featured:{key:"detail",content:<article>Detail</article>}};
    const {container}=render(<MemoryRouter initialEntries={["/en"]}><I18nProvider><Feed {...props}/></I18nProvider></MemoryRouter>);
    const feed=container.querySelector(".artwork-virtual-feed")!;
    vi.mocked(window.scrollBy).mockClear();
    vi.useFakeTimers();
    width=700;
    act(()=>{callbacks.get(feed)!([{contentRect:{width}} as ResizeObserverEntry],{} as ResizeObserver);vi.advanceTimersByTime(81);});
    expect(window.scrollBy).not.toHaveBeenCalled();
    vi.useRealTimers();
  });
  it("reflows featured columns immediately on resize while ordinary feeds keep their debounce",()=>{
    const callbacks=new Map<Element,ResizeObserverCallback>();
    vi.stubGlobal("ResizeObserver",class {constructor(private callback:ResizeObserverCallback){}observe(element:Element){callbacks.set(element,this.callback);}disconnect(){}});
    vi.spyOn(HTMLElement.prototype,"getBoundingClientRect").mockReturnValue({width:1800,height:700,top:0} as DOMRect);
    const props={items:[work(1)],cacheKey:"zoom-resize",loading:false,loadingMore:false,error:null,hasNextPage:false,loadMore:vi.fn(),retry:vi.fn(),emptyMessage:"Empty",renderItem:(item:FeedWork)=><p>{item.title}</p>,restoreScroll:false};
    const wrap=(featured:boolean)=><MemoryRouter initialEntries={["/en"]}><I18nProvider><Feed {...props} featured={featured?{key:"art",content:<article>Detail</article>}:undefined}/></I18nProvider></MemoryRouter>;
    const view=render(wrap(true));
    let feed=view.container.querySelector(".artwork-virtual-feed")!;
    const cardWidth=()=>parseFloat((view.container.querySelector(".feed-position") as HTMLElement).style.width);
    const resize=(width:number)=>callbacks.get(feed)!([{contentRect:{width}} as ResizeObserverEntry],{} as ResizeObserver);
    vi.useFakeTimers();
    const first=cardWidth();act(()=>resize(3840));
    expect(cardWidth()).not.toBe(first);
    expect(cardWidth()).toBeLessThan(260);
    view.rerender(wrap(false));feed=view.container.querySelector(".artwork-virtual-feed")!;
    const ordinary=cardWidth();act(()=>resize(2400));
    expect(cardWidth()).toBe(ordinary);
    act(()=>vi.advanceTimersByTime(81));expect(cardWidth()).not.toBe(ordinary);
    vi.useRealTimers();
  });
  it.each([false,true])("places recommendations beside and below a reserved detail block (rtl=%s)",rtl=>{
    const items=Array.from({length:40},(_,i)=>work(i,400,600));
    const result=new FeedLayout().compute(items,1800,"masonry",rtl,470,44,{height:700});
    const block=result.featured!;
    expect(block.span).toBe(4);expect(block.fullWidth).toBe(false);
    const intersects=(p:{x:number;y:number;width:number;height:number})=>p.x<block.x+block.width-.1&&p.x+p.width>block.x+.1&&p.y<block.height-.1&&p.y+p.height>0;
    expect(result.positions.some(intersects)).toBe(false);
    expect(result.positions.some(p=>p.y===0)).toBe(true);
    expect(result.positions.some(p=>p.y>=block.height+18&&p.column<block.span)).toBe(true);
    if(rtl)expect(result.positions[0].x+result.positions[0].width).toBeLessThanOrEqual(block.x-18+.01);
    else expect(result.positions[0].x).toBeGreaterThanOrEqual(block.width+18-.01);
  });
  it.each([200,360,768,950])("puts all recommendations below the detail block at %spx",width=>{
    const result=new FeedLayout().compute([work(1),work(2),work(3)],width,"masonry",false,470,44,{height:560});
    expect(result.featured!.fullWidth).toBe(true);
    expect(result.featured!.width).toBeCloseTo(width);
    expect(result.positions.every(p=>p.y>=560+(width<600?12:18))).toBe(true);
  });
  it.each([false,true])("fills zoomed-out widths without stretching details or overlapping recommendations (rtl=%s)",rtl=>{
    const engine=new FeedLayout(),items=Array.from({length:200},(_,i)=>work(i,400,[300,600,900][i%3]));
    let previousColumns=0;
    for(const width of [1800,2560,3840,5760]) {
      const result=engine.compute(items,width,"masonry",rtl,470,44,{height:800}),block=result.featured!;
      expect(result.columns.length).toBeGreaterThan(previousColumns);
      previousColumns=result.columns.length;
      expect(block.width).toBeGreaterThanOrEqual(720);
      expect(block.width).toBeLessThanOrEqual(1280);
      expect(result.positions[0].width).toBeGreaterThanOrEqual(220);
      expect(result.positions[0].width).toBeLessThan(260);
      expect(result.positions.filter(p=>p.y===0).length).toBe(result.columns.length-block.span);
      for(const p of result.positions) {
        expect(p.x).toBeGreaterThanOrEqual(-.01);
        expect(p.x+p.width).toBeLessThanOrEqual(width+.01);
        expect(p.x<block.x+block.width-.1&&p.x+p.width>block.x+.1&&p.y<block.height-.1).toBe(false);
      }
      for(const col of result.columns)for(let i=1;i<col.length;i++)expect(col[i].y).toBeGreaterThanOrEqual(col[i-1].y+col[i-1].height+18-.01);
    }
    // Normal home/list feeds keep the old geometry, including their six-column cap.
    expect(engine.compute(items,5760,"masonry").columns).toHaveLength(6);
    expect(engine.compute(items,5760,"list",rtl,470,44,{height:800}).columns).toHaveLength(1);
  });
  it("retains wide-grid placement on append and supports a zoom-in round trip",()=>{
    const engine=new FeedLayout(),items=Array.from({length:100},(_,i)=>work(i));
    const base=engine.compute(items,1800,"masonry",false,470,44,{height:800});
    const wide=engine.compute(items,5760,"masonry",false,470,44,{height:800});
    const appended=engine.compute([...items,work(101)],5760,"masonry",false,470,44,{height:800});
    expect(appended.positions.slice(0,items.length)).toEqual(wide.positions);
    expect(engine.compute(items,1800,"masonry",false,470,44,{height:800})).toEqual(base);
    for(const width of [200,360,768,950])expect(columnCount(width,true)).toBe(columnCount(width));
  });
  it("preserves reserved placement on append/reactions and replans safely when detail height changes",()=>{
    const engine=new FeedLayout(),items=Array.from({length:20},(_,i)=>work(i));
    const first=engine.compute(items,1440,"masonry",false,470,44,{height:550});
    const appended=engine.compute([...items,work(30)],1440,"masonry",false,470,44,{height:550});
    expect(appended.positions.slice(0,20)).toEqual(first.positions);
    const changed=engine.compute(items,1440,"masonry",false,470,44,{height:900});
    expect(changed.positions.filter(p=>p.column<changed.featured!.span).every(p=>p.y>=918)).toBe(true);
    expect(engine.compute([],1440,"masonry",false,470,44,{height:900}).height).toBe(900);
  });
  it("keeps virtual lookup bounded around a featured block with ten thousand recommendations",()=>{
    const result=new FeedLayout().compute(Array.from({length:10000},(_,i)=>work(i)),1600,"masonry",true,470,44,{height:800});
    expect(visiblePositions(result,100000,104000).length).toBeLessThan(70);
    expect(result.height).toBeGreaterThan(100000);
  });
  it("pauses retained gallery frame tracking and restores scroll before resuming",()=>{
    const frame=vi.fn(()=>42),cancel=vi.fn();
    vi.stubGlobal("requestAnimationFrame",frame);vi.stubGlobal("cancelAnimationFrame",cancel);vi.stubGlobal("scrollY",1600);
    const props={items:[work(1),work(2)],cacheKey:"retained-mobile",loading:false,loadingMore:false,error:null,hasNextPage:false,loadMore:vi.fn(),retry:vi.fn(),emptyMessage:"Empty",renderItem:(item:FeedWork)=><p>{item.title}</p>};
    const tree=(active:boolean)=><MemoryRouter initialEntries={["/en"]}><I18nProvider><RouteActivity.Provider value={active}><Feed {...props}/></RouteActivity.Provider></I18nProvider></MemoryRouter>;
    const view=render(tree(true));
    expect(frame).not.toHaveBeenCalled();
    fireEvent.scroll(window);
    expect(frame).toHaveBeenCalled();
    view.rerender(tree(false));expect(cancel).toHaveBeenCalledWith(42);
    frame.mockClear();vi.stubGlobal("scrollY",0);
    fireEvent(document,new Event("visibilitychange"));expect(frame).not.toHaveBeenCalled();
    view.rerender(tree(true));
    expect(window.scrollTo).toHaveBeenLastCalledWith({top:1600,behavior:"instant"});
    expect(frame).not.toHaveBeenCalled();
    fireEvent.scroll(window);
    expect(frame).toHaveBeenCalled();
  });
  it("reserves creator rows without moving existing cards on page append",()=>{
    const engine=new FeedLayout();const initial=[work(1,400,800),work(2,400,400),work(3,400,200)];
    const first=engine.compute(initial,400,"masonry",false,470,40);
    expect(first.positions[0].height).toBe(first.positions[0].width*2+40);
    const next=engine.compute([...initial,work(4)],400,"masonry",false,470,40);
    expect(next.positions.slice(0,3)).toEqual(first.positions);
    for(const column of next.columns)for(let i=1;i<column.length;i++)expect(column[i].y).toBeGreaterThanOrEqual(column[i-1].y+column[i-1].height+12);
  });
  it("places the next card in the shortest column with no overlap", () => {
    const result = new FeedLayout().compute([work(1, 400, 800), work(2, 400, 400), work(3, 400, 200)], 400, "masonry");
    expect(result.positions.map(p => p.column)).toEqual([0, 1, 1]);
    expect(result.positions[2].y).toBe(result.positions[1].height + 12);
    expect(result.height).toBe(result.positions[0].height);
  });
  it("preserves existing positions when appending or liking", () => {
    const engine = new FeedLayout(); const items = Array.from({ length: 40 }, (_, i) => work(i));
    const first = engine.compute(items, 1000, "masonry");
    const next = engine.compute([...items.map(item => ({ ...item, liked_by_me: true })), work(41)], 1000, "masonry");
    expect(next.positions.slice(0, 40)).toEqual(first.positions);
  });
  it("recomputes for rotation, deletion and RTL", () => {
    const engine = new FeedLayout(); const items = [work(1), work(2), work(3)];
    const desktop = engine.compute(items, 1200, "masonry");
    const mobile = engine.compute(items, 360, "masonry", true);
    expect(mobile.columns).toHaveLength(2);
    expect(mobile.positions[0].x).toBeGreaterThan(mobile.positions[1].x);
    expect(mobile.positions[0].width).toBeLessThan(desktop.positions[0].width);
    expect(engine.compute(items.slice(1), 360, "masonry").positions[0].id).toBe("2");
  });
  it("uses a centered configurable list without cropping extreme ratios", () => {
    const result = new FeedLayout().compute([work(1, 100, 2000)], 1000, "list");
    expect(result.positions[0]).toMatchObject({ x: 265, width: 470, height: 9400 });
    expect(new FeedLayout().compute([work(1)], 300, "list", false, 250).positions[0].width).toBe(250);
  });
  it("renders a bounded viewport range for 10,000 items", () => {
    const result = new FeedLayout().compute(Array.from({ length: 10_000 }, (_, i) => work(i)), 1000, "masonry");
    expect(visiblePositions(result, 100_000, 104_000).length).toBeLessThan(70);
    expect(visiblePositions(result, 100_000, 104_000).every(p => p.y + p.height >= 100_000 && p.y <= 104_000)).toBe(true);
    expect(columnCount(360)).toBe(2); expect(columnCount(700)).toBe(3); expect(columnCount(2000)).toBe(6);
  });
});

describe("infinite feed query", () => {
  it("appends and deduplicates IDs, locks duplicate requests, and ends", async () => {
    let resolve!: (value: InfiniteFeedPage) => void;
    vi.mocked(getFeed).mockResolvedValueOnce(page([work(1), work(2)], "next"))
      .mockImplementationOnce(() => new Promise(done => { resolve = done; }));
    const { Wrapper } = wrapper(); const { result } = renderHook(() => useInfiniteFeed({ viewer: "guest" }), { wrapper: Wrapper });
    await waitFor(() => expect(result.current.items).toHaveLength(2));
    act(() => { result.current.loadMore(); result.current.loadMore(); });
    expect(getFeed).toHaveBeenCalledTimes(2);
    await act(async () => resolve(page([work(2), work(3)])));
    await waitFor(() => expect(result.current.items.map(w => w.work_id)).toEqual(["1", "2", "3"]));
    expect(result.current.hasNextPage).toBe(false);
  });
  it("exposes a failed next page and retries without clearing loaded cards", async () => {
    vi.mocked(getFeed).mockResolvedValueOnce(page([work(1)], "next")).mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce(page([work(2)]));
    const { Wrapper } = wrapper(); const { result } = renderHook(() => useInfiniteFeed({ viewer: "guest" }), { wrapper: Wrapper });
    await waitFor(() => expect(result.current.items).toHaveLength(1));
    act(() => result.current.loadMore());
    await waitFor(() => expect(result.current.error).toBeTruthy());
    expect(result.current.items).toHaveLength(1);
    act(() => result.current.retry());
    await waitFor(() => expect(result.current.items).toHaveLength(2));
    expect(result.current.error).toBeNull();
  });
  it("aborts old scope and unmount requests, ignores late success", async () => {
    let oldSignal!: AbortSignal; let resolve!: (value: InfiniteFeedPage) => void;
    vi.mocked(getFeed).mockImplementationOnce((_type, _cursor, _owner, signal) => {
      oldSignal = signal!; return new Promise(done => { resolve = done; });
    }).mockResolvedValueOnce(page([work(2)]));
    const { Wrapper } = wrapper();
    const { result, rerender, unmount } = renderHook(({ category }) => useInfiniteFeed({ viewer: "guest", category }), { initialProps: { category: "first" }, wrapper: Wrapper });
    await waitFor(() => expect(getFeed).toHaveBeenCalledTimes(1));
    rerender({ category: "second" });
    await waitFor(() => expect(result.current.items[0]?.work_id).toBe("2"));
    expect(oldSignal.aborted).toBe(true);
    await act(async () => resolve(page([work(1)])));
    expect(result.current.items[0].work_id).toBe("2"); unmount();
  });
  it("cancels on unmount and retains successful pages for navigation back", async () => {
    vi.mocked(getFeed).mockResolvedValue(page([work(1)]));
    const { Wrapper } = wrapper();
    const first = renderHook(() => useInfiniteFeed({ viewer: "guest" }), { wrapper: Wrapper });
    await waitFor(() => expect(first.result.current.items).toHaveLength(1)); first.unmount();
    const second = renderHook(() => useInfiniteFeed({ viewer: "guest" }), { wrapper: Wrapper });
    expect(second.result.current.items).toHaveLength(1); expect(getFeed).toHaveBeenCalledTimes(1); second.unmount();
    let signal!: AbortSignal;
    vi.mocked(getFeed).mockImplementationOnce((_a, _b, _c, s) => { signal = s!; return new Promise(() => {}); });
    const pending = renderHook(() => useInfiniteFeed({ viewer: "other" }), { wrapper: Wrapper });
    await waitFor(() => expect(signal).toBeDefined()); pending.unmount(); expect(signal.aborted).toBe(true);
  });
  it("routes a single character to artwork search with its artist and category", async () => {
    vi.mocked(searchWorks).mockResolvedValue({items: [], next_cursor: null});
    const { Wrapper } = wrapper();
    renderHook(() => useInfiniteFeed({viewer: "guest", search: "a", category: "hand-art", ownerId: "artist"}), {wrapper: Wrapper});
    await waitFor(() => expect(searchWorks).toHaveBeenCalledWith("a", "hand-art", undefined, "artist", expect.any(AbortSignal)));
    expect(getFeed).not.toHaveBeenCalled();
  });
  it("uses separate viewer scopes, preserves ranked search and stops repeated cursors", async () => {
    vi.mocked(searchWorks).mockResolvedValue({ items: [work(1)], next_cursor: 20 });
    const { Wrapper } = wrapper();
    const { result } = renderHook(() => useInfiniteFeed({ viewer: "user", search: "olive", category: "hand-art", ownerId: "artist" }), { wrapper: Wrapper });
    await waitFor(() => expect(result.current.items).toHaveLength(1));
    expect(searchWorks).toHaveBeenCalledWith("olive", "hand-art", undefined, "artist", expect.any(AbortSignal));
    act(() => result.current.loadMore());
    await waitFor(() => expect(result.current.hasNextPage).toBe(false));
  });
  it("updates loaded items without losing the rest of the cached pages", async () => {
    vi.mocked(getFeed).mockResolvedValue(page([work(1), work(2)]));
    const { Wrapper } = wrapper(); const { result } = renderHook(() => useInfiniteFeed({ viewer: "guest" }), { wrapper: Wrapper });
    await waitFor(() => expect(result.current.items).toHaveLength(2));
    act(() => result.current.setItems(items => items.map(w => ({ ...w, liked_by_me: true }))));
    await waitFor(() => expect(result.current.items.every(w => w.liked_by_me)).toBe(true));
  });
});

describe("sentinel and media", () => {
  it("skips sub-window scroll renders, updates on large jumps and retains focused cards", () => {
    const frames = new Map<number, FrameRequestCallback>(); let nextFrame = 0;
    vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => { frames.set(++nextFrame, callback); return nextFrame; });
    vi.stubGlobal("cancelAnimationFrame", (id: number) => frames.delete(id));
    Object.defineProperty(window, "scrollY", { configurable:true, value:0 });
    vi.mocked(HTMLElement.prototype.getBoundingClientRect).mockImplementation(() => ({width:1000,top:-window.scrollY,height:500}) as DOMRect);
    const renderItem = vi.fn((item: FeedWork) => <button>{item.title}</button>);
    const props = {items:Array.from({length:1000},(_,i)=>work(i)),cacheKey:"scroll-performance",loading:false,loadingMore:false,error:null,
      hasNextPage:false,loadMore:vi.fn(),retry:vi.fn(),emptyMessage:"Empty",renderItem};
    const Wrapper = ({ children }: { children: ReactNode }) => <MemoryRouter initialEntries={["/en"]}><I18nProvider>{children}</I18nProvider></MemoryRouter>;
    const view = render(<Feed {...props}/>, {wrapper:Wrapper});
    function scroll(top:number) {
      Object.defineProperty(window,"scrollY",{configurable:true,value:top});
      fireEvent.scroll(window);
      act(()=>{const callbacks=[...frames.values()];frames.clear();callbacks.forEach(callback=>callback(0));});
    }
    expect(frames.size).toBe(0);
    renderItem.mockClear();
    for (let y=1;y<=100;y++) scroll(y);
    expect(renderItem).not.toHaveBeenCalled();
    scroll(800); expect(renderItem).toHaveBeenCalled();
    expect(frames.size).toBe(0);
    const focused = view.container.querySelector<HTMLButtonElement>("button")!;
    act(()=>focused.focus());
    scroll(20_000);
    expect(focused.isConnected).toBe(true);
    expect(view.container.querySelectorAll("article").length).toBeLessThan(80);
    act(()=>focused.blur());
    expect(focused.isConnected).toBe(false);
    expect(view.container.textContent).toContain("Art 1");
    view.unmount(); expect(frames.size).toBe(0);
    Object.defineProperty(window,"scrollY",{configurable:true,value:0});
  });
  it("does not rerender the feed for unrelated parent updates but accepts new work data", () => {
    const renderItem = vi.fn((item: FeedWork) => <button>{item.title}</button>);
    const props={items:[work(1)],cacheKey:"memo-performance",loading:false,loadingMore:false,error:null,
      hasNextPage:false,loadMore:vi.fn(),retry:vi.fn(),emptyMessage:"Empty",renderItem};
    const Wrapper = ({ children }: { children: ReactNode }) => <MemoryRouter initialEntries={["/en"]}><I18nProvider>{children}</I18nProvider></MemoryRouter>;
    const view=render(<div data-progress={0}><Feed {...props}/></div>,{wrapper:Wrapper});
    renderItem.mockClear();
    view.rerender(<div data-progress={.5}><Feed {...props}/></div>);
    expect(renderItem).not.toHaveBeenCalled();
    view.rerender(<div><Feed {...props} items={[{...props.items[0],title:"Changed artwork"}]}/></div>);
    expect(screen.getByText("Changed artwork")).toBeTruthy();
  });
  it("restores scroll after width measurement in Strict Mode", async () => {
    const props = { items: [work(1)], cacheKey: "strict-restore-test", loading: false, loadingMore: false, error: null,
      hasNextPage: false, loadMore: vi.fn(), retry: vi.fn(), emptyMessage: "Empty", renderItem: (item: FeedWork) => <button>{item.title}</button> };
    const Wrapper = ({ children }: { children: ReactNode }) => <React.StrictMode><MemoryRouter initialEntries={["/en"]}><I18nProvider>{children}</I18nProvider></MemoryRouter></React.StrictMode>;
    const first = render(<Feed {...props} />, {wrapper:Wrapper});
    Object.defineProperty(window, "scrollY", { configurable:true, value:1200 });
    fireEvent.scroll(window);
    await act(async () => { await new Promise(resolve=>requestAnimationFrame(()=>resolve(undefined))); });
    first.unmount();
    Object.defineProperty(window, "scrollY", { configurable:true, value:0 });
    vi.mocked(window.scrollTo).mockClear();
    render(<Feed {...props} />, {wrapper:Wrapper});
    expect(window.scrollTo).toHaveBeenCalledWith({top:1200,behavior:"instant"});
  });
  it("renders list mode and initial skeleton geometry", () => {
    const props = { items: [work(1)], cacheKey: "list-test", loading: true, loadingMore: false, error: null,
      hasNextPage: false, loadMore: vi.fn(), retry: vi.fn(), emptyMessage: "Empty", renderItem: (item: FeedWork) => <button>{item.title}</button> };
    const Wrapper = ({ children }: { children: ReactNode }) => <MemoryRouter initialEntries={["/en"]}><I18nProvider>{children}</I18nProvider></MemoryRouter>;
    const {container,rerender} = render(<Feed {...props} layout="list" />, {wrapper:Wrapper});
    expect(container.querySelectorAll(".feed-skeleton").length).toBeGreaterThan(0);
    expect(screen.getByRole("feed").getAttribute("aria-busy")).toBe("true");
    rerender(<Feed {...props} loading={false} layout="list" />);
    const article=container.querySelector("article")!;
    expect(article.style.width).toBe("470px");
    expect(article.style.transform).toContain("265px");
  });
  it("prefetches 1200px ahead and disconnects, disabled on failure", () => {
    const load = vi.fn();
    function Sentinel({ enabled }: { enabled: boolean }) { const ref = useFeedSentinel(enabled, load); return <div ref={ref} />; }
    const { rerender, unmount } = render(<Sentinel enabled />);
    expect(observers[0].options?.rootMargin).toBe("1200px 0px");
    act(() => observers[0].intersect()); expect(load).toHaveBeenCalledOnce();
    rerender(<Sentinel enabled={false} />); expect(observers[0].disconnect).toHaveBeenCalledOnce(); unmount();
  });
  it("reserves dimensions, uses responsive variants, and shows a fixed-size failure placeholder", () => {
    render(<LazyImage work={work(1)} width={240} priority failureLabel="Unavailable" />);
    const image = screen.getByAltText("Art 1");
    expect(image.getAttribute("width")).toBe("400"); expect(image.getAttribute("height")).toBe("600");
    expect(image.getAttribute("fetchpriority")).toBe("high"); expect(image.getAttribute("loading")).toBe("eager");
    expect(image.getAttribute("srcset")).toContain("236w");
    fireEvent.error(image);
    const original = screen.getByAltText("Art 1");
    expect(original.getAttribute("src")).toBe(work(1).image_url);
    expect(original.getAttribute("srcset")).toBeNull();
    fireEvent.error(original);
    expect(screen.getByLabelText("Art 1: Unavailable")).toBeTruthy();
  });
  it("uses lazy decoding and lower quality on Save-Data in Automatic mode", () => {
    setDataSaver("automatic");
    Object.defineProperty(navigator, "connection", { configurable: true, value: { saveData: true } });
    render(<LazyImage work={work(1)} width={400} failureLabel="Unavailable" />);
    const image = screen.getByAltText("Art 1");
    expect(image.getAttribute("loading")).toBe("lazy"); expect(image.getAttribute("decoding")).toBe("async");
    expect(image.getAttribute("srcset")).not.toContain("736w");
    act(() => setDataSaver("off"));
    expect(image.getAttribute("srcset")).toContain("736w");
    Object.defineProperty(navigator, "connection", { configurable: true, value: undefined });
  });
  it("keeps DOM bounded with 10,000 items and exposes retry, empty and end states", () => {
    const retry = vi.fn(); const props = { items: Array.from({ length: 10_000 }, (_, i) => work(i)), cacheKey: "large-test", loading: false,
      loadingMore: false, error: null as unknown, hasNextPage: false, loadMore: vi.fn(), retry, emptyMessage: "Empty",
      renderItem: (item: FeedWork) => <button>{item.title}</button> };
    const Wrapper = ({ children }: { children: ReactNode }) => <MemoryRouter initialEntries={["/en"]}><I18nProvider>{children}</I18nProvider></MemoryRouter>;
    const { container, rerender } = render(<Feed {...props} />, { wrapper: Wrapper });
    expect(container.querySelectorAll("article").length).toBeLessThan(60);
    expect(parseFloat((screen.getByRole("feed") as HTMLElement).style.height)).toBeGreaterThan(100_000);
    expect(screen.getByText("You're all caught up")).toBeTruthy();
    rerender(<Feed {...props} error={new Error("offline")} />);
    fireEvent.click(screen.getByText("Retry")); expect(retry).toHaveBeenCalledOnce();
    rerender(<Feed {...props} items={[]} />); expect(screen.getByText("Empty")).toBeTruthy();
  });
});

describe("homepage startup", () => {
  const session = { userId: "1", role: "user" as const, permissions: ["works.like"], fullName: "Artist", email: "artist@example.test" };

  it.each(["/", "/ar/", "/en"])("shares a pending personalized request through StrictMode on %s", async path => {
    const { client, Wrapper } = wrapper();
    let finish!: (value: InfiniteFeedPage) => void;
    vi.mocked(getFeed).mockReturnValueOnce(new Promise(resolve => { finish = resolve; }));
    const first = primeHomeFeed(client, session, new URL(path, "https://test.invalid"));
    expect(getFeed).toHaveBeenCalledTimes(1);
    const hook = renderHook(() => useInfiniteFeed({ viewer: feedViewer(session) }), {
      wrapper: ({ children }) => <React.StrictMode><Wrapper>{children}</Wrapper></React.StrictMode>,
    });
    finish(page([work(1)], "page2"));
    await first;
    await waitFor(() => expect(hook.result.current.items[0]?.work_id).toBe("1"));
    expect(getFeed).toHaveBeenCalledTimes(1);
    vi.mocked(getFeed).mockResolvedValueOnce(page([work(2)]));
    act(() => hook.result.current.loadMore());
    await waitFor(() => expect(hook.result.current.items).toHaveLength(2));
    expect(getFeed).toHaveBeenLastCalledWith(undefined, "page2", undefined, expect.any(AbortSignal));
  });

  it("keeps an early failure visible until an explicit retry", async () => {
    const { client, Wrapper } = wrapper();
    vi.mocked(getFeed).mockRejectedValueOnce(new Error("offline")).mockResolvedValueOnce(page([work(5)]));
    await primeHomeFeed(client, null, new URL("https://test.invalid/en/"));
    const feed = renderHook(() => useInfiniteFeed({viewer: "guest"}), {wrapper: Wrapper});
    expect(feed.result.current.error?.message).toBe("offline");
    expect(getFeed).toHaveBeenCalledTimes(1);
    act(() => feed.result.current.retry());
    await waitFor(() => expect(feed.result.current.items[0]?.work_id).toBe("5"));
    expect(getFeed).toHaveBeenCalledTimes(2);
  });

  it("does not bootstrap on non-home or scoped URLs", () => {
    const { client } = wrapper();
    for (const path of ["/en/profile", "/ar/login", "/en/?category=video", "/ar?q=moon", "/en?artist=1"]) {
      primeHomeFeed(client, session, new URL(path, "https://test.invalid"));
    }
    expect(getFeed).not.toHaveBeenCalled();
  });

  it("never reuses results after clearing the session or changing viewer", async () => {
    const { client, Wrapper } = wrapper();
    let finish!: (value: InfiniteFeedPage) => void;
    vi.mocked(getFeed).mockReturnValueOnce(new Promise(resolve => { finish = resolve; }));
    const first = primeHomeFeed(client, session, new URL("https://test.invalid/en/"));
    client.clear();
    vi.mocked(getFeed).mockResolvedValueOnce(page([work(3)]));
    const guest = renderHook(() => useInfiniteFeed({ viewer: feedViewer(null) }), { wrapper: Wrapper });
    finish(page([work(1)]));
    await first;
    await waitFor(() => expect(guest.result.current.items.map(item => item.work_id)).toEqual(["3"]));
    expect(client.getQueryCache().getAll()).toHaveLength(1);
  });

  function firstRow(width: number) {
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({ width, top: 0, height: 500 } as DOMRect);
    return render(<MemoryRouter initialEntries={["/en"]}><I18nProvider>
      <Feed prioritizeFirstRow items={Array.from({ length: 12 }, (_, i) => work(i))}
        cacheKey={"startup-" + width} loading={false} loadingMore={false} error={null}
        hasNextPage={false} loadMore={vi.fn()} retry={vi.fn()} emptyMessage="empty"
        renderItem={(item, w, priority, deferMedia) => <LazyImage work={item} width={w}
          priority={priority} deferMedia={deferMedia} failureLabel="failed"/>} />
    </I18nProvider></MemoryRouter>);
  }

  it.each([390, 768, 1440])("reserves card space and releases later images after the first row at %i", width => {
    const { container } = firstRow(width);
    const images = container.querySelectorAll("img.feed-image");
    expect(images.length).toBe(columnCount(width));
    expect(container.querySelectorAll(".feed-media").length).toBeGreaterThan(images.length);
    for (const img of images) {
      expect(img.getAttribute("loading")).toBe("eager");
      Object.defineProperty(img, "complete", { value: true });
      fireEvent.load(img);
    }
    expect(container.querySelectorAll("img.feed-image[loading=lazy]").length).toBeGreaterThan(0);
  });

  it.each(["scroll", "error", "timeout"])("releases later artwork on %s", reason => {
    vi.useFakeTimers();
    try {
      const { container } = firstRow(390);
      if (reason === "scroll") fireEvent.scroll(window);
      else if (reason === "error") fireEvent.error(container.querySelector("img.feed-image")!);
      else act(() => vi.advanceTimersByTime(1000));
      expect(container.querySelectorAll("img.feed-image").length).toBeGreaterThan(2);
    } finally { vi.useRealTimers(); }
  });
});

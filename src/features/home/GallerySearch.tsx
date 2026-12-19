import { LoadError } from "../layout/LoadError";
import { Search, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import type { ChangeEvent, FormEvent, KeyboardEvent } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useI18n } from "../../i18n/I18nProvider";
import { useAuth } from "../auth/AuthContext";
import { SEARCH_DEBOUNCE_MS } from "../../lib/useDebouncedSearch";
import { AnimatedPresence } from "../layout/AnimatedPresence";
import { useDismissOnly } from "../layout/useDismissOnly";
import { ProfileAvatar } from "../profile/ProfileAvatar";
import { getPublicProfile, searchProfiles, type ProfileSearchResult } from "../profile/profileApi";
import { SearchSuggestions } from "./SearchSuggestions";
import { mergeSuggestions, normalizePhrase, useSuggestions } from "./useSuggestions";
import { RecentSearches } from "./RecentSearches";
import { SearchHints } from "./SearchHints";
import { prepareHomeFeedScroll } from "./homeFeedScroll";
import { useSearchHistory, visibleSearchHistory, type SearchEntry } from "./useSearchHistory";

export function artworkQuery(value: string, account: Pick<ProfileSearchResult, "full_name"> | null) {
  return account ? value.replace(`@${account.full_name}`, " ").replace(/\s+/g, " ").trim() : value.trim();
}

function accountFromSearch(params: URLSearchParams): ProfileSearchResult | null {
  const userId = params.get("artist");
  return userId ? { user_id: userId, full_name: params.get("artistName") ?? "", avatar_url: null } : null;
}

export function GallerySearch({ inFeed = false }: { inFeed?: boolean }) {
  const { language, t } = useI18n();
  const { session } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [returnPath, returnQuery] = (typeof location.state?.returnTo === "string" ? location.state.returnTo : "").split("?");
  const initialParams = inFeed ? searchParams : new URLSearchParams(
    returnPath === `/${language}` || returnPath === `/${language}/` ? returnQuery : undefined,
  );
  const initialQuery = initialParams.get("q") ?? "";
  const initialArtist = initialParams.get("artist");
  const initialArtistName = initialParams.get("artistName") ?? "";
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedAccount, setSelectedAccount] = useState(() => accountFromSearch(initialParams));
  const [suggestionsFailed, setSuggestionsFailed] = useState(false);
  const [searchRetry, setSearchRetry] = useState(0);
  const [accountSuggestions, setAccountSuggestions] = useState<ProfileSearchResult[]>([]);
  const [accountSearchLoading, setAccountSearchLoading] = useState(false);
  const [activeSuggestion, setActiveSuggestion] = useState(0);
  const [mentionQuery, setMentionQuery] = useState<string | null>(null);
  const searchRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();
  const recentId = `${inputId}-recent`;
  const suggestionsId = `${inputId}-artists`;
  const history = useSearchHistory(session && !session.permissions.includes("profile.read_own") ? null : session?.userId, t);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [recentIndex, setRecentIndex] = useState(-1);
  const [highlightedPhrase, setHighlightedPhrase] = useState("");
  const displayedSearch = selectedAccount ? searchQuery.replace(`@${selectedAccount.full_name}`, "").replace(/^\s+/, "") : searchQuery;

  const [composing, setComposing] = useState(false);
  const prefix = normalizePhrase(displayedSearch);
  const open = historyOpen && mentionQuery === null && !composing;
  const historyItems = visibleSearchHistory(history.items, searchQuery);
  const showHistory = open && !prefix && !history.loading && historyItems.length > 0;
  const remote = useSuggestions(open ? displayedSearch : "", session?.userId, initialParams.get("category"), selectedAccount?.user_id);
  const completions = open && prefix ? mergeSuggestions(prefix, history.loading ? [] : history.items, remote, selectedAccount?.user_id) : [];
  const showCompletions = completions.length > 0;
  // A late server response can reorder the history matches during keyboard navigation.
  const historyIndex = showCompletions
    ? completions.findIndex(item => normalizePhrase(item.phrase) === highlightedPhrase)
    : showHistory ? recentIndex : -1;
  function setHistoryIndex(index: number) {
    setRecentIndex(index);
    setHighlightedPhrase(index < 0 ? "" : normalizePhrase(completions[index]?.phrase ?? ""));
  }
  const completionId = inputId + "-phrases";
  const activeList = showCompletions ? completionId : showHistory ? recentId : undefined;

  function complete(phrase: string, submit: boolean) {
    const query = selectedAccount ? `@${selectedAccount.full_name} ${phrase}` : phrase;
    if (submit) { executeSearch(query, selectedAccount); return; }
    setSearchQuery(query);
    setHistoryIndex(-1);
    inputRef.current?.focus();
  }

  function openHistory() {
    if (historyOpen) return;
    setHistoryOpen(true);
    setHistoryIndex(-1);
    void history.refresh();
  }

  function blurMobileSearch() {
    if (window.matchMedia?.("(max-width: 720px)").matches) inputRef.current?.blur();
  }

  useEffect(() => { setRecentIndex(-1); setHighlightedPhrase(""); }, [searchQuery]);
  useEffect(() => { setHistoryOpen(false); }, [session?.userId]);
  useEffect(() => {
    setSearchQuery(initialQuery);
    setSelectedAccount(current => initialArtist
      ? { user_id: initialArtist, full_name: initialArtistName, avatar_url: current?.user_id === initialArtist ? current.avatar_url : null }
      : null);
    setMentionQuery(null);
    setAccountSuggestions([]);
  }, [initialQuery, initialArtist, initialArtistName, location.key]);

  useEffect(()=>{
    if(!session?.permissions.includes("profile.read_own") || !selectedAccount || selectedAccount.avatar_url)return;
    let active=true;const userId=selectedAccount.user_id;
    getPublicProfile(userId).then(profile=>{if(active)setSelectedAccount(current=>current?.user_id===userId?{...current,avatar_url:current.avatar_url??profile.avatar_url}:current);}).catch(()=>undefined);
    return()=>{active=false;};
  },[session,selectedAccount?.user_id,selectedAccount?.avatar_url]);
  function resetSearch(query = "") {
    setSearchQuery(query);
    setSelectedAccount(null);
    setMentionQuery(null);
    setAccountSuggestions([]);
    setHistoryOpen(false);
    inputRef.current?.focus();
  }
  useEffect(()=>{setSuggestionsFailed(false);if(mentionQuery===null||!mentionQuery.trim().length || mentionQuery.trim().length>60){setAccountSuggestions([]);setAccountSearchLoading(false);return;}let active=true;const controller=new AbortController();setAccountSuggestions([]);setAccountSearchLoading(true);const timer=window.setTimeout(()=>{searchProfiles(mentionQuery.trim(),controller.signal).then(items=>{if(active){setAccountSuggestions(items);setActiveSuggestion(0)}}).catch(()=>{if(active)setSuggestionsFailed(true)}).finally(()=>{if(active)setAccountSearchLoading(false)});},SEARCH_DEBOUNCE_MS);return()=>{active=false;controller.abort();window.clearTimeout(timer)};},[mentionQuery,searchRetry]);
  useDismissOnly(historyOpen || mentionQuery !== null, target => Boolean(searchRef.current?.contains(target)), () => {
    setMentionQuery(null);
    setHistoryOpen(false);
    inputRef.current?.blur();
  });
  function submitSearch(event:FormEvent<HTMLFormElement>){
    event.preventDefault();
    if(mentionQuery!==null&&accountSuggestions.length){selectAccount(accountSuggestions[activeSuggestion]??accountSuggestions[0]);return;}
    executeSearch(searchQuery,selectedAccount);
  }
  function executeSearch(value:string,account:ProfileSearchResult|null){
    const keywords = artworkQuery(value, account);
    if (keywords.length > 60) return;
    blurMobileSearch();
    const query=value.trim();const next=new URLSearchParams(initialParams);
    history.record(query,account);setHistoryOpen(false);setHistoryIndex(-1);setSearchQuery(query);
    if(query)next.set("q",query);else next.delete("q");
    if(account){next.set("artist",account.user_id);next.set("artistName",account.full_name);}
    else{next.delete("artist");next.delete("artistName");}
    next.delete("work");
    const options = { state: { scrollToFeed: true } };
    if (inFeed) {
      prepareHomeFeedScroll();
      setSearchParams(next, options);
    } else navigate(`/${language}${next.size ? `?${next}` : ""}`, options);
    setMentionQuery(null);
  }
  async function selectRecent(entry:SearchEntry){
    const query=entry.query;
    if(entry.artist_user_id&&entry.artist_name){
      const account={user_id:entry.artist_user_id,full_name:entry.artist_name,avatar_url:selectedAccount?.user_id===entry.artist_user_id?selectedAccount.avatar_url:null};
      setSelectedAccount(account);executeSearch(query,account);return;
    }
    let account=selectedAccount&&query.includes(`@${selectedAccount.full_name}`)?selectedAccount:null;
    if(!account&&query.includes("@")){
      const name=query.slice(query.lastIndexOf("@")+1).trim();
      try{account=(await searchProfiles(name)).find(item=>item.full_name.toLowerCase()===name.toLowerCase())??null;}catch{/* Text search remains available. */}
    }
    setSelectedAccount(account);executeSearch(query,account);
  }
  function updateSearch(event: ChangeEvent<HTMLInputElement>) {
    const typed = event.target.value;
    if (!historyOpen) openHistory();
    if (selectedAccount) {
      setSearchQuery(typed ? `@${selectedAccount.full_name} ${typed}` : `@${selectedAccount.full_name}`);
      setMentionQuery(null);
      setAccountSuggestions([]);
      return;
    }
    setSearchQuery(typed);
    const at = typed.lastIndexOf("@");
    setMentionQuery(at < 0 ? null : typed.slice(at + 1).trimStart());
    if (at < 0) setAccountSuggestions([]);
  }

  function selectAccount(account: ProfileSearchResult) {
    const at = searchQuery.lastIndexOf("@");
    const keywords = at < 0 ? `${searchQuery} ` : searchQuery.slice(0, at);
    setSearchQuery(`${keywords}@${account.full_name}`);
    setSelectedAccount(account);
    setMentionQuery(null);
    setAccountSuggestions([]);
  }

  function handleSearchKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing || composing) return;
    if (event.key === "Escape") {
      event.preventDefault();
      setHistoryOpen(false);
      setMentionQuery(null);
      blurMobileSearch();
      return;
    }

    const step = event.key === "ArrowDown" ? 1 : event.key === "ArrowUp" ? -1 : 0;
    if (activeList && step) {
      event.preventDefault();
      const length = showCompletions ? completions.length : historyItems.length;
      setHistoryIndex(historyIndex < 0 && step === -1 ? length - 1 : (historyIndex + step + length) % length);
    } else if (showCompletions && completions[historyIndex] && (event.key === "Enter" || event.key === "Tab")) {
      event.preventDefault();
      complete(completions[historyIndex].phrase, event.key === "Enter");
    } else if (showHistory && event.key === "Enter" && historyItems[historyIndex]) {
      event.preventDefault();
      void selectRecent(historyItems[historyIndex]);
    } else if (mentionQuery !== null && accountSuggestions.length) {
      if (step) {
        event.preventDefault();
        const length = accountSuggestions.length;
        setActiveSuggestion(index => (index + step + length) % length);
      } else if (event.key === "Enter") {
        event.preventDefault();
        selectAccount(accountSuggestions[activeSuggestion] ?? accountSuggestions[0]);
      }
    }
  }
  return (
    <form className="gallery-search" role="search" onSubmit={submitSearch} ref={searchRef} onClick={event=>{if(!(event.target instanceof Element)||event.target.closest('input, button, a, [role="listbox"], .recent-searches'))return;const input=inputRef.current;if(document.activeElement===input)openHistory();else input?.focus();}}>
      <Search aria-hidden="true" size={19} />
      <label className="sr-only" htmlFor={inputId}>{t("home.searchPlaceholder")}</label>
      {selectedAccount&&<span className="search-user-badge"><Link className="search-user-profile" state={session ? undefined : { artist: { id: selectedAccount.user_id, name: selectedAccount.full_name } }} to={`/${language}/profile/${encodeURIComponent(selectedAccount.user_id)}`} aria-label={selectedAccount.full_name}><ProfileAvatar name={selectedAccount.full_name} url={selectedAccount.avatar_url} language={language} className="search-user-initial"/><strong dir="auto">{selectedAccount.full_name}</strong></Link><button className="search-user-remove" type="button" aria-label={t("home.removeSelectedUser")} title={t("home.removeSelectedUser")} onClick={() => resetSearch(displayedSearch)}><X size={14} aria-hidden="true"/></button></span>}
      <span className="gallery-search-field">
        <input dir="auto" id={inputId} ref={inputRef} type="search" maxLength={!selectedAccount && searchQuery.startsWith("@") ? 61 : 60} role="combobox" aria-autocomplete="list" autoComplete="off" onCompositionStart={()=>setComposing(true)} onCompositionEnd={()=>setComposing(false)} aria-expanded={mentionQuery!==null||!!activeList} aria-controls={activeList ?? (mentionQuery!==null?suggestionsId:undefined)} aria-activedescendant={activeList&&historyIndex>=0?`${activeList}-${historyIndex}`:mentionQuery!==null&&accountSuggestions[activeSuggestion]?`${suggestionsId}-${activeSuggestion}`:undefined} value={displayedSearch} placeholder={t("home.searchPlaceholder")} onFocus={openHistory} onClick={()=>{if(!historyOpen)openHistory();}} onBlur={event=>{if(!event.currentTarget.form?.contains(event.relatedTarget as Node|null)){setHistoryOpen(false);if(window.matchMedia?.("(max-width: 720px)").matches)setMentionQuery(null);}}} onChange={updateSearch} onKeyDown={handleSearchKeyDown} />
        <SearchHints visible={!displayedSearch} artistSelected={selectedAccount!==null}/>
      </span>
      {(selectedAccount||searchQuery)&&<button className="search-clear-selection" type="button" aria-label={t("home.clearSearch")} title={t("home.clearSearch")} onClick={() => resetSearch()}><X size={19} aria-hidden="true"/></button>}
      {showCompletions && <SearchSuggestions id={completionId} prefix={prefix} items={completions}
        active={historyIndex} select={phrase => complete(phrase, true)} fill={phrase => complete(phrase, false)} remove={history.remove} />}
      <AnimatedPresence open={showHistory}><RecentSearches retry={history.refresh} id={recentId} items={historyItems} loading={history.loading} error={history.error} activeIndex={historyIndex} onSelect={selectRecent} onRemove={history.remove} onClear={history.clear} t={t}/></AnimatedPresence>
      <AnimatedPresence open={mentionQuery!==null}>{mentionQuery!==null&&<div className="account-search-suggestions" id={suggestionsId} role="listbox">{mentionQuery.length===0?<p>{t("home.accountSearchHint")}</p>:accountSearchLoading?<p>{t("home.searchingAccounts")}</p>:suggestionsFailed?<LoadError message={t("accounts.searchFailed")} retry={()=>setSearchRetry(value=>value+1)}/>:accountSuggestions.length===0?<p>{t("home.noAccountsFound")}</p>:accountSuggestions.map((account,index)=><button id={`${suggestionsId}-${index}`} className={index===activeSuggestion?"active":""} type="button" role="option" aria-selected={index===activeSuggestion} key={account.user_id} onPointerDown={event=>event.preventDefault()} onClick={()=>selectAccount(account)}><span><ProfileAvatar name={account.full_name} url={account.avatar_url} language={language} className=""/></span><strong dir="auto">{account.full_name}</strong></button>)}</div>}</AnimatedPresence>
    </form>
  );
}

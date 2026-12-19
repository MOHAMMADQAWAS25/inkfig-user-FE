import { LoadError } from "../layout/LoadError";
import { History, X } from "lucide-react";
import type { TranslationKey } from "../../i18n/resources";
import type { SearchEntry } from "./useSearchHistory";

export function RecentSearches({id,items,loading,error,retry,activeIndex,onSelect,onRemove,onClear,t}:{id:string;items:SearchEntry[];loading:boolean;error:boolean;retry:()=>void;activeIndex:number;onSelect:(entry:SearchEntry)=>void;onRemove:(id:string)=>void;onClear:()=>void;t:(key:TranslationKey)=>string}){
 return <section className="recent-searches" id={id} aria-label={t("searchHistory.title")} onPointerDown={event=>event.preventDefault()}>
  <header><strong>{t("searchHistory.title")}</strong><button type="button" disabled={loading||items.length===0} onClick={onClear}>{t("searchHistory.clear")}</button></header>
  {loading?<p role="status">{t("searchHistory.loading")}</p>:error?<LoadError message={t("searchHistory.failed")} retry={retry}/>:items.length===0?<p>{t("searchHistory.empty")}</p>:<div role="listbox" aria-label={t("searchHistory.title")}>{items.map((item,index)=><div className={`recent-search-row${activeIndex===index?" active":""}`} key={item.search_history_id}><button id={`${id}-${index}`} type="button" role="option" aria-selected={activeIndex===index} onClick={()=>onSelect(item)}><History size={17} aria-hidden="true"/><span dir="auto">{item.query}</span></button><button className="recent-search-remove" type="button" aria-label={`${t("searchHistory.remove")}: ${item.query}`} title={t("searchHistory.remove")} onClick={()=>onRemove(item.search_history_id)}><X size={15} aria-hidden="true"/></button></div>)}</div>}
 </section>;
}

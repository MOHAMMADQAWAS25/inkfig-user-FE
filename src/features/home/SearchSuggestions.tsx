import { ArrowUpLeft, History, Search, TrendingUp, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { useI18n } from "../../i18n/I18nProvider";
import { normalizePhrase, type Completion } from "./useSuggestions";

function Highlight({ phrase, prefix }: { phrase: string; prefix: string }) {
  const normalized = normalizePhrase(phrase);
  if (!normalized.startsWith(prefix) && !normalized.startsWith("ال" + prefix)) return <>{phrase}</>;
  const end = normalized.startsWith(prefix) ? prefix.length : prefix.length + 2;
  let count = 0;
  while (count < phrase.length && normalizePhrase(phrase.slice(0, count)).length < end) count++;
  return <><mark>{phrase.slice(0,count)}</mark>{phrase.slice(count)}</>;
}

export function SearchSuggestions({id, items, prefix, active, select, fill, remove}: {
  id: string; items: Completion[]; prefix: string; active: number;
  select: (phrase: string) => void; fill: (phrase: string) => void; remove: (id: string) => void;
}) {
  const {t} = useI18n();
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (active >= 0) box.current?.children[active]?.scrollIntoView?.({block:"nearest"});
  }, [active]);

  return <div className="recent-searches work-suggestions" ref={box} id={id} role="listbox"
    aria-label={t("search.suggestions")} onMouseDown={event => event.preventDefault()}>
    {items.map(({phrase,history,trending},index) => {
      const Icon = history ? History : trending ? TrendingUp : Search;
      return <div className={`recent-search-row${active===index?" active":""}`} key={phrase}>
        <button type="button" id={`${id}-${index}`} role="option" aria-label={history?.query ?? phrase} aria-selected={index===active}
          onClick={() => select(phrase)}>
          <Icon size={17} aria-hidden="true"/><span dir="auto"><Highlight phrase={phrase} prefix={prefix}/></span>
        </button>
        {history && <button className="recent-search-remove" type="button"
          aria-label={`${t("searchHistory.remove")}: ${phrase}`} onClick={() => remove(history.search_history_id)}>
          <X size={16} aria-hidden="true"/>
        </button>}
        <button type="button" className="suggestion-fill" aria-label={`${t("search.fill")}: ${phrase}`}
          title={t("search.fill")} onClick={() => fill(phrase)}><ArrowUpLeft size={18} aria-hidden="true"/></button>
      </div>;
    })}
  </div>;
}

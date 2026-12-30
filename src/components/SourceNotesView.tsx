import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { countWords } from '../utils/textStats';

interface SourceNotesViewProps {
  notes: string;
  compact?: boolean;
}

export function SourceNotesView({ notes, compact = false }: SourceNotesViewProps) {
  const [query, setQuery] = useState('');

  const paragraphs = useMemo(() => {
    return notes
      .split(/\n{2,}/)
      .map((block) => block.trim())
      .filter((block) => block.length > 0);
  }, [notes]);

  const matchCount = useMemo(() => {
    const trimmed = query.trim();
    if (!trimmed) return 0;
    const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'gi');
    const matches = notes.match(regex);
    return matches ? matches.length : 0;
  }, [notes, query]);

  const wordCount = countWords(notes);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search
            className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Find a term or quote in original notes..."
            aria-label="Search original notes"
            className="w-full pl-8 pr-8 py-1.5 text-xs bg-slate-50 dark:bg-[#0B0F19] border border-slate-200 dark:border-slate-700/80 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <span className="font-mono text-xs tabular-nums text-slate-400 dark:text-slate-500 whitespace-nowrap">
          {query.trim()
            ? `${matchCount} ${matchCount === 1 ? 'match' : 'matches'}`
            : `${wordCount.toLocaleString()} words`}
        </span>
      </div>

      <div
        className={`space-y-3 rounded-lg border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-[#0B0F19]/80 ${
          compact ? 'p-4' : 'p-5 sm:p-6'
        }`}
      >
        {paragraphs.length === 0 ? (
          <p className="text-sm text-slate-400">No source notes available.</p>
        ) : (
          paragraphs.map((block, index) => (
            <div key={index} className="flex items-start gap-3">
              <span className="font-mono text-[11px] tabular-nums text-slate-400/80 dark:text-slate-600 pt-1 select-none shrink-0 w-5 text-right">
                {index + 1}
              </span>
              <p className="text-[13.5px] leading-[1.7] text-slate-700 dark:text-slate-300 whitespace-pre-wrap break-words flex-1 min-w-0">
                {highlightText(block, query)}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function highlightText(text: string, query: string): React.ReactNode {
  const trimmed = query.trim();
  if (!trimmed) return text;
  const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const parts = text.split(new RegExp(`(${escaped})`, 'gi'));
  return parts.map((part, i) =>
    part.toLowerCase() === trimmed.toLowerCase() ? (
      <mark
        key={i}
        className="bg-amber-200/80 dark:bg-amber-400/30 text-slate-900 dark:text-amber-100 rounded px-0.5"
      >
        {part}
      </mark>
    ) : (
      <span key={i}>{part}</span>
    ),
  );
}

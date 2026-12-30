import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  Download,
  Pencil,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type { SavedStudyGuide } from '../types/study';
import { formatShortDate } from '../utils/textStats';

interface LibraryViewProps {
  guides: SavedStudyGuide[];
  activeGuideId: string | null;
  accountLabel: string;
  onOpenGuide: (guide: SavedStudyGuide) => void;
  onRenameGuide: (id: string, newTitle: string) => void;
  onDeleteGuide: (id: string) => void;
  onExportGuide: (guide: SavedStudyGuide) => void;
  onLoadSample: () => void;
}

export function LibraryView({
  guides,
  activeGuideId,
  accountLabel,
  onOpenGuide,
  onRenameGuide,
  onDeleteGuide,
  onExportGuide,
  onLoadSample,
}: LibraryViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubject, setSelectedSubject] = useState<string>('ALL');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const subjects = useMemo(() => {
    const unique = new Set<string>();
    guides.forEach((g) => {
      if (g.subject.trim()) unique.add(g.subject.trim());
    });
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  }, [guides]);

  const filteredGuides = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return guides
      .filter((g) => {
        if (selectedSubject !== 'ALL' && g.subject !== selectedSubject) return false;
        if (!q) return true;
        return (
          g.title.toLowerCase().includes(q) ||
          g.subject.toLowerCase().includes(q) ||
          g.content.executiveSummary.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  }, [guides, searchQuery, selectedSubject]);

  const startRename = (guide: SavedStudyGuide) => {
    setEditingId(guide.id);
    setRenameValue(guide.title);
    setConfirmDeleteId(null);
  };

  const commitRename = (id: string) => {
    const trimmed = renameValue.trim();
    if (trimmed) onRenameGuide(id, trimmed);
    setEditingId(null);
  };

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Study Library
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            <span className="font-mono tabular-nums">{guides.length}</span> saved{' '}
            {guides.length === 1 ? 'study guide' : 'study guides'} · {accountLabel}
          </p>
        </div>
      </div>

      {guides.length === 0 ? (
        <div className="py-16 px-6 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 bg-white/85 dark:bg-[#111827]/82 backdrop-blur-md text-center space-y-4">
          <div className="w-11 h-11 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 flex items-center justify-center mx-auto">
            <BookOpen className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              Your library is empty
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
              Generate a summary and click Save to keep study guides, flashcards, and original notes ready for exam review.
            </p>
          </div>
          <div className="flex items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={onLoadSample}
              className="px-4 py-2 text-sm font-medium text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-500/40 bg-indigo-50/50 dark:bg-indigo-500/10 hover:bg-indigo-100/70 dark:hover:bg-indigo-500/20 rounded-lg transition-colors"
            >
              Try Sample Lecture
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Search & Subject Filters */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by title, subject, or summary..."
                aria-label="Search saved study guides"
                className="w-full pl-9 pr-8 py-2 text-sm bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {subjects.length > 0 && (
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
                <button
                  type="button"
                  onClick={() => setSelectedSubject('ALL')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    selectedSubject === 'ALL'
                      ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  All Subjects
                </button>
                {subjects.map((subject) => (
                  <button
                    key={subject}
                    type="button"
                    onClick={() => setSelectedSubject(subject)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                      selectedSubject === subject
                        ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    {subject}
                  </button>
                ))}
              </div>
            )}
          </div>

          {filteredGuides.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-500 dark:text-slate-400">
              No saved study guides match your search or filter.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3">
              {filteredGuides.map((guide) => {
                const totalCards = guide.content.flashcards.length;
                const masteredCards = guide.content.flashcards.filter(
                  (c) => guide.masteryMap[c.id] === 'mastered',
                ).length;
                const isActive = guide.id === activeGuideId;
                const isEditing = editingId === guide.id;
                const isConfirmingDelete = confirmDeleteId === guide.id;

                return (
                  <article
                    key={guide.id}
                    className={`p-4 sm:p-5 rounded-xl border bg-white/90 dark:bg-[#111827]/86 backdrop-blur-md transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs ${
                      isActive
                        ? 'border-indigo-300 dark:border-indigo-500/50'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span>{guide.subject}</span>
                        <span aria-hidden="true">·</span>
                        <span className="capitalize">{guide.depth}</span>
                        <span aria-hidden="true">·</span>
                        <span>{formatShortDate(guide.updatedAt)}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {guide.content.keyTerms.length} terms
                        </span>
                        {totalCards > 0 && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">
                              {masteredCards}/{totalCards} mastered
                            </span>
                          </>
                        )}
                      </div>

                      {isEditing ? (
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            commitRename(guide.id);
                          }}
                          className="flex items-center gap-2"
                        >
                          <input
                            type="text"
                            value={renameValue}
                            onChange={(e) => setRenameValue(e.target.value)}
                            autoFocus
                            onKeyDown={(e) => {
                              if (e.key === 'Escape') setEditingId(null);
                            }}
                            aria-label="Rename study guide"
                            className="flex-1 max-w-md px-2.5 py-1 text-sm font-semibold bg-slate-50 dark:bg-[#0B0F19] border border-indigo-500 rounded-md text-slate-900 dark:text-slate-100 focus:outline-none"
                          />
                          <button
                            type="submit"
                            className="px-2.5 py-1 text-xs font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700"
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="px-2 py-1 text-xs font-medium text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                          >
                            Cancel
                          </button>
                        </form>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onOpenGuide(guide)}
                          className="text-left group block max-w-full"
                        >
                          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors truncate">
                            {guide.title}
                          </h2>
                          <p className="text-[13px] text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">
                            {guide.content.executiveSummary}
                          </p>
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {isConfirmingDelete ? (
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs text-red-600 dark:text-red-400 font-medium mr-1">
                            Delete?
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteGuide(guide.id);
                              setConfirmDeleteId(null);
                            }}
                            className="px-2.5 py-1.5 text-xs font-medium text-white bg-red-600 hover:bg-red-700 rounded-md transition-colors"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2.5 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => onOpenGuide(guide)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-md transition-colors"
                          >
                            <span>Open</span>
                            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => startRename(guide)}
                            className="p-2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors"
                            aria-label={`Rename ${guide.title}`}
                            title="Rename"
                          >
                            <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onExportGuide(guide)}
                            className="p-2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors"
                            aria-label={`Download ${guide.title} as Markdown`}
                            title="Download .md"
                          >
                            <Download className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(guide.id)}
                            className="p-2 text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-md transition-colors"
                            aria-label={`Delete ${guide.title}`}
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}
    </main>
  );
}

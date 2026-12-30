import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Bookmark,
  BookmarkCheck,
  BookOpenCheck,
  Check,
  ChevronDown,
  Columns2,
  Copy,
  Download,
  FileText,
  Layers,
  LayoutGrid,
  List,
  ListTree,
  PanelLeftOpen,
  Pencil,
  RefreshCw,
  Search,
} from 'lucide-react';
import type { FlashcardMastery, OutputTab, SavedStudyGuide } from '../types/study';
import { FlashcardsView } from './FlashcardsView';
import { SkeletonOutput } from './SkeletonOutput';
import { SourceNotesView } from './SourceNotesView';
import { formatShortDate } from '../utils/textStats';

interface OutputPanelProps {
  guide: SavedStudyGuide | null;
  isSaved: boolean;
  isGenerating: boolean;
  error: string | null;
  inputCollapsed: boolean;
  splitView: boolean;
  activeTab: OutputTab;
  onExpandInput: () => void;
  onTabChange: (tab: OutputTab) => void;
  onToggleSplitView: () => void;
  onSaveGuide: () => void;
  onRenameGuide: (newTitle: string) => void;
  onCopyMarkdown: () => void;
  onDownloadMarkdown: () => void;
  onRetry: () => void;
  onUpdateMastery: (cardId: string, status: FlashcardMastery) => void;
  onResetMastery: () => void;
}

export function OutputPanel({
  guide,
  isSaved,
  isGenerating,
  error,
  inputCollapsed,
  splitView,
  activeTab,
  onExpandInput,
  onTabChange,
  onToggleSplitView,
  onSaveGuide,
  onRenameGuide,
  onCopyMarkdown,
  onDownloadMarkdown,
  onRetry,
  onUpdateMastery,
  onResetMastery,
}: OutputPanelProps) {
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState('');
  const [copiedJustNow, setCopiedJustNow] = useState(false);
  const [termsQuery, setTermsQuery] = useState('');
  const [termsLayout, setTermsLayout] = useState<'cards' | 'table'>('cards');
  const [expandedTopics, setExpandedTopics] = useState<Record<number, boolean>>({});

  useEffect(() => {
    setIsEditingTitle(false);
    setTermsQuery('');
    if (guide) {
      const initial: Record<number, boolean> = {};
      guide.content.topics.forEach((_, i) => {
        initial[i] = true;
      });
      setExpandedTopics(initial);
    }
  }, [guide?.id]);

  const filteredTerms = useMemo(() => {
    if (!guide) return [];
    const q = termsQuery.trim().toLowerCase();
    if (!q) return guide.content.keyTerms;
    return guide.content.keyTerms.filter(
      (item) =>
        item.term.toLowerCase().includes(q) ||
        item.definition.toLowerCase().includes(q) ||
        item.context.toLowerCase().includes(q),
    );
  }, [guide, termsQuery]);

  const handleCommitTitle = () => {
    const trimmed = titleDraft.trim();
    if (trimmed && guide && trimmed !== guide.title) {
      onRenameGuide(trimmed);
    }
    setIsEditingTitle(false);
  };

  const handleCopy = () => {
    onCopyMarkdown();
    setCopiedJustNow(true);
    setTimeout(() => setCopiedJustNow(false), 1800);
  };

  if (isGenerating) {
    return (
      <section className="flex flex-col h-full bg-white/90 dark:bg-[#111827]/86 backdrop-blur-md border border-slate-200/90 dark:border-slate-800/90 rounded-xl overflow-hidden shadow-xs">
        <SkeletonOutput />
      </section>
    );
  }

  if (error) {
    return (
      <section className="flex flex-col items-center justify-center h-full min-h-[420px] bg-white/90 dark:bg-[#111827]/86 backdrop-blur-md border border-slate-200/90 dark:border-slate-800/90 rounded-xl p-8 text-center shadow-xs">
        <div className="w-11 h-11 rounded-full bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 flex items-center justify-center mb-4">
          <AlertCircle className="w-5 h-5" aria-hidden="true" />
        </div>
        <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100 mb-1.5">
          Couldn’t generate your study guide
        </h3>
        <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mb-6 leading-relaxed">
          {error}
        </p>
        <div className="flex items-center gap-3">
          {inputCollapsed && (
            <button
              type="button"
              onClick={onExpandInput}
              className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors"
            >
              Show Notes
            </button>
          )}
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400 rounded-lg transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Try Again</span>
          </button>
        </div>
      </section>
    );
  }

  if (!guide) {
    return (
      <section
        aria-label="Study guide preview"
        className="flex flex-col h-full bg-white/90 dark:bg-[#111827]/86 backdrop-blur-md border border-slate-200/90 dark:border-slate-800/90 rounded-xl overflow-hidden shadow-xs"
      >
        {/* Preview Header */}
        <div className="px-5 py-2.5 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2 shrink-0">
          <span className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
            Study Guide Preview
          </span>
          <span className="text-xs text-slate-400 dark:text-slate-500">
            Ready to generate
          </span>
        </div>

        {/* Structured Placeholder Preview Content */}
        <div className="flex-1 min-h-0 overflow-y-auto subtle-scroll p-5 sm:p-6 flex flex-col justify-between gap-5">
          <div className="space-y-2">
            <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 text-balance">
              Turn raw lecture notes into structured study material
            </h1>
            <p className="text-[14px] leading-relaxed text-slate-500 dark:text-slate-400 max-w-xl">
              Add your notes on the left and click <span className="font-medium text-slate-700 dark:text-slate-200">Generate Summary</span>. Every section below is built strictly from your source text.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 my-auto">
            {/* Preview Card 1: Summary */}
            <div className="p-4 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-[#0B0F19]/60 space-y-2.5">
              <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
                <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
                <h2 className="font-display text-[13.5px] font-semibold text-slate-900 dark:text-slate-100">
                  Executive Summary
                </h2>
              </div>
              <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                Core thesis, concise lecture overview, and ranked takeaways grounded in your notes.
              </p>
              <div className="space-y-1.5 pt-1" aria-hidden="true">
                <div className="h-2 w-full rounded bg-slate-200/80 dark:bg-slate-800" />
                <div className="h-2 w-4/5 rounded bg-slate-200/70 dark:bg-slate-800/80" />
              </div>
            </div>

            {/* Preview Card 2: Key Terms */}
            <div className="p-4 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-[#0B0F19]/60 space-y-2.5">
              <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
                <BookOpenCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                <h2 className="font-display text-[13.5px] font-semibold text-slate-900 dark:text-slate-100">
                  Key Terms
                </h2>
              </div>
              <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                Searchable cards and table of essential definitions with lecture-specific context.
              </p>
              <div className="grid grid-cols-2 gap-1.5 pt-1" aria-hidden="true">
                <div className="h-5 rounded bg-slate-200/80 dark:bg-slate-800" />
                <div className="h-5 rounded bg-slate-200/70 dark:bg-slate-800/80" />
              </div>
            </div>

            {/* Preview Card 3: Topic Breakdown */}
            <div className="p-4 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-[#0B0F19]/60 space-y-2.5">
              <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
                <ListTree className="w-4 h-4 shrink-0" aria-hidden="true" />
                <h2 className="font-display text-[13.5px] font-semibold text-slate-900 dark:text-slate-100">
                  Topic Breakdown
                </h2>
              </div>
              <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                Related points grouped under clean collapsible headings with scannable bullets.
              </p>
              <div className="space-y-1.5 pt-1" aria-hidden="true">
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-400/70" />
                  <div className="h-2 w-3/4 rounded bg-slate-200/80 dark:bg-slate-800" />
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-400/50" />
                  <div className="h-2 w-2/3 rounded bg-slate-200/70 dark:bg-slate-800/80" />
                </div>
              </div>
            </div>

            {/* Preview Card 4: Flashcards */}
            <div className="p-4 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-[#0B0F19]/60 space-y-2.5">
              <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
                <Layers className="w-4 h-4 shrink-0" aria-hidden="true" />
                <h2 className="font-display text-[13.5px] font-semibold text-slate-900 dark:text-slate-100">
                  Flashcards & Quiz
                </h2>
              </div>
              <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                Click-to-flip 3D deck with keyboard shortcuts, quiz prompts, and mastery tracking.
              </p>
              <div className="flex items-center justify-between pt-1" aria-hidden="true">
                <div className="h-2 w-1/2 rounded bg-slate-200/80 dark:bg-slate-800" />
                <span className="font-mono text-[10px] text-slate-400 dark:text-slate-600">Q / A</span>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400 dark:text-slate-500">
            <span>Side-by-side source verification</span>
            <span aria-hidden="true">·</span>
            <span>Markdown copy & .md export</span>
            <span aria-hidden="true">·</span>
            <span>Saved locally in Library</span>
          </div>
        </div>
      </section>
    );
  }

  const tabs: { id: OutputTab; label: string; count?: number; disabled?: boolean }[] = [
    { id: 'overview', label: 'Overview' },
    {
      id: 'terms',
      label: 'Key Terms',
      count: guide.content.keyTerms.length,
    },
    {
      id: 'topics',
      label: 'Topics',
      count: guide.content.topics.length,
    },
    {
      id: 'flashcards',
      label: 'Flashcards',
      count: guide.content.flashcards.length,
    },
    { id: 'source', label: 'Original Notes' },
  ];

  const allTopicsExpanded =
    guide.content.topics.length > 0 &&
    guide.content.topics.every((_, i) => expandedTopics[i] !== false);

  const toggleAllTopics = () => {
    const next: Record<number, boolean> = {};
    guide.content.topics.forEach((_, i) => {
      next[i] = !allTopicsExpanded;
    });
    setExpandedTopics(next);
  };

  const showSplitPane = splitView && activeTab !== 'source';

  return (
    <section
      aria-label="Generated study guide"
      className="flex flex-col h-full bg-white/92 dark:bg-[#111827]/88 backdrop-blur-md border border-slate-200/90 dark:border-slate-800/90 rounded-xl overflow-hidden shadow-xs"
    >
      {/* Header & Action Bar */}
      <div className="px-5 sm:px-6 pt-5 pb-4 border-b border-slate-200/80 dark:border-slate-800 space-y-3 shrink-0">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              {inputCollapsed && (
                <button
                  type="button"
                  onClick={onExpandInput}
                  className="inline-flex items-center gap-1 text-indigo-600 dark:text-indigo-400 font-medium hover:underline mr-1"
                >
                  <PanelLeftOpen className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Show Notes</span>
                </button>
              )}
              <span>{guide.subject}</span>
              <span aria-hidden="true">·</span>
              <span className="capitalize">{guide.depth}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {guide.wordCount.toLocaleString()} words
              </span>
              <span aria-hidden="true">·</span>
              <span>{formatShortDate(guide.updatedAt)}</span>
            </div>

            {isEditingTitle ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleCommitTitle();
                }}
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  value={titleDraft}
                  onChange={(e) => setTitleDraft(e.target.value)}
                  onBlur={handleCommitTitle}
                  autoFocus
                  aria-label="Edit study guide title"
                  className="font-display text-xl font-bold text-slate-900 dark:text-slate-100 bg-slate-50 dark:bg-[#0B0F19] border border-indigo-500 rounded-md px-2.5 py-0.5 w-full max-w-lg focus:outline-none"
                />
              </form>
            ) : (
              <div className="flex items-center gap-2 group">
                <h1 className="font-display text-xl sm:text-[22px] font-bold tracking-tight text-slate-900 dark:text-slate-100 truncate">
                  {guide.title}
                </h1>
                <button
                  type="button"
                  onClick={() => {
                    setTitleDraft(guide.title);
                    setIsEditingTitle(true);
                  }}
                  className="opacity-0 group-hover:opacity-100 focus-visible:opacity-100 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded transition-opacity"
                  aria-label="Rename study guide"
                  title="Rename"
                >
                  <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>

          {/* Utility Buttons */}
          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onToggleSplitView}
              className={`hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
                splitView
                  ? 'bg-indigo-50 dark:bg-indigo-500/15 border-indigo-200 dark:border-indigo-500/40 text-indigo-700 dark:text-indigo-300'
                  : 'bg-white dark:bg-[#111827] border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
              title="Compare side-by-side with original lecture notes"
            >
              <Columns2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Split View</span>
            </button>

            <button
              type="button"
              onClick={onSaveGuide}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
                isSaved
                  ? 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                  : 'bg-white dark:bg-[#111827] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              {isSaved ? (
                <>
                  <BookmarkCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Saved</span>
                </>
              ) : (
                <>
                  <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Save</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-md transition-colors whitespace-nowrap"
              title="Copy study guide as Markdown"
            >
              {copiedJustNow ? (
                <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              ) : (
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">{copiedJustNow ? 'Copied' : 'Copy MD'}</span>
            </button>

            <button
              type="button"
              onClick={onDownloadMarkdown}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-md transition-colors whitespace-nowrap"
              title="Download .md file"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">.md</span>
            </button>
          </div>
        </div>
      </div>

      {/* Tab Bar */}
      <div
        role="tablist"
        aria-label="Study guide sections"
        className="px-5 sm:px-6 border-b border-slate-200/80 dark:border-slate-800 flex items-center gap-5 sm:gap-6 overflow-x-auto subtle-scroll shrink-0"
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onTabChange(tab.id)}
              className={`relative py-3 text-[13px] font-medium flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                isActive
                  ? 'text-indigo-600 dark:text-indigo-400'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <span>{tab.label}</span>
              {typeof tab.count === 'number' && tab.count > 0 && (
                <span className="font-mono text-[11px] tabular-nums opacity-70">
                  {tab.count}
                </span>
              )}
              {isActive && (
                <span
                  className="absolute bottom-0 left-0 right-0 h-[2px] bg-indigo-600 dark:bg-indigo-400"
                  aria-hidden="true"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Content Canvas (Single or Side-by-Side Split View) */}
      <div
        className={`flex-1 min-h-0 ${
          showSplitPane
            ? 'grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800'
            : 'flex flex-col'
        }`}
      >
        <div className="flex-1 min-h-0 overflow-y-auto subtle-scroll p-5 sm:p-6">
          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <div className="max-w-3xl space-y-8">
              {guide.content.coreThesis && (
                <div className="p-4 sm:p-5 rounded-xl bg-indigo-50/60 dark:bg-indigo-500/10 border border-indigo-200/70 dark:border-indigo-500/25 space-y-1.5">
                  <p className="text-xs font-medium text-indigo-700 dark:text-indigo-300">
                    Core Thesis
                  </p>
                  <p className="font-display text-[15px] sm:text-base font-semibold leading-relaxed text-slate-900 dark:text-slate-100">
                    {guide.content.coreThesis}
                  </p>
                </div>
              )}

              <section className="space-y-3">
                <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                  Executive Summary
                </h2>
                <p className="text-[15px] leading-[1.75] text-slate-700 dark:text-slate-300">
                  {guide.content.executiveSummary}
                </p>
              </section>

              {guide.content.keyTakeaways.length > 0 && (
                <section className="space-y-3 pt-2 border-t border-slate-200/80 dark:border-slate-800">
                  <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100 pt-2">
                    Key Takeaways
                  </h2>
                  <ol className="space-y-3">
                    {guide.content.keyTakeaways.map((point, index) => (
                      <li key={index} className="flex items-start gap-3">
                        <span className="font-mono text-xs tabular-nums font-medium text-indigo-600 dark:text-indigo-400 pt-1 shrink-0 w-5">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        <span className="text-[15px] leading-[1.65] text-slate-700 dark:text-slate-300">
                          {point}
                        </span>
                      </li>
                    ))}
                  </ol>
                </section>
              )}

              {/* Quiet Navigation Shortcuts to Other Sections */}
              <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800 flex flex-wrap gap-x-6 gap-y-2 text-[13px]">
                {guide.content.keyTerms.length > 0 && (
                  <button
                    type="button"
                    onClick={() => onTabChange('terms')}
                    className="font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    Explore {guide.content.keyTerms.length} key terms →
                  </button>
                )}
                {guide.content.topics.length > 0 && (
                  <button
                    type="button"
                    onClick={() => onTabChange('topics')}
                    className="font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    Read {guide.content.topics.length} topic sections →
                  </button>
                )}
                {guide.content.flashcards.length > 0 && (
                  <button
                    type="button"
                    onClick={() => onTabChange('flashcards')}
                    className="font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    Practice {guide.content.flashcards.length} flashcards →
                  </button>
                )}
              </div>
            </div>
          )}

          {/* KEY TERMS TAB */}
          {activeTab === 'terms' && (
            <div className="space-y-5">
              {guide.content.keyTerms.length === 0 ? (
                <p className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
                  Key terms were not included for this summary.
                </p>
              ) : (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="relative flex-1 min-w-[200px] max-w-sm">
                      <Search
                        className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        type="text"
                        value={termsQuery}
                        onChange={(e) => setTermsQuery(e.target.value)}
                        placeholder="Filter terms or definitions..."
                        aria-label="Filter key terms"
                        className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 dark:bg-[#0B0F19] border border-slate-200 dark:border-slate-700/80 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500"
                      />
                    </div>

                    <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-[#0B0F19] border border-slate-200/70 dark:border-slate-800">
                      <button
                        type="button"
                        onClick={() => setTermsLayout('cards')}
                        className={`p-1.5 rounded-md transition-colors ${
                          termsLayout === 'cards'
                            ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                            : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
                        }`}
                        aria-label="Card view"
                        title="Card view"
                      >
                        <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setTermsLayout('table')}
                        className={`p-1.5 rounded-md transition-colors ${
                          termsLayout === 'table'
                            ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                            : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
                        }`}
                        aria-label="Table view"
                        title="Table view"
                      >
                        <List className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  {filteredTerms.length === 0 ? (
                    <p className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                      No terms match “{termsQuery}”.
                    </p>
                  ) : termsLayout === 'cards' ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {filteredTerms.map((item, idx) => (
                        <article
                          key={`${item.term}-${idx}`}
                          className="p-4 rounded-xl border border-slate-200/85 dark:border-slate-800 bg-slate-50/40 dark:bg-[#0B0F19]/50 space-y-1.5"
                        >
                          <h3 className="font-display text-[15px] font-semibold text-slate-900 dark:text-slate-100">
                            {item.term}
                          </h3>
                          <p className="text-[13.5px] leading-relaxed text-slate-700 dark:text-slate-300">
                            {item.definition}
                          </p>
                          {item.context && (
                            <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400 pt-1">
                              {item.context}
                            </p>
                          )}
                        </article>
                      ))}
                    </div>
                  ) : (
                    <div className="overflow-x-auto border border-slate-200/85 dark:border-slate-800 rounded-xl">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-[#0B0F19]">
                            <th className="py-2.5 px-4 text-xs font-semibold text-slate-600 dark:text-slate-300 w-44">
                              Term
                            </th>
                            <th className="py-2.5 px-4 text-xs font-semibold text-slate-600 dark:text-slate-300">
                              Definition
                            </th>
                            <th className="py-2.5 px-4 text-xs font-semibold text-slate-600 dark:text-slate-300 hidden md:table-cell">
                              Lecture Context
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/80">
                          {filteredTerms.map((item, idx) => (
                            <tr
                              key={`${item.term}-${idx}`}
                              className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30 transition-colors"
                            >
                              <td className="py-3 px-4 text-[13.5px] font-semibold text-slate-900 dark:text-slate-100 align-top">
                                {item.term}
                              </td>
                              <td className="py-3 px-4 text-[13.5px] leading-relaxed text-slate-700 dark:text-slate-300 align-top">
                                {item.definition}
                              </td>
                              <td className="py-3 px-4 text-xs leading-relaxed text-slate-500 dark:text-slate-400 align-top hidden md:table-cell">
                                {item.context || '—'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* TOPICS TAB */}
          {activeTab === 'topics' && (
            <div className="max-w-3xl space-y-5">
              {guide.content.topics.length === 0 ? (
                <p className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
                  Topic-by-topic breakdown was not included for this summary.
                </p>
              ) : (
                <>
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                      {guide.content.topics.length} sections
                    </p>
                    <button
                      type="button"
                      onClick={toggleAllTopics}
                      className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
                    >
                      {allTopicsExpanded ? 'Collapse all' : 'Expand all'}
                    </button>
                  </div>

                  <div className="space-y-4">
                    {guide.content.topics.map((section, idx) => {
                      const isExpanded = expandedTopics[idx] !== false;
                      return (
                        <article
                          key={`${section.heading}-${idx}`}
                          className="rounded-xl border border-slate-200/85 dark:border-slate-800 bg-white dark:bg-[#0F1625] overflow-hidden"
                        >
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedTopics((prev) => ({
                                ...prev,
                                [idx]: !isExpanded,
                              }))
                            }
                            aria-expanded={isExpanded}
                            className="w-full px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50/70 dark:hover:bg-slate-800/35 transition-colors"
                          >
                            <div className="flex items-baseline gap-2.5 min-w-0">
                              <span className="font-mono text-xs tabular-nums text-slate-400 dark:text-slate-500 shrink-0">
                                {String(idx + 1).padStart(2, '0')}.
                              </span>
                              <h3 className="font-display text-[15px] font-semibold text-slate-900 dark:text-slate-100 truncate">
                                {section.heading}
                              </h3>
                            </div>
                            <ChevronDown
                              className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-150 ${
                                isExpanded ? 'rotate-180' : ''
                              }`}
                              aria-hidden="true"
                            />
                          </button>

                          {isExpanded && (
                            <div className="px-5 pb-5 pt-1 space-y-3.5 border-t border-slate-100 dark:border-slate-800/70">
                              {section.summary && (
                                <p className="text-[13.5px] leading-relaxed text-slate-500 dark:text-slate-400">
                                  {section.summary}
                                </p>
                              )}

                              <ul className="space-y-2.5">
                                {section.bullets.map((bullet, bIdx) => (
                                  <li
                                    key={bIdx}
                                    className="flex items-start gap-2.5 text-[14px] leading-[1.65] text-slate-700 dark:text-slate-300"
                                  >
                                    <span
                                      className="w-1.5 h-1.5 rounded-full bg-indigo-500 dark:bg-indigo-400 mt-2.5 shrink-0"
                                      aria-hidden="true"
                                    />
                                    <span>{bullet}</span>
                                  </li>
                                ))}
                              </ul>

                              {section.takeaway && (
                                <div className="mt-2 px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/80 dark:border-slate-800 text-[13px] leading-relaxed text-slate-700 dark:text-slate-300">
                                  <span className="font-semibold text-slate-900 dark:text-slate-100">
                                    Key takeaway:{' '}
                                  </span>
                                  {section.takeaway}
                                </div>
                              )}
                            </div>
                          )}
                        </article>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          )}

          {/* FLASHCARDS TAB */}
          {activeTab === 'flashcards' && (
            <FlashcardsView
              flashcards={guide.content.flashcards}
              quizQuestions={guide.content.quizQuestions}
              masteryMap={guide.masteryMap}
              onUpdateMastery={onUpdateMastery}
              onResetMastery={onResetMastery}
            />
          )}

          {/* ORIGINAL NOTES TAB */}
          {activeTab === 'source' && <SourceNotesView notes={guide.originalNotes} />}
        </div>

        {/* Optional Split-View Original Notes Comparison Pane */}
        {showSplitPane && (
          <div className="hidden lg:flex flex-col min-h-0 bg-slate-50/40 dark:bg-[#0B0F19]/40">
            <div className="px-5 py-2.5 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between shrink-0">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Original Source Notes
              </span>
              <button
                type="button"
                onClick={onToggleSplitView}
                className="text-xs text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                Close split
              </button>
            </div>
            <div className="flex-1 min-h-0 overflow-y-auto subtle-scroll p-5">
              <SourceNotesView notes={guide.originalNotes} compact />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

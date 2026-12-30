import { useRef, useState } from 'react';
import {
  AlertCircle,
  BookOpenCheck,
  Layers,
  ListTree,
  Loader2,
  PanelLeftClose,
  RotateCcw,
  Upload,
  X,
} from 'lucide-react';
import type { SummaryDepth, SummaryOptions } from '../types/study';
import { countWords, estimateReadingMinutes } from '../utils/textStats';

const MAX_FILE_SIZE_BYTES = 1024 * 1024; // 1 MB
const ALLOWED_EXTENSIONS = ['.txt', '.md'];

interface InputPanelProps {
  title: string;
  subject: string;
  notes: string;
  depth: SummaryDepth;
  options: SummaryOptions;
  isGenerating: boolean;
  existingSubjects: string[];
  onTitleChange: (val: string) => void;
  onSubjectChange: (val: string) => void;
  onNotesChange: (val: string) => void;
  onDepthChange: (depth: SummaryDepth) => void;
  onOptionsChange: (options: SummaryOptions) => void;
  onLoadSample: () => void;
  onClear: () => void;
  onSummarize: () => void;
  onCollapse: () => void;
  onFileLoaded: (fileName: string) => void;
}

const DEPTH_OPTIONS: { value: SummaryDepth; label: string; hint: string }[] = [
  { value: 'concise', label: 'Concise', hint: 'Quick review' },
  { value: 'balanced', label: 'Balanced', hint: 'Study guide' },
  { value: 'detailed', label: 'Detailed', hint: 'Deep dive' },
];

export function InputPanel({
  title,
  subject,
  notes,
  depth,
  options,
  isGenerating,
  existingSubjects,
  onTitleChange,
  onSubjectChange,
  onNotesChange,
  onDepthChange,
  onOptionsChange,
  onLoadSample,
  onClear,
  onSummarize,
  onCollapse,
  onFileLoaded,
}: InputPanelProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);

  const wordCount = countWords(notes);
  const readMins = estimateReadingMinutes(wordCount);
  const isTooShort = notes.trim().length > 0 && notes.trim().length < 40;
  const canSubmit = notes.trim().length >= 40 && !isGenerating;

  const processFile = (file: File) => {
    setFileError(null);
    const lowerName = file.name.toLowerCase();
    const hasValidExt = ALLOWED_EXTENSIONS.some((ext) => lowerName.endsWith(ext));

    if (!hasValidExt) {
      setFileError(`Unsupported file "${file.name}". Please upload a .txt or .md lecture file.`);
      return;
    }

    if (file.size === 0) {
      setFileError(`"${file.name}" is empty. Please choose a file containing lecture notes.`);
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setFileError(`"${file.name}" exceeds the 1 MB limit. Try uploading a shorter note file.`);
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      if (!content.trim()) {
        setFileError(`"${file.name}" contains only whitespace. Please choose a file with text.`);
        return;
      }
      onNotesChange(content);
      if (!title.trim()) {
        const cleanTitle = file.name.replace(/\.(txt|md)$/i, '').replace(/[-_]+/g, ' ').trim();
        if (cleanTitle) onTitleChange(cleanTitle);
      }
      setUploadedFileName(file.name);
      onFileLoaded(file.name);
    };
    reader.onerror = () => {
      setFileError(`Could not read "${file.name}". Please try again.`);
    };
    reader.readAsText(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.currentTarget === e.target) {
      setIsDragging(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      processFile(files[0]);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
    e.target.value = '';
  };

  const handleEditorKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && canSubmit) {
      e.preventDefault();
      onSummarize();
    }
  };

  const handleToggleOption = (key: keyof SummaryOptions) => {
    onOptionsChange({
      ...options,
      [key]: !options[key],
    });
  };

  return (
    <aside
      aria-label="Lecture notes input"
      className="flex flex-col h-full bg-white/90 dark:bg-[#111827]/86 backdrop-blur-md border border-slate-200/90 dark:border-slate-800/90 rounded-xl overflow-hidden shadow-xs"
    >
      {/* Pane Header */}
      <div className="px-4 py-2.5 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2 shrink-0">
        <div>
          <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
            Source Notes
          </h2>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onLoadSample}
            className="px-2.5 py-1 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            Try Sample Lecture
          </button>

          <button
            type="button"
            onClick={onCollapse}
            className="hidden lg:inline-flex items-center justify-center w-7 h-7 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            aria-label="Collapse input pane"
            title="Collapse input pane"
          >
            <PanelLeftClose className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 flex flex-col min-h-0 p-3.5 sm:px-4 gap-3 overflow-y-auto subtle-scroll">
        {/* Title & Subject Metadata Fields */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 shrink-0">
          <label className="block">
            <span className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
              Title <span className="text-slate-400 dark:text-slate-500 font-normal">(optional)</span>
            </span>
            <input
              type="text"
              value={title}
              onChange={(e) => onTitleChange(e.target.value)}
              placeholder="e.g., Cellular Respiration"
              className="w-full px-3 py-1.5 text-sm bg-slate-50/70 dark:bg-[#0B0F19] border border-slate-200 dark:border-slate-700/80 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-colors"
            />
          </label>

          <label className="block">
            <span className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
              Subject / Course <span className="text-slate-400 dark:text-slate-500 font-normal">(optional)</span>
            </span>
            <input
              type="text"
              value={subject}
              onChange={(e) => onSubjectChange(e.target.value)}
              list="scholarpulse-subjects"
              placeholder="e.g., Biology 101"
              className="w-full px-3 py-1.5 text-sm bg-slate-50/70 dark:bg-[#0B0F19] border border-slate-200 dark:border-slate-700/80 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-colors"
            />
            {existingSubjects.length > 0 && (
              <datalist id="scholarpulse-subjects">
                {existingSubjects.map((s) => (
                  <option key={s} value={s} />
                ))}
              </datalist>
            )}
          </label>
        </div>

        {/* Drag-and-Drop Editor Container */}
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`relative flex-1 min-h-[160px] lg:min-h-[130px] flex flex-col rounded-lg border transition-colors ${
            isDragging
              ? 'border-indigo-500 bg-indigo-50/50 dark:bg-indigo-500/10 border-dashed'
              : 'border-slate-200 dark:border-slate-700/80 bg-slate-50/40 dark:bg-[#0B0F19]'
          }`}
        >
          {/* Editor Utility Row */}
          <div className="px-3 py-2 border-b border-slate-200/70 dark:border-slate-800/80 flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 font-medium text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded"
              >
                <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Upload .txt / .md</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".txt,.md,text/plain,text/markdown"
                onChange={handleFileInputChange}
                className="hidden"
                aria-label="Upload lecture notes file"
              />
              {uploadedFileName && (
                <span className="truncate text-slate-400 dark:text-slate-500 hidden sm:inline">
                  · {uploadedFileName}
                </span>
              )}
            </div>

            {notes.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setUploadedFileName(null);
                  setFileError(null);
                  onClear();
                }}
                className="inline-flex items-center gap-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded"
                aria-label="Clear notes"
              >
                <RotateCcw className="w-3 h-3" aria-hidden="true" />
                <span>Clear</span>
              </button>
            )}
          </div>

          {/* Textarea */}
          <textarea
            value={notes}
            onChange={(e) => {
              setFileError(null);
              onNotesChange(e.target.value);
            }}
            onKeyDown={handleEditorKeyDown}
            placeholder="Paste your lecture notes, textbook excerpts, or messy class outlines here — or drag and drop a .txt or .md file."
            aria-label="Lecture notes editor"
            className="flex-1 w-full resize-none bg-transparent px-3 py-2.5 text-[13.5px] leading-[1.6] text-slate-800 dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none subtle-scroll"
          />

          {/* Drop Overlay */}
          {isDragging && (
            <div
              className="absolute inset-0 bg-indigo-50/90 dark:bg-[#0F172A]/90 rounded-lg flex flex-col items-center justify-center gap-2 pointer-events-none"
              aria-hidden="true"
            >
              <Upload className="w-7 h-7 text-indigo-600 dark:text-indigo-400" />
              <p className="text-sm font-medium text-indigo-700 dark:text-indigo-300">
                Drop your .txt or .md lecture file
              </p>
            </div>
          )}

          {/* Live Word Count Footer */}
          <div className="px-3 py-1.5 border-t border-slate-200/70 dark:border-slate-800/80 flex items-center justify-between gap-2 text-xs text-slate-400 dark:text-slate-500 shrink-0">
            <span className="font-mono tabular-nums">
              {wordCount.toLocaleString()} {wordCount === 1 ? 'word' : 'words'}
              {wordCount > 0 && ` · ~${readMins} min read`}
            </span>
            {isTooShort && (
              <span className="text-amber-600 dark:text-amber-400 font-medium">
                Min 40 characters
              </span>
            )}
          </div>
        </div>

        {/* File Error Alert */}
        {fileError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 p-3 rounded-lg bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 text-xs text-red-700 dark:text-red-300 shrink-0"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span className="flex-1 leading-relaxed">{fileError}</span>
            <button
              type="button"
              onClick={() => setFileError(null)}
              className="text-red-500 hover:text-red-700 dark:hover:text-red-200"
              aria-label="Dismiss error"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Depth Selector */}
        <div className="shrink-0">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Summary Depth
            </span>
            <span className="text-xs text-slate-400 dark:text-slate-500">
              {DEPTH_OPTIONS.find((d) => d.value === depth)?.hint}
            </span>
          </div>
          <div
            role="radiogroup"
            aria-label="Summary depth"
            className="grid grid-cols-3 gap-1 p-0.5 bg-slate-100 dark:bg-[#0B0F19] border border-slate-200/70 dark:border-slate-800 rounded-lg"
          >
            {DEPTH_OPTIONS.map((item) => {
              const active = depth === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => onDepthChange(item.value)}
                  className={`py-1.5 px-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                    active
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Output Toggles */}
        <div className="shrink-0">
          <span className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
            Include Sections
          </span>
          <div className="grid grid-cols-1 gap-1.5">
            <ToggleRow
              checked={options.includeKeyTerms}
              onChange={() => handleToggleOption('includeKeyTerms')}
              icon={<BookOpenCheck className="w-3.5 h-3.5" aria-hidden="true" />}
              label="Key Terms & Definitions"
            />
            <ToggleRow
              checked={options.includeTopics}
              onChange={() => handleToggleOption('includeTopics')}
              icon={<ListTree className="w-3.5 h-3.5" aria-hidden="true" />}
              label="Topic-by-Topic Breakdown"
            />
            <ToggleRow
              checked={options.includeFlashcards}
              onChange={() => handleToggleOption('includeFlashcards')}
              icon={<Layers className="w-3.5 h-3.5" aria-hidden="true" />}
              label="Flashcards & Quiz Questions"
            />
          </div>
        </div>
      </div>

      {/* Primary Action Footer */}
      <div className="p-3 sm:px-4 border-t border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-[#0E1422] shrink-0">
        <button
          type="button"
          disabled={!canSubmit}
          onClick={onSummarize}
          className="w-full py-2 px-4 inline-flex items-center justify-center gap-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400 disabled:opacity-45 disabled:cursor-not-allowed rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#111827]"
        >
          {isGenerating ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              <span>Summarizing Notes...</span>
            </>
          ) : (
            <>
              <span>Generate Summary</span>
              <kbd className="hidden sm:inline font-mono text-[11px] font-normal px-1.5 py-0.5 rounded bg-white/15 text-white/90">
                ⌘↵
              </kbd>
            </>
          )}
        </button>
      </div>
    </aside>
  );
}

interface ToggleRowProps {
  checked: boolean;
  onChange: () => void;
  icon: React.ReactNode;
  label: string;
}

function ToggleRow({ checked, onChange, icon, label }: ToggleRowProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onChange}
      className="w-full flex items-center justify-between gap-3 px-2.5 py-1.5 rounded-lg border border-slate-200/80 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
    >
      <span className="flex items-center gap-2 text-[13px] font-medium text-slate-700 dark:text-slate-200">
        <span className={checked ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400 dark:text-slate-500'}>
          {icon}
        </span>
        {label}
      </span>
      <span
        aria-hidden="true"
        className={`relative w-8 h-4.5 rounded-full transition-colors shrink-0 ${
          checked ? 'bg-indigo-600 dark:bg-indigo-500' : 'bg-slate-200 dark:bg-slate-700'
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 w-3.5 h-3.5 rounded-full bg-white transition-transform duration-150 ${
            checked ? 'translate-x-3.5' : 'translate-x-0'
          }`}
        />
      </span>
    </button>
  );
}

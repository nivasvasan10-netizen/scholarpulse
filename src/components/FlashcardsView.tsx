import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  RotateCw,
  Shuffle,
} from 'lucide-react';
import type { Flashcard, FlashcardMastery, QuizQuestion } from '../types/study';

type CardFilter = 'all' | 'review' | 'mastered';

interface FlashcardsViewProps {
  flashcards: Flashcard[];
  quizQuestions: QuizQuestion[];
  masteryMap: Record<string, FlashcardMastery>;
  onUpdateMastery: (cardId: string, status: FlashcardMastery) => void;
  onResetMastery: () => void;
}

export function FlashcardsView({
  flashcards,
  quizQuestions,
  masteryMap,
  onUpdateMastery,
  onResetMastery,
}: FlashcardsViewProps) {
  const [filter, setFilter] = useState<CardFilter>('all');
  const [orderIds, setOrderIds] = useState<string[]>(() => flashcards.map((c) => c.id));
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [openHints, setOpenHints] = useState<Record<string, boolean>>({});
  const [openAnswers, setOpenAnswers] = useState<Record<string, boolean>>({});

  // Sync order when flashcards deck changes
  useEffect(() => {
    setOrderIds(flashcards.map((c) => c.id));
    setCurrentIndex(0);
    setIsFlipped(false);
    setFilter('all');
  }, [flashcards]);

  const cardById = useMemo(() => {
    const map = new Map<string, Flashcard>();
    flashcards.forEach((c) => map.set(c.id, c));
    return map;
  }, [flashcards]);

  const orderedCards = useMemo(() => {
    const base = orderIds
      .map((id) => cardById.get(id))
      .filter((c): c is Flashcard => Boolean(c));
    if (filter === 'all') return base;
    if (filter === 'mastered') return base.filter((c) => masteryMap[c.id] === 'mastered');
    return base.filter((c) => masteryMap[c.id] === 'review');
  }, [orderIds, cardById, filter, masteryMap]);

  const safeIndex = orderedCards.length === 0 ? 0 : Math.min(currentIndex, orderedCards.length - 1);
  const activeCard = orderedCards[safeIndex];

  const masteredCount = flashcards.filter((c) => masteryMap[c.id] === 'mastered').length;
  const reviewCount = flashcards.filter((c) => masteryMap[c.id] === 'review').length;
  const totalCount = flashcards.length;
  const masteredPct = totalCount > 0 ? Math.round((masteredCount / totalCount) * 100) : 0;

  const goPrev = () => {
    if (orderedCards.length === 0) return;
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev - 1 + orderedCards.length) % orderedCards.length);
  };

  const goNext = () => {
    if (orderedCards.length === 0) return;
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev + 1) % orderedCards.length);
  };

  const handleShuffle = () => {
    const next = [...orderIds];
    for (let i = next.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [next[i], next[j]] = [next[j], next[i]];
    }
    setOrderIds(next);
    setCurrentIndex(0);
    setIsFlipped(false);
  };

  const handleMarkCard = (status: FlashcardMastery) => {
    if (!activeCard) return;
    const current = masteryMap[activeCard.id] ?? 'unseen';
    const nextStatus = current === status ? 'unseen' : status;
    onUpdateMastery(activeCard.id, nextStatus);
    if (filter === 'all' && nextStatus !== 'unseen' && safeIndex < orderedCards.length - 1) {
      setTimeout(() => {
        setIsFlipped(false);
        setCurrentIndex((prev) => Math.min(prev + 1, orderedCards.length - 1));
      }, 220);
    }
  };

  // Keyboard shortcuts when flashcards tab is active
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
      ) {
        return;
      }
      if (!activeCard) return;

      if (e.code === 'Space') {
        e.preventDefault();
        setIsFlipped((prev) => !prev);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
      } else if (e.key.toLowerCase() === 'm') {
        e.preventDefault();
        handleMarkCard('mastered');
      } else if (e.key.toLowerCase() === 'r') {
        e.preventDefault();
        handleMarkCard('review');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  if (flashcards.length === 0 && quizQuestions.length === 0) {
    return (
      <div className="py-12 text-center">
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Flashcards and quiz questions were not enabled for this summary.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      {flashcards.length > 0 && (
        <section className="space-y-5">
          {/* Mastery Summary & Controls */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-mono tabular-nums font-medium text-slate-900 dark:text-slate-100">
                  {masteredPct}% mastered
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                  {masteredCount} mastered
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums text-amber-700 dark:text-amber-400">
                  {reviewCount} needs review
                </span>
              </div>
              <div className="w-full sm:w-64 h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden flex">
                <div
                  className="h-full bg-emerald-500 transition-all duration-300"
                  style={{ width: `${totalCount ? (masteredCount / totalCount) * 100 : 0}%` }}
                />
                <div
                  className="h-full bg-amber-500 transition-all duration-300"
                  style={{ width: `${totalCount ? (reviewCount / totalCount) * 100 : 0}%` }}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div
                role="tablist"
                aria-label="Filter flashcards"
                className="inline-flex items-center gap-0.5 p-0.5 rounded-lg bg-slate-100 dark:bg-[#0B0F19] border border-slate-200/70 dark:border-slate-800"
              >
                {(
                  [
                    { id: 'all', label: `All (${totalCount})` },
                    { id: 'review', label: `Review (${reviewCount})` },
                    { id: 'mastered', label: `Mastered (${masteredCount})` },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={filter === item.id}
                    onClick={() => {
                      setFilter(item.id);
                      setCurrentIndex(0);
                      setIsFlipped(false);
                    }}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap font-mono tabular-nums ${
                      filter === item.id
                        ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleShuffle}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md transition-colors whitespace-nowrap"
                title="Shuffle deck"
              >
                <Shuffle className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Shuffle</span>
              </button>

              {(masteredCount > 0 || reviewCount > 0) && (
                <button
                  type="button"
                  onClick={onResetMastery}
                  className="text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 px-2 py-1.5 rounded-md transition-colors whitespace-nowrap"
                >
                  Reset progress
                </button>
              )}
            </div>
          </div>

          {/* 3D Flip Deck */}
          {activeCard ? (
            <div className="space-y-4">
              <div className="perspective-1200">
                <button
                  type="button"
                  onClick={() => setIsFlipped((prev) => !prev)}
                  aria-label={
                    isFlipped
                      ? 'Flashcard answer shown. Click to flip back to question.'
                      : 'Flashcard question shown. Click to reveal answer.'
                  }
                  className="relative w-full min-h-[260px] sm:min-h-[290px] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-xl cursor-pointer block"
                >
                  <div
                    className={`relative w-full h-full min-h-[260px] sm:min-h-[290px] preserve-3d transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      isFlipped ? 'rotate-y-180' : ''
                    }`}
                  >
                    {/* Front Face */}
                    <div className="absolute inset-0 backface-hidden rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#161F33] p-6 sm:p-8 flex flex-col justify-between shadow-xs">
                      <div className="flex items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
                        <span className="truncate">
                          Question · {activeCard.topic} · {activeCard.difficulty}
                        </span>
                        <MasteryText status={masteryMap[activeCard.id] ?? 'unseen'} />
                      </div>

                      <div className="py-6">
                        <p className="font-display text-lg sm:text-[22px] font-semibold leading-snug text-slate-900 dark:text-slate-100 text-balance">
                          {activeCard.question}
                        </p>
                      </div>

                      <div className="flex items-center justify-between text-xs text-slate-400 dark:text-slate-500">
                        <span className="inline-flex items-center gap-1.5">
                          <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
                          Click or press Space to reveal answer
                        </span>
                        <span className="font-mono tabular-nums">
                          {safeIndex + 1} / {orderedCards.length}
                        </span>
                      </div>
                    </div>

                    {/* Back Face */}
                    <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-xl border border-indigo-200 dark:border-indigo-500/40 bg-indigo-50/40 dark:bg-[#141A2E] p-6 sm:p-8 flex flex-col justify-between shadow-xs">
                      <div className="flex items-center justify-between gap-3 text-xs text-indigo-700 dark:text-indigo-300">
                        <span className="font-medium truncate">
                          Answer · {activeCard.topic}
                        </span>
                        <MasteryText status={masteryMap[activeCard.id] ?? 'unseen'} />
                      </div>

                      <div className="py-6 overflow-y-auto subtle-scroll">
                        <p className="text-[15px] sm:text-base leading-[1.7] text-slate-800 dark:text-slate-100">
                          {activeCard.answer}
                        </p>
                      </div>

                      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                        <span className="inline-flex items-center gap-1.5">
                          <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
                          Click or press Space for question
                        </span>
                        <span className="font-mono tabular-nums">
                          {safeIndex + 1} / {orderedCards.length}
                        </span>
                      </div>
                    </div>
                  </div>
                </button>
              </div>

              {/* Navigation & Self-Check Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={goPrev}
                    disabled={orderedCards.length <= 1}
                    className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg disabled:opacity-40 transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                    <span>Previous</span>
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    disabled={orderedCards.length <= 1}
                    className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg disabled:opacity-40 transition-colors"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleMarkCard('review')}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors ${
                      masteryMap[activeCard.id] === 'review'
                        ? 'bg-amber-100 dark:bg-amber-500/20 border-amber-300 dark:border-amber-500/50 text-amber-800 dark:text-amber-200'
                        : 'bg-white dark:bg-[#111827] border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-amber-300 hover:text-amber-700 dark:hover:text-amber-300'
                    }`}
                  >
                    <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Needs Review</span>
                    <kbd className="hidden md:inline font-mono text-[10px] opacity-65">R</kbd>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleMarkCard('mastered')}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors ${
                      masteryMap[activeCard.id] === 'mastered'
                        ? 'bg-emerald-100 dark:bg-emerald-500/20 border-emerald-300 dark:border-emerald-500/50 text-emerald-800 dark:text-emerald-200'
                        : 'bg-white dark:bg-[#111827] border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-emerald-300 hover:text-emerald-700 dark:hover:text-emerald-300'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Mastered</span>
                    <kbd className="hidden md:inline font-mono text-[10px] opacity-65">M</kbd>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="py-10 px-6 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 text-center space-y-2">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                No cards in "{filter === 'mastered' ? 'Mastered' : 'Needs Review'}" yet.
              </p>
              <button
                type="button"
                onClick={() => setFilter('all')}
                className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                Show all {totalCount} flashcards
              </button>
            </div>
          )}
        </section>
      )}

      {/* Open-Ended Revision Quiz Questions */}
      {quizQuestions.length > 0 && (
        <section className="pt-6 border-t border-slate-200/80 dark:border-slate-800 space-y-4">
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              Revision Questions
            </h3>
            <span className="font-mono text-xs tabular-nums text-slate-400 dark:text-slate-500">
              {quizQuestions.length} prompts
            </span>
          </div>

          <div className="divide-y divide-slate-200/80 dark:divide-slate-800 border border-slate-200/80 dark:border-slate-800 rounded-xl overflow-hidden bg-white dark:bg-[#111827]">
            {quizQuestions.map((item, idx) => {
              const showHint = Boolean(openHints[item.id]);
              const showAnswer = Boolean(openAnswers[item.id]);
              return (
                <div key={item.id} className="p-4 sm:p-5 space-y-3">
                  <div className="flex items-start gap-3">
                    <span className="font-mono text-xs tabular-nums text-slate-400 dark:text-slate-500 pt-1 shrink-0">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <div className="flex-1 space-y-3 min-w-0">
                      <p className="text-[15px] font-medium text-slate-900 dark:text-slate-100 leading-relaxed">
                        {item.question}
                      </p>

                      <div className="flex flex-wrap items-center gap-3">
                        {item.hint && (
                          <button
                            type="button"
                            onClick={() =>
                              setOpenHints((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                            }
                            className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                          >
                            <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{showHint ? 'Hide hint' : 'Show hint'}</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            setOpenAnswers((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                          }
                          className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors"
                        >
                          <ChevronDown
                            className={`w-3.5 h-3.5 transition-transform duration-150 ${
                              showAnswer ? 'rotate-180' : ''
                            }`}
                            aria-hidden="true"
                          />
                          <span>{showAnswer ? 'Hide model answer' : 'Reveal model answer'}</span>
                        </button>
                      </div>

                      {showHint && item.hint && (
                        <p className="text-xs leading-relaxed text-amber-800 dark:text-amber-300 bg-amber-50/70 dark:bg-amber-500/10 border border-amber-200/70 dark:border-amber-500/20 rounded-lg px-3 py-2">
                          <span className="font-semibold">Hint:</span> {item.hint}
                        </p>
                      )}

                      {showAnswer && (
                        <div className="text-[14px] leading-relaxed text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-[#0B0F19] border border-slate-200/80 dark:border-slate-800 rounded-lg px-3.5 py-2.5">
                          <span className="font-semibold text-slate-900 dark:text-slate-100">
                            Model Answer:{' '}
                          </span>
                          {item.modelAnswer}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}

function MasteryText({ status }: { status: FlashcardMastery }) {
  if (status === 'mastered') {
    return (
      <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-medium shrink-0">
        <Check className="w-3.5 h-3.5" aria-hidden="true" />
        Mastered
      </span>
    );
  }
  if (status === 'review') {
    return (
      <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-400 font-medium shrink-0">
        <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
        Needs Review
      </span>
    );
  }
  return <span className="text-slate-400 dark:text-slate-500 shrink-0">Not checked</span>;
}

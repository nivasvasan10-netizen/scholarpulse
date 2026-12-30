import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AuthView } from './components/AuthView';
import { InputPanel } from './components/InputPanel';
import { LibraryView } from './components/LibraryView';
import { LiveStudyBackdrop } from './components/LiveStudyBackdrop';
import { OutputPanel } from './components/OutputPanel';
import { ProfileModal } from './components/ProfileModal';
import { ToastContainer } from './components/ToastContainer';
import { TopBar } from './components/TopBar';
import { SAMPLE_LECTURES } from './data/sampleLectures';
import type {
  AppView,
  FlashcardMastery,
  OutputTab,
  SavedStudyGuide,
  StudyGuideContent,
  SummaryDepth,
  SummaryOptions,
  ToastMessage,
  UserProfile,
} from './types/study';
import { downloadMarkdownFile, studyGuideToMarkdown } from './utils/markdown';
import {
  loadMotionPreference,
  loadSavedGuides,
  loadSessionUser,
  loadStoredAccounts,
  loadThemePreference,
  persistMotionPreference,
  persistSavedGuides,
  persistSessionUser,
  persistStoredAccounts,
  persistThemePreference,
} from './utils/storage';
import { countWords } from './utils/textStats';

const DEFAULT_OPTIONS: SummaryOptions = {
  includeKeyTerms: true,
  includeTopics: true,
  includeFlashcards: true,
};

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => loadThemePreference());
  const [motionEnabled, setMotionEnabled] = useState<boolean>(() => loadMotionPreference());
  const [activeView, setActiveView] = useState<AppView>('workspace');
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => loadSessionUser());
  const [rememberSession, setRememberSession] = useState(true);
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  // Input panel state
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [notes, setNotes] = useState('');
  const [depth, setDepth] = useState<SummaryDepth>(() => loadSessionUser()?.defaultDepth ?? 'balanced');
  const [options, setOptions] = useState<SummaryOptions>(DEFAULT_OPTIONS);
  const [inputCollapsed, setInputCollapsed] = useState(false);

  // Output & generation state
  const [currentGuide, setCurrentGuide] = useState<SavedStudyGuide | null>(null);
  const [activeTab, setActiveTab] = useState<OutputTab>('overview');
  const [splitView, setSplitView] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  // All saved guides (scoped by ownerId: 'guest' or user.id)
  const [savedGuides, setSavedGuides] = useState<SavedStudyGuide[]>(() => loadSavedGuides());

  // Sample cycle index
  const sampleIndexRef = useRef(0);

  // Toasts
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const pushToast = useCallback(
    (message: string, tone: ToastMessage['tone'] = 'success') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3200);
    },
    [],
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Sync theme to documentElement
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    persistThemePreference(theme);
  }, [theme]);

  // Persist motion preference
  useEffect(() => {
    persistMotionPreference(motionEnabled);
  }, [motionEnabled]);

  // Persist library to localStorage
  useEffect(() => {
    persistSavedGuides(savedGuides);
  }, [savedGuides]);

  const activeOwnerId = currentUser?.id ?? 'guest';

  const visibleGuides = useMemo(() => {
    return savedGuides.filter((g) => (g.ownerId ?? 'guest') === activeOwnerId);
  }, [savedGuides, activeOwnerId]);

  const guestGuideCount = useMemo(() => {
    return savedGuides.filter((g) => (g.ownerId ?? 'guest') === 'guest').length;
  }, [savedGuides]);

  const existingSubjects = useMemo(() => {
    const unique = new Set<string>();
    visibleGuides.forEach((g) => {
      if (g.subject.trim()) unique.add(g.subject.trim());
    });
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  }, [visibleGuides]);

  const isCurrentGuideSaved = useMemo(() => {
    if (!currentGuide) return false;
    return visibleGuides.some((g) => g.id === currentGuide.id);
  }, [currentGuide, visibleGuides]);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleToggleMotion = () => {
    setMotionEnabled((prev) => {
      const next = !prev;
      pushToast(`Background motion turned ${next ? 'on' : 'off'}`, 'info');
      return next;
    });
  };

  const handleNewSummary = () => {
    setActiveView('workspace');
    setTitle('');
    setSubject('');
    setNotes('');
    setDepth(currentUser?.defaultDepth ?? 'balanced');
    setOptions(DEFAULT_OPTIONS);
    setCurrentGuide(null);
    setApiError(null);
    setActiveTab('overview');
    setSplitView(false);
    setInputCollapsed(false);
  };

  const handleLoadSample = () => {
    const sample = SAMPLE_LECTURES[sampleIndexRef.current % SAMPLE_LECTURES.length];
    sampleIndexRef.current += 1;

    setActiveView('workspace');
    setTitle(sample.title);
    setSubject(sample.subject);
    setNotes(sample.notes);
    setApiError(null);
    setInputCollapsed(false);
    pushToast(`Loaded sample: ${sample.subject}`, 'info');
  };

  const handleClearInput = () => {
    setNotes('');
    setApiError(null);
  };

  const handleSummarize = async () => {
    const trimmedNotes = notes.trim();
    if (trimmedNotes.length < 40) {
      setApiError('Please provide at least 40 characters of lecture notes before summarizing.');
      return;
    }

    setIsGenerating(true);
    setApiError(null);
    setActiveView('workspace');

    try {
      const response = await fetch('/api/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          notes: trimmedNotes,
          title: title.trim(),
          subject: subject.trim(),
          depth,
          options,
        }),
      });

      const payload = (await response.json().catch(() => null)) as
        | { result?: StudyGuideContent; error?: string }
        | null;

      if (!response.ok || !payload?.result) {
        const message =
          payload?.error ||
          'Something went wrong while summarizing your notes. Please try again.';
        setApiError(message);
        pushToast(message, 'error');
        return;
      }

      const content = payload.result;
      const now = new Date().toISOString();
      const newGuide: SavedStudyGuide = {
        id: `guide-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        title: title.trim() || content.suggestedTitle || 'Untitled Study Guide',
        subject: subject.trim() || content.suggestedSubject || 'General Studies',
        depth,
        options: { ...options },
        originalNotes: trimmedNotes,
        content,
        masteryMap: {},
        createdAt: now,
        updatedAt: now,
        wordCount: countWords(trimmedNotes),
        ownerId: activeOwnerId,
        ownerLabel: currentUser?.name ?? 'Guest',
      };

      setCurrentGuide(newGuide);
      setActiveTab('overview');
      pushToast('Study guide generated', 'success');
    } catch {
      const msg = 'Network error — could not reach the summarization server. Please try again.';
      setApiError(msg);
      pushToast(msg, 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveCurrentGuide = () => {
    if (!currentGuide) return;
    if (isCurrentGuideSaved) {
      pushToast('Already saved in your Library', 'info');
      return;
    }
    const saved: SavedStudyGuide = {
      ...currentGuide,
      ownerId: activeOwnerId,
      ownerLabel: currentUser?.name ?? 'Guest',
      updatedAt: new Date().toISOString(),
    };
    setSavedGuides((prev) => [saved, ...prev.filter((g) => g.id !== saved.id)]);
    setCurrentGuide(saved);
    pushToast(
      currentUser ? `Saved to ${currentUser.name.split(/\s+/)[0]}’s Library` : 'Saved to Study Library',
      'success',
    );
  };

  const handleRenameGuideById = (id: string, newTitle: string) => {
    const trimmed = newTitle.trim();
    if (!trimmed) return;
    const now = new Date().toISOString();

    setSavedGuides((prev) =>
      prev.map((g) => (g.id === id ? { ...g, title: trimmed, updatedAt: now } : g)),
    );
    setCurrentGuide((prev) =>
      prev && prev.id === id ? { ...prev, title: trimmed, updatedAt: now } : prev,
    );
    pushToast('Title updated', 'success');
  };

  const handleDeleteGuide = (id: string) => {
    setSavedGuides((prev) => prev.filter((g) => g.id !== id));
    pushToast(currentGuide?.id === id ? 'Removed from Library' : 'Study guide deleted', 'info');
  };

  const handleOpenSavedGuide = (guide: SavedStudyGuide) => {
    setCurrentGuide(guide);
    setTitle(guide.title);
    setSubject(guide.subject);
    setNotes(guide.originalNotes);
    setDepth(guide.depth);
    setOptions(guide.options);
    setApiError(null);
    setActiveTab('overview');
    setActiveView('workspace');
  };

  const handleUpdateMastery = (cardId: string, status: FlashcardMastery) => {
    if (!currentGuide) return;
    const now = new Date().toISOString();
    const updatedMastery = {
      ...currentGuide.masteryMap,
      [cardId]: status,
    };
    const updatedGuide: SavedStudyGuide = {
      ...currentGuide,
      masteryMap: updatedMastery,
      updatedAt: now,
    };
    setCurrentGuide(updatedGuide);
    setSavedGuides((prev) =>
      prev.map((g) => (g.id === updatedGuide.id ? updatedGuide : g)),
    );
  };

  const handleResetMastery = () => {
    if (!currentGuide) return;
    const now = new Date().toISOString();
    const updatedGuide: SavedStudyGuide = {
      ...currentGuide,
      masteryMap: {},
      updatedAt: now,
    };
    setCurrentGuide(updatedGuide);
    setSavedGuides((prev) =>
      prev.map((g) => (g.id === updatedGuide.id ? updatedGuide : g)),
    );
    pushToast('Flashcard progress reset', 'info');
  };

  const handleToggleSplitView = () => {
    setSplitView((prev) => {
      const next = !prev;
      if (next) {
        setInputCollapsed(true);
      }
      return next;
    });
  };

  const handleCopyMarkdown = async () => {
    if (!currentGuide) return;
    const md = studyGuideToMarkdown(currentGuide);
    try {
      await navigator.clipboard.writeText(md);
      pushToast('Copied as Markdown', 'success');
    } catch {
      pushToast('Could not copy to clipboard', 'error');
    }
  };

  const handleDownloadMarkdown = (guide: SavedStudyGuide) => {
    downloadMarkdownFile(guide);
    pushToast('Downloaded Markdown file', 'success');
  };

  const handleAuthSuccess = (
    user: UserProfile,
    rememberMe: boolean,
    migrateGuestGuides: boolean,
  ) => {
    setCurrentUser(user);
    setRememberSession(rememberMe);
    persistSessionUser(user, rememberMe);
    setDepth(user.defaultDepth);

    if (migrateGuestGuides && guestGuideCount > 0) {
      setSavedGuides((prev) =>
        prev.map((g) =>
          (g.ownerId ?? 'guest') === 'guest'
            ? { ...g, ownerId: user.id, ownerLabel: user.name }
            : g,
        ),
      );
      setCurrentGuide((prev) =>
        prev && (prev.ownerId ?? 'guest') === 'guest'
          ? { ...prev, ownerId: user.id, ownerLabel: user.name }
          : prev,
      );
    }

    setActiveView('workspace');
    pushToast(`Signed in as ${user.name}`, 'success');
  };

  const handleSignOut = () => {
    setCurrentUser(null);
    persistSessionUser(null);
    setProfileModalOpen(false);
    setActiveView('workspace');
    pushToast('Signed out — continuing as Guest', 'info');
  };

  const handleSaveProfile = (updates: {
    name: string;
    department: string;
    defaultDepth: SummaryDepth;
  }) => {
    if (!currentUser) return;
    const updatedUser: UserProfile = {
      ...currentUser,
      ...updates,
    };
    setCurrentUser(updatedUser);
    setDepth(updatedUser.defaultDepth);
    persistSessionUser(updatedUser, rememberSession);

    const accounts = loadStoredAccounts();
    persistStoredAccounts(
      accounts.map((a) =>
        a.profile.id === updatedUser.id ? { ...a, profile: updatedUser } : a,
      ),
    );
    pushToast('Preferences saved', 'success');
  };

  const libraryAccountLabel = currentUser
    ? `Saved to ${currentUser.name}’s local profile`
    : 'Guest session · stored locally in this browser';

  return (
    <div className="relative min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-[#0B0F19] text-[#0F172A] dark:text-[#F1F5F9] transition-colors">
      <LiveStudyBackdrop
        enabled={motionEnabled}
        theme={theme}
        variant={activeView === 'auth' ? 'expressive' : 'subtle'}
      />

      <TopBar
        activeView={activeView}
        libraryCount={visibleGuides.length}
        theme={theme}
        motionEnabled={motionEnabled}
        user={currentUser}
        onChangeView={setActiveView}
        onNewSummary={handleNewSummary}
        onToggleTheme={handleToggleTheme}
        onToggleMotion={handleToggleMotion}
        onOpenProfile={() => setProfileModalOpen(true)}
        onSignOut={handleSignOut}
      />

      {activeView === 'auth' ? (
        <AuthView
          guestGuideCount={guestGuideCount}
          onAuthSuccess={handleAuthSuccess}
          onContinueAsGuest={() => {
            setActiveView('workspace');
            pushToast('Continuing as Guest', 'info');
          }}
          onNotify={pushToast}
        />
      ) : activeView === 'library' ? (
        <div className="relative z-10 flex-1">
          <LibraryView
            guides={visibleGuides}
            activeGuideId={currentGuide?.id ?? null}
            accountLabel={libraryAccountLabel}
            onOpenGuide={handleOpenSavedGuide}
            onRenameGuide={handleRenameGuideById}
            onDeleteGuide={handleDeleteGuide}
            onExportGuide={handleDownloadMarkdown}
            onLoadSample={handleLoadSample}
          />
        </div>
      ) : (
        <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-3 sm:py-3.5">
          <div
            className={`grid gap-4 lg:h-[calc(100vh-92px)] ${
              inputCollapsed
                ? 'grid-cols-1'
                : 'grid-cols-1 lg:grid-cols-[45fr_55fr]'
            }`}
          >
            {!inputCollapsed && (
              <div className="min-h-0 flex flex-col">
                <InputPanel
                  title={title}
                  subject={subject}
                  notes={notes}
                  depth={depth}
                  options={options}
                  isGenerating={isGenerating}
                  existingSubjects={existingSubjects}
                  onTitleChange={setTitle}
                  onSubjectChange={setSubject}
                  onNotesChange={setNotes}
                  onDepthChange={setDepth}
                  onOptionsChange={setOptions}
                  onLoadSample={handleLoadSample}
                  onClear={handleClearInput}
                  onSummarize={handleSummarize}
                  onCollapse={() => setInputCollapsed(true)}
                  onFileLoaded={(name) => pushToast(`Loaded ${name}`, 'info')}
                />
              </div>
            )}

            <div className="min-h-0 flex flex-col">
              <OutputPanel
                guide={currentGuide}
                isSaved={isCurrentGuideSaved}
                isGenerating={isGenerating}
                error={apiError}
                inputCollapsed={inputCollapsed}
                splitView={splitView}
                activeTab={activeTab}
                onExpandInput={() => {
                  setInputCollapsed(false);
                  if (splitView) setSplitView(false);
                }}
                onTabChange={(tab) => {
                  setActiveTab(tab);
                  if (tab === 'source' && splitView) {
                    setSplitView(false);
                  }
                }}
                onToggleSplitView={handleToggleSplitView}
                onSaveGuide={handleSaveCurrentGuide}
                onRenameGuide={(newTitle) => {
                  if (currentGuide) handleRenameGuideById(currentGuide.id, newTitle);
                }}
                onCopyMarkdown={handleCopyMarkdown}
                onDownloadMarkdown={() => {
                  if (currentGuide) handleDownloadMarkdown(currentGuide);
                }}
                onRetry={handleSummarize}
                onUpdateMastery={handleUpdateMastery}
                onResetMastery={handleResetMastery}
              />
            </div>
          </div>
        </main>
      )}

      {profileModalOpen && currentUser && (
        <ProfileModal
          user={currentUser}
          motionEnabled={motionEnabled}
          onClose={() => setProfileModalOpen(false)}
          onSaveProfile={handleSaveProfile}
          onToggleMotion={handleToggleMotion}
        />
      )}

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

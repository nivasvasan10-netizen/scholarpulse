export type SummaryDepth = 'concise' | 'balanced' | 'detailed';

export type FlashcardMastery = 'unseen' | 'mastered' | 'review';

export type OutputTab = 'overview' | 'terms' | 'topics' | 'flashcards' | 'source';

export type AppView = 'workspace' | 'library' | 'auth';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  department: string;
  defaultDepth: SummaryDepth;
  provider: 'local' | 'google-demo';
  createdAt: string;
}

export interface StoredAccount {
  profile: UserProfile;
  passwordHash: string;
}

export interface SummaryOptions {
  includeKeyTerms: boolean;
  includeTopics: boolean;
  includeFlashcards: boolean;
}

export interface KeyTerm {
  term: string;
  definition: string;
  context: string;
}

export interface TopicSection {
  heading: string;
  summary: string;
  bullets: string[];
  takeaway: string;
}

export interface Flashcard {
  id: string;
  question: string;
  answer: string;
  topic: string;
  difficulty: 'Recall' | 'Conceptual' | 'Application';
}

export interface QuizQuestion {
  id: string;
  question: string;
  modelAnswer: string;
  hint: string;
}

export interface StudyGuideContent {
  suggestedTitle: string;
  suggestedSubject: string;
  executiveSummary: string;
  coreThesis: string;
  keyTakeaways: string[];
  keyTerms: KeyTerm[];
  topics: TopicSection[];
  flashcards: Flashcard[];
  quizQuestions: QuizQuestion[];
}

export interface SavedStudyGuide {
  id: string;
  title: string;
  subject: string;
  depth: SummaryDepth;
  options: SummaryOptions;
  originalNotes: string;
  content: StudyGuideContent;
  masteryMap: Record<string, FlashcardMastery>;
  createdAt: string;
  updatedAt: string;
  wordCount: number;
  ownerId?: string;
  ownerLabel?: string;
}

export interface ToastMessage {
  id: string;
  message: string;
  tone: 'success' | 'info' | 'error';
}

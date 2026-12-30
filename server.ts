import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

interface SummarizeRequestBody {
  notes?: unknown;
  title?: unknown;
  subject?: unknown;
  depth?: unknown;
  options?: {
    includeKeyTerms?: unknown;
    includeTopics?: unknown;
    includeFlashcards?: unknown;
  };
}

const VALID_DEPTHS = new Set(['concise', 'balanced', 'detailed']);

const DEPTH_GUIDANCE: Record<string, string> = {
  concise:
    'CONCISE depth (quick exam review): Keep the executive summary to 2-3 crisp sentences and 3 core takeaways. Extract up to 6 most essential key terms. Group topics into 2-4 tight sections with 2-3 punchy bullets each. Generate 5-6 high-yield flashcards and 3 concise revision questions.',
  balanced:
    'BALANCED depth (standard study guide): Write a clear 4-5 sentence executive summary and 4-5 core takeaways. Extract 6-12 important key terms with accurate definitions grounded in the text. Group topics into 3-6 logical sections with 3-5 informative bullets each. Generate 6-10 flashcards and 4-5 thoughtful revision questions.',
  detailed:
    'DETAILED depth (comprehensive breakdown): Write a thorough 6-8 sentence executive summary capturing nuance, caveats, and relationships, plus 5-7 core takeaways. Extract 10-18 key terms, concepts, formulas, or named frameworks strictly grounded in the text. Organize into thorough topic sections covering every distinct subtopic with 4-7 well-evidenced bullets and concrete examples drawn from the notes. Generate 10-16 comprehensive flashcards and 5-8 revision questions spanning recall, comprehension, and application.',
};

function buildResponseSchema(
  includeKeyTerms: boolean,
  includeTopics: boolean,
  includeFlashcards: boolean,
) {
  const properties: Record<string, unknown> = {
    suggestedTitle: {
      type: 'string',
      description: 'A crisp, academic title for this study guide (4-10 words) derived strictly from the notes.',
    },
    suggestedSubject: {
      type: 'string',
      description: 'A short course/subject label (e.g., "Biology 101", "Macroeconomics", "Computer Science") inferred from the notes if none was provided.',
    },
    executiveSummary: {
      type: 'string',
      description: 'A clear, accurate overview of the core thesis and main ideas strictly grounded in the provided notes. Do not invent facts.',
    },
    coreThesis: {
      type: 'string',
      description: 'A single-sentence statement of the central argument, principle, or unifying idea of the lecture notes.',
    },
    keyTakeaways: {
      type: 'array',
      items: { type: 'string' },
      description: 'High-impact summary takeaways strictly supported by the source notes.',
    },
    keyTerms: {
      type: 'array',
      description: includeKeyTerms
        ? 'Important academic terms, concepts, variables, or frameworks and their exact definitions grounded in the notes.'
        : 'Return an empty array because key terms were disabled.',
      items: {
        type: 'object',
        properties: {
          term: { type: 'string', description: 'The key term or concept name.' },
          definition: { type: 'string', description: 'Clear, accurate definition strictly grounded in the source notes.' },
          context: { type: 'string', description: 'Short phrase or nuance noting how the term is used or contrasted in the lecture.' },
        },
        required: ['term', 'definition', 'context'],
      },
    },
    topics: {
      type: 'array',
      description: includeTopics
        ? 'Related ideas grouped under crisp academic headings with highlighted bullets and a section takeaway.'
        : 'Return an empty array because topic breakdown was disabled.',
      items: {
        type: 'object',
        properties: {
          heading: { type: 'string', description: 'Crisp heading for this topic cluster.' },
          summary: { type: 'string', description: 'One concise sentence framing what this section covers.' },
          bullets: {
            type: 'array',
            items: { type: 'string' },
            description: 'Concise, scannable study bullets strictly grounded in the source notes.',
          },
          takeaway: { type: 'string', description: 'Single essential takeaway or synthesis point for this topic.' },
        },
        required: ['heading', 'summary', 'bullets', 'takeaway'],
      },
    },
    flashcards: {
      type: 'array',
      description: includeFlashcards
        ? 'Active-recall study flashcards with clear front prompts and accurate back answers strictly grounded in the notes.'
        : 'Return an empty array because flashcards were disabled.',
      items: {
        type: 'object',
        properties: {
          question: { type: 'string', description: 'Front of the flashcard: clear, focused question or term prompt.' },
          answer: { type: 'string', description: 'Back of the flashcard: concise, accurate answer grounded in the source notes.' },
          topic: { type: 'string', description: 'Short topic label this flashcard belongs to.' },
          difficulty: {
            type: 'string',
            enum: ['Recall', 'Conceptual', 'Application'],
            description: 'Cognitive level tested by this flashcard.',
          },
        },
        required: ['question', 'answer', 'topic', 'difficulty'],
      },
    },
    quizQuestions: {
      type: 'array',
      description: includeFlashcards
        ? 'Open-ended or short-answer revision quiz questions with model answers and source clues.'
        : 'Return an empty array because flashcards/quiz were disabled.',
      items: {
        type: 'object',
        properties: {
          question: { type: 'string', description: 'Thoughtful exam-style revision question.' },
          modelAnswer: { type: 'string', description: 'Strong model answer strictly supported by the notes.' },
          hint: { type: 'string', description: 'Brief conceptual hint to jog recall without giving away the answer.' },
        },
        required: ['question', 'modelAnswer', 'hint'],
      },
    },
  };

  return {
    type: 'object',
    properties,
    required: [
      'suggestedTitle',
      'suggestedSubject',
      'executiveSummary',
      'coreThesis',
      'keyTakeaways',
      'keyTerms',
      'topics',
      'flashcards',
      'quizQuestions',
    ],
  };
}

function getHttpStatusFromError(err: unknown): number | undefined {
  if (typeof err === 'object' && err !== null) {
    const maybe = err as { status?: unknown; code?: unknown; statusCode?: unknown };
    if (typeof maybe.status === 'number') return maybe.status;
    if (typeof maybe.statusCode === 'number') return maybe.statusCode;
    if (typeof maybe.code === 'number') return maybe.code;
  }
  return undefined;
}

function getErrorMessage(err: unknown): string {
  if (err instanceof Error) return err.message;
  return String(err);
}

async function callGeminiWithRetry<T>(fn: () => Promise<T>, maxRetries = 2): Promise<T> {
  let attempt = 0;
  while (true) {
    try {
      return await fn();
    } catch (err) {
      const status = getHttpStatusFromError(err);
      const isRetryable = status === 500 || status === 503 || status === 504;
      if (isRetryable && attempt < maxRetries) {
        attempt += 1;
        const delayMs = 600 * Math.pow(2, attempt - 1);
        await new Promise((resolve) => setTimeout(resolve, delayMs));
        continue;
      }
      throw err;
    }
  }
}

const app = express();
app.use(express.json({ limit: '2mb' }));

app.post('/api/summarize', async (req, res) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({
        error: 'The Gemini API key is not configured on the server. Please check Settings > Secrets.',
      });
      return;
    }

    const body = (req.body ?? {}) as SummarizeRequestBody;
    const notes = typeof body.notes === 'string' ? body.notes.trim() : '';
    const title = typeof body.title === 'string' ? body.title.trim() : '';
    const subject = typeof body.subject === 'string' ? body.subject.trim() : '';
    const depth =
      typeof body.depth === 'string' && VALID_DEPTHS.has(body.depth)
        ? body.depth
        : 'balanced';

    const includeKeyTerms = body.options?.includeKeyTerms !== false;
    const includeTopics = body.options?.includeTopics !== false;
    const includeFlashcards = body.options?.includeFlashcards !== false;

    if (notes.length < 40) {
      res.status(400).json({
        error: 'Please enter at least 40 characters of lecture notes so ScholarPulse can generate an accurate summary.',
      });
      return;
    }

    if (notes.length > 120000) {
      res.status(400).json({
        error: 'These notes exceed the 120,000 character limit. Try splitting them into two separate lectures.',
      });
      return;
    }

    const systemInstruction = [
      'You are ScholarPulse, a rigorous academic study-guide editor.',
      'Your strict rule is GROUNDING: Every claim, definition, formula, bullet point, flashcard, and quiz answer MUST be strictly supported by the provided lecture notes.',
      'Never hallucinate outside facts, dates, authors, or statistics that are absent from the source text.',
      'Write in crisp, precise, student-friendly academic prose without fluff, filler, or meta-commentary about "the notes say" where direct phrasing reads cleaner.',
      DEPTH_GUIDANCE[depth],
      includeKeyTerms
        ? 'Include the keyTerms section with accurate definitions.'
        : 'Set keyTerms to an empty array [].',
      includeTopics
        ? 'Include the topics section grouped logically by concept.'
        : 'Set topics to an empty array [].',
      includeFlashcards
        ? 'Include both flashcards and quizQuestions for active recall.'
        : 'Set flashcards and quizQuestions to empty arrays [].',
    ].join('\n\n');

    const userPrompt = [
      title ? `Provided Title: ${title}` : 'Provided Title: (None — suggest an accurate academic title)',
      subject ? `Provided Subject/Course: ${subject}` : 'Provided Subject/Course: (None — infer a concise subject tag)',
      `Summary Depth: ${depth.toUpperCase()}`,
      '--- BEGIN LECTURE NOTES ---',
      notes,
      '--- END LECTURE NOTES ---',
      'Return the structured JSON study guide strictly grounded in the lecture notes above.',
    ].join('\n\n');

    const schema = buildResponseSchema(includeKeyTerms, includeTopics, includeFlashcards);

    const interaction = await callGeminiWithRetry(() =>
      ai.interactions.create({
        model: 'gemini-helium',
        system_instruction: systemInstruction,
        input: userPrompt,
        store: false,
        generation_config: {
          thinking_level: depth === 'detailed' ? 'medium' : 'low',
        },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema,
        },
      }),
    );

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      res.status(502).json({
        error: 'The AI model returned an empty response. Please try summarizing again.',
      });
      return;
    }

    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(rawText) as Record<string, unknown>;
    } catch {
      res.status(502).json({
        error: 'Received malformed structured output from the AI model. Please retry.',
      });
      return;
    }

    res.json({
      result: {
        suggestedTitle:
          typeof parsed.suggestedTitle === 'string' && parsed.suggestedTitle.trim()
            ? parsed.suggestedTitle.trim()
            : title || 'Untitled Study Guide',
        suggestedSubject:
          typeof parsed.suggestedSubject === 'string' && parsed.suggestedSubject.trim()
            ? parsed.suggestedSubject.trim()
            : subject || 'General Studies',
        executiveSummary:
          typeof parsed.executiveSummary === 'string' ? parsed.executiveSummary.trim() : '',
        coreThesis: typeof parsed.coreThesis === 'string' ? parsed.coreThesis.trim() : '',
        keyTakeaways: Array.isArray(parsed.keyTakeaways)
          ? parsed.keyTakeaways.filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
          : [],
        keyTerms:
          includeKeyTerms && Array.isArray(parsed.keyTerms)
            ? parsed.keyTerms
                .filter((t): t is Record<string, unknown> => typeof t === 'object' && t !== null)
                .map((t) => ({
                  term: typeof t.term === 'string' ? t.term.trim() : '',
                  definition: typeof t.definition === 'string' ? t.definition.trim() : '',
                  context: typeof t.context === 'string' ? t.context.trim() : '',
                }))
                .filter((t) => t.term && t.definition)
            : [],
        topics:
          includeTopics && Array.isArray(parsed.topics)
            ? parsed.topics
                .filter((sec): sec is Record<string, unknown> => typeof sec === 'object' && sec !== null)
                .map((sec) => ({
                  heading: typeof sec.heading === 'string' ? sec.heading.trim() : 'Topic',
                  summary: typeof sec.summary === 'string' ? sec.summary.trim() : '',
                  bullets: Array.isArray(sec.bullets)
                    ? sec.bullets.filter((b): b is string => typeof b === 'string' && b.trim().length > 0)
                    : [],
                  takeaway: typeof sec.takeaway === 'string' ? sec.takeaway.trim() : '',
                }))
                .filter((sec) => sec.bullets.length > 0 || sec.summary)
            : [],
        flashcards:
          includeFlashcards && Array.isArray(parsed.flashcards)
            ? parsed.flashcards
                .filter((c): c is Record<string, unknown> => typeof c === 'object' && c !== null)
                .map((c, idx) => ({
                  id: `fc-${Date.now()}-${idx}`,
                  question: typeof c.question === 'string' ? c.question.trim() : '',
                  answer: typeof c.answer === 'string' ? c.answer.trim() : '',
                  topic: typeof c.topic === 'string' ? c.topic.trim() : 'Core Concept',
                  difficulty:
                    c.difficulty === 'Recall' ||
                    c.difficulty === 'Conceptual' ||
                    c.difficulty === 'Application'
                      ? c.difficulty
                      : 'Conceptual',
                }))
                .filter((c) => c.question && c.answer)
            : [],
        quizQuestions:
          includeFlashcards && Array.isArray(parsed.quizQuestions)
            ? parsed.quizQuestions
                .filter((q): q is Record<string, unknown> => typeof q === 'object' && q !== null)
                .map((q, idx) => ({
                  id: `qz-${Date.now()}-${idx}`,
                  question: typeof q.question === 'string' ? q.question.trim() : '',
                  modelAnswer: typeof q.modelAnswer === 'string' ? q.modelAnswer.trim() : '',
                  hint: typeof q.hint === 'string' ? q.hint.trim() : '',
                }))
                .filter((q) => q.question && q.modelAnswer)
            : [],
      },
    });
  } catch (err) {
    const status = getHttpStatusFromError(err);
    const msg = getErrorMessage(err);
    console.error('[ScholarPulse] Summarize error:', status, msg);

    if (status === 403 || /API_KEY_INVALID|PERMISSION_DENIED/i.test(msg)) {
      res.status(403).json({
        error: 'The configured Gemini API key was rejected. Please verify your API key in Settings > Secrets.',
      });
      return;
    }
    if (status === 429 || /RESOURCE_EXHAUSTED/i.test(msg)) {
      res.status(429).json({
        error: 'API rate limit or quota exceeded. Please wait a moment and try again, or review your billing tier in Settings > Secrets.',
      });
      return;
    }
    res.status(500).json({
      error: 'Unable to summarize these notes right now. Please try again in a moment.',
    });
  }
});

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

async function startServer() {
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ScholarPulse server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start ScholarPulse server:', err);
  process.exit(1);
});

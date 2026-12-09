import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Play,
  RotateCcw,
  Trophy,
  XCircle,
} from 'lucide-react';
import { QUIZ_QUESTIONS } from '../data/educationalData';
import { submitQuizAttemptApi } from '../services/api';
import type { DifficultyLevel, QuizAttempt, QuizCategory, QuizQuestion } from '../types/cyber';
import { SurfaceCard } from './ui/Primitives';

interface QuizViewProps {
  onQuizSubmitted: (attempt: QuizAttempt) => void;
}

const CATEGORIES: ('All Categories' | QuizCategory)[] = [
  'All Categories',
  'Phishing',
  'Digital Arrest',
  'Malware',
  'Online Safety',
  'General Cybersecurity',
];

const DIFFICULTIES: ('Mixed' | DifficultyLevel)[] = [
  'Mixed',
  'Beginner',
  'Intermediate',
  'Advanced',
];

const QUIZ_LENGTH = 10;
const QUIZ_DURATION_SECONDS = 300; // 5 minutes

function buildQuizDeck(
  category: 'All Categories' | QuizCategory,
  difficulty: 'Mixed' | DifficultyLevel
): QuizQuestion[] {
  let pool = QUIZ_QUESTIONS.filter((q) => {
    const catOk = category === 'All Categories' || q.category === category;
    const diffOk = difficulty === 'Mixed' || q.difficulty === difficulty;
    return catOk && diffOk;
  });

  // Backfill from category or full bank if strict filter has fewer than 10 items
  if (pool.length < QUIZ_LENGTH) {
    const extra = QUIZ_QUESTIONS.filter(
      (q) =>
        !pool.some((p) => p.id === q.id) &&
        (category === 'All Categories' || q.category === category)
    );
    pool = [...pool, ...extra];
  }
  if (pool.length < QUIZ_LENGTH) {
    const extra = QUIZ_QUESTIONS.filter((q) => !pool.some((p) => p.id === q.id));
    pool = [...pool, ...extra];
  }

  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, QUIZ_LENGTH);
}

export const QuizView: React.FC<QuizViewProps> = ({ onQuizSubmitted }) => {
  const [category, setCategory] = useState<'All Categories' | QuizCategory>('All Categories');
  const [difficulty, setDifficulty] = useState<'Mixed' | DifficultyLevel>('Mixed');

  const [phase, setPhase] = useState<'setup' | 'active' | 'results'>('setup');
  const [deck, setDeck] = useState<QuizQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [secondsLeft, setSecondsLeft] = useState(QUIZ_DURATION_SECONDS);
  const [submittedAttempt, setSubmittedAttempt] = useState<QuizAttempt | null>(null);

  const finalizeQuiz = (currentDeck: QuizQuestion[], currentAnswers: Record<string, number>, timeRemaining: number) => {
    const evaluated = currentDeck.map((q) => {
      const selected = currentAnswers[q.id] ?? null;
      return {
        questionId: q.id,
        selectedIndex: selected,
        isCorrect: selected === q.correctIndex,
      };
    });
    const correctCount = evaluated.filter((e) => e.isCorrect).length;
    const scorePercent = Math.round((correctCount / currentDeck.length) * 100);
    const attempt: QuizAttempt = {
      id: `quiz_${Date.now()}`,
      category,
      difficulty,
      totalQuestions: currentDeck.length,
      correctCount,
      scorePercent,
      durationSeconds: QUIZ_DURATION_SECONDS - timeRemaining,
      completedAt: new Date().toISOString(),
      answers: evaluated,
    };
    setSubmittedAttempt(attempt);
    setPhase('results');
    onQuizSubmitted(attempt);
    void submitQuizAttemptApi(attempt);
  };

  useEffect(() => {
    if (phase !== 'active') return;
    if (secondsLeft <= 0) {
      finalizeQuiz(deck, answers, 0);
      return;
    }
    const timer = window.setInterval(() => {
      setSecondsLeft((s) => s - 1);
    }, 1000);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, secondsLeft]);

  const startQuiz = () => {
    const newDeck = buildQuizDeck(category, difficulty);
    setDeck(newDeck);
    setCurrentIdx(0);
    setAnswers({});
    setSecondsLeft(QUIZ_DURATION_SECONDS);
    setSubmittedAttempt(null);
    setPhase('active');
  };

  const formattedTime = useMemo(() => {
    const m = Math.floor(secondsLeft / 60);
    const s = secondsLeft % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }, [secondsLeft]);

  const activeQuestion = deck[currentIdx];
  const answeredCount = Object.keys(answers).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Cybersecurity Assessment Quiz
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          10-question timed quiz drawn from {QUIZ_QUESTIONS.length} original questions across phishing, digital arrest, malware, and online safety.
        </p>
      </div>

      {/* SETUP PHASE */}
      {phase === 'setup' && (
        <SurfaceCard className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2.5">
              <label className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Select Category
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`px-3.5 py-2.5 rounded-lg border text-sm font-medium text-left transition-colors ${
                      category === cat
                        ? 'border-sky-500 bg-sky-600 text-white'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 text-slate-700 dark:text-slate-300 hover:border-sky-500/40'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2.5">
              <label className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Select Difficulty
              </label>
              <div className="grid grid-cols-2 gap-2">
                {DIFFICULTIES.map((diff) => (
                  <button
                    key={diff}
                    type="button"
                    onClick={() => setDifficulty(diff)}
                    className={`px-3.5 py-2.5 rounded-lg border text-sm font-medium text-left transition-colors ${
                      difficulty === diff
                        ? 'border-sky-500 bg-sky-600 text-white'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 text-slate-700 dark:text-slate-300 hover:border-sky-500/40'
                    }`}
                  >
                    {diff}
                  </button>
                ))}
              </div>
              <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/40 text-xs text-slate-600 dark:text-slate-400 space-y-1 mt-2">
                <div>Questions per session: <strong>10 multiple-choice</strong></div>
                <div>Time limit: <strong>5 minutes (300 seconds)</strong></div>
                <div>Feedback: <strong>Instant explanations upon submission</strong></div>
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex justify-end">
            <button
              type="button"
              onClick={startQuiz}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-sm font-semibold transition-colors"
            >
              <Play className="w-4 h-4" />
              <span>Start 10-Question Quiz</span>
            </button>
          </div>
        </SurfaceCard>
      )}

      {/* ACTIVE QUIZ PHASE */}
      {phase === 'active' && activeQuestion && (
        <div className="space-y-5">
          {/* Top Status Bar */}
          <SurfaceCard className="p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <span className="text-sm font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                Question {currentIdx + 1} of {deck.length}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {activeQuestion.category} · {activeQuestion.difficulty}
              </span>
            </div>

            <div className="flex items-center gap-4">
              <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                Answered: {answeredCount}/{deck.length}
              </span>
              <div
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md font-mono text-sm font-semibold tabular-nums ${
                  secondsLeft <= 45
                    ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100'
                }`}
              >
                <Clock className="w-4 h-4" />
                <span>{formattedTime}</span>
              </div>
            </div>
          </SurfaceCard>

          {/* Progress Bar */}
          <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-sky-500 transition-all duration-200"
              style={{ width: `${((currentIdx + 1) / deck.length) * 100}%` }}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Question Card */}
            <SurfaceCard className="lg:col-span-8 p-6 space-y-5">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                {activeQuestion.question}
              </h2>

              <div className="space-y-3">
                {activeQuestion.options.map((opt, idx) => {
                  const selected = answers[activeQuestion.id] === idx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() =>
                        setAnswers((prev) => ({ ...prev, [activeQuestion.id]: idx }))
                      }
                      className={`w-full text-left p-4 rounded-xl border text-sm transition-colors flex items-center gap-3 ${
                        selected
                          ? 'border-sky-500 bg-sky-500/15 text-slate-900 dark:text-slate-100 font-medium'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 text-slate-700 dark:text-slate-300 hover:border-sky-500/40'
                      }`}
                    >
                      <span
                        className={`w-6 h-6 rounded-full border flex items-center justify-center text-xs font-mono shrink-0 ${
                          selected
                            ? 'border-sky-500 bg-sky-600 text-white'
                            : 'border-slate-300 dark:border-slate-700 text-slate-500'
                        }`}
                      >
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  disabled={currentIdx === 0}
                  onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 disabled:opacity-40 text-sm font-medium text-slate-700 dark:text-slate-200"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Previous</span>
                </button>

                <div className="flex items-center gap-2">
                  {currentIdx < deck.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => setCurrentIdx((i) => Math.min(deck.length - 1, i + 1))}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-sm font-medium"
                    >
                      <span>Next</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => finalizeQuiz(deck, answers, secondsLeft)}
                      className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold"
                    >
                      <span>Submit Quiz</span>
                    </button>
                  )}
                </div>
              </div>
            </SurfaceCard>

            {/* Question Navigator */}
            <SurfaceCard className="lg:col-span-4 p-5 space-y-4">
              <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Question Navigator
              </div>
              <div className="grid grid-cols-5 gap-2">
                {deck.map((q, idx) => {
                  const isAnswered = answers[q.id] !== undefined;
                  const isCurrent = idx === currentIdx;
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => setCurrentIdx(idx)}
                      className={`h-10 rounded-lg font-mono text-sm font-medium tabular-nums border transition-colors ${
                        isCurrent
                          ? 'border-sky-500 bg-sky-600 text-white'
                          : isAnswered
                            ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-400'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={() => finalizeQuiz(deck, answers, secondsLeft)}
                className="w-full py-2.5 rounded-lg border border-sky-500/40 text-sky-600 dark:text-sky-400 hover:bg-sky-500/10 text-sm font-medium transition-colors"
              >
                Finish & Submit Now
              </button>
            </SurfaceCard>
          </div>
        </div>
      )}

      {/* RESULTS PHASE */}
      {phase === 'results' && submittedAttempt && (
        <div className="space-y-6">
          <SurfaceCard className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-xl bg-sky-500/15 text-sky-500 flex items-center justify-center shrink-0">
                <Trophy className="w-7 h-7" />
              </div>
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {submittedAttempt.category} · {submittedAttempt.difficulty}
                </div>
                <h2 className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                  Score: {submittedAttempt.scorePercent}% ({submittedAttempt.correctCount}/{submittedAttempt.totalQuestions} Correct)
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5 tabular-nums">
                  Completed in {submittedAttempt.durationSeconds} seconds · Saved to local progress
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setPhase('setup')}
                className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Change Topic
              </button>
              <button
                type="button"
                onClick={startQuiz}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-sm font-medium"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Retake Quiz</span>
              </button>
            </div>
          </SurfaceCard>

          <div className="space-y-4">
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Answer Review & Explanations
            </h3>
            {deck.map((q, idx) => {
              const record = submittedAttempt.answers.find((a) => a.questionId === q.id);
              const selected = record?.selectedIndex ?? null;
              const isCorrect = record?.isCorrect ?? false;

              return (
                <SurfaceCard key={q.id} className="p-5 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {idx + 1}. {q.question}
                    </div>
                    {isCorrect ? (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400 shrink-0">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Correct</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 dark:text-rose-400 shrink-0">
                        <XCircle className="w-4 h-4" />
                        <span>Incorrect</span>
                      </span>
                    )}
                  </div>

                  <div className="text-xs space-y-1 text-slate-600 dark:text-slate-400">
                    <div>
                      Your answer:{' '}
                      <strong className="text-slate-800 dark:text-slate-200">
                        {selected !== null ? q.options[selected] : 'No answer selected'}
                      </strong>
                    </div>
                    {!isCorrect && (
                      <div>
                        Correct answer:{' '}
                        <strong className="text-emerald-600 dark:text-emerald-400">
                          {q.options[q.correctIndex]}
                        </strong>
                      </div>
                    )}
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-900/60 p-3 rounded-lg border border-slate-200 dark:border-slate-800">
                    {q.explanation}
                  </p>
                </SurfaceCard>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

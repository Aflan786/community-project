import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { LEARNING_MODULES } from '../data/educationalData';
import { SurfaceCard } from './ui/Primitives';

interface TeachingCentreViewProps {
  selectedModuleId: string;
  selectedLessonId: string;
  completedLessonIds: string[];
  onSelectModule: (moduleId: string) => void;
  onSelectLesson: (lessonId: string) => void;
  onToggleLessonComplete: (lessonId: string, completed?: boolean) => void;
  onKnowledgeCheckPassed: (lessonId: string, passed: boolean) => void;
}

export const TeachingCentreView: React.FC<TeachingCentreViewProps> = ({
  selectedModuleId,
  selectedLessonId,
  completedLessonIds,
  onSelectModule,
  onSelectLesson,
  onToggleLessonComplete,
  onKnowledgeCheckPassed,
}) => {
  const [selectedQuizAnswer, setSelectedQuizAnswer] = useState<Record<string, number | null>>({});
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  const activeModule = useMemo(
    () => LEARNING_MODULES.find((m) => m.id === selectedModuleId) ?? LEARNING_MODULES[0],
    [selectedModuleId]
  );

  const activeLesson = useMemo(
    () =>
      activeModule.lessons.find((l) => l.id === selectedLessonId) ?? activeModule.lessons[0],
    [activeModule, selectedLessonId]
  );

  const isCompleted = completedLessonIds.includes(activeLesson.id);
  const chosenOption = selectedQuizAnswer[activeLesson.id] ?? null;

  const handleModuleSwitch = (modId: string) => {
    const mod = LEARNING_MODULES.find((m) => m.id === modId);
    onSelectModule(modId);
    if (mod && mod.lessons[0]) {
      onSelectLesson(mod.lessons[0].id);
    }
  };

  const handleNextLesson = () => {
    const idx = activeModule.lessons.findIndex((l) => l.id === activeLesson.id);
    if (idx < activeModule.lessons.length - 1) {
      onSelectLesson(activeModule.lessons[idx + 1].id);
    } else {
      const modIdx = LEARNING_MODULES.findIndex((m) => m.id === activeModule.id);
      const nextMod = LEARNING_MODULES[(modIdx + 1) % LEARNING_MODULES.length];
      onSelectModule(nextMod.id);
      onSelectLesson(nextMod.lessons[0].id);
    }
  };

  const handleAnswerCheck = (optIdx: number) => {
    setSelectedQuizAnswer((prev) => ({ ...prev, [activeLesson.id]: optIdx }));
    if (optIdx === activeLesson.knowledgeCheck.correctIndex) {
      onKnowledgeCheckPassed(activeLesson.id, true);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Cybersecurity Teaching Centre
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Structured, practical lessons on Phishing Attacks, Digital Arrest Scams, and Malicious Android Applications.
        </p>
      </div>

      {/* 3 Module Selector Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {LEARNING_MODULES.map((mod) => {
          const modCompletedCount = mod.lessons.filter((l) =>
            completedLessonIds.includes(l.id)
          ).length;
          const active = mod.id === activeModule.id;

          return (
            <button
              key={mod.id}
              type="button"
              onClick={() => handleModuleSwitch(mod.id)}
              className={`text-left rounded-xl border overflow-hidden transition-colors flex flex-col ${
                active
                  ? 'border-sky-500 bg-white dark:bg-[#0F172A] ring-1 ring-sky-500/40'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <div className="relative aspect-[4/3] w-full bg-slate-900 overflow-hidden">
                {!imgErrors[mod.id] ? (
                  <img
                    src={mod.imagePath}
                    alt={mod.title}
                    referrerPolicy="no-referrer"
                    onError={() => setImgErrors((prev) => ({ ...prev, [mod.id]: true }))}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-900 via-sky-950 to-slate-900 text-sky-400">
                    <BookOpen className="w-10 h-10" />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs text-slate-200">
                  <span className="font-medium">
                    {modCompletedCount} / {mod.lessons.length} lessons completed
                  </span>
                </div>
              </div>
              <div className="p-4 space-y-1">
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  {mod.title}
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                  {mod.subtitle}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Lesson Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Lesson List Sidebar */}
        <SurfaceCard className="lg:col-span-4 p-4 space-y-2">
          <div className="px-2 pb-2 border-b border-slate-200 dark:border-slate-800">
            <div className="text-xs text-slate-500 dark:text-slate-400">Module Curriculum</div>
            <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {activeModule.title}
            </div>
          </div>
          {activeModule.lessons.map((lesson, idx) => {
            const done = completedLessonIds.includes(lesson.id);
            const selected = lesson.id === activeLesson.id;
            return (
              <button
                key={lesson.id}
                type="button"
                onClick={() => onSelectLesson(lesson.id)}
                className={`w-full text-left p-3 rounded-lg transition-colors flex items-start justify-between gap-2.5 ${
                  selected
                    ? 'bg-sky-600/15 border border-sky-500/40 text-slate-900 dark:text-slate-100'
                    : 'hover:bg-slate-100 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-300 border border-transparent'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-sm font-medium">
                    {idx + 1}. {lesson.title}
                  </div>
                  <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{lesson.durationMinutes} min read</span>
                  </div>
                </div>
                {done && <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />}
              </button>
            );
          })}
        </SurfaceCard>

        {/* Active Lesson Content */}
        <SurfaceCard className="lg:col-span-8 p-6 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {activeModule.title} · {activeLesson.durationMinutes} min lesson
              </div>
              <h2 className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-100">
                {activeLesson.title}
              </h2>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                {activeLesson.summary}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onToggleLessonComplete(activeLesson.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                isCompleted
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                  : 'bg-sky-600 hover:bg-sky-500 text-white'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{isCompleted ? 'Completed' : 'Mark as Completed'}</span>
            </button>
          </div>

          {/* Core Concepts */}
          <div className="space-y-4">
            {activeLesson.concepts.map((c, idx) => (
              <div key={idx} className="space-y-1.5">
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  {c.heading}
                </h3>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {c.body}
                </p>
              </div>
            ))}
          </div>

          {/* Real World Example */}
          <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 space-y-2">
            <h3 className="text-sm font-semibold text-sky-600 dark:text-sky-400">
              {activeLesson.realWorldExample.title}
            </h3>
            <p className="text-sm text-slate-900 dark:text-slate-100 font-medium">
              {activeLesson.realWorldExample.scenario}
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Why this matters: {activeLesson.realWorldExample.whyDangerous}
            </p>
          </div>

          {/* Warning Signs & Prevention */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2.5">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Warning Signs
              </h3>
              <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
                {activeLesson.warningSigns.map((item, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2.5">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Prevention Methods
              </h3>
              <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
                {activeLesson.preventionSteps.map((item, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Key Takeaways */}
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Key Takeaways
            </h3>
            <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700 dark:text-slate-300">
              {activeLesson.keyTakeaways.map((tk, idx) => (
                <li key={idx}>{tk}</li>
              ))}
            </ul>
          </div>

          {/* Interactive Knowledge Check */}
          <div className="p-5 rounded-xl border border-sky-500/25 bg-sky-500/5 space-y-3">
            <div className="text-xs font-semibold uppercase tracking-wider text-sky-600 dark:text-sky-400">
              Interactive Knowledge Check
            </div>
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {activeLesson.knowledgeCheck.question}
            </p>
            <div className="space-y-2">
              {activeLesson.knowledgeCheck.options.map((opt, idx) => {
                const selected = chosenOption === idx;
                const isCorrect = idx === activeLesson.knowledgeCheck.correctIndex;
                const answered = chosenOption !== null;
                let cls =
                  'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 hover:border-sky-500/50';
                if (answered) {
                  if (isCorrect) cls = 'border-emerald-500/50 bg-emerald-500/10';
                  else if (selected) cls = 'border-rose-500/50 bg-rose-500/10';
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleAnswerCheck(idx)}
                    className={`w-full text-left px-4 py-3 rounded-lg border text-sm transition-colors flex items-center justify-between gap-3 ${cls}`}
                  >
                    <span>{opt}</span>
                    {answered && isCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />}
                    {answered && selected && !isCorrect && (
                      <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
            {chosenOption !== null && (
              <p className="text-xs text-slate-700 dark:text-slate-300 pt-1">
                {activeLesson.knowledgeCheck.explanation}
              </p>
            )}
          </div>

          {/* Footer Navigation */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => onToggleLessonComplete(activeLesson.id, true)}
              className="text-sm font-medium text-sky-600 dark:text-sky-400 hover:underline"
            >
              {isCompleted ? 'Lesson marked complete' : 'Complete & save progress'}
            </button>
            <button
              type="button"
              onClick={handleNextLesson}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-sm font-medium"
            >
              <span>Next Lesson</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </SurfaceCard>
      </div>
    </div>
  );
};

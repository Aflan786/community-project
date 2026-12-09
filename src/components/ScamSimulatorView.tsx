import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  ChevronRight,
  RotateCcw,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { SIMULATOR_SCENARIOS } from '../data/educationalData';
import type { DifficultyLevel, SimulatorAttempt } from '../types/cyber';
import { SurfaceCard } from './ui/Primitives';

interface ScamSimulatorViewProps {
  attempts: SimulatorAttempt[];
  onRecordAttempt: (attempt: SimulatorAttempt) => void;
}

export const ScamSimulatorView: React.FC<ScamSimulatorViewProps> = ({
  attempts,
  onRecordAttempt,
}) => {
  const [difficultyFilter, setDifficultyFilter] = useState<'All' | DifficultyLevel>('All');
  const [activeScenarioId, setActiveScenarioId] = useState<string>(SIMULATOR_SCENARIOS[0].id);
  const [selectedChoiceId, setSelectedChoiceId] = useState<string | null>(null);

  const filteredScenarios = useMemo(
    () =>
      difficultyFilter === 'All'
        ? SIMULATOR_SCENARIOS
        : SIMULATOR_SCENARIOS.filter((s) => s.difficulty === difficultyFilter),
    [difficultyFilter]
  );

  const activeScenario = useMemo(
    () =>
      filteredScenarios.find((s) => s.id === activeScenarioId) ??
      filteredScenarios[0] ??
      SIMULATOR_SCENARIOS[0],
    [filteredScenarios, activeScenarioId]
  );

  const previousAttempt = attempts.find((a) => a.scenarioId === activeScenario.id);
  const activeChoiceId = selectedChoiceId ?? previousAttempt?.choiceId ?? null;
  const evaluatedChoice = activeScenario.choices.find((c) => c.id === activeChoiceId) ?? null;

  const totalPoints = attempts.reduce((sum, a) => sum + a.pointsEarned, 0);
  const maxPoints = SIMULATOR_SCENARIOS.reduce(
    (sum, s) => sum + Math.max(...s.choices.map((c) => c.points)),
    0
  );

  const handleSelectChoice = (choiceId: string) => {
    setSelectedChoiceId(choiceId);
    const choice = activeScenario.choices.find((c) => c.id === choiceId);
    if (!choice) return;
    onRecordAttempt({
      scenarioId: activeScenario.id,
      choiceId: choice.id,
      isSafest: choice.isSafest,
      pointsEarned: choice.points,
      completedAt: new Date().toISOString(),
    });
  };

  const handleNextScenario = () => {
    const idx = filteredScenarios.findIndex((s) => s.id === activeScenario.id);
    const next = filteredScenarios[(idx + 1) % filteredScenarios.length];
    if (next) {
      setActiveScenarioId(next.id);
      setSelectedChoiceId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Score Strip */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Interactive Scam Simulator
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Practice spotting real-world social engineering traps in a safe, fictional training sandbox. Never asks for real credentials.
          </p>
        </div>
        <div className="flex items-center gap-4 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] shrink-0">
          <Award className="w-5 h-5 text-sky-500" />
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Simulator Score</div>
            <div className="text-base font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
              {totalPoints} / {maxPoints} pts · {attempts.length}/{SIMULATOR_SCENARIOS.length} solved
            </div>
          </div>
        </div>
      </div>

      {/* Difficulty Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-[#0B111E]">
          {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => {
                setDifficultyFilter(lvl);
                setSelectedChoiceId(null);
              }}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                difficultyFilter === lvl
                  ? 'bg-sky-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>
      </div>

      {/* Main Split Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Scenario Picker List */}
        <SurfaceCard className="lg:col-span-4 p-3 space-y-1.5">
          {filteredScenarios.map((sc, idx) => {
            const solved = attempts.find((a) => a.scenarioId === sc.id);
            const active = sc.id === activeScenario.id;
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => {
                  setActiveScenarioId(sc.id);
                  setSelectedChoiceId(null);
                }}
                className={`w-full text-left px-3.5 py-3 rounded-lg transition-colors flex items-start justify-between gap-2 ${
                  active
                    ? 'bg-sky-600/15 border border-sky-500/40 text-slate-900 dark:text-slate-100'
                    : 'hover:bg-slate-100 dark:hover:bg-slate-800/50 text-slate-700 dark:text-slate-300 border border-transparent'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-sm font-semibold truncate">
                    {idx + 1}. {sc.title}
                  </div>
                  <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    {sc.category} · {sc.difficulty} · {sc.channel}
                  </div>
                </div>
                {solved && (
                  <span className="shrink-0 mt-0.5">
                    {solved.isSafest ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-amber-500" />
                    )}
                  </span>
                )}
              </button>
            );
          })}
        </SurfaceCard>

        {/* Active Simulation Stage */}
        <SurfaceCard className="lg:col-span-8 p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {activeScenario.channel} · {activeScenario.category} · {activeScenario.difficulty}
              </div>
              <h2 className="mt-0.5 text-xl font-bold text-slate-900 dark:text-slate-100">
                {activeScenario.title}
              </h2>
            </div>
            <span className="text-xs font-medium text-sky-600 dark:text-sky-400">
              Harmless Educational Simulation
            </span>
          </div>

          {/* Fictional Scam Message Box */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/80 p-5 space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>From: <strong className="text-slate-700 dark:text-slate-200">{activeScenario.senderLabel}</strong></span>
              <span>Simulated {activeScenario.channel}</span>
            </div>
            <p className="text-sm sm:text-base text-slate-900 dark:text-slate-100 leading-relaxed font-medium">
              {activeScenario.messageContent}
            </p>
          </div>

          {/* Choices */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {activeScenario.contextPrompt}
            </h3>
            <div className="space-y-2.5">
              {activeScenario.choices.map((choice) => {
                const isSelected = activeChoiceId === choice.id;
                const hasAnswered = Boolean(evaluatedChoice);
                let borderStyle =
                  'border-slate-200 dark:border-slate-800 hover:border-sky-500/60 bg-white dark:bg-slate-900/40';
                if (hasAnswered) {
                  if (choice.isSafest) {
                    borderStyle =
                      'border-emerald-500/50 bg-emerald-500/10 text-slate-900 dark:text-slate-100';
                  } else if (isSelected) {
                    borderStyle =
                      'border-rose-500/50 bg-rose-500/10 text-slate-900 dark:text-slate-100';
                  }
                }

                return (
                  <button
                    key={choice.id}
                    type="button"
                    onClick={() => handleSelectChoice(choice.id)}
                    className={`w-full text-left p-4 rounded-xl border transition-colors flex items-start justify-between gap-3 ${borderStyle}`}
                  >
                    <span className="text-sm font-medium">{choice.label}</span>
                    {hasAnswered && choice.isSafest && (
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                    )}
                    {hasAnswered && isSelected && !choice.isSafest && (
                      <XCircle className="w-5 h-5 text-rose-500 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Instant Feedback */}
          {evaluatedChoice && (
            <div className="space-y-5 pt-2 border-t border-slate-200 dark:border-slate-800">
              <div
                className={`p-4 rounded-xl border ${
                  evaluatedChoice.isSafest
                    ? 'border-emerald-500/30 bg-emerald-500/10'
                    : 'border-rose-500/30 bg-rose-500/10'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                    {evaluatedChoice.feedbackTitle}
                  </h4>
                  <span className="font-mono text-sm font-bold tabular-nums text-slate-900 dark:text-slate-100">
                    +{evaluatedChoice.points} pts
                  </span>
                </div>
                <p className="mt-1.5 text-sm text-slate-700 dark:text-slate-300">
                  {evaluatedChoice.explanation}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 space-y-2">
                  <h5 className="text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                    Warning Signs Highlighted
                  </h5>
                  <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                    {activeScenario.redFlags.map((flag, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                        <span>{flag}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 space-y-2">
                  <h5 className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                    Safest Recommended Action
                  </h5>
                  <div className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                    <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{activeScenario.safestAction}</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedChoiceId(null)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Try Again</span>
                </button>
                <button
                  type="button"
                  onClick={handleNextScenario}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-sm font-medium"
                >
                  <span>Next Scenario</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </SurfaceCard>
      </div>
    </div>
  );
};

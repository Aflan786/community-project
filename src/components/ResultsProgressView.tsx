import React, { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Award, Flame, Lock, Trophy } from 'lucide-react';
import { WEEKLY_LEARNING_SAMPLE } from '../data/educationalData';
import type { AchievementBadge, NavSection, QuizAttempt } from '../types/cyber';
import { SurfaceCard } from './ui/Primitives';

interface ResultsProgressViewProps {
  metrics: {
    completedLessons: number;
    totalLessonsCount: number;
    learningCompletionPercent: number;
    quizAverage: number;
    bestQuizScore: number;
    simulatorScore: number;
    maxSimulatorScore: number;
    simulatorsCompleted: number;
  };
  quizAttempts: QuizAttempt[];
  achievements: AchievementBadge[];
  streakDays: number;
  onNavigate: (section: NavSection) => void;
}

export const ResultsProgressView: React.FC<ResultsProgressViewProps> = ({
  metrics,
  quizAttempts,
  achievements,
  streakDays,
  onNavigate,
}) => {
  const quizTrendData = useMemo(() => {
    const ordered = [...quizAttempts].reverse();
    return ordered.map((q, idx) => ({
      attempt: `#${idx + 1}`,
      score: q.scorePercent,
      category: q.category,
    }));
  }, [quizAttempts]);

  const categoryPerformance = useMemo(() => {
    const categories = [
      'All Categories',
      'Phishing',
      'Digital Arrest',
      'Malware',
      'Online Safety',
      'General Cybersecurity',
    ];
    return categories
      .map((cat) => {
        const items = quizAttempts.filter((a) => a.category === cat);
        if (items.length === 0) return null;
        const avg = Math.round(items.reduce((s, a) => s + a.scorePercent, 0) / items.length);
        return { category: cat.replace('General Cybersecurity', 'General'), avgScore: avg };
      })
      .filter(Boolean) as { category: string; avgScore: number }[];
  }, [quizAttempts]);

  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Results & Learning Progress
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Performance analytics, curriculum completion, simulator scores, and unlocked cybersecurity badges.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300 text-sm font-medium shrink-0">
          <Flame className="w-4 h-4" />
          <span className="tabular-nums">{streakDays}-Day Learning Streak</span>
        </div>
      </div>

      {/* Top Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <SurfaceCard className="p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">Quizzes Attempted</div>
          <div className="mt-1.5 text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {quizAttempts.length}
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            Best score: {metrics.bestQuizScore}% · Avg: {metrics.quizAverage}%
          </div>
        </SurfaceCard>

        <SurfaceCard className="p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">Lessons Completed</div>
          <div className="mt-1.5 text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {metrics.completedLessons} / {metrics.totalLessonsCount}
          </div>
          <div className="mt-1 text-xs text-sky-600 dark:text-sky-400 tabular-nums">
            {metrics.learningCompletionPercent}% curriculum complete
          </div>
        </SurfaceCard>

        <SurfaceCard className="p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">Simulator Score</div>
          <div className="mt-1.5 text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {metrics.simulatorScore} pts
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            Out of {metrics.maxSimulatorScore} pts ({metrics.simulatorsCompleted} scenarios)
          </div>
        </SurfaceCard>

        <SurfaceCard className="p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">Badges Unlocked</div>
          <div className="mt-1.5 text-3xl font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
            {unlockedCount} / {achievements.length}
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Persisted in local browser storage
          </div>
        </SurfaceCard>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <SurfaceCard className="lg:col-span-6 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Quiz Score Progression
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Score percentage across chronological quiz attempts
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('quiz')}
              className="text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline"
            >
              Take New Quiz
            </button>
          </div>

          {quizTrendData.length === 0 ? (
            <div className="h-56 flex items-center justify-center text-sm text-slate-500 dark:text-slate-400">
              Complete a quiz to visualize your score trend.
            </div>
          ) : (
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={quizTrendData} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
                  <XAxis dataKey="attempt" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderColor: '#1e293b',
                      borderRadius: '8px',
                      color: '#f8fafc',
                      fontSize: '12px',
                    }}
                  />
                  <Line type="monotone" dataKey="score" name="Score %" stroke="#0ea5e9" strokeWidth={2.5} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </SurfaceCard>

        <SurfaceCard className="lg:col-span-6 p-6 space-y-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {categoryPerformance.length > 0 ? 'Category-Wise Quiz Average' : 'Weekly Activity (Sample)'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {categoryPerformance.length > 0
                ? 'Average score by selected assessment category'
                : 'Sample weekly lesson & scan counts'}
            </p>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              {categoryPerformance.length > 0 ? (
                <BarChart data={categoryPerformance} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
                  <XAxis dataKey="category" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderColor: '#1e293b',
                      borderRadius: '8px',
                      color: '#f8fafc',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="avgScore" name="Average %" fill="#22d3ee" radius={[6, 6, 0, 0]} />
                </BarChart>
              ) : (
                <BarChart data={WEEKLY_LEARNING_SAMPLE} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
                  <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderColor: '#1e293b',
                      borderRadius: '8px',
                      color: '#f8fafc',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="minutes" name="Minutes" fill="#22d3ee" radius={[6, 6, 0, 0]} />
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>
        </SurfaceCard>
      </div>

      {/* Achievement Badges */}
      <SurfaceCard className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Achievement Badges
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {unlockedCount} of {achievements.length} earned
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {achievements.map((badge) => (
            <div
              key={badge.id}
              className={`p-4 rounded-xl border transition-colors ${
                badge.unlocked
                  ? 'border-sky-500/35 bg-sky-500/10'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 opacity-75'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  {badge.unlocked ? (
                    <Trophy className="w-5 h-5 text-sky-500 shrink-0" />
                  ) : (
                    <Lock className="w-5 h-5 text-slate-400 shrink-0" />
                  )}
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {badge.title}
                  </h3>
                </div>
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400 shrink-0">
                  {badge.unlocked ? 'Unlocked' : 'Locked'}
                </span>
              </div>
              <p className="mt-2 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {badge.description}
              </p>
              <div className="mt-2 text-xs font-mono text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <Award className="w-3.5 h-3.5" />
                <span>{badge.criteria}</span>
              </div>
            </div>
          ))}
        </div>
      </SurfaceCard>
    </div>
  );
};

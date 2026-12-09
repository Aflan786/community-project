import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowRight,
  BookOpen,
  ClipboardCheck,
  Lightbulb,
  Link2,
  MailWarning,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { DAILY_CYBER_TIPS, LEARNING_MODULES, WEEKLY_LEARNING_SAMPLE } from '../data/educationalData';
import type { AnalyzerTab, NavSection, ThreatAnalysisResult } from '../types/cyber';
import { RiskBadge, StatusBadge, SurfaceCard } from './ui/Primitives';

interface DashboardViewProps {
  userName: string;
  metrics: {
    totalScans: number;
    threatsDetected: number;
    completedLessons: number;
    totalLessonsCount: number;
    completedModulesCount: number;
    learningCompletionPercent: number;
    quizAverage: number;
  };
  scanHistory: ThreatAnalysisResult[];
  completedLessonIds: string[];
  onNavigate: (section: NavSection, options?: { analyzerTab?: AnalyzerTab; moduleId?: string; lessonId?: string }) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  userName,
  metrics,
  scanHistory,
  completedLessonIds,
  onNavigate,
}) => {
  const [tipIndex, setTipIndex] = useState(0);
  const currentTip = DAILY_CYBER_TIPS[tipIndex % DAILY_CYBER_TIPS.length];

  const threatDistributionData = useMemo(() => {
    const counts = {
      'URL Scans': scanHistory.filter((s) => s.type === 'url').length,
      'Email/SMS': scanHistory.filter((s) => s.type === 'message').length,
      'Digital Arrest': scanHistory.filter((s) => s.type === 'digital-arrest').length,
      'APK Checks': scanHistory.filter((s) => s.type === 'apk').length,
    };
    return Object.entries(counts).map(([category, count]) => ({ category, count }));
  }, [scanHistory]);

  const recentLessons = useMemo(() => {
    const allLessons = LEARNING_MODULES.flatMap((m) =>
      m.lessons.map((l) => ({ ...l, moduleTitle: m.title }))
    );
    return allLessons.slice(0, 4).map((l) => ({
      ...l,
      isCompleted: completedLessonIds.includes(l.id),
    }));
  }, [completedLessonIds]);

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Welcome back, {userName}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Track your cybersecurity readiness, scan suspicious links or messages, and practice scam defense.
          </p>
        </div>
        <div className="text-xs px-3 py-2 rounded-lg border border-sky-500/25 bg-sky-500/10 text-sky-700 dark:text-sky-300 shrink-0">
          Demo Mode · Sample & local browser records shown until connected to a Flask backend
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <SurfaceCard className="p-5">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Total Scans Performed</div>
          <div className="mt-2 text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {metrics.totalScans}
          </div>
          <div className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            URL, Message, Digital Arrest & APK
          </div>
        </SurfaceCard>

        <SurfaceCard className="p-5">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">High / Critical Threats Flagged</div>
          <div className="mt-2 text-3xl font-bold font-mono tabular-nums text-rose-600 dark:text-rose-400">
            {metrics.threatsDetected}
          </div>
          <div className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            Detected across analyzed records
          </div>
        </SurfaceCard>

        <SurfaceCard className="p-5">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Learning Modules Completed</div>
          <div className="mt-2 text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {metrics.completedModulesCount} / {LEARNING_MODULES.length}
          </div>
          <div className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {metrics.completedLessons} of {metrics.totalLessonsCount} lessons finished
          </div>
        </SurfaceCard>

        <SurfaceCard className="p-5">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Quiz Average Score</div>
          <div className="mt-2 text-3xl font-bold font-mono tabular-nums text-sky-600 dark:text-sky-400">
            {metrics.quizAverage}%
          </div>
          <div className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            Across recorded assessment attempts
          </div>
        </SurfaceCard>
      </div>

      {/* Overall Learning Progress + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <SurfaceCard className="lg:col-span-7 p-6 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Overall Awareness Curriculum Progress
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Phishing Attacks, Digital Arrest Scams & Malicious Android Applications
              </p>
            </div>
            <span className="text-lg font-bold font-mono tabular-nums text-sky-600 dark:text-sky-400">
              {metrics.learningCompletionPercent}%
            </span>
          </div>
          <div className="h-3 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-sky-600 to-cyan-400 transition-all duration-300"
              style={{ width: `${metrics.learningCompletionPercent}%` }}
            />
          </div>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onNavigate('analyzer', { analyzerTab: 'url' })}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-sm font-medium transition-colors"
            >
              <Link2 className="w-4 h-4" />
              <span>Scan Link</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('analyzer', { analyzerTab: 'message' })}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm font-medium transition-colors"
            >
              <MailWarning className="w-4 h-4" />
              <span>Analyze Message</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('quiz')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm font-medium transition-colors"
            >
              <ClipboardCheck className="w-4 h-4" />
              <span>Start Quiz</span>
            </button>
          </div>
        </SurfaceCard>

        {/* Cybersecurity Tip of the Day */}
        <SurfaceCard className="lg:col-span-5 p-6 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-600 dark:text-amber-400">
                <Lightbulb className="w-4 h-4" />
                <span>Cybersecurity Tip of the Day</span>
              </span>
              <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                {tipIndex + 1} / {DAILY_CYBER_TIPS.length}
              </span>
            </div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {currentTip.title}
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {currentTip.tip}
            </p>
          </div>
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setTipIndex((i) => (i + 1) % DAILY_CYBER_TIPS.length)}
              className="text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline inline-flex items-center gap-1"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Next Safety Tip</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('safety')}
              className="text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 inline-flex items-center gap-1"
            >
              <span>Safety Centre</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </SurfaceCard>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <SurfaceCard className="lg:col-span-7 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Weekly Learning Activity
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Study minutes per day (Sample Demo Data)
              </p>
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={WEEKLY_LEARNING_SAMPLE} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="cyberArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
                  </linearGradient>
                </defs>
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
                <Area
                  type="monotone"
                  dataKey="minutes"
                  name="Study Minutes"
                  stroke="#0ea5e9"
                  strokeWidth={2}
                  fill="url(#cyberArea)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </SurfaceCard>

        <SurfaceCard className="lg:col-span-5 p-6 space-y-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Threat Category Distribution
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Breakdown of scans across all four analyzers
            </p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={threatDistributionData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
                <XAxis dataKey="category" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#1e293b',
                    borderRadius: '8px',
                    color: '#f8fafc',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" name="Scans" fill="#38bdf8" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </SurfaceCard>
      </div>

      {/* Recent Scan Activity & Recent Learning Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <SurfaceCard className="lg:col-span-7 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Recent Scan Activity
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('history')}
              className="text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline"
            >
              View Full History
            </button>
          </div>

          {scanHistory.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-6 text-center">
              No scan records yet. Run a check in the AI Threat Analyzer.
            </p>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {scanHistory.slice(0, 4).map((scan) => (
                <div key={scan.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <ShieldAlert className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                      <span className="uppercase font-medium">{scan.type}</span>
                      {scan.isSampleData && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>Sample</span>
                        </>
                      )}
                    </div>
                    <div className="mt-0.5 text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                      {scan.targetPreview}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <StatusBadge status={scan.status} />
                    <RiskBadge level={scan.riskLevel} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </SurfaceCard>

        <SurfaceCard className="lg:col-span-5 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Recent Learning Activity
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('teaching')}
              className="text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline"
            >
              Teaching Centre
            </button>
          </div>

          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {recentLessons.map((lesson) => (
              <button
                key={lesson.id}
                type="button"
                onClick={() =>
                  onNavigate('teaching', { moduleId: lesson.moduleId, lessonId: lesson.id })
                }
                className="w-full py-3 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-slate-900/40 px-2 -mx-2 rounded-lg transition-colors"
              >
                <div className="min-w-0">
                  <div className="text-xs text-slate-500 dark:text-slate-400">{lesson.moduleTitle}</div>
                  <div className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                    {lesson.title}
                  </div>
                </div>
                <span
                  className={`text-xs font-medium whitespace-nowrap shrink-0 inline-flex items-center gap-1 ${
                    lesson.isCompleted
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>{lesson.isCompleted ? 'Completed' : `${lesson.durationMinutes} min`}</span>
                </span>
              </button>
            ))}
          </div>
        </SurfaceCard>
      </div>
    </div>
  );
};

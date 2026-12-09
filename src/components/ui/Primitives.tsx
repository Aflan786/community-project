import React from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  Info,
  ShieldAlert,
  ShieldCheck,
  WifiOff,
} from 'lucide-react';
import type { AnalysisStatus, RiskLevel } from '../../types/cyber';

export const SurfaceCard: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => (
  <div
    className={`rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0D1322] ${className}`}
  >
    {children}
  </div>
);

export const RiskBadge: React.FC<{ level: RiskLevel }> = ({ level }) => {
  const styles: Record<RiskLevel, { cls: string; icon: React.ReactNode; text: string }> = {
    Low: {
      cls: 'text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 border-emerald-500/25',
      icon: <ShieldCheck className="w-3.5 h-3.5 shrink-0" />,
      text: 'Low Risk',
    },
    Medium: {
      cls: 'text-amber-700 dark:text-amber-300 bg-amber-500/10 border-amber-500/25',
      icon: <AlertTriangle className="w-3.5 h-3.5 shrink-0" />,
      text: 'Medium Risk',
    },
    High: {
      cls: 'text-orange-700 dark:text-orange-300 bg-orange-500/10 border-orange-500/25',
      icon: <ShieldAlert className="w-3.5 h-3.5 shrink-0" />,
      text: 'High Risk',
    },
    Critical: {
      cls: 'text-rose-700 dark:text-rose-300 bg-rose-500/10 border-rose-500/25',
      icon: <AlertCircle className="w-3.5 h-3.5 shrink-0" />,
      text: 'Critical Risk',
    },
    Inconclusive: {
      cls: 'text-slate-700 dark:text-slate-300 bg-slate-500/10 border-slate-500/25',
      icon: <HelpCircle className="w-3.5 h-3.5 shrink-0" />,
      text: 'Inconclusive',
    },
  };

  const cfg = styles[level];
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-medium whitespace-nowrap shrink-0 ${cfg.cls}`}
    >
      {cfg.icon}
      <span>{cfg.text}</span>
    </span>
  );
};

export const StatusBadge: React.FC<{ status: AnalysisStatus }> = ({ status }) => {
  const map: Record<AnalysisStatus, { cls: string; icon: React.ReactNode }> = {
    Completed: {
      cls: 'text-sky-700 dark:text-sky-300 bg-sky-500/10 border-sky-500/25',
      icon: <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />,
    },
    Inconclusive: {
      cls: 'text-amber-700 dark:text-amber-300 bg-amber-500/10 border-amber-500/25',
      icon: <Info className="w-3.5 h-3.5 shrink-0" />,
    },
    Failed: {
      cls: 'text-rose-700 dark:text-rose-300 bg-rose-500/10 border-rose-500/25',
      icon: <AlertCircle className="w-3.5 h-3.5 shrink-0" />,
    },
    'Service unavailable': {
      cls: 'text-violet-700 dark:text-violet-300 bg-violet-500/10 border-violet-500/25',
      icon: <WifiOff className="w-3.5 h-3.5 shrink-0" />,
    },
  };

  const cfg = map[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-medium whitespace-nowrap shrink-0 ${cfg.cls}`}
    >
      {cfg.icon}
      <span>{status}</span>
    </span>
  );
};

export const EmptyStateBlock: React.FC<{
  icon: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}> = ({ icon, title, description, actionLabel, onAction }) => (
  <div className="flex flex-col items-center justify-center text-center py-12 px-6 rounded-xl border border-dashed border-slate-300 dark:border-slate-800 bg-slate-50/50 dark:bg-[#0A101D]">
    <div className="w-11 h-11 rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400 flex items-center justify-center mb-3">
      {icon}
    </div>
    <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">{title}</h3>
    <p className="mt-1.5 max-w-md text-sm text-slate-600 dark:text-slate-400">{description}</p>
    {actionLabel && onAction && (
      <button
        type="button"
        onClick={onAction}
        className="mt-5 px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0"
      >
        {actionLabel}
      </button>
    )}
  </div>
);

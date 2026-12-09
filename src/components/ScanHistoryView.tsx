import React, { useMemo, useState } from 'react';
import {
  Eye,
  History,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type { NavSection, ThreatAnalysisResult } from '../types/cyber';
import { EmptyStateBlock, RiskBadge, StatusBadge, SurfaceCard } from './ui/Primitives';

interface ScanHistoryViewProps {
  scanHistory: ThreatAnalysisResult[];
  onDeleteRecord: (id: string) => void;
  onClearHistory: () => void;
  onNavigate: (section: NavSection) => void;
}

export const ScanHistoryView: React.FC<ScanHistoryViewProps> = ({
  scanHistory,
  onDeleteRecord,
  onClearHistory,
  onNavigate,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | ThreatAnalysisResult['type']>('all');
  const [riskFilter, setRiskFilter] = useState<'all' | ThreatAnalysisResult['riskLevel']>('all');
  const [inspectedRecord, setInspectedRecord] = useState<ThreatAnalysisResult | null>(null);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return scanHistory.filter((item) => {
      const typeOk = typeFilter === 'all' || item.type === typeFilter;
      const riskOk = riskFilter === 'all' || item.riskLevel === riskFilter;
      const searchOk =
        !q ||
        item.targetPreview.toLowerCase().includes(q) ||
        item.explanation.toLowerCase().includes(q) ||
        item.type.toLowerCase().includes(q);
      return typeOk && riskOk && searchOk;
    });
  }, [scanHistory, searchQuery, typeFilter, riskFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Scan History
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Review past URL, Email/SMS, Digital Arrest, and APK inspection records stored locally in demo mode.
          </p>
        </div>
        {scanHistory.length > 0 && (
          <button
            type="button"
            onClick={onClearHistory}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-rose-500/30 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 text-xs font-medium shrink-0"
          >
            <Trash2 className="w-4 h-4" />
            <span>Clear All History</span>
          </button>
        )}
      </div>

      {/* Filters */}
      <SurfaceCard className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by URL, text preview, or explanation..."
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by scan type"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as typeof typeFilter)}
            className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200"
          >
            <option value="all">All Types</option>
            <option value="url">URL Scans</option>
            <option value="message">Email & SMS</option>
            <option value="digital-arrest">Digital Arrest</option>
            <option value="apk">APK Checks</option>
          </select>

          <select
            aria-label="Filter by risk level"
            value={riskFilter}
            onChange={(e) => setRiskFilter(e.target.value as typeof riskFilter)}
            className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200"
          >
            <option value="all">All Risk Levels</option>
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
            <option value="Inconclusive">Inconclusive</option>
          </select>
        </div>
      </SurfaceCard>

      {/* Table or Empty State */}
      {filtered.length === 0 ? (
        <EmptyStateBlock
          icon={<History className="w-5 h-5" />}
          title="No matching scan records"
          description={
            scanHistory.length === 0
              ? 'Run a URL, Email/SMS, Digital Arrest, or APK check in the Threat Analyzer to populate your scan history.'
              : 'No records matched your current search or filter criteria.'
          }
          actionLabel="Open AI Threat Analyzer"
          onAction={() => onNavigate('analyzer')}
        />
      ) : (
        <SurfaceCard className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 bg-slate-50/70 dark:bg-slate-900/40">
                  <th className="py-3 px-4 font-medium">Type</th>
                  <th className="py-3 px-4 font-medium">Target Preview</th>
                  <th className="py-3 px-4 font-medium">Date & Time</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-4 font-medium">Risk</th>
                  <th className="py-3 px-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
                {filtered.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-900/40 transition-colors"
                  >
                    <td className="py-3 px-4 font-mono text-xs uppercase text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      {item.type}
                    </td>
                    <td className="py-3 px-4 max-w-[300px]">
                      <div className="truncate font-medium text-slate-900 dark:text-slate-100">
                        {item.targetPreview}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {item.isSampleData ? 'Sample Demo Record' : item.analysisSource}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600 dark:text-slate-400 tabular-nums whitespace-nowrap">
                      {new Date(item.analyzedAt).toLocaleString()}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <StatusBadge status={item.status} />
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <RiskBadge level={item.riskLevel} />
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setInspectedRecord(item)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Details</span>
                        </button>
                        <button
                          type="button"
                          aria-label="Delete scan record"
                          onClick={() => onDeleteRecord(item.id)}
                          className="p-1.5 rounded-md text-slate-400 hover:text-rose-500 hover:bg-rose-500/10"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SurfaceCard>
      )}

      {/* Detail Modal */}
      {inspectedRecord && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-2xl rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] p-6 space-y-5 max-h-[85vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
              <div className="min-w-0">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {inspectedRecord.type.toUpperCase()} · {new Date(inspectedRecord.analyzedAt).toLocaleString()}
                </div>
                <h2 className="mt-1 text-lg font-bold text-slate-900 dark:text-slate-100 break-all">
                  {inspectedRecord.targetPreview}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close detail view"
                onClick={() => setInspectedRecord(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <StatusBadge status={inspectedRecord.status} />
              <RiskBadge level={inspectedRecord.riskLevel} />
              <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                Score: {inspectedRecord.riskScore !== null ? `${inspectedRecord.riskScore}/100` : 'Unavailable'}
              </span>
            </div>

            <div className="space-y-1.5">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Explanation</h3>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {inspectedRecord.explanation}
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Detected Indicators</h3>
              {inspectedRecord.indicators.map((ind) => (
                <div
                  key={ind.id}
                  className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60"
                >
                  <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">{ind.label}</div>
                  <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{ind.detail}</div>
                </div>
              ))}
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Recommended Actions</h3>
              <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700 dark:text-slate-300">
                {inspectedRecord.recommendedActions.map((act, i) => (
                  <li key={i}>{act}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

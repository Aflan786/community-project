import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ClipboardPaste,
  FileCode2,
  Globe,
  Link2,
  Loader2,
  MailWarning,
  PhoneOff,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Upload,
  WifiOff,
} from 'lucide-react';
import {
  SAMPLE_DIGITAL_ARREST_TRANSCRIPTS,
  SAMPLE_SUSPICIOUS_MESSAGES,
} from '../data/educationalData';
import {
  analyzeApkFile,
  analyzeDigitalArrest,
  analyzeMessage,
  analyzeUrl,
  getBackendStatusInfo,
} from '../services/api';
import type { AnalyzerTab, KeywordHighlight, ThreatAnalysisResult } from '../types/cyber';
import { RiskBadge, StatusBadge, SurfaceCard } from './ui/Primitives';

interface ThreatAnalyzerViewProps {
  activeTab: AnalyzerTab;
  onTabChange: (tab: AnalyzerTab) => void;
  onScanCompleted: (result: ThreatAnalysisResult) => void;
  recentScans: ThreatAnalysisResult[];
}

const SAMPLE_URLS = [
  'https://sbi-kyc-update.verify-portal.xyz/auth',
  'http://198.51.100.42/hdfc/login.php',
  'https://bit.ly/3xCourierFee',
  'https://www.rbi.org.in/',
];

function HighlightedTextPreview({
  text,
  highlights,
}: {
  text: string;
  highlights?: KeywordHighlight[];
}) {
  if (!highlights || highlights.length === 0) {
    return (
      <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">
        {text}
      </p>
    );
  }

  const uniquePhrases = Array.from(new Set(highlights.map((h) => h.phrase))).filter(Boolean);
  if (uniquePhrases.length === 0) {
    return (
      <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">
        {text}
      </p>
    );
  }

  const escaped = uniquePhrases
    .sort((a, b) => b.length - a.length)
    .map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
  const parts = text.split(regex);

  return (
    <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">
      {parts.map((part, idx) => {
        const match = highlights.find((h) => h.phrase.toLowerCase() === part.toLowerCase());
        if (!match) return <React.Fragment key={idx}>{part}</React.Fragment>;
        return (
          <mark
            key={idx}
            title={`${match.category.toUpperCase()}: ${match.reason}`}
            className="px-1 py-0.5 rounded bg-rose-500/20 text-rose-700 dark:text-rose-200 border border-rose-500/30 font-medium"
          >
            {part}
          </mark>
        );
      })}
    </p>
  );
}

function AnalysisResultPanel({
  result,
  originalInput,
}: {
  result: ThreatAnalysisResult;
  originalInput?: string;
}) {
  const scoreColor =
    result.riskScore === null
      ? 'bg-slate-500'
      : result.riskScore >= 75
        ? 'bg-rose-500'
        : result.riskScore >= 50
          ? 'bg-orange-500'
          : result.riskScore >= 25
            ? 'bg-amber-500'
            : 'bg-emerald-500';

  return (
    <SurfaceCard className="p-6 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div className="space-y-1.5 min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>{result.analysisSource}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {new Date(result.analyzedAt).toLocaleString()}
            </span>
          </div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 break-all">
            {result.targetPreview}
          </h3>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <StatusBadge status={result.status} />
          <RiskBadge level={result.riskLevel} />
        </div>
      </div>

      {/* Risk Score Bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
        <div className="md:col-span-2 space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium text-slate-700 dark:text-slate-300">
              Risk Assessment Score
            </span>
            <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
              {result.riskScore !== null ? `${result.riskScore} / 100` : 'Unavailable'}
            </span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${scoreColor}`}
              style={{ width: `${result.riskScore ?? 100}%`, opacity: result.riskScore === null ? 0.35 : 1 }}
            />
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">{result.confidenceLabel}</p>
        </div>

        <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
          <div className="text-xs text-slate-500 dark:text-slate-400">Indicators Flagged</div>
          <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {result.indicators.length}
          </div>
        </div>
      </div>

      {/* Keyword Highlighted Preview for message / digital arrest */}
      {originalInput && result.highlights && result.highlights.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Suspicious Phrase Highlights
          </h4>
          <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
            <HighlightedTextPreview text={originalInput} highlights={result.highlights} />
          </div>
        </div>
      )}

      {/* APK Static Metadata Section */}
      {result.apkMetadata && (
        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Static Package Metadata (Non-Executed)
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
              <div className="text-xs text-slate-500 dark:text-slate-400">File Size</div>
              <div className="mt-0.5 font-mono font-medium tabular-nums">
                {(result.apkMetadata.fileSizeBytes / 1024).toFixed(1)} KB
              </div>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
              <div className="text-xs text-slate-500 dark:text-slate-400">ZIP Structure</div>
              <div className="mt-0.5 font-medium">
                {result.apkMetadata.isValidZipArchive ? 'Valid Archive' : 'Unverified'}
              </div>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
              <div className="text-xs text-slate-500 dark:text-slate-400">AndroidManifest.xml</div>
              <div className="mt-0.5 font-medium">
                {result.apkMetadata.hasAndroidManifest ? 'Present' : 'Not detected'}
              </div>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
              <div className="text-xs text-slate-500 dark:text-slate-400">Package Name</div>
              <div className="mt-0.5 font-medium text-slate-500 dark:text-slate-400">
                {result.apkMetadata.packageName ?? 'Requires MobSF'}
              </div>
            </div>
          </div>
          {result.apkMetadata.sampleEntries.length > 0 && (
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
              <div className="text-xs text-slate-500 dark:text-slate-400 mb-1.5">
                Observed Archive Entries ({result.apkMetadata.entryCount} scanned in header)
              </div>
              <div className="flex flex-wrap gap-2 text-xs font-mono text-slate-700 dark:text-slate-300">
                {result.apkMetadata.sampleEntries.map((entry) => (
                  <span key={entry} className="px-2 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800">
                    {entry}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Explanation */}
      <div className="space-y-2">
        <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          Assessment Summary
        </h4>
        <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          {result.explanation}
        </p>
      </div>

      {/* Indicators + Recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Detected Indicators
          </h4>
          <div className="space-y-2.5">
            {result.indicators.map((ind) => (
              <div
                key={ind.id}
                className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
                    {ind.label}
                  </span>
                  <span className="text-xs font-mono uppercase text-slate-500 dark:text-slate-400">
                    {ind.severity}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {ind.detail}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Recommended Safety Actions
          </h4>
          <ul className="space-y-2.5">
            {result.recommendedActions.map((act, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 text-sm text-slate-700 dark:text-slate-300"
              >
                <ShieldCheck className="w-4 h-4 text-sky-500 shrink-0 mt-0.5" />
                <span>{act}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </SurfaceCard>
  );
}

export const ThreatAnalyzerView: React.FC<ThreatAnalyzerViewProps> = ({
  activeTab,
  onTabChange,
  onScanCompleted,
  recentScans,
}) => {
  const backendInfo = useMemo(() => getBackendStatusInfo(), []);

  // URL state
  const [urlInput, setUrlInput] = useState('');
  const [urlResult, setUrlResult] = useState<ThreatAnalysisResult | null>(null);
  const [urlLoading, setUrlLoading] = useState(false);

  // Message state
  const [msgInput, setMsgInput] = useState('');
  const [msgAnalyzedText, setMsgAnalyzedText] = useState('');
  const [msgResult, setMsgResult] = useState<ThreatAnalysisResult | null>(null);
  const [msgLoading, setMsgLoading] = useState(false);

  // Digital Arrest state
  const [daInput, setDaInput] = useState('');
  const [daAnalyzedText, setDaAnalyzedText] = useState('');
  const [daResult, setDaResult] = useState<ThreatAnalysisResult | null>(null);
  const [daLoading, setDaLoading] = useState(false);

  // APK state
  const [apkFile, setApkFile] = useState<File | null>(null);
  const [apkDragOver, setApkDragOver] = useState(false);
  const [apkResult, setApkResult] = useState<ThreatAnalysisResult | null>(null);
  const [apkLoading, setApkLoading] = useState(false);
  const [apkError, setApkError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [clipboardNotice, setClipboardNotice] = useState<string | null>(null);

  const pasteInto = async (setter: (v: string) => void) => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setter(text);
        setClipboardNotice('Pasted from clipboard.');
        setTimeout(() => setClipboardNotice(null), 2200);
      } else {
        setClipboardNotice('Clipboard is empty.');
        setTimeout(() => setClipboardNotice(null), 2200);
      }
    } catch {
      setClipboardNotice('Clipboard access blocked by browser—paste directly into the field with Ctrl+V / Cmd+V.');
      setTimeout(() => setClipboardNotice(null), 3200);
    }
  };

  const handleAnalyzeUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    setUrlLoading(true);
    const res = await analyzeUrl(urlInput);
    setUrlResult(res);
    onScanCompleted(res);
    setUrlLoading(false);
  };

  const handleAnalyzeMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsgLoading(true);
    const res = await analyzeMessage(msgInput);
    setMsgAnalyzedText(msgInput);
    setMsgResult(res);
    onScanCompleted(res);
    setMsgLoading(false);
  };

  const handleAnalyzeDigitalArrest = async (e: React.FormEvent) => {
    e.preventDefault();
    setDaLoading(true);
    const res = await analyzeDigitalArrest(daInput);
    setDaAnalyzedText(daInput);
    setDaResult(res);
    onScanCompleted(res);
    setDaLoading(false);
  };

  const handleSelectApk = (file: File | null) => {
    setApkError(null);
    setApkResult(null);
    if (!file) {
      setApkFile(null);
      return;
    }
    if (file.size > 150 * 1024 * 1024) {
      setApkError('File exceeds the 150 MB upload check limit.');
      return;
    }
    setApkFile(file);
  };

  const handleAnalyzeApk = async () => {
    if (!apkFile) {
      setApkError('Select or drop an .apk file first.');
      return;
    }
    setApkError(null);
    setApkLoading(true);
    const res = await analyzeApkFile(apkFile);
    setApkResult(res);
    onScanCompleted(res);
    setApkLoading(false);
  };

  const tabs: { id: AnalyzerTab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Overview', icon: <ShieldAlert className="w-4 h-4" /> },
    { id: 'url', label: 'URL Detector', icon: <Link2 className="w-4 h-4" /> },
    { id: 'message', label: 'Email & SMS', icon: <MailWarning className="w-4 h-4" /> },
    { id: 'digital-arrest', label: 'Digital Arrest', icon: <PhoneOff className="w-4 h-4" /> },
    { id: 'apk', label: 'APK Analyzer', icon: <Smartphone className="w-4 h-4" /> },
  ];

  return (
    <div className="space-y-6">
      {/* Header + Mode Banner */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            AI Cyber Threat Analyzer
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Inspect suspicious links, phishing messages, digital arrest transcripts, and Android APK packages safely.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] text-slate-600 dark:text-slate-300 shrink-0">
          {backendInfo.configured ? (
            <Globe className="w-4 h-4 text-emerald-500 shrink-0" />
          ) : (
            <WifiOff className="w-4 h-4 text-amber-500 shrink-0" />
          )}
          <span>
            Engine: <strong>{backendInfo.configured ? 'Flask Backend Connected' : 'Local Heuristic Demo Mode'}</strong>
          </span>
        </div>
      </div>

      {/* Tab Bar */}
      <div className="flex items-center gap-1.5 p-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-[#0B111E] overflow-x-auto">
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-sky-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-white/60 dark:hover:bg-slate-800/60'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {clipboardNotice && (
        <div className="px-4 py-2.5 rounded-lg border border-sky-500/30 bg-sky-500/10 text-sm text-sky-700 dark:text-sky-300">
          {clipboardNotice}
        </div>
      )}

      {/* TAB 0: UNIFIED OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <SurfaceCard className="p-6 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="w-10 h-10 rounded-lg bg-sky-500/10 text-sky-500 flex items-center justify-center">
                  <Link2 className="w-5 h-5" />
                </div>
                <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                  Malicious URL & Link Detector
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Checks domain structure, HTTPS usage, Punycode homographs, IP hosts, shorteners, and brand impersonation tokens.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onTabChange('url')}
                className="self-start px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-sm font-medium transition-colors"
              >
                Open URL Detector
              </button>
            </SurfaceCard>

            <SurfaceCard className="p-6 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="w-10 h-10 rounded-lg bg-cyan-500/10 text-cyan-500 flex items-center justify-center">
                  <MailWarning className="w-5 h-5" />
                </div>
                <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                  Phishing Email & SMS Detector
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Highlights urgency triggers, fake reward lures, OTP/KYC harvesting phrases, and suspicious fee requests.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onTabChange('message')}
                className="self-start px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-sm font-medium transition-colors"
              >
                Open Email & SMS Detector
              </button>
            </SurfaceCard>

            <SurfaceCard className="p-6 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="w-10 h-10 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center">
                  <PhoneOff className="w-5 h-5" />
                </div>
                <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                  Digital Arrest Scam Detector
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Evaluates call transcripts for fake police/CBI/TRAI threats, video-call isolation, and coerced escrow transfers.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onTabChange('digital-arrest')}
                className="self-start px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-sm font-medium transition-colors"
              >
                Open Digital Arrest Detector
              </button>
            </SurfaceCard>

            <SurfaceCard className="p-6 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="w-10 h-10 rounded-lg bg-violet-500/10 text-violet-400 flex items-center justify-center">
                  <Smartphone className="w-5 h-5" />
                </div>
                <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                  Malicious Android APK Analyzer
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Inspects APK package archive headers statically without execution and interfaces with MobSF when configured.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onTabChange('apk')}
                className="self-start px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-sm font-medium transition-colors"
              >
                Open APK Analyzer
              </button>
            </SurfaceCard>
          </div>

          <SurfaceCard className="p-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Fail-Safe Verdict Policy
                </h3>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                  Every scan explicitly reports Completed, Inconclusive, Failed, or Service unavailable. Incomplete or offline checks are never labeled safe.
                </p>
              </div>
              <span className="text-xs font-mono text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0">
                Recent records: {recentScans.length}
              </span>
            </div>
          </SurfaceCard>
        </div>
      )}

      {/* TAB 1: URL DETECTOR */}
      {activeTab === 'url' && (
        <div className="space-y-6">
          <SurfaceCard className="p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                Malicious URL & Link Detector
              </h2>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {backendInfo.configured ? 'Connected to Flask /api/analyze/url' : 'Local heuristic check · Educational demo'}
              </span>
            </div>

            <form onSubmit={handleAnalyzeUrl} className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="Enter suspicious URL (e.g. https://sbi-kyc-update.verify-portal.xyz/login)"
                  className="flex-1 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/90 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => pasteInto(setUrlInput)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    <ClipboardPaste className="w-4 h-4" />
                    <span>Paste</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setUrlInput('');
                      setUrlResult(null);
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Clear</span>
                  </button>
                  <button
                    type="submit"
                    disabled={urlLoading}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-500 disabled:opacity-60 text-white text-sm font-medium transition-colors"
                  >
                    {urlLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                    <span>{urlLoading ? 'Analyzing...' : 'Analyze Link'}</span>
                  </button>
                </div>
              </div>
            </form>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-xs text-slate-500 dark:text-slate-400">Sample links:</span>
              {SAMPLE_URLS.map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => setUrlInput(sample)}
                  className="text-xs font-mono px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:border-sky-500/50 transition-colors truncate max-w-[260px]"
                >
                  {sample}
                </button>
              ))}
            </div>
          </SurfaceCard>

          {urlResult && <AnalysisResultPanel result={urlResult} />}
        </div>
      )}

      {/* TAB 2: PHISHING EMAIL & SMS DETECTOR */}
      {activeTab === 'message' && (
        <div className="space-y-6">
          <SurfaceCard className="p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                Phishing Email & SMS Detector
              </h2>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {backendInfo.configured ? 'Connected to Flask /api/analyze/message' : 'Local keyword & pattern demo'}
              </span>
            </div>

            <form onSubmit={handleAnalyzeMessage} className="space-y-4">
              <textarea
                rows={5}
                value={msgInput}
                onChange={(e) => setMsgInput(e.target.value)}
                placeholder="Paste suspicious email body, SMS, or WhatsApp alert here..."
                className="w-full px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/90 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs text-slate-500 dark:text-slate-400">Sample messages:</span>
                  {SAMPLE_SUSPICIOUS_MESSAGES.map((s) => (
                    <button
                      key={s.label}
                      type="button"
                      onClick={() => setMsgInput(s.text)}
                      className="text-xs px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-sky-500/50 transition-colors"
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => pasteInto(setMsgInput)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    <ClipboardPaste className="w-4 h-4" />
                    <span>Paste</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMsgInput('');
                      setMsgResult(null);
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Clear</span>
                  </button>
                  <button
                    type="submit"
                    disabled={msgLoading}
                    className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 disabled:opacity-60 text-white text-sm font-medium transition-colors"
                  >
                    {msgLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                    <span>{msgLoading ? 'Scanning...' : 'Analyze Message'}</span>
                  </button>
                </div>
              </div>
            </form>
          </SurfaceCard>

          {msgResult && <AnalysisResultPanel result={msgResult} originalInput={msgAnalyzedText} />}
        </div>
      )}

      {/* TAB 3: DIGITAL ARREST SCAM DETECTOR */}
      {activeTab === 'digital-arrest' && (
        <div className="space-y-6">
          <div className="p-4 rounded-xl border border-amber-500/30 bg-amber-500/10 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div className="text-sm text-amber-900 dark:text-amber-100">
              <strong>Official Advisory:</strong> Legitimate Police, CBI, ED, TRAI, Customs, and Courts NEVER conduct "digital arrests" over Skype or WhatsApp video calls, and NEVER demand money transfers to prove innocence or verify bank accounts.
            </div>
          </div>

          <SurfaceCard className="p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                Digital Arrest Scam Detector
              </h2>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Detects authority impersonation, fake warrants, isolation & payment coercion
              </span>
            </div>

            <form onSubmit={handleAnalyzeDigitalArrest} className="space-y-4">
              <textarea
                rows={5}
                value={daInput}
                onChange={(e) => setDaInput(e.target.value)}
                placeholder="Describe what the caller said, or paste the chat/notice text (e.g. claims of CBI/TRAI/customs parcel, video-call arrest threat, secrecy order, or verification transfer)..."
                className="w-full px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/90 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs text-slate-500 dark:text-slate-400">Sample scenarios:</span>
                  {SAMPLE_DIGITAL_ARREST_TRANSCRIPTS.map((s) => (
                    <button
                      key={s.label}
                      type="button"
                      onClick={() => setDaInput(s.text)}
                      className="text-xs px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-sky-500/50 transition-colors"
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setDaInput('');
                      setDaResult(null);
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Clear</span>
                  </button>
                  <button
                    type="submit"
                    disabled={daLoading}
                    className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 disabled:opacity-60 text-white text-sm font-medium transition-colors"
                  >
                    {daLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                    <span>{daLoading ? 'Evaluating...' : 'Analyze Transcript'}</span>
                  </button>
                </div>
              </div>
            </form>
          </SurfaceCard>

          {daResult && <AnalysisResultPanel result={daResult} originalInput={daAnalyzedText} />}
        </div>
      )}

      {/* TAB 4: MALICIOUS ANDROID APK ANALYZER */}
      {activeTab === 'apk' && (
        <div className="space-y-6">
          <div className="p-4 rounded-xl border border-violet-500/30 bg-violet-500/10 flex items-start gap-3">
            <WifiOff className="w-5 h-5 text-violet-500 dark:text-violet-300 shrink-0 mt-0.5" />
            <div className="text-sm text-slate-800 dark:text-slate-200">
              <strong>Static Inspection & Backend Status:</strong> Uploaded APK files are never executed. Local inspection reads basic ZIP archive headers safely in-memory; deep AndroidManifest.xml permission & malware analysis requires connecting a Python Flask + MobSF backend via <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-slate-900/20 dark:bg-slate-950/60">NEXT_PUBLIC_API_BASE_URL</code>.
            </div>
          </div>

          <SurfaceCard className="p-6 space-y-5">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              Malicious Android Application (.apk) Analyzer
            </h2>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setApkDragOver(true);
              }}
              onDragLeave={() => setApkDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setApkDragOver(false);
                const dropped = e.dataTransfer.files?.[0] ?? null;
                handleSelectApk(dropped);
              }}
              onClick={() => fileInputRef.current?.click()}
              className={`cursor-pointer rounded-xl border-2 border-dashed p-8 text-center transition-colors ${
                apkDragOver
                  ? 'border-sky-500 bg-sky-500/10'
                  : 'border-slate-300 dark:border-slate-700 hover:border-sky-500/60 bg-slate-50/50 dark:bg-slate-900/40'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".apk"
                className="hidden"
                onChange={(e) => handleSelectApk(e.target.files?.[0] ?? null)}
              />
              <Upload className="w-8 h-8 mx-auto text-sky-500 mb-3" />
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                Drop an Android <code className="font-mono">.apk</code> file here, or click to browse
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Static inspection only · Never executes code · Max 150 MB
              </p>
            </div>

            {apkError && (
              <div className="p-3 rounded-lg border border-rose-500/30 bg-rose-500/10 text-sm text-rose-700 dark:text-rose-300">
                {apkError}
              </div>
            )}

            {apkFile && (
              <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60">
                <div className="flex items-center gap-3 min-w-0">
                  <FileCode2 className="w-5 h-5 text-sky-500 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                      {apkFile.name}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {(apkFile.size / 1024).toFixed(1)} KB · {apkFile.type || 'application/vnd.android.package-archive'}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleSelectApk(null)}
                    className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    Remove
                  </button>
                  <button
                    type="button"
                    onClick={handleAnalyzeApk}
                    disabled={apkLoading}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 disabled:opacity-60 text-white text-sm font-medium"
                  >
                    {apkLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                    <span>{apkLoading ? 'Inspecting...' : 'Analyze APK'}</span>
                  </button>
                </div>
              </div>
            )}
          </SurfaceCard>

          {apkResult && <AnalysisResultPanel result={apkResult} />}
        </div>
      )}
    </div>
  );
};

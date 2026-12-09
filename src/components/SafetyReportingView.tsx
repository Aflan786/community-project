import React, { useState } from 'react';
import {
  AlertTriangle,
  ExternalLink,
  KeyRound,
  Lock,
  PhoneCall,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { SurfaceCard } from './ui/Primitives';

const INCIDENT_PLAYBOOKS = [
  {
    id: 'suspicious_msg',
    title: 'Received a Suspicious Message or Call',
    steps: [
      'Do not reply, call back numbers inside the SMS, or click embedded shortened links.',
      'Capture a screenshot of the sender header, phone number, and message body for evidence.',
      'Verify any bank, courier, or government claim independently using the official app or website you type yourself.',
      'Block the sender and report spam via your phone carrier or messaging platform.',
    ],
  },
  {
    id: 'clicked_link',
    title: 'Accidentally Clicked a Suspicious Link',
    steps: [
      'Close the browser tab immediately—do not enter any username, password, card number, or OTP.',
      'If a file (.apk or .exe) downloaded automatically, delete it without opening or installing it.',
      'Run a device security scan (e.g., Google Play Protect on Android) and clear browser site data/cookies.',
      'Monitor your email and bank alerts closely over the next several days.',
    ],
  },
  {
    id: 'lost_money',
    title: 'Lost Money in a Cyber Scam or Digital Arrest',
    steps: [
      'Call India’s National Cybercrime Helpline 1930 immediately—reporting within the first hour maximizes the chance of freezing transferred funds.',
      'Contact your bank’s 24x7 fraud helpline right away to freeze debit/credit cards, UPI, and netbanking.',
      'File a detailed financial fraud complaint on the official National Cyber Crime Reporting Portal (https://cybercrime.gov.in/) with transaction IDs, UTR numbers, and screenshots.',
      'Never pay any secondary "recovery agent" who promises to retrieve lost funds for a fee.',
    ],
  },
  {
    id: 'compromised_account',
    title: 'Account or Device Compromised',
    steps: [
      'From a clean, trusted device, change the compromised account password and any other accounts sharing that password.',
      'Use "Sign out of all devices / active sessions" inside Google, banking, and social media security settings.',
      'Enable app-based Two-Factor Authentication (2FA) or passkeys and review forwarding rules in your email.',
      'On Android, check Settings → Apps and Accessibility Services for unfamiliar apps or remote-access tools (AnyDesk/QuickSupport) and uninstall them.',
    ],
  },
];

export const SafetyReportingView: React.FC = () => {
  const [selectedPlaybook, setSelectedPlaybook] = useState(INCIDENT_PLAYBOOKS[0].id);
  const activePlaybook =
    INCIDENT_PLAYBOOKS.find((p) => p.id === selectedPlaybook) ?? INCIDENT_PLAYBOOKS[0];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Safety & Cybercrime Reporting Centre
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Immediate incident response checklists, account hardening practices, and official India cybercrime reporting resources.
        </p>
      </div>

      {/* Official India Reporting Channels */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <SurfaceCard className="p-5 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-lg bg-rose-500/10 text-rose-500 flex items-center justify-center">
              <PhoneCall className="w-5 h-5" />
            </div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Cybercrime Helpline: 1930
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Call <strong>1930</strong> immediately for financial cyber fraud, unauthorized UPI/card debits, or Digital Arrest extortion to trigger rapid fund-hold requests.
            </p>
          </div>
          <a
            href="tel:1930"
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-sm font-medium transition-colors"
          >
            <PhoneCall className="w-4 h-4" />
            <span>Dial 1930 (India)</span>
          </a>
        </SurfaceCard>

        <SurfaceCard className="p-5 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-lg bg-sky-500/10 text-sky-500 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              National Cyber Crime Portal
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Official Ministry of Home Affairs portal to lodge complaints for phishing, online financial fraud, impersonation, and cybercrime.
            </p>
          </div>
          <a
            href="https://cybercrime.gov.in/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-sm font-medium transition-colors"
          >
            <span>Open cybercrime.gov.in</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        </SurfaceCard>

        <SurfaceCard className="p-5 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-lg bg-cyan-500/10 text-cyan-500 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              CERT-In Official Advisories
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Indian Computer Emergency Response Team portal for vulnerability advisories, malware alerts, and official incident reporting instructions.
            </p>
          </div>
          <a
            href="https://www.cert-in.org.in/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm font-medium transition-colors"
          >
            <span>Visit cert-in.org.in</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        </SurfaceCard>
      </div>

      <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-900/60 text-xs text-slate-600 dark:text-slate-400">
        <strong>Notice:</strong> CyberShield AI provides educational guidance and direct links to official government portals above. It does not submit official police or government cybercrime complaints on your behalf.
      </div>

      {/* Incident Response Playbooks */}
      <SurfaceCard className="p-6 space-y-5">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            Step-by-Step Incident Response Playbooks
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Select the situation that matches what happened to view immediate protective steps.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {INCIDENT_PLAYBOOKS.map((pb) => (
            <button
              key={pb.id}
              type="button"
              onClick={() => setSelectedPlaybook(pb.id)}
              className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
                selectedPlaybook === pb.id
                  ? 'bg-sky-600 text-white'
                  : 'border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-slate-700 dark:text-slate-300 hover:border-sky-500/40'
              }`}
            >
              {pb.title}
            </button>
          ))}
        </div>

        <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 space-y-3">
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            {activePlaybook.title}
          </h3>
          <ol className="space-y-2.5">
            {activePlaybook.steps.map((step, i) => (
              <li key={i} className="flex items-start gap-3 text-sm text-slate-700 dark:text-slate-300">
                <span className="w-6 h-6 rounded-full bg-sky-600/15 text-sky-600 dark:text-sky-400 font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                  {i + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>
      </SurfaceCard>

      {/* Core Digital Hygiene Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <SurfaceCard className="p-5 space-y-2.5">
          <div className="flex items-center gap-2 text-sky-600 dark:text-sky-400">
            <KeyRound className="w-5 h-5" />
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Password Safety
            </h3>
          </div>
          <ul className="space-y-1.5 text-sm text-slate-600 dark:text-slate-400 list-disc pl-4">
            <li>Use unique 12–16+ character passphrases for every important account.</li>
            <li>Use a reputable password manager so it catches lookalike phishing domains.</li>
            <li>Never share your primary email password—it controls password resets everywhere else.</li>
          </ul>
        </SurfaceCard>

        <SurfaceCard className="p-5 space-y-2.5">
          <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
            <Lock className="w-5 h-5" />
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              2FA & OTP Protection
            </h3>
          </div>
          <ul className="space-y-1.5 text-sm text-slate-600 dark:text-slate-400 list-disc pl-4">
            <li>Prefer passkeys or authenticator apps over SMS codes where available.</li>
            <li>Never read out an OTP to any caller claiming to be from a bank, courier, or police.</li>
            <li>Never enter your UPI PIN to "receive" money—PIN is solely for debiting funds.</li>
          </ul>
        </SurfaceCard>

        <SurfaceCard className="p-5 space-y-2.5">
          <div className="flex items-center gap-2 text-cyan-600 dark:text-cyan-400">
            <Smartphone className="w-5 h-5" />
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Safe Internet & App Habits
            </h3>
          </div>
          <ul className="space-y-1.5 text-sm text-slate-600 dark:text-slate-400 list-disc pl-4">
            <li>Keep Google Play Protect enabled and unknown-source APK installs turned off.</li>
            <li>Never install remote screen-sharing apps for customer support callers.</li>
            <li>Keep OS, browser, and banking apps updated with security patches.</li>
          </ul>
        </SurfaceCard>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Gamepad2,
  Link2,
  MailWarning,
  PhoneOff,
  Shield,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import type { AnalyzerTab, NavSection } from '../types/cyber';

interface LandingPageProps {
  onNavigate: (section: NavSection, options?: { analyzerTab?: AnalyzerTab; moduleId?: string }) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onNavigate }) => {
  const [heroImgError, setHeroImgError] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#070B14] text-slate-900 dark:text-slate-100">
      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800/80 bg-slate-50/90 dark:bg-[#070B14]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-8">
          <a
            href="#landing"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('landing');
            }}
            className="text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0"
          >
            CyberShield AI
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300">
            <button
              type="button"
              onClick={() => onNavigate('analyzer')}
              className="hover:text-sky-500 transition-colors whitespace-nowrap shrink-0"
            >
              Threat Analyzer
            </button>
            <button
              type="button"
              onClick={() => onNavigate('teaching')}
              className="hover:text-sky-500 transition-colors whitespace-nowrap shrink-0"
            >
              Teaching Centre
            </button>
            <button
              type="button"
              onClick={() => onNavigate('simulator')}
              className="hover:text-sky-500 transition-colors whitespace-nowrap shrink-0"
            >
              Scam Simulator
            </button>
            <button
              type="button"
              onClick={() => onNavigate('safety')}
              className="hover:text-sky-500 transition-colors whitespace-nowrap shrink-0"
            >
              Safety Centre
            </button>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              Get Started
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-12 lg:py-16 space-y-16">
        {/* Hero Split */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <div className="text-xs font-medium text-sky-600 dark:text-sky-400">
              Cybersecurity Education & Threat Awareness Platform
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-900 dark:text-white text-balance leading-[1.12]">
              Cyber Security Awareness Platform for Phishing, Digital Arrest Scams, and Malicious Applications
            </h1>

            <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
              Learn how modern online scams operate, practice spotting deception inside harmless interactive simulations, test your knowledge, and inspect suspicious links, messages, call transcripts, and Android APK packages.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('dashboard')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-sm font-semibold transition-colors"
              >
                <span>Get Started</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('analyzer', { analyzerTab: 'url' })}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800/70 text-sm font-medium transition-colors"
              >
                <span>Launch Threat Analyzer</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[300px] lg:min-h-[400px] rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-slate-900">
              {!heroImgError ? (
                <img
                  src="/src/assets/images/hero_cyber_shield_1796802971812.jpg"
                  alt="CyberShield AI layered digital defense shield visualization"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgError(true)}
                  className="w-full h-full lg:h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#070B14] via-sky-950/60 to-[#070B14] p-8 text-center">
                  <Shield className="w-16 h-16 text-sky-400 mb-3" />
                  <p className="text-sm font-medium text-slate-300">
                    CyberShield AI Threat Defense Architecture
                  </p>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#070B14]/80 via-transparent to-transparent pointer-events-none" />
              <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-200">
                <span>4 Threat Analyzers · 3 Learning Modules · 7 Scam Simulations · 35+ Quiz Questions</span>
              </div>
            </div>
          </div>
        </section>

        {/* Full-Width 4-Column Detection Strip */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            type="button"
            onClick={() => onNavigate('analyzer', { analyzerTab: 'url' })}
            className="text-left p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] hover:border-sky-500/50 transition-colors space-y-2"
          >
            <Link2 className="w-5 h-5 text-sky-500" />
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Malicious Link Detector
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Inspects URLs for lookalike subdomains, Punycode, IP hosts, and risky TLDs.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('analyzer', { analyzerTab: 'message' })}
            className="text-left p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] hover:border-sky-500/50 transition-colors space-y-2"
          >
            <MailWarning className="w-5 h-5 text-cyan-500" />
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Phishing Email & SMS
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Flags urgency pressure, KYC threats, fake rewards, and OTP requests.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('analyzer', { analyzerTab: 'digital-arrest' })}
            className="text-left p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] hover:border-sky-500/50 transition-colors space-y-2"
          >
            <PhoneOff className="w-5 h-5 text-amber-500" />
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Digital Arrest Detector
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Identifies police/CBI/TRAI impersonation, video isolation, and escrow demands.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('analyzer', { analyzerTab: 'apk' })}
            className="text-left p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] hover:border-sky-500/50 transition-colors space-y-2"
          >
            <Smartphone className="w-5 h-5 text-violet-400" />
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Android APK Inspector
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Static non-executing archive check with MobSF/Flask backend readiness.
            </p>
          </button>
        </section>

        {/* Core Learning & Practice Modules */}
        <section className="space-y-6">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Structured Cybersecurity Education & Hands-On Practice
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
              Combine guided theory with realistic simulations, timed assessments, and India-specific reporting resources.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <BookOpen className="w-6 h-6 text-sky-500" />
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                  Teaching Centre
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  12 structured lessons across Phishing Attacks, Digital Arrest Scams, and Malicious Applications with interactive knowledge checks.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('teaching')}
                className="self-start text-sm font-medium text-sky-600 dark:text-sky-400 hover:underline inline-flex items-center gap-1"
              >
                <span>Explore Lessons</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <Gamepad2 className="w-6 h-6 text-cyan-500" />
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                  Interactive Scam Simulator
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Respond to 7 harmless fictional scam scenarios including bank KYC SMS, courier lures, video-call arrest threats, and fake support.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('simulator')}
                className="self-start text-sm font-medium text-sky-600 dark:text-sky-400 hover:underline inline-flex items-center gap-1"
              >
                <span>Start Simulation</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <ShieldCheck className="w-6 h-6 text-emerald-500" />
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                  Safety & Reporting Centre
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Clear post-incident playbooks and verified links to India’s National Cyber Crime Reporting Portal, Helpline 1930, and CERT-In.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('safety')}
                className="self-start text-sm font-medium text-sky-600 dark:text-sky-400 hover:underline inline-flex items-center gap-1"
              >
                <span>View Safety Guides</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 dark:border-slate-800/80 py-8">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <div>
            CyberShield AI · Cyber Security Awareness Platform for Phishing, Digital Arrest Scams, and Malicious Applications
          </div>
          <div className="flex items-center gap-4">
            <button type="button" onClick={() => onNavigate('dashboard')} className="hover:text-sky-500">
              Dashboard
            </button>
            <button type="button" onClick={() => onNavigate('safety')} className="hover:text-sky-500">
              Report Cybercrime (1930)
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};

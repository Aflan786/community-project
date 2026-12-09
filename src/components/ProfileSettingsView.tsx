import React, { useState } from 'react';
import {
  CheckCircle2,
  LogIn,
  LogOut,
  RotateCcw,
  Server,
  Shield,
  Trophy,
  UserPlus,
} from 'lucide-react';
import { getBackendStatusInfo, loginUserApi, registerUserApi } from '../services/api';
import type { AchievementBadge, UserProfile } from '../types/cyber';
import { SurfaceCard } from './ui/Primitives';

interface ProfileSettingsViewProps {
  profile: UserProfile;
  metrics: {
    completedLessons: number;
    totalLessonsCount: number;
    quizAverage: number;
    simulatorScore: number;
    totalScans: number;
  };
  achievements: AchievementBadge[];
  onUpdateProfile: (partial: Partial<UserProfile>) => void;
  onToggleTheme: () => void;
  onResetDemoProgress: () => void;
  onRestoreSampleData: () => void;
}

export const ProfileSettingsView: React.FC<ProfileSettingsViewProps> = ({
  profile,
  metrics,
  achievements,
  onUpdateProfile,
  onToggleTheme,
  onResetDemoProgress,
  onRestoreSampleData,
}) => {
  const [nameInput, setNameInput] = useState(profile.name);
  const [emailInput, setEmailInput] = useState(profile.email);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authMessage, setAuthMessage] = useState<string | null>(null);

  const [confirmReset, setConfirmReset] = useState(false);

  const backendInfo = getBackendStatusInfo();

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameInput.trim() || !emailInput.trim()) return;
    onUpdateProfile({
      name: nameInput.trim(),
      email: emailInput.trim(),
    });
    setSavedMsg('Profile updated in local browser storage.');
    setTimeout(() => setSavedMsg(null), 2600);
  };

  const handleDemoAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authEmail.trim() || authPassword.length < 4) {
      setAuthMessage('Enter a valid email and at least 4 characters (demo validation).');
      return;
    }

    if (authMode === 'register') {
      await registerUserApi({
        name: authName.trim() || 'Demo Learner',
        email: authEmail.trim(),
        password: authPassword,
      });
      onUpdateProfile({
        name: authName.trim() || 'Demo Learner',
        email: authEmail.trim(),
        isDemoAuthenticated: true,
      });
      setNameInput(authName.trim() || 'Demo Learner');
      setEmailInput(authEmail.trim());
      setAuthMessage('Demo registration saved locally (non-production demo authentication).');
    } else {
      await loginUserApi({ email: authEmail.trim(), password: authPassword });
      onUpdateProfile({
        email: authEmail.trim(),
        isDemoAuthenticated: true,
      });
      setEmailInput(authEmail.trim());
      setAuthMessage('Signed in to Demo Mode (non-production local authentication).');
    }
    setAuthPassword('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Profile & Settings
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Manage your learner profile, notification preferences, appearance, and demo persistence data.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Profile + Demo Auth */}
        <div className="lg:col-span-7 space-y-6">
          <SurfaceCard className="p-6 space-y-5">
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  Learner Profile
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {profile.isDemoAuthenticated
                    ? 'Active Demo Session · Non-Production Local Storage'
                    : 'Signed out of demo profile'}
                </p>
              </div>
              {profile.isDemoAuthenticated && (
                <button
                  type="button"
                  onClick={() => onUpdateProfile({ isDemoAuthenticated: false })}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Demo Sign Out</span>
                </button>
              )}
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-600 dark:text-slate-400">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-600 dark:text-slate-400">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between gap-3">
                {savedMsg ? (
                  <span className="inline-flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{savedMsg}</span>
                  </span>
                ) : (
                  <span />
                )}
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-sm font-medium transition-colors"
                >
                  Save Profile
                </button>
              </div>
            </form>
          </SurfaceCard>

          {/* Demo Authentication Switcher (Non-Production) */}
          <SurfaceCard className="p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  Demo Authentication (Non-Production)
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Simulates login/registration locally until Flask JWT/session endpoints are connected.
                </p>
              </div>
              <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setAuthMode('login')}
                  className={`px-3 py-1 rounded-md text-xs font-medium ${
                    authMode === 'login' ? 'bg-sky-600 text-white' : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Demo Login
                </button>
                <button
                  type="button"
                  onClick={() => setAuthMode('register')}
                  className={`px-3 py-1 rounded-md text-xs font-medium ${
                    authMode === 'register' ? 'bg-sky-600 text-white' : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Demo Register
                </button>
              </div>
            </div>

            <form onSubmit={handleDemoAuth} className="space-y-3">
              {authMode === 'register' && (
                <input
                  type="text"
                  value={authName}
                  onChange={(e) => setAuthName(e.target.value)}
                  placeholder="Full name"
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
                />
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="email"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  placeholder="Demo email (e.g. learner@college.edu)"
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
                />
                <input
                  type="password"
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  placeholder="Demo passphrase (never use a real password)"
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
                />
              </div>
              {authMessage && (
                <p className="text-xs text-sky-600 dark:text-sky-400">{authMessage}</p>
              )}
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-medium"
              >
                {authMode === 'register' ? (
                  <UserPlus className="w-4 h-4" />
                ) : (
                  <LogIn className="w-4 h-4" />
                )}
                <span>{authMode === 'register' ? 'Create Demo Account' : 'Sign In (Demo Mode)'}</span>
              </button>
            </form>
          </SurfaceCard>

          {/* Preferences & Theme */}
          <SurfaceCard className="p-6 space-y-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Preferences & Appearance
            </h2>
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              <div className="py-3 flex items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                    Interface Theme
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Current: {profile.preferences.theme === 'dark' ? 'Dark Navy' : 'Clean Light'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onToggleTheme}
                  className="px-3.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Switch to {profile.preferences.theme === 'dark' ? 'Light' : 'Dark'}
                </button>
              </div>

              {(
                [
                  {
                    key: 'highRiskWarnings',
                    label: 'High-Risk Threat Advisories',
                    desc: 'Show prominent safety advisories on high and critical detections',
                  },
                  {
                    key: 'emailAlerts',
                    label: 'Alert Notifications',
                    desc: 'In-app reminders for curriculum lessons and safety updates',
                  },
                  {
                    key: 'weeklyDigest',
                    label: 'Weekly Progress Summary',
                    desc: 'Highlight weekly quiz and simulator milestones',
                  },
                ] as const
              ).map((pref) => (
                <div key={pref.key} className="py-3 flex items-center justify-between gap-4">
                  <div>
                    <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                      {pref.label}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">{pref.desc}</div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={profile.preferences[pref.key]}
                    onClick={() =>
                      onUpdateProfile({
                        preferences: {
                          ...profile.preferences,
                          [pref.key]: !profile.preferences[pref.key],
                        },
                      })
                    }
                    className={`w-11 h-6 rounded-full transition-colors relative shrink-0 ${
                      profile.preferences[pref.key] ? 'bg-sky-600' : 'bg-slate-300 dark:bg-slate-700'
                    }`}
                  >
                    <span
                      className={`block w-4 h-4 rounded-full bg-white transition-transform ${
                        profile.preferences[pref.key] ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              ))}
            </div>
          </SurfaceCard>
        </div>

        {/* Right Column: Stats, Badges, Backend & Reset */}
        <div className="lg:col-span-5 space-y-6">
          <SurfaceCard className="p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <Shield className="w-5 h-5 text-sky-500" />
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Learning Summary
              </h2>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                <div className="text-xs text-slate-500">Lessons Done</div>
                <div className="font-mono font-bold tabular-nums mt-0.5">
                  {metrics.completedLessons}/{metrics.totalLessonsCount}
                </div>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                <div className="text-xs text-slate-500">Quiz Average</div>
                <div className="font-mono font-bold tabular-nums mt-0.5">{metrics.quizAverage}%</div>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                <div className="text-xs text-slate-500">Simulator Pts</div>
                <div className="font-mono font-bold tabular-nums mt-0.5">{metrics.simulatorScore}</div>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                <div className="text-xs text-slate-500">Scans Logged</div>
                <div className="font-mono font-bold tabular-nums mt-0.5">{metrics.totalScans}</div>
              </div>
            </div>

            <div className="pt-2 space-y-2">
              <div className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                Earned Badges
              </div>
              <div className="flex flex-wrap gap-2">
                {achievements.filter((a) => a.unlocked).length === 0 ? (
                  <span className="text-xs text-slate-500">No badges unlocked yet.</span>
                ) : (
                  achievements
                    .filter((a) => a.unlocked)
                    .map((b) => (
                      <span
                        key={b.id}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-sky-500/30 bg-sky-500/10 text-xs font-medium text-sky-700 dark:text-sky-300"
                      >
                        <Trophy className="w-3.5 h-3.5" />
                        <span>{b.title}</span>
                      </span>
                    ))
                )}
              </div>
            </div>
          </SurfaceCard>

          <SurfaceCard className="p-6 space-y-3">
            <div className="flex items-center gap-2.5">
              <Server className="w-5 h-5 text-cyan-500" />
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Flask API Integration Status
              </h2>
            </div>
            <div className="text-xs space-y-1.5 text-slate-600 dark:text-slate-400">
              <div>
                Endpoint Base: <code className="font-mono">{backendInfo.baseUrl}</code>
              </div>
              <div>
                Configured Variable: <code className="font-mono">{backendInfo.envVarName}</code>
              </div>
              <p className="pt-1 leading-relaxed">
                All threat analyzers, quiz attempts, and scan history route through <code className="font-mono">src/services/api.ts</code> and fall back cleanly to Local Heuristic Demo Mode when offline.
              </p>
            </div>
          </SurfaceCard>

          <SurfaceCard className="p-6 space-y-3">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Demo Data Controls
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Clear all locally stored lessons, quiz attempts, simulator scores, and scan records, or restore the sample demonstration dataset.
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-rose-500/40 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 text-xs font-medium"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Demo Progress</span>
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onResetDemoProgress();
                      setConfirmReset(false);
                    }}
                    className="px-3.5 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-medium"
                  >
                    Confirm Clear All
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium"
                  >
                    Cancel
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={onRestoreSampleData}
                className="px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-medium"
              >
                Restore Sample Demo Data
              </button>
            </div>
          </SurfaceCard>
        </div>
      </div>
    </div>
  );
};

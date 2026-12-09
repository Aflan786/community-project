import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  Bell,
  BookOpen,
  ClipboardCheck,
  Gamepad2,
  History,
  LayoutDashboard,
  LifeBuoy,
  Menu,
  Moon,
  Search,
  Settings,
  Shield,
  ShieldAlert,
  Sun,
  User,
  X,
} from 'lucide-react';
import { LEARNING_MODULES, SIMULATOR_SCENARIOS } from '../data/educationalData';
import type { AnalyzerTab, NavSection, NotificationItem, ThreatAnalysisResult } from '../types/cyber';

interface AppShellProps {
  activeSection: NavSection;
  theme: 'dark' | 'light';
  userName: string;
  notifications: NotificationItem[];
  scanHistory: ThreatAnalysisResult[];
  onNavigate: (
    section: NavSection,
    options?: { analyzerTab?: AnalyzerTab; moduleId?: string; lessonId?: string }
  ) => void;
  onToggleTheme: () => void;
  onMarkNotificationRead: (id: string) => void;
  onMarkAllNotificationsRead: () => void;
  children: React.ReactNode;
}

const NAV_ITEMS: { id: NavSection; label: string; icon: React.ReactNode }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
  { id: 'analyzer', label: 'AI Threat Analyzer', icon: <ShieldAlert className="w-4 h-4" /> },
  { id: 'teaching', label: 'Teaching Centre', icon: <BookOpen className="w-4 h-4" /> },
  { id: 'simulator', label: 'Interactive Scam Simulator', icon: <Gamepad2 className="w-4 h-4" /> },
  { id: 'quiz', label: 'Cybersecurity Quiz', icon: <ClipboardCheck className="w-4 h-4" /> },
  { id: 'results', label: 'Results & Progress', icon: <BarChart3 className="w-4 h-4" /> },
  { id: 'safety', label: 'Safety & Reporting Centre', icon: <LifeBuoy className="w-4 h-4" /> },
  { id: 'history', label: 'Scan History', icon: <History className="w-4 h-4" /> },
  { id: 'profile', label: 'Profile & Settings', icon: <Settings className="w-4 h-4" /> },
];

export const AppShell: React.FC<AppShellProps> = ({
  activeSection,
  theme,
  userName,
  notifications,
  scanHistory,
  onNavigate,
  onToggleTheme,
  onMarkNotificationRead,
  onMarkAllNotificationsRead,
  children,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];

    const results: {
      id: string;
      kind: string;
      title: string;
      onSelect: () => void;
    }[] = [];

    for (const item of NAV_ITEMS) {
      if (item.label.toLowerCase().includes(q)) {
        results.push({
          id: `nav_${item.id}`,
          kind: 'Workspace',
          title: item.label,
          onSelect: () => onNavigate(item.id),
        });
      }
    }

    for (const mod of LEARNING_MODULES) {
      for (const lesson of mod.lessons) {
        if (
          lesson.title.toLowerCase().includes(q) ||
          lesson.summary.toLowerCase().includes(q)
        ) {
          results.push({
            id: lesson.id,
            kind: mod.title,
            title: lesson.title,
            onSelect: () =>
              onNavigate('teaching', { moduleId: mod.id, lessonId: lesson.id }),
          });
        }
      }
    }

    for (const sc of SIMULATOR_SCENARIOS) {
      if (sc.title.toLowerCase().includes(q) || sc.category.toLowerCase().includes(q)) {
        results.push({
          id: sc.id,
          kind: 'Scam Simulator',
          title: sc.title,
          onSelect: () => onNavigate('simulator'),
        });
      }
    }

    for (const scan of scanHistory.slice(0, 10)) {
      if (scan.targetPreview.toLowerCase().includes(q)) {
        results.push({
          id: scan.id,
          kind: 'Scan History',
          title: scan.targetPreview,
          onSelect: () => onNavigate('history'),
        });
      }
    }

    return results.slice(0, 8);
  }, [searchQuery, scanHistory, onNavigate]);

  const handleNavClick = (id: NavSection) => {
    onNavigate(id);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-[#070B14] text-slate-900 dark:text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 border-r border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#0A0F1C]">
        <div className="h-16 px-5 flex items-center border-b border-slate-200 dark:border-slate-800/80">
          <button
            type="button"
            onClick={() => onNavigate('landing')}
            className="flex items-center gap-2.5 text-left"
          >
            <div className="w-8 h-8 rounded-lg bg-sky-600 text-white flex items-center justify-center shrink-0">
              <Shield className="w-4 h-4" />
            </div>
            <span className="text-base font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
              CyberShield AI
            </span>
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto" aria-label="Primary Workspace">
          {NAV_ITEMS.map((item) => {
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors text-left ${
                  active
                    ? 'bg-sky-600 text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                <span className="shrink-0">{item.icon}</span>
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 dark:border-slate-800/80">
          <button
            type="button"
            onClick={() => onNavigate('landing')}
            className="w-full py-2 px-3 rounded-lg border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800/50 transition-colors"
          >
            Project Overview Page
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[82vw] bg-white dark:bg-[#0A0F1C] border-r border-slate-200 dark:border-slate-800 flex flex-col h-full">
            <div className="h-16 px-4 flex items-center justify-between border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-sky-600 text-white flex items-center justify-center">
                  <Shield className="w-4 h-4" />
                </div>
                <span className="font-bold text-base">CyberShield AI</span>
              </div>
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
              {NAV_ITEMS.map((item) => {
                const active = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-left ${
                      active
                        ? 'bg-sky-600 text-white'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-16 px-4 sm:px-6 border-b border-slate-200 dark:border-slate-800/80 bg-white/90 dark:bg-[#070B14]/90 backdrop-blur-md flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Global Search */}
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search lessons, scams, or scan records..."
                className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/80 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500"
              />

              {searchFocused && searchQuery.trim().length > 0 && (
                <div className="absolute left-0 right-0 mt-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] shadow-xl overflow-hidden z-40">
                  {searchResults.length === 0 ? (
                    <div className="p-4 text-xs text-slate-500 dark:text-slate-400">
                      No matching lessons, scenarios, or scans found.
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-200 dark:divide-slate-800 max-h-80 overflow-y-auto">
                      {searchResults.map((res) => (
                        <button
                          key={res.id}
                          type="button"
                          onMouseDown={() => {
                            res.onSelect();
                            setSearchQuery('');
                            setSearchFocused(false);
                          }}
                          className="w-full px-4 py-2.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
                        >
                          <div className="text-xs text-sky-600 dark:text-sky-400">{res.kind}</div>
                          <div className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                            {res.title}
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                aria-label="Notifications"
                onClick={() => setNotifOpen((o) => !o)}
                className="relative p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-sky-600 text-white text-[10px] font-mono font-bold flex items-center justify-center tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 max-w-[90vw] rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] shadow-xl z-40 overflow-hidden">
                  <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      Notifications
                    </span>
                    <button
                      type="button"
                      onClick={onMarkAllNotificationsRead}
                      className="text-xs text-sky-600 dark:text-sky-400 hover:underline"
                    >
                      Mark all read
                    </button>
                  </div>
                  <div className="divide-y divide-slate-200 dark:divide-slate-800 max-h-72 overflow-y-auto">
                    {notifications.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => {
                          onMarkNotificationRead(n.id);
                          if (n.targetSection) onNavigate(n.targetSection);
                          setNotifOpen(false);
                        }}
                        className={`w-full text-left p-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors ${
                          n.read ? 'opacity-70' : ''
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-slate-900 dark:text-slate-100">
                            {n.title}
                          </span>
                          <span className="text-slate-400 shrink-0">{n.timestamp}</span>
                        </div>
                        <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                          {n.detail}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Theme Toggle */}
            <button
              type="button"
              aria-label="Toggle color theme"
              onClick={onToggleTheme}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* User Profile */}
            <button
              type="button"
              onClick={() => onNavigate('profile')}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-medium text-slate-800 dark:text-slate-200 transition-colors max-w-[160px]"
            >
              <User className="w-4 h-4 text-sky-500 shrink-0" />
              <span className="truncate">{userName}</span>
            </button>
          </div>
        </header>

        {/* Active Page Container */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

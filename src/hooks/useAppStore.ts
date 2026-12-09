import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  INITIAL_DEMO_SCANS,
  LEARNING_MODULES,
  SIMULATOR_SCENARIOS,
} from '../data/educationalData';
import type {
  AchievementBadge,
  AnalyzerTab,
  NavSection,
  NotificationItem,
  QuizAttempt,
  SimulatorAttempt,
  ThreatAnalysisResult,
  UserProfile,
} from '../types/cyber';

const STORAGE_KEY = 'cybershield_ai_demo_state_v1';

interface PersistedState {
  completedLessonIds: string[];
  knowledgeCheckPassedIds: string[];
  simulatorAttempts: SimulatorAttempt[];
  quizAttempts: QuizAttempt[];
  scanHistory: ThreatAnalysisResult[];
  profile: UserProfile;
  notifications: NotificationItem[];
  streakDays: number;
}

const DEFAULT_PERSISTED_STATE: PersistedState = {
  completedLessonIds: ['phish_1', 'da_1'],
  knowledgeCheckPassedIds: ['phish_1'],
  simulatorAttempts: [
    {
      scenarioId: 'sim_kyc_sms',
      choiceId: 'c2',
      isSafest: true,
      pointsEarned: 20,
      completedAt: new Date(Date.now() - 1000 * 60 * 60 * 18).toISOString(),
    },
  ],
  quizAttempts: [
    {
      id: 'demo_quiz_1',
      category: 'All Categories',
      difficulty: 'Mixed',
      totalQuestions: 10,
      correctCount: 8,
      scorePercent: 80,
      durationSeconds: 185,
      completedAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
      answers: [],
    },
  ],
  scanHistory: INITIAL_DEMO_SCANS,
  profile: {
    name: 'Aarav Sharma',
    email: 'aarav.sharma@student.edu.in',
    role: 'Cybersecurity Learner (Demo Profile)',
    isDemoAuthenticated: true,
    preferences: {
      emailAlerts: true,
      weeklyDigest: true,
      highRiskWarnings: true,
      theme: 'dark',
    },
  },
  notifications: [
    {
      id: 'notif_1',
      title: 'Digital Arrest Scam Advisory',
      detail: 'Remember: Real police and RBI officials never conduct video-call arrests or demand escrow transfers.',
      timestamp: 'Today',
      read: false,
      targetSection: 'teaching',
    },
    {
      id: 'notif_2',
      title: 'MobSF Backend Not Configured',
      detail: 'APK analyzer is running in static metadata inspection mode until a Flask/MobSF endpoint is connected.',
      timestamp: 'System',
      read: false,
      targetSection: 'analyzer',
    },
    {
      id: 'notif_3',
      title: 'Sample Quiz Completed (80%)',
      detail: 'Demo baseline recorded. Take a fresh 10-question assessment to update your score.',
      timestamp: 'Yesterday',
      read: true,
      targetSection: 'quiz',
    },
  ],
  streakDays: 4,
};

function loadState(): PersistedState {
  if (typeof window === 'undefined') return DEFAULT_PERSISTED_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PERSISTED_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      ...DEFAULT_PERSISTED_STATE,
      ...parsed,
      profile: {
        ...DEFAULT_PERSISTED_STATE.profile,
        ...(parsed.profile ?? {}),
        preferences: {
          ...DEFAULT_PERSISTED_STATE.profile.preferences,
          ...(parsed.profile?.preferences ?? {}),
        },
      },
    };
  } catch {
    return DEFAULT_PERSISTED_STATE;
  }
}

const VALID_SECTIONS: NavSection[] = [
  'landing',
  'dashboard',
  'analyzer',
  'teaching',
  'simulator',
  'quiz',
  'results',
  'safety',
  'history',
  'profile',
];

function getInitialSection(): NavSection {
  if (typeof window === 'undefined') return 'landing';
  const hash = window.location.hash.replace('#', '') as NavSection;
  return VALID_SECTIONS.includes(hash) ? hash : 'landing';
}

export function useAppStore() {
  const [state, setState] = useState<PersistedState>(loadState);
  const [activeSection, setActiveSectionState] = useState<NavSection>(getInitialSection);
  const [activeAnalyzerTab, setActiveAnalyzerTab] = useState<AnalyzerTab>('overview');
  const [selectedModuleId, setSelectedModuleId] = useState<string>('phishing');
  const [selectedLessonId, setSelectedLessonId] = useState<string>('phish_1');

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    const isDark = state.profile.preferences.theme === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
  }, [state.profile.preferences.theme]);

  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.replace('#', '') as NavSection;
      if (VALID_SECTIONS.includes(hash)) {
        setActiveSectionState(hash);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((section: NavSection, options?: { analyzerTab?: AnalyzerTab; moduleId?: string; lessonId?: string }) => {
    setActiveSectionState(section);
    if (options?.analyzerTab) setActiveAnalyzerTab(options.analyzerTab);
    if (options?.moduleId) setSelectedModuleId(options.moduleId);
    if (options?.lessonId) setSelectedLessonId(options.lessonId);
    if (typeof window !== 'undefined') {
      window.location.hash = section;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        preferences: {
          ...prev.profile.preferences,
          theme: prev.profile.preferences.theme === 'dark' ? 'light' : 'dark',
        },
      },
    }));
  }, []);

  const addScanResult = useCallback((result: ThreatAnalysisResult) => {
    setState((prev) => ({
      ...prev,
      scanHistory: [result, ...prev.scanHistory].slice(0, 60),
    }));
  }, []);

  const removeScanRecord = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      scanHistory: prev.scanHistory.filter((item) => item.id !== id),
    }));
  }, []);

  const clearScanHistory = useCallback(() => {
    setState((prev) => ({
      ...prev,
      scanHistory: [],
    }));
  }, []);

  const toggleLessonComplete = useCallback((lessonId: string, completed?: boolean) => {
    setState((prev) => {
      const exists = prev.completedLessonIds.includes(lessonId);
      const shouldComplete = completed ?? !exists;
      const next = shouldComplete
        ? Array.from(new Set([...prev.completedLessonIds, lessonId]))
        : prev.completedLessonIds.filter((id) => id !== lessonId);
      return { ...prev, completedLessonIds: next };
    });
  }, []);

  const recordKnowledgeCheck = useCallback((lessonId: string, passed: boolean) => {
    if (!passed) return;
    setState((prev) => ({
      ...prev,
      knowledgeCheckPassedIds: Array.from(new Set([...prev.knowledgeCheckPassedIds, lessonId])),
    }));
  }, []);

  const recordSimulatorAttempt = useCallback((attempt: SimulatorAttempt) => {
    setState((prev) => {
      const filtered = prev.simulatorAttempts.filter((a) => a.scenarioId !== attempt.scenarioId);
      return {
        ...prev,
        simulatorAttempts: [attempt, ...filtered],
      };
    });
  }, []);

  const addQuizAttempt = useCallback((attempt: QuizAttempt) => {
    setState((prev) => ({
      ...prev,
      quizAttempts: [attempt, ...prev.quizAttempts].slice(0, 30),
    }));
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, []);

  const updateProfile = useCallback((partial: Partial<UserProfile>) => {
    setState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        ...partial,
        preferences: {
          ...prev.profile.preferences,
          ...(partial.preferences ?? {}),
        },
      },
    }));
  }, []);

  const resetDemoProgress = useCallback(() => {
    const cleanState: PersistedState = {
      ...DEFAULT_PERSISTED_STATE,
      completedLessonIds: [],
      knowledgeCheckPassedIds: [],
      simulatorAttempts: [],
      quizAttempts: [],
      scanHistory: [],
      streakDays: 1,
      profile: state.profile,
    };
    setState(cleanState);
  }, [state.profile]);

  const restoreSampleDemoData = useCallback(() => {
    setState((prev) => ({
      ...DEFAULT_PERSISTED_STATE,
      profile: {
        ...DEFAULT_PERSISTED_STATE.profile,
        preferences: prev.profile.preferences,
      },
    }));
  }, []);

  const totalLessonsCount = useMemo(
    () => LEARNING_MODULES.reduce((acc, m) => acc + m.lessons.length, 0),
    []
  );

  const metrics = useMemo(() => {
    const totalScans = state.scanHistory.length;
    const threatsDetected = state.scanHistory.filter(
      (s) => s.status === 'Completed' && (s.riskLevel === 'High' || s.riskLevel === 'Critical')
    ).length;
    const completedLessons = state.completedLessonIds.length;
    const learningCompletionPercent =
      totalLessonsCount > 0 ? Math.round((completedLessons / totalLessonsCount) * 100) : 0;

    const quizAverage =
      state.quizAttempts.length > 0
        ? Math.round(
            state.quizAttempts.reduce((acc, q) => acc + q.scorePercent, 0) /
              state.quizAttempts.length
          )
        : 0;
    const bestQuizScore =
      state.quizAttempts.length > 0
        ? Math.max(...state.quizAttempts.map((q) => q.scorePercent))
        : 0;

    const simulatorScore = state.simulatorAttempts.reduce((acc, s) => acc + s.pointsEarned, 0);
    const maxSimulatorScore = SIMULATOR_SCENARIOS.reduce(
      (acc, sc) => acc + Math.max(...sc.choices.map((c) => c.points)),
      0
    );

    const completedModulesCount = LEARNING_MODULES.filter((mod) =>
      mod.lessons.every((l) => state.completedLessonIds.includes(l.id))
    ).length;

    return {
      totalScans,
      threatsDetected,
      completedLessons,
      totalLessonsCount,
      completedModulesCount,
      learningCompletionPercent,
      quizAverage,
      bestQuizScore,
      simulatorScore,
      maxSimulatorScore,
      simulatorsCompleted: state.simulatorAttempts.length,
    };
  }, [state, totalLessonsCount]);

  const achievements = useMemo<AchievementBadge[]>(() => {
    const phishDone = LEARNING_MODULES[0].lessons.every((l) =>
      state.completedLessonIds.includes(l.id)
    );
    const daDone = LEARNING_MODULES[1].lessons.every((l) =>
      state.completedLessonIds.includes(l.id)
    );
    const malDone = LEARNING_MODULES[2].lessons.every((l) =>
      state.completedLessonIds.includes(l.id)
    );

    return [
      {
        id: 'ach_first_scan',
        title: 'First Threat Inspection',
        description: 'Run at least 1 real or demo scan in the AI Threat Analyzer.',
        criteria: '1+ scan completed',
        unlocked: state.scanHistory.some((s) => !s.isSampleData) || state.scanHistory.length >= 5,
      },
      {
        id: 'ach_phishing_module',
        title: 'Phishing Analyst',
        description: 'Complete all 4 lessons in the Phishing Attacks module.',
        criteria: 'Module 1 complete',
        unlocked: phishDone,
      },
      {
        id: 'ach_digital_arrest',
        title: 'Coercion Defender',
        description: 'Complete all 4 lessons in the Digital Arrest Scams module.',
        criteria: 'Module 2 complete',
        unlocked: daDone,
      },
      {
        id: 'ach_malware_guard',
        title: 'Android App Guardian',
        description: 'Complete all 4 lessons in the Malicious Applications module.',
        criteria: 'Module 3 complete',
        unlocked: malDone,
      },
      {
        id: 'ach_sim_master',
        title: 'Scam Simulation Responder',
        description: 'Complete at least 4 scenarios in the Interactive Scam Simulator.',
        criteria: '4+ scenarios solved',
        unlocked: state.simulatorAttempts.length >= 4,
      },
      {
        id: 'ach_quiz_ace',
        title: 'Cybersecurity Quiz Ace',
        description: 'Score 80% or higher on a Cybersecurity Assessment.',
        criteria: '80%+ quiz score',
        unlocked: state.quizAttempts.some((q) => q.scorePercent >= 80),
      },
    ];
  }, [state]);

  return {
    state,
    activeSection,
    activeAnalyzerTab,
    selectedModuleId,
    selectedLessonId,
    metrics,
    achievements,
    navigate,
    setActiveAnalyzerTab,
    setSelectedModuleId,
    setSelectedLessonId,
    toggleTheme,
    addScanResult,
    removeScanRecord,
    clearScanHistory,
    toggleLessonComplete,
    recordKnowledgeCheck,
    recordSimulatorAttempt,
    addQuizAttempt,
    markNotificationRead,
    markAllNotificationsRead,
    updateProfile,
    resetDemoProgress,
    restoreSampleDemoData,
  };
}

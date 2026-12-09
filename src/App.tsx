import { AppShell } from './components/AppShell';
import { DashboardView } from './components/DashboardView';
import { LandingPage } from './components/LandingPage';
import { ProfileSettingsView } from './components/ProfileSettingsView';
import { QuizView } from './components/QuizView';
import { ResultsProgressView } from './components/ResultsProgressView';
import { SafetyReportingView } from './components/SafetyReportingView';
import { ScamSimulatorView } from './components/ScamSimulatorView';
import { ScanHistoryView } from './components/ScanHistoryView';
import { TeachingCentreView } from './components/TeachingCentreView';
import { ThreatAnalyzerView } from './components/ThreatAnalyzerView';
import { useAppStore } from './hooks/useAppStore';

export default function App() {
  const {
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
  } = useAppStore();

  if (activeSection === 'landing') {
    return <LandingPage onNavigate={navigate} />;
  }

  return (
    <AppShell
      activeSection={activeSection}
      theme={state.profile.preferences.theme}
      userName={state.profile.name}
      notifications={state.notifications}
      scanHistory={state.scanHistory}
      onNavigate={navigate}
      onToggleTheme={toggleTheme}
      onMarkNotificationRead={markNotificationRead}
      onMarkAllNotificationsRead={markAllNotificationsRead}
    >
      {activeSection === 'dashboard' && (
        <DashboardView
          userName={state.profile.name}
          metrics={metrics}
          scanHistory={state.scanHistory}
          completedLessonIds={state.completedLessonIds}
          onNavigate={navigate}
        />
      )}

      {activeSection === 'analyzer' && (
        <ThreatAnalyzerView
          activeTab={activeAnalyzerTab}
          onTabChange={setActiveAnalyzerTab}
          onScanCompleted={addScanResult}
          recentScans={state.scanHistory}
        />
      )}

      {activeSection === 'teaching' && (
        <TeachingCentreView
          selectedModuleId={selectedModuleId}
          selectedLessonId={selectedLessonId}
          completedLessonIds={state.completedLessonIds}
          onSelectModule={setSelectedModuleId}
          onSelectLesson={setSelectedLessonId}
          onToggleLessonComplete={toggleLessonComplete}
          onKnowledgeCheckPassed={recordKnowledgeCheck}
        />
      )}

      {activeSection === 'simulator' && (
        <ScamSimulatorView
          attempts={state.simulatorAttempts}
          onRecordAttempt={recordSimulatorAttempt}
        />
      )}

      {activeSection === 'quiz' && <QuizView onQuizSubmitted={addQuizAttempt} />}

      {activeSection === 'results' && (
        <ResultsProgressView
          metrics={metrics}
          quizAttempts={state.quizAttempts}
          achievements={achievements}
          streakDays={state.streakDays}
          onNavigate={navigate}
        />
      )}

      {activeSection === 'safety' && <SafetyReportingView />}

      {activeSection === 'history' && (
        <ScanHistoryView
          scanHistory={state.scanHistory}
          onDeleteRecord={removeScanRecord}
          onClearHistory={clearScanHistory}
          onNavigate={navigate}
        />
      )}

      {activeSection === 'profile' && (
        <ProfileSettingsView
          profile={state.profile}
          metrics={metrics}
          achievements={achievements}
          onUpdateProfile={updateProfile}
          onToggleTheme={toggleTheme}
          onResetDemoProgress={resetDemoProgress}
          onRestoreSampleData={restoreSampleDemoData}
        />
      )}
    </AppShell>
  );
}

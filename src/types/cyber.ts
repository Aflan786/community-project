export type NavSection =
  | 'landing'
  | 'dashboard'
  | 'analyzer'
  | 'teaching'
  | 'simulator'
  | 'quiz'
  | 'results'
  | 'safety'
  | 'history'
  | 'profile';

export type AnalyzerTab = 'overview' | 'url' | 'message' | 'digital-arrest' | 'apk';

export type AnalysisStatus =
  | 'Completed'
  | 'Inconclusive'
  | 'Failed'
  | 'Service unavailable';

export type RiskLevel = 'Low' | 'Medium' | 'High' | 'Critical' | 'Inconclusive';

export interface ThreatIndicator {
  id: string;
  label: string;
  severity: 'info' | 'low' | 'medium' | 'high' | 'critical';
  detail: string;
}

export interface KeywordHighlight {
  phrase: string;
  category: 'urgency' | 'impersonation' | 'payment' | 'credentials' | 'reward' | 'coercion';
  reason: string;
}

export interface ApkInspectionMetadata {
  fileName: string;
  fileSizeBytes: number;
  fileType: string;
  isValidZipArchive: boolean;
  hasAndroidManifest: boolean;
  hasClassesDex: boolean;
  hasMetaInfSignature: boolean;
  entryCount: number;
  sampleEntries: string[];
  packageName: string | null;
  mobsfConfigured: boolean;
}

export interface ThreatAnalysisResult {
  id: string;
  type: 'url' | 'message' | 'digital-arrest' | 'apk';
  targetPreview: string;
  status: AnalysisStatus;
  riskLevel: RiskLevel;
  riskScore: number | null;
  confidenceLabel: string;
  analysisSource: 'Local Heuristic Demo Mode' | 'Flask API Backend' | 'Static File Inspection';
  analyzedAt: string;
  indicators: ThreatIndicator[];
  highlights?: KeywordHighlight[];
  apkMetadata?: ApkInspectionMetadata;
  explanation: string;
  recommendedActions: string[];
  isSampleData?: boolean;
}

export interface LearningKnowledgeCheck {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LearningLesson {
  id: string;
  moduleId: string;
  title: string;
  durationMinutes: number;
  summary: string;
  concepts: {
    heading: string;
    body: string;
  }[];
  realWorldExample: {
    title: string;
    scenario: string;
    whyDangerous: string;
  };
  warningSigns: string[];
  preventionSteps: string[];
  keyTakeaways: string[];
  knowledgeCheck: LearningKnowledgeCheck;
}

export interface LearningModule {
  id: 'phishing' | 'digital-arrest' | 'malware';
  title: string;
  subtitle: string;
  description: string;
  imagePath: string;
  lessons: LearningLesson[];
}

export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export interface SimulatorChoice {
  id: string;
  label: string;
  isSafest: boolean;
  points: number;
  feedbackTitle: string;
  explanation: string;
}

export interface SimulatorScenario {
  id: string;
  title: string;
  category: 'Phishing' | 'Digital Arrest' | 'Malware' | 'Social Engineering';
  difficulty: DifficultyLevel;
  channel: 'SMS' | 'Email' | 'Video Call' | 'WhatsApp' | 'Mobile Install Prompt' | 'Phone & Support';
  senderLabel: string;
  messageContent: string;
  contextPrompt: string;
  redFlags: string[];
  safestAction: string;
  choices: SimulatorChoice[];
}

export interface SimulatorAttempt {
  scenarioId: string;
  choiceId: string;
  isSafest: boolean;
  pointsEarned: number;
  completedAt: string;
}

export type QuizCategory =
  | 'Phishing'
  | 'Digital Arrest'
  | 'Malware'
  | 'Online Safety'
  | 'General Cybersecurity';

export interface QuizQuestion {
  id: string;
  category: QuizCategory;
  difficulty: DifficultyLevel;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export interface QuizAttempt {
  id: string;
  category: QuizCategory | 'All Categories';
  difficulty: DifficultyLevel | 'Mixed';
  totalQuestions: number;
  correctCount: number;
  scorePercent: number;
  durationSeconds: number;
  completedAt: string;
  answers: {
    questionId: string;
    selectedIndex: number | null;
    isCorrect: boolean;
  }[];
}

export interface AchievementBadge {
  id: string;
  title: string;
  description: string;
  criteria: string;
  unlocked: boolean;
}

export interface UserProfile {
  name: string;
  email: string;
  role: string;
  isDemoAuthenticated: boolean;
  preferences: {
    emailAlerts: boolean;
    weeklyDigest: boolean;
    highRiskWarnings: boolean;
    theme: 'dark' | 'light';
  };
}

export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  timestamp: string;
  read: boolean;
  targetSection?: NavSection;
}

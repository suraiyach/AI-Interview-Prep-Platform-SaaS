export type RoleType = 
  | 'FRONTEND'
  | 'BACKEND'
  | 'FULLSTACK'
  | 'SYSTEM_DESIGN'
  | 'DATA_ENGINEERING'
  | 'DEVOPS_CLOUD'
  | 'BEHAVIORAL'
  | 'PRODUCT_MANAGEMENT';

export type Difficulty = 'JUNIOR' | 'MID' | 'SENIOR' | 'STAFF';

export type HiringVerdict = 'STRONG_HIRE' | 'HIRE' | 'LEAN_HIRE' | 'LEAN_NO_HIRE' | 'NO_HIRE';

export interface RoleConfig {
  id: RoleType;
  title: string;
  shortDesc: string;
  icon: string;
  badge: string;
  popularTechnologies: string[];
  sampleQuestionsCount: number;
}

export interface QuestionItem {
  id: string;
  role: RoleType;
  difficulty: Difficulty;
  category: string;
  prompt: string;
  hints?: string[];
  expectedKeyPoints: string[];
  modelAnswer: string;
}

export interface VoiceMetrics {
  wpm: number;
  durationSeconds: number;
  paceRating: "too_slow" | "ideal" | "too_fast";
  paceMessage: string;
  fillersCount: number;
  detectedFillers: string[];
  fluencyScore: number;
  language: string;
}

export interface AnswerEvaluation {
  score: number; // 0-100
  accuracyScore: number;
  clarityScore: number;
  depthScore: number;
  relevanceScore: number;
  critique: string;
  strengths: string[];
  improvements: string[];
  modelAnswer: string;
  followUpQuestion?: string;
  voiceMetrics?: VoiceMetrics;
}

export interface ActiveAnswer {
  questionId: string;
  questionText: string;
  category: string;
  candidateAnswer: string;
  voiceTranscript?: string;
  timeSpentSec: number;
  evaluation?: AnswerEvaluation;
  voiceMetrics?: VoiceMetrics;
}

export interface InterviewSession {
  id: string;
  userId: string;
  role: RoleType;
  difficulty: Difficulty;
  selectedLanguage?: string; // e.g. "en-US", "hi-IN", "kn-IN", "ta-IN", "te-IN"
  status: 'IN_PROGRESS' | 'COMPLETED' | 'ABANDONED';
  durationMinutes: number;
  totalQuestions: number;
  currentQuestionIndex: number;
  questions: QuestionItem[];
  answers: ActiveAnswer[];
  createdAt: string;
  completedAt?: string;
  
  // Results
  overallScore?: number;
  verdict?: HiringVerdict;
  summaryFeedback?: string;
  strengths?: string[];
  weaknesses?: string[];
  radarScores?: {
    architecture: number;
    coreTech: number;
    problemSolving: number;
    communication: number;
    bestPractices: number;
  };
}

export interface ExtractedResume {
  id: string;
  fileName: string;
  name?: string;
  email?: string;
  phone?: string;
  summary?: string;
  skills: string[];
  targetRole: RoleType;
  yearsExperience: number;
  atsScore: number;
  topProjects: {
    title: string;
    description: string;
    technologies: string[];
  }[];
  strengths: string[];
  resumeImprovements: string[];
  uploadedAt: string;
}

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
  role: 'candidate' | 'admin';
  targetRole: RoleType;
  experience: Difficulty;
  targetCompany?: string;
  streakDays: number;
  lastActive: string;
  totalInterviews: number;
  averageScore: number;
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  avatarUrl: string;
  targetRole: RoleType;
  difficulty: Difficulty;
  score: number;
  interviewsCompleted: number;
  streakDays: number;
  badge: string;
  companyTarget?: string;
}

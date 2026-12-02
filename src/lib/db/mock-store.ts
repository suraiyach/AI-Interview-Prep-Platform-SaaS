import type { UserProfile, InterviewSession, ExtractedResume, LeaderboardEntry, QuestionItem } from "../types";
import { DEFAULT_QUESTIONS } from "../questions-data";
import type { ExcelPracticeTest } from "../excel/excel-tests-data";
import { INITIAL_EXCEL_TESTS } from "../excel/excel-tests-data";

export const INITIAL_USER: UserProfile = {
  id: "usr_demo_1",
  email: "alex.engineer@example.com",
  name: "Alex Morgan",
  avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
  role: "candidate",
  targetRole: "FULLSTACK",
  experience: "MID",
  targetCompany: "Stripe",
  streakDays: 4,
  lastActive: "2026-11-28T14:30:00.000Z",
  totalInterviews: 5,
  averageScore: 84
};

export const INITIAL_LEADERBOARD: LeaderboardEntry[] = [
  {
    id: "lead_1",
    name: "Sarah Chen",
    avatarUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
    targetRole: "SYSTEM_DESIGN",
    difficulty: "SENIOR",
    score: 96,
    interviewsCompleted: 18,
    streakDays: 14,
    badge: "Architect Elite 🏆",
    companyTarget: "Meta"
  },
  {
    id: "lead_2",
    name: "Marcus Vance",
    avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    targetRole: "BACKEND",
    difficulty: "SENIOR",
    score: 94,
    interviewsCompleted: 22,
    streakDays: 9,
    badge: "Concurrency King ⚡",
    companyTarget: "Netflix"
  },
  {
    id: "lead_3",
    name: "Elena Rostova",
    avatarUrl: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80",
    targetRole: "FRONTEND",
    difficulty: "STAFF",
    score: 92,
    interviewsCompleted: 15,
    streakDays: 12,
    badge: "Web Performance Ace 🚀",
    companyTarget: "Vercel"
  },
  {
    id: "lead_4",
    name: "Devon Reed",
    avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
    targetRole: "DATA_ENGINEERING",
    difficulty: "MID",
    score: 89,
    interviewsCompleted: 11,
    streakDays: 7,
    badge: "Pipeline Pro 📊",
    companyTarget: "Databricks"
  },
  {
    id: "lead_5",
    name: "Priya Sharma",
    avatarUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80",
    targetRole: "FULLSTACK",
    difficulty: "MID",
    score: 87,
    interviewsCompleted: 9,
    streakDays: 6,
    badge: "Fullstack Phenom 💎",
    companyTarget: "Stripe"
  },
  {
    id: "lead_6",
    name: "Jordan Lee",
    avatarUrl: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80",
    targetRole: "DEVOPS_CLOUD",
    difficulty: "SENIOR",
    score: 86,
    interviewsCompleted: 14,
    streakDays: 5,
    badge: "K8s Commander ☸️",
    companyTarget: "Google"
  }
];

export const INITIAL_PAST_INTERVIEWS: InterviewSession[] = [
  {
    id: "int_sample_1",
    userId: "usr_demo_1",
    role: "FRONTEND",
    difficulty: "MID",
    status: "COMPLETED",
    durationMinutes: 18,
    totalQuestions: 3,
    currentQuestionIndex: 3,
    createdAt: "2026-11-28T10:00:00.000Z",
    completedAt: "2026-11-28T10:18:00.000Z",
    overallScore: 88,
    verdict: "HIRE",
    summaryFeedback: "Outstanding clarity on React 18 concurrent features and state isolation. Solid grasp of Next.js hydration boundaries. Suggested expanding on browser layout thrashing nuances.",
    strengths: [
      "Precise explanation of React Fiber workInProgress trees",
      "Nuanced understanding of startTransition UX impact",
      "Clear, structured communication with zero conversational hesitation"
    ],
    weaknesses: [
      "Could have quantified INP optimization metrics (e.g., target <200ms)",
      "Light on CSS layout containment properties (content-visibility)"
    ],
    radarScores: {
      architecture: 85,
      coreTech: 92,
      problemSolving: 88,
      communication: 90,
      bestPractices: 85
    },
    questions: [DEFAULT_QUESTIONS[0], DEFAULT_QUESTIONS[1], DEFAULT_QUESTIONS[2]],
    answers: [
      {
        questionId: DEFAULT_QUESTIONS[0].id,
        questionText: DEFAULT_QUESTIONS[0].prompt,
        category: DEFAULT_QUESTIONS[0].category,
        candidateAnswer: "React reconciliation utilizes the Fiber reconciler where each node represents a unit of work. React 18 introduced concurrent features with time-slicing so rendering can be interrupted if a high-priority user interaction like keystrokes occurs. startTransition marks low priority state.",
        timeSpentSec: 210,
        evaluation: {
          score: 90,
          accuracyScore: 92,
          clarityScore: 90,
          depthScore: 88,
          relevanceScore: 90,
          critique: "Excellent synthesis of Fiber architecture and concurrent rendering trade-offs.",
          strengths: ["Clear differentiation between render and commit phases", "Accurate usage of startTransition terminology"],
          improvements: ["Mention memory footprint implications of holding alternate fiber trees"],
          modelAnswer: DEFAULT_QUESTIONS[0].modelAnswer
        }
      }
    ]
  },
  {
    id: "int_sample_2",
    userId: "usr_demo_1",
    role: "BACKEND",
    difficulty: "MID",
    status: "COMPLETED",
    durationMinutes: 24,
    totalQuestions: 3,
    currentQuestionIndex: 3,
    createdAt: "2026-11-25T15:00:00.000Z",
    completedAt: "2026-11-25T15:24:00.000Z",
    overallScore: 82,
    verdict: "LEAN_HIRE",
    summaryFeedback: "Good grasp of flash-sale inventory reservation and Redis concurrency. Strong intuition on race conditions, could go deeper into dead letter queues.",
    strengths: [
      "Correctly proposed Redis atomic operations (DECR / Lua scripts)",
      "Identified database lock contention risks with SELECT FOR UPDATE"
    ],
    weaknesses: [
      "Did not detail how to handle compensating transactions if SQL insert fails after Redis decrement"
    ],
    radarScores: {
      architecture: 84,
      coreTech: 80,
      problemSolving: 85,
      communication: 80,
      bestPractices: 81
    },
    questions: [DEFAULT_QUESTIONS[3], DEFAULT_QUESTIONS[4]],
    answers: []
  }
];

export function getStoredUser(): UserProfile {
  if (typeof window === "undefined") return INITIAL_USER;
  try {
    const raw = localStorage.getItem("ace_user_profile");
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error(e);
  }
  return INITIAL_USER;
}

export function saveStoredUser(user: UserProfile) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem("ace_user_profile", JSON.stringify(user));
  } catch (e) {
    console.error(e);
  }
}

export function getStoredInterviews(): InterviewSession[] {
  if (typeof window === "undefined") return INITIAL_PAST_INTERVIEWS;
  try {
    const raw = localStorage.getItem("ace_interviews");
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {
    console.error(e);
  }
  return INITIAL_PAST_INTERVIEWS;
}

export function saveStoredInterviews(list: InterviewSession[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem("ace_interviews", JSON.stringify(list));
  } catch (e) {
    console.error(e);
  }
}

export function saveSingleInterview(interview: InterviewSession) {
  const current = getStoredInterviews();
  const index = current.findIndex(i => i.id === interview.id);
  if (index >= 0) {
    current[index] = interview;
  } else {
    current.unshift(interview);
  }
  saveStoredInterviews(current);
}

export function getStoredResume(): ExtractedResume | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem("ace_uploaded_resume");
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error(e);
  }
  return null;
}

export function saveStoredResume(resume: ExtractedResume) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem("ace_uploaded_resume", JSON.stringify(resume));
  } catch (e) {
    console.error(e);
  }
}

export function getStoredQuestions(): QuestionItem[] {
  if (typeof window === "undefined") return DEFAULT_QUESTIONS;
  try {
    const raw = localStorage.getItem("ace_question_bank");
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {
    console.error(e);
  }
  return DEFAULT_QUESTIONS;
}

export function saveStoredQuestions(questions: QuestionItem[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem("ace_question_bank", JSON.stringify(questions));
  } catch (e) {
    console.error(e);
  }
}

export interface ClientLLMSettings {
  provider: "gemini" | "groq" | "openai" | "anthropic" | "openrouter" | "ollama";
  model: string;
  apiKey: string;
  baseUrl?: string;
  temperature: number;
}

export function getStoredLLMConfig(): ClientLLMSettings {
  const defaultVal: ClientLLMSettings = {
    provider: "groq",
    model: "llama-3.3-70b-versatile",
    apiKey: "",
    temperature: 0.7
  };
  if (typeof window === "undefined") return defaultVal;
  try {
    const raw = localStorage.getItem("ace_llm_settings");
    if (raw) {
      return { ...defaultVal, ...JSON.parse(raw) };
    }
  } catch (e) {}
  return defaultVal;
}

export function saveStoredLLMConfig(settings: ClientLLMSettings) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem("ace_llm_settings", JSON.stringify(settings));
  } catch (e) {}
}

export interface ClientSupabaseConfig {
  url: string;
  anonKey: string;
}

export function getStoredSupabaseConfig(): ClientSupabaseConfig {
  const defaultUrl = "https://dvitjuvtuwstxuumqksp.supabase.co";
  if (typeof window === "undefined") return { url: defaultUrl, anonKey: "" };
  try {
    const raw = localStorage.getItem("ace_supabase_config");
    if (raw) {
      const parsed = JSON.parse(raw);
      return { url: parsed.url || defaultUrl, anonKey: parsed.anonKey || "" };
    }
  } catch (e) {}
  return { url: defaultUrl, anonKey: "" };
}

export function saveStoredSupabaseConfig(config: ClientSupabaseConfig) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem("ace_supabase_config", JSON.stringify(config));
  } catch (e) {}
}

export function getStoredExcelTests(): ExcelPracticeTest[] {
  if (typeof window === "undefined") return INITIAL_EXCEL_TESTS;
  try {
    const raw = localStorage.getItem("ace_excel_tests");
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {}
  return INITIAL_EXCEL_TESTS;
}

export function saveStoredExcelTests(tests: ExcelPracticeTest[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem("ace_excel_tests", JSON.stringify(tests));
  } catch (e) {}
}

export interface ElaraMemoryItem {
  id: string;
  fact: string;
  category: "preference" | "goal" | "background" | "personal";
  createdAt: string;
}

export interface ElaraChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

const DEFAULT_ELARA_MEMORIES: ElaraMemoryItem[] = [
  {
    id: "mem_1",
    fact: "Prefers minimal white & lavender studio vibe and natural conversational replies",
    category: "preference",
    createdAt: "2026-12-01T00:00:00.000Z"
  },
  {
    id: "mem_2",
    fact: "Practicing technical interviews & Excel formula mastery on InterviewPulse",
    category: "goal",
    createdAt: "2026-12-01T00:00:00.000Z"
  }
];

export function getStoredElaraMemories(): ElaraMemoryItem[] {
  if (typeof window === "undefined") return DEFAULT_ELARA_MEMORIES;
  try {
    const raw = localStorage.getItem("elara_memories");
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (e) {}
  return DEFAULT_ELARA_MEMORIES;
}

export function saveStoredElaraMemories(memories: ElaraMemoryItem[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem("elara_memories", JSON.stringify(memories));
  } catch (e) {}
}

export function getStoredElaraMemoryEnabled(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const raw = localStorage.getItem("elara_memory_enabled");
    if (raw !== null) return raw === "true";
  } catch (e) {}
  return true;
}

export function saveStoredElaraMemoryEnabled(enabled: boolean) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem("elara_memory_enabled", String(enabled));
  } catch (e) {}
}

export function getStoredElaraMessages(): ElaraChatMessage[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem("elara_messages");
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (e) {}
  return [];
}

export function saveStoredElaraMessages(messages: ElaraChatMessage[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem("elara_messages", JSON.stringify(messages.slice(-40)));
  } catch (e) {}
}

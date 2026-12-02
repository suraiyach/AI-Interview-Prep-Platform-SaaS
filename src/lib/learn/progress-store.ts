import { FULLSTACK_CURRICULUM, getAllLessons, LearnerLevel } from "./curriculum";

export interface WeakConceptItem {
  id: string;
  lessonId: string;
  lessonTitle: string;
  unitTitle: string;
  conceptTag: string;
  prompt: string;
  options?: string[];
  correctAnswer: string;
  explanation: string;
  missedCount: number;
  lastMissedAt: string;
}

export interface CompletedLessonRecord {
  score: number;
  completedAt: string;
  attempts: number;
}

export interface LearnerProgressState {
  onboarded: boolean;
  level: LearnerLevel;
  goalTrack: "FULLSTACK" | "FRONTEND" | "BACKEND";
  dailyGoalXp: number;
  totalXp: number;
  todayXp: number;
  streakDays: number;
  lastPracticeDate: string;
  completedLessons: Record<string, CompletedLessonRecord>;
  weakItems: WeakConceptItem[];
  exploreAllUnlocked: boolean;
}

const STORAGE_KEY = "ip_learner_state_v2";

function getTodayIsoDate(): string {
  const now = new Date();
  return now.toISOString().slice(0, 10);
}

export const INITIAL_LEARNER_STATE: LearnerProgressState = {
  onboarded: false,
  level: "beginner",
  goalTrack: "FULLSTACK",
  dailyGoalXp: 60,
  totalXp: 0,
  todayXp: 0,
  streakDays: 1,
  lastPracticeDate: "",
  completedLessons: {},
  weakItems: [],
  exploreAllUnlocked: true,
};

export function getLearnerState(): LearnerProgressState {
  if (typeof window === "undefined") return INITIAL_LEARNER_STATE;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_LEARNER_STATE;
    const parsed = JSON.parse(raw) as Partial<LearnerProgressState>;
    const today = getTodayIsoDate();
    const todayXp = parsed.lastPracticeDate === today ? parsed.todayXp || 0 : 0;

    return {
      ...INITIAL_LEARNER_STATE,
      ...parsed,
      todayXp,
      completedLessons: parsed.completedLessons || {},
      weakItems: Array.isArray(parsed.weakItems) ? parsed.weakItems : [],
    };
  } catch {
    return INITIAL_LEARNER_STATE;
  }
}

export function saveLearnerState(state: LearnerProgressState): LearnerProgressState {
  if (typeof window === "undefined") return state;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {}
  return state;
}

export function completeOnboarding(
  level: LearnerLevel,
  goalTrack: "FULLSTACK" | "FRONTEND" | "BACKEND",
  dailyGoalXp: number
): LearnerProgressState {
  const current = getLearnerState();
  const next: LearnerProgressState = {
    ...current,
    onboarded: true,
    level,
    goalTrack,
    dailyGoalXp,
  };
  return saveLearnerState(next);
}

export function recordLessonCompletion(
  lessonId: string,
  scorePercent: number,
  xpEarned: number
): LearnerProgressState {
  const current = getLearnerState();
  const today = getTodayIsoDate();

  let nextStreak = current.streakDays || 1;
  if (current.lastPracticeDate && current.lastPracticeDate !== today) {
    const prevDate = new Date(current.lastPracticeDate);
    const currDate = new Date(today);
    const diffDays = Math.round((currDate.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays === 1) {
      nextStreak += 1;
    } else if (diffDays > 1) {
      nextStreak = 1;
    }
  } else if (!current.lastPracticeDate) {
    nextStreak = 1;
  }

  const prevRecord = current.completedLessons[lessonId];
  const next: LearnerProgressState = {
    ...current,
    totalXp: current.totalXp + xpEarned,
    todayXp: (current.lastPracticeDate === today ? current.todayXp : 0) + xpEarned,
    streakDays: nextStreak,
    lastPracticeDate: today,
    completedLessons: {
      ...current.completedLessons,
      [lessonId]: {
        score: Math.max(prevRecord?.score || 0, scorePercent),
        completedAt: new Date().toISOString(),
        attempts: (prevRecord?.attempts || 0) + 1,
      },
    },
  };

  return saveLearnerState(next);
}

export function addWeakConcept(item: Omit<WeakConceptItem, "missedCount" | "lastMissedAt">): LearnerProgressState {
  const current = getLearnerState();
  const existingIdx = current.weakItems.findIndex((w) => w.id === item.id);
  const nextWeak = [...current.weakItems];

  if (existingIdx >= 0) {
    nextWeak[existingIdx] = {
      ...nextWeak[existingIdx],
      missedCount: nextWeak[existingIdx].missedCount + 1,
      lastMissedAt: new Date().toISOString(),
    };
  } else {
    nextWeak.unshift({
      ...item,
      missedCount: 1,
      lastMissedAt: new Date().toISOString(),
    });
  }

  return saveLearnerState({
    ...current,
    weakItems: nextWeak,
  });
}

export function resolveWeakConcept(id: string, bonusXp = 15): LearnerProgressState {
  const current = getLearnerState();
  const today = getTodayIsoDate();
  const nextWeak = current.weakItems.filter((w) => w.id !== id);
  return saveLearnerState({
    ...current,
    totalXp: current.totalXp + bonusXp,
    todayXp: (current.lastPracticeDate === today ? current.todayXp : 0) + bonusXp,
    lastPracticeDate: today,
    weakItems: nextWeak,
  });
}

export function toggleExploreAllUnlocked(unlocked: boolean): LearnerProgressState {
  const current = getLearnerState();
  return saveLearnerState({
    ...current,
    exploreAllUnlocked: unlocked,
  });
}

export function isLessonUnlocked(lessonId: string, state: LearnerProgressState): boolean {
  if (state.exploreAllUnlocked) return true;
  const all = getAllLessons();
  const idx = all.findIndex((l) => l.id === lessonId);
  if (idx <= 0) return true;
  const prevLesson = all[idx - 1];
  return Boolean(state.completedLessons[prevLesson.id]);
}

export function getNextRecommendedLessonId(state: LearnerProgressState): string {
  const all = getAllLessons();
  if (state.level === "job_ready") {
    const unit4Or5 = all.find(
      (l) => (l.unitId === "unit-4" || l.unitId === "unit-5") && !state.completedLessons[l.id]
    );
    if (unit4Or5) return unit4Or5.id;
  } else if (state.level === "intermediate") {
    const unit2Plus = all.find(
      (l) => l.unitId !== "unit-1" && !state.completedLessons[l.id]
    );
    if (unit2Plus) return unit2Plus.id;
  }
  const firstIncomplete = all.find((l) => !state.completedLessons[l.id]);
  return firstIncomplete?.id || all[0].id;
}

export function getPlacementReadiness(
  state: LearnerProgressState,
  avgMockScore: number = 0
): {
  overallPercent: number;
  curriculumPercent: number;
  completedCount: number;
  totalLessons: number;
  label: string;
} {
  const totalLessons = FULLSTACK_CURRICULUM.reduce((acc, u) => acc + u.lessons.length, 0);
  const completedCount = Object.keys(state.completedLessons).length;
  const curriculumPercent = Math.round((completedCount / Math.max(1, totalLessons)) * 100);
  const mockWeight = avgMockScore > 0 ? avgMockScore * 0.45 : 0;
  const curriculumWeight = curriculumPercent * (avgMockScore > 0 ? 0.55 : 0.75);
  const penalty = Math.min(15, state.weakItems.length * 3);
  const overallPercent = Math.max(0, Math.min(100, Math.round(curriculumWeight + mockWeight - penalty)));

  let label = "Getting Started";
  if (overallPercent >= 80) label = "Interview Ready";
  else if (overallPercent >= 50) label = "Building Momentum";
  else if (overallPercent >= 20) label = "Foundation In Progress";

  return {
    overallPercent,
    curriculumPercent,
    completedCount,
    totalLessons,
    label,
  };
}

"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Flame,
  Zap,
  CheckCircle2,
  Lock,
  Play,
  Sparkles,
  Target,
  RefreshCw,
  BookOpen,
  Award,
  SlidersHorizontal,
  ArrowRight,
  Mic,
  Unlock,
} from "lucide-react";
import { FULLSTACK_CURRICULUM, LearnerLevel } from "@/lib/learn/curriculum";
import {
  getLearnerState,
  completeOnboarding,
  toggleExploreAllUnlocked,
  isLessonUnlocked,
  getNextRecommendedLessonId,
  getPlacementReadiness,
  LearnerProgressState,
} from "@/lib/learn/progress-store";
import { getStoredInterviews } from "@/lib/db/mock-store";

export default function LearnRoadmapPage() {
  const [state, setState] = useState<LearnerProgressState | null>(null);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [avgMockScore, setAvgMockScore] = useState(0);

  // Onboarding form state
  const [selectedLevel, setSelectedLevel] = useState<LearnerLevel>("beginner");
  const [selectedTrack, setSelectedTrack] = useState<"FULLSTACK" | "FRONTEND" | "BACKEND">(
    "FULLSTACK"
  );
  const [selectedDailyXp, setSelectedDailyXp] = useState<number>(60);

  useEffect(() => {
    Promise.resolve().then(() => {
      const s = getLearnerState();
      setState(s);
      setSelectedLevel(s.level);
      setSelectedTrack(s.goalTrack);
      setSelectedDailyXp(s.dailyGoalXp);
      if (!s.onboarded) {
        setShowOnboarding(true);
      }

      const interviews = getStoredInterviews();
      if (interviews.length > 0) {
        const avg = Math.round(
          interviews.reduce((sum, i) => sum + (i.overallScore || 80), 0) / interviews.length
        );
        setAvgMockScore(avg);
      }
    });
  }, []);

  const handleFinishOnboarding = (e: React.FormEvent) => {
    e.preventDefault();
    const updated = completeOnboarding(selectedLevel, selectedTrack, selectedDailyXp);
    setState(updated);
    setShowOnboarding(false);
  };

  if (!state) {
    return (
      <div className="flex-1 flex items-center justify-center p-12">
        <div className="flex items-center gap-3 text-sm text-[#6b6482]">
          <span className="w-4 h-4 border-2 border-[#7561c5] border-t-transparent rounded-full animate-spin" />
          Loading your learning roadmap...
        </div>
      </div>
    );
  }

  const readiness = getPlacementReadiness(state, avgMockScore);
  const nextLessonId = getNextRecommendedLessonId(state);
  const dailyPct = Math.min(100, Math.round((state.todayXp / Math.max(1, state.dailyGoalXp)) * 100));

  return (
    <div className="min-h-screen lavender-grid pb-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Onboarding & Level Selection Modal / Card */}
        {showOnboarding ? (
          <form
            onSubmit={handleFinishOnboarding}
            className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-zinc-900 border border-[#dcd2f9] dark:border-zinc-800 shadow-[0_20px_50px_rgba(117,97,197,0.12)] space-y-7 animate-in fade-in duration-300"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#eeeaf4] dark:border-zinc-800 pb-5">
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#e9e2ff] text-[#6352b8] text-xs font-semibold">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Personalize Your Placement Path</span>
                </span>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-[#241f38] dark:text-white tracking-tight">
                  Welcome to InterviewPulse 2.0
                </h1>
                <p className="text-sm text-[#6b6482] dark:text-zinc-400">
                  Tell us where you are starting from so we can tailor your beginner-friendly roadmap.
                </p>
              </div>
              {state.onboarded && (
                <button
                  type="button"
                  onClick={() => setShowOnboarding(false)}
                  className="text-xs font-semibold text-[#6b6482] hover:text-[#241f38] self-start"
                >
                  Cancel
                </button>
              )}
            </div>

            {/* Step 1: Level */}
            <div className="space-y-3">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#6b6482]">
                1. Your Current Experience Level
              </label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {[
                  {
                    id: "beginner" as LearnerLevel,
                    title: "Absolute Beginner",
                    desc: "Starting from zero! Explain HTML, CSS, JavaScript & SQL simply.",
                    badge: "Recommended",
                  },
                  {
                    id: "intermediate" as LearnerLevel,
                    title: "Know the Basics",
                    desc: "I know HTML/JS syntax and want React, APIs & databases.",
                    badge: "Unit 2+",
                  },
                  {
                    id: "job_ready" as LearnerLevel,
                    title: "Placement Sprint",
                    desc: "Focus on backend, system thinking, STAR stories & mock interviews.",
                    badge: "Unit 4–5",
                  },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSelectedLevel(opt.id)}
                    className={`p-4 rounded-2xl border-2 text-left transition-all space-y-1.5 ${
                      selectedLevel === opt.id
                        ? "border-[#7561c5] bg-[#f5f2fe] dark:bg-indigo-950/40 shadow-sm"
                        : "border-[#e6e1f2] dark:border-zinc-800 bg-white dark:bg-zinc-950/40 hover:border-[#b9a7f1]"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-[#241f38] dark:text-white">
                        {opt.title}
                      </span>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#e9e2ff] text-[#6352b8]">
                        {opt.badge}
                      </span>
                    </div>
                    <p className="text-xs text-[#6b6482] dark:text-zinc-400 leading-relaxed">
                      {opt.desc}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            {/* Step 2: Target Track */}
            <div className="space-y-3">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#6b6482]">
                2. Target Placement Role
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { id: "FULLSTACK" as const, title: "Full-Stack Developer", sub: "Frontend + Backend + SQL" },
                  { id: "FRONTEND" as const, title: "Frontend Developer", sub: "HTML, CSS, JS, React & Next.js" },
                  { id: "BACKEND" as const, title: "Backend Developer", sub: "APIs, SQL, Auth & Caching" },
                ].map((track) => (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => setSelectedTrack(track.id)}
                    className={`p-3.5 rounded-2xl border-2 text-left transition-all ${
                      selectedTrack === track.id
                        ? "border-[#7561c5] bg-[#f5f2fe] dark:bg-indigo-950/40"
                        : "border-[#e6e1f2] dark:border-zinc-800 hover:border-[#b9a7f1]"
                    }`}
                  >
                    <div className="font-bold text-sm text-[#241f38] dark:text-white">
                      {track.title}
                    </div>
                    <div className="text-xs text-[#6b6482] dark:text-zinc-400">{track.sub}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Step 3: Daily XP Goal */}
            <div className="space-y-3">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#6b6482]">
                3. Daily Study Goal
              </label>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { xp: 30, label: "Casual", time: "10 mins / day" },
                  { xp: 60, label: "Steady", time: "20 mins / day" },
                  { xp: 120, label: "Placement Mode", time: "40 mins / day" },
                ].map((g) => (
                  <button
                    key={g.xp}
                    type="button"
                    onClick={() => setSelectedDailyXp(g.xp)}
                    className={`p-3 rounded-2xl border-2 text-center transition-all ${
                      selectedDailyXp === g.xp
                        ? "border-[#7561c5] bg-[#f5f2fe] dark:bg-indigo-950/40"
                        : "border-[#e6e1f2] dark:border-zinc-800 hover:border-[#b9a7f1]"
                    }`}
                  >
                    <div className="font-extrabold text-sm text-[#7561c5]">{g.xp} XP</div>
                    <div className="text-xs font-semibold text-[#241f38] dark:text-white">
                      {g.label}
                    </div>
                    <div className="text-[11px] text-[#6b6482]">{g.time}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                className="px-7 py-3.5 rounded-2xl bg-[#7561c5] hover:bg-[#6550b5] text-white font-bold text-sm shadow-[0_8px_20px_rgba(117,97,197,0.3)] transition-all flex items-center gap-2"
              >
                <span>Build My Full-Stack Roadmap</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        ) : (
          /* Top Learner Progress HUD */
          <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-[#e6e1f2] dark:border-zinc-800 shadow-[0_8px_30px_rgba(117,97,197,0.08)] space-y-5">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#e9e2ff] text-[#6352b8] text-xs font-semibold capitalize">
                    {state.level.replace("_", " ")} Path
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#e8f8f0] text-[#247a52] text-xs font-semibold">
                    {readiness.label} ({readiness.overallPercent}%)
                  </span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-[#241f38] dark:text-white tracking-tight">
                  Full-Stack Placement Roadmap
                </h1>
                <p className="text-xs sm:text-sm text-[#6b6482] dark:text-zinc-400">
                  Complete bite-sized lessons, run real code, earn XP, and unlock mock interviews step by step.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  href={`/learn/${nextLessonId}`}
                  className="px-5 py-2.5 rounded-2xl bg-[#7561c5] hover:bg-[#6550b5] text-white font-bold text-xs shadow-[0_6px_18px_rgba(117,97,197,0.28)] transition-all flex items-center gap-2"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Continue Next Lesson</span>
                </Link>

                <button
                  onClick={() => setShowOnboarding(true)}
                  className="px-3.5 py-2.5 rounded-2xl bg-[#f7f6fa] dark:bg-zinc-800 hover:bg-[#efeafd] text-[#241f38] dark:text-zinc-200 border border-[#e6e1f2] dark:border-zinc-700 text-xs font-semibold flex items-center gap-1.5"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5 text-[#7561c5]" />
                  <span>Level &amp; Goal</span>
                </button>
              </div>
            </div>

            {/* Stats & Daily Goal Bar */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center pt-2 border-t border-[#f0ecf8] dark:border-zinc-800">
              {/* Daily Goal Meter */}
              <div className="md:col-span-6 space-y-1.5">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="flex items-center gap-1.5 text-[#241f38] dark:text-zinc-200">
                    <Target className="w-4 h-4 text-[#7561c5]" />
                    Daily Goal: {state.todayXp} / {state.dailyGoalXp} XP
                  </span>
                  <span className="text-[#7561c5] font-mono">{dailyPct}%</span>
                </div>
                <div className="h-3 rounded-full bg-[#f1edfd] dark:bg-zinc-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#7561c5] to-[#a78bfa] transition-all duration-500"
                    style={{ width: `${dailyPct}%` }}
                  />
                </div>
              </div>

              {/* Streak + XP + Weak Areas */}
              <div className="md:col-span-6 flex flex-wrap items-center justify-start md:justify-end gap-3 text-xs">
                <div className="px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/40 text-amber-700 dark:text-amber-400 font-bold flex items-center gap-1.5">
                  <Flame className="w-4 h-4 fill-amber-500 text-amber-500" />
                  <span>{state.streakDays} Day Streak</span>
                </div>

                <div className="px-3 py-1.5 rounded-xl bg-[#f1edfd] dark:bg-indigo-950/40 border border-[#dcd2f9] dark:border-indigo-800/40 text-[#6352b8] dark:text-indigo-300 font-bold flex items-center gap-1.5">
                  <Zap className="w-4 h-4 fill-current" />
                  <span>{state.totalXp} Total XP</span>
                </div>

                <Link
                  href="/learn/revision"
                  className={`px-3 py-1.5 rounded-xl border font-bold flex items-center gap-1.5 transition-colors ${
                    state.weakItems.length > 0
                      ? "bg-amber-100 hover:bg-amber-200 border-amber-300 text-amber-900"
                      : "bg-[#e8f8f0] border-[#bfe8d3] text-[#247a52]"
                  }`}
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>
                    {state.weakItems.length > 0
                      ? `Revise ${state.weakItems.length} Weak Spot${state.weakItems.length > 1 ? "s" : ""}`
                      : "0 Weak Spots"}
                  </span>
                </Link>
              </div>
            </div>

            {/* Free-Explore Unlock Toggle */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#6b6482] pt-1">
              <span>
                Completed{" "}
                <strong className="text-[#241f38] dark:text-white">
                  {readiness.completedCount} of {readiness.totalLessons}
                </strong>{" "}
                lessons ({readiness.curriculumPercent}%)
              </span>

              <button
                type="button"
                onClick={() => setState(toggleExploreAllUnlocked(!state.exploreAllUnlocked))}
                className="flex items-center gap-1.5 text-xs font-medium text-[#7561c5] hover:underline"
              >
                <Unlock className="w-3.5 h-3.5" />
                <span>
                  {state.exploreAllUnlocked
                    ? "Free-Explore Mode: All lessons unlocked (click to lock sequentially)"
                    : "Sequential Mode: Unlock all lessons for free exploration"}
                </span>
              </button>
            </div>
          </div>
        )}

        {/* Duolingo-Style Unit & Lesson Path */}
        <div className="space-y-8">
          {FULLSTACK_CURRICULUM.map((unit) => {
            const unitCompletedCount = unit.lessons.filter(
              (l) => state.completedLessons[l.id]
            ).length;
            const unitPct = Math.round((unitCompletedCount / unit.lessons.length) * 100);

            return (
              <section
                key={unit.id}
                className="rounded-3xl bg-white dark:bg-zinc-900 border border-[#e6e1f2] dark:border-zinc-800 shadow-[0_6px_26px_rgba(117,97,197,0.05)] overflow-hidden"
              >
                {/* Unit Banner Header */}
                <div
                  className="p-6 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  style={{
                    background: `linear-gradient(135deg, ${unit.accentColor}, #9482dc)`,
                  }}
                >
                  <div className="space-y-1">
                    <div className="text-xs font-bold uppercase tracking-wider text-white/80">
                      Unit {unit.number} • {unitCompletedCount}/{unit.lessons.length} Lessons Done
                    </div>
                    <h2 className="text-xl font-extrabold tracking-tight">{unit.title}</h2>
                    <p className="text-xs text-white/90 max-w-2xl leading-relaxed">
                      {unit.description}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <div className="px-3 py-1.5 rounded-xl bg-white/15 backdrop-blur-sm text-xs font-bold">
                      {unitPct}% Mastered
                    </div>
                    <Link
                      href={`/interview/new?role=${unit.recommendedRole}`}
                      className="px-3.5 py-1.5 rounded-xl bg-white text-[#241f38] hover:bg-[#f7f6fa] text-xs font-bold flex items-center gap-1.5 shadow-sm transition-colors"
                    >
                      <Mic className="w-3.5 h-3.5 text-[#7561c5]" />
                      <span>Unit Mock</span>
                    </Link>
                  </div>
                </div>

                {/* Winding Lesson Nodes */}
                <div className="p-6 sm:p-8 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {unit.lessons.map((lesson, idx) => {
                      const record = state.completedLessons[lesson.id];
                      const isCompleted = Boolean(record);
                      const unlocked = isLessonUnlocked(lesson.id, state);
                      const isNext = lesson.id === nextLessonId;
                      const hasWeakSpot = state.weakItems.some((w) => w.lessonId === lesson.id);

                      return (
                        <div
                          key={lesson.id}
                          className={`relative p-5 rounded-2xl border-2 flex flex-col justify-between gap-4 transition-all ${
                            isCompleted
                              ? "border-[#bfe8d3] bg-[#f5fcf8] dark:bg-emerald-950/20"
                              : isNext
                              ? "border-[#7561c5] bg-[#f8f6fe] dark:bg-indigo-950/30 shadow-[0_8px_22px_rgba(117,97,197,0.14)]"
                              : unlocked
                              ? "border-[#e6e1f2] dark:border-zinc-800 bg-white dark:bg-zinc-950/40 hover:border-[#b9a7f1]"
                              : "border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/20 opacity-65"
                          }`}
                        >
                          <div className="space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[11px] font-mono font-bold text-[#7561c5]">
                                Lesson {unit.number}.{idx + 1}
                              </span>

                              {isCompleted ? (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#e8f8f0] text-[#247a52] text-[11px] font-bold">
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  {record.score}%
                                </span>
                              ) : hasWeakSpot ? (
                                <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
                                  Revise
                                </span>
                              ) : isNext ? (
                                <span className="px-2 py-0.5 rounded-full bg-[#7561c5] text-white text-[10px] font-bold animate-pulse">
                                  Up Next
                                </span>
                              ) : !unlocked ? (
                                <Lock className="w-3.5 h-3.5 text-zinc-400" />
                              ) : null}
                            </div>

                            <h3 className="text-base font-bold text-[#241f38] dark:text-white">
                              {lesson.title}
                            </h3>
                            <p className="text-xs text-[#6b6482] dark:text-zinc-400 leading-relaxed">
                              {lesson.subtitle}
                            </p>
                          </div>

                          <div className="pt-2 border-t border-[#eeeaf4] dark:border-zinc-800 flex items-center justify-between">
                            <span className="text-[11px] text-[#6b6482] font-medium">
                              {lesson.estimatedMinutes} min • +{lesson.xpReward} XP
                            </span>

                            {unlocked ? (
                              <Link
                                href={`/learn/${lesson.id}`}
                                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 transition-all ${
                                  isCompleted
                                    ? "bg-white border border-[#bfe8d3] text-[#247a52] hover:bg-[#e8f8f0]"
                                    : "bg-[#7561c5] hover:bg-[#6550b5] text-white shadow-xs"
                                }`}
                              >
                                <BookOpen className="w-3 h-3" />
                                <span>{isCompleted ? "Review" : "Start"}</span>
                              </Link>
                            ) : (
                              <span className="text-[11px] font-semibold text-zinc-400">
                                Complete previous
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </section>
            );
          })}
        </div>

        {/* Bottom Placement Mock Bridge */}
        <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-[#7561c5] to-[#9b89df] text-white flex flex-col sm:flex-row items-center justify-between gap-4 shadow-lg">
          <div className="space-y-1 text-center sm:text-left">
            <div className="text-xs font-bold uppercase tracking-wider text-white/80 flex items-center justify-center sm:justify-start gap-1.5">
              <Award className="w-4 h-4" />
              <span>Ready to test yourself out loud?</span>
            </div>
            <h3 className="text-xl font-extrabold">Take an AI Voice Mock Interview</h3>
            <p className="text-xs text-white/90">
              Practice speaking your answers naturally in 5 languages with instant scoring and resume feedback.
            </p>
          </div>
          <Link
            href="/interview/new"
            className="px-6 py-3 rounded-2xl bg-white text-[#241f38] hover:bg-[#f7f6fa] font-bold text-xs shadow-md transition-all flex items-center gap-2 shrink-0"
          >
            <Play className="w-4 h-4 fill-[#7561c5] text-[#7561c5]" />
            <span>Launch Mock Interview</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

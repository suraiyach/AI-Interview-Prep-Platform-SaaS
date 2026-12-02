"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Flame,
  Trophy,
  Play,
  FileText,
  TrendingUp,
  CheckCircle2,
  AlertCircle,
  BarChart3,
  ChevronRight,
  ExternalLink,
  BookOpen,
  Zap,
  RefreshCw,
  Target,
  Sparkles,
} from "lucide-react";
import {
  getStoredUser,
  getStoredInterviews,
  getStoredResume,
  INITIAL_USER,
  INITIAL_PAST_INTERVIEWS,
} from "@/lib/db/mock-store";
import {
  getLearnerState,
  getPlacementReadiness,
  getNextRecommendedLessonId,
  INITIAL_LEARNER_STATE,
  LearnerProgressState,
} from "@/lib/learn/progress-store";
import { UserProfile, InterviewSession, ExtractedResume } from "@/lib/types";
import { getVerdictDetails, ROLE_CONFIGS } from "@/lib/utils";
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

export default function DashboardPage() {
  const [user, setUser] = useState<UserProfile>(INITIAL_USER);
  const [interviews, setInterviews] = useState<InterviewSession[]>(INITIAL_PAST_INTERVIEWS);
  const [resume, setResume] = useState<ExtractedResume | null>(null);
  const [learner, setLearner] = useState<LearnerProgressState>(INITIAL_LEARNER_STATE);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    Promise.resolve().then(() => {
      setMounted(true);
      setUser(getStoredUser());
      setInterviews(getStoredInterviews());
      setResume(getStoredResume());
      setLearner(getLearnerState());
    });
  }, []);

  const averageScore = Math.round(
    interviews.reduce((acc, curr) => acc + (curr.overallScore || 80), 0) /
      (interviews.length || 1)
  );

  const readiness = getPlacementReadiness(learner, averageScore);
  const nextLessonId = getNextRecommendedLessonId(learner);
  const dailyPct = Math.min(
    100,
    Math.round((learner.todayXp / Math.max(1, learner.dailyGoalXp)) * 100)
  );

  const radarData = [
    { subject: "Architecture", score: 86, fullMark: 100 },
    { subject: "Core Tech", score: 90, fullMark: 100 },
    { subject: "Problem Solving", score: 84, fullMark: 100 },
    { subject: "Communication", score: 88, fullMark: 100 },
    { subject: "Best Practices", score: 82, fullMark: 100 },
  ];

  const scoreHistoryData = [
    { session: "Session 1", score: 74 },
    { session: "Session 2", score: 79 },
    { session: "Session 3", score: 82 },
    { session: "Session 4", score: 88 },
    { session: "Latest", score: interviews[0]?.overallScore || 90 },
  ];

  return (
    <div className="min-h-screen bg-[#f7f6fa] dark:bg-[#0d0b14]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10 space-y-8">
        {/* Top Readiness Banner */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 p-6 sm:p-8 rounded-3xl bg-white dark:bg-zinc-900 border border-[#dcd2f9] dark:border-zinc-800 shadow-[0_12px_35px_rgba(117,97,197,0.08)]">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#e9e2ff] text-[#6352b8]">
                {readiness.label} • {readiness.overallPercent}% Placement Ready
              </span>
              <span className="text-xs text-[#6b6482] dark:text-zinc-400">
                {ROLE_CONFIGS[user.targetRole]?.title || user.targetRole}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#241f38] dark:text-white">
              Welcome back, {user.name}!
            </h1>
            <p className="text-xs sm:text-sm text-[#6b6482] dark:text-zinc-400 max-w-xl">
              You&apos;ve completed{" "}
              <strong className="text-[#241f38] dark:text-white">
                {readiness.completedCount}/{readiness.totalLessons}
              </strong>{" "}
              curriculum lessons and{" "}
              <strong className="text-[#241f38] dark:text-white">
                {interviews.length}
              </strong>{" "}
              mock interviews. Today&apos;s XP goal is {dailyPct}% complete.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href={`/learn/${nextLessonId}`}
              className="px-5 py-3 rounded-2xl bg-[#7561c5] hover:bg-[#6550b5] text-white font-bold text-xs shadow-[0_6px_18px_rgba(117,97,197,0.28)] transition-all flex items-center gap-2"
            >
              <BookOpen className="w-4 h-4" />
              <span>Continue Learning</span>
            </Link>

            <Link
              href="/interview/new"
              className="px-5 py-3 rounded-2xl bg-[#f1edfd] hover:bg-[#e9e2ff] text-[#5e4bb0] font-bold text-xs transition-all flex items-center gap-2"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Mock Interview</span>
            </Link>

            <Link
              href="/elara"
              className="px-4 py-3 rounded-2xl bg-white dark:bg-zinc-800 border border-[#e6e1f2] dark:border-zinc-700 text-[#241f38] dark:text-white font-bold text-xs hover:border-[#b9a7f1] transition-all flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#7561c5]" />
              <span>ELARA ✦</span>
            </Link>
          </div>
        </div>

        {/* KPI Stats Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <div className="p-5 rounded-2xl border border-[#e6e1f2] dark:border-zinc-800 bg-white dark:bg-zinc-900 space-y-1.5 shadow-2xs">
            <div className="flex items-center justify-between text-[#6b6482] text-xs font-medium">
              <span>Placement Readiness</span>
              <Target className="w-4 h-4 text-[#7561c5]" />
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-[#241f38] dark:text-white">
              {readiness.overallPercent}%
            </div>
            <div className="text-[11px] text-[#7561c5] font-semibold">
              {readiness.completedCount}/{readiness.totalLessons} lessons complete
            </div>
          </div>

          <div className="p-5 rounded-2xl border border-[#e6e1f2] dark:border-zinc-800 bg-white dark:bg-zinc-900 space-y-1.5 shadow-2xs">
            <div className="flex items-center justify-between text-[#6b6482] text-xs font-medium">
              <span>XP &amp; Daily Goal</span>
              <Zap className="w-4 h-4 text-[#7561c5] fill-current" />
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-[#7561c5]">
              {learner.totalXp} <span className="text-sm font-medium text-[#6b6482]">XP</span>
            </div>
            <div className="h-1.5 rounded-full bg-[#f1edfd] overflow-hidden">
              <div
                className="h-full bg-[#7561c5] rounded-full"
                style={{ width: `${dailyPct}%` }}
              />
            </div>
          </div>

          <div className="p-5 rounded-2xl border border-[#e6e1f2] dark:border-zinc-800 bg-white dark:bg-zinc-900 space-y-1.5 shadow-2xs">
            <div className="flex items-center justify-between text-[#6b6482] text-xs font-medium">
              <span>Learning Streak</span>
              <Flame className="w-4 h-4 text-amber-500 fill-amber-500" />
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-amber-600">
              {learner.streakDays} <span className="text-sm font-normal text-[#6b6482]">Days</span>
            </div>
            <div className="text-[11px] text-[#6b6482]">
              Avg mock score: <strong className="text-[#241f38] dark:text-white">{averageScore}/100</strong>
            </div>
          </div>

          <div className="p-5 rounded-2xl border border-[#e6e1f2] dark:border-zinc-800 bg-white dark:bg-zinc-900 space-y-1.5 shadow-2xs">
            <div className="flex items-center justify-between text-[#6b6482] text-xs font-medium">
              <span>ATS Resume Score</span>
              <FileText className="w-4 h-4 text-[#7561c5]" />
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-[#241f38] dark:text-white">
              {resume ? `${resume.atsScore}%` : "Not Audited"}
            </div>
            <Link href="/resume" className="inline-block text-[11px] text-[#7561c5] font-semibold hover:underline">
              {resume ? "View extracted skills →" : "Upload resume now →"}
            </Link>
          </div>
        </div>

        {/* Weak Areas Revision Banner (if any) */}
        <div className="p-5 rounded-2xl border border-[#dcd2f9] dark:border-zinc-800 bg-white dark:bg-zinc-900 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                learner.weakItems.length > 0
                  ? "bg-amber-100 text-amber-700"
                  : "bg-[#e8f8f0] text-[#2e9e6b]"
              }`}
            >
              <RefreshCw className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#241f38] dark:text-white">
                {learner.weakItems.length > 0
                  ? `${learner.weakItems.length} Weak Area${learner.weakItems.length > 1 ? "s" : ""} Ready for Quick Revision`
                  : "Revision Deck Clear — No Weak Concepts Pending"}
              </h3>
              <p className="text-xs text-[#6b6482] dark:text-zinc-400">
                {learner.weakItems.length > 0
                  ? `Topics flagged: ${learner.weakItems
                      .slice(0, 3)
                      .map((w) => w.conceptTag)
                      .join(", ")}`
                  : "Missed concepts from lessons appear here automatically so you never carry blind spots into interviews."}
              </p>
            </div>
          </div>

          <Link
            href="/learn/revision"
            className="px-4 py-2 rounded-xl bg-[#f1edfd] hover:bg-[#e9e2ff] text-[#6352b8] font-bold text-xs whitespace-nowrap text-center"
          >
            {learner.weakItems.length > 0 ? "Revise Weak Areas →" : "Open Revision Deck"}
          </Link>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Rubric Radar Chart */}
          <div className="p-6 rounded-2xl border border-[#e6e1f2] dark:border-zinc-800 bg-white dark:bg-zinc-900 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-[#241f38] dark:text-white flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-[#7561c5]" />
                  Technical Competency Radar
                </h3>
                <p className="text-xs text-[#6b6482]">Evaluated across your mock interview responses</p>
              </div>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#f1edfd] text-[#6352b8]">
                5 Dimensions
              </span>
            </div>

            <div className="h-64 sm:h-72 w-full flex items-center justify-center">
              {mounted ? (
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="75%" data={radarData}>
                    <PolarGrid stroke="#e6e1f2" strokeDasharray="3 3" />
                    <PolarAngleAxis dataKey="subject" tick={{ fill: "#6b6482", fontSize: 11 }} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#c7bfe6" />
                    <Radar
                      name={user.name}
                      dataKey="score"
                      stroke="#7561c5"
                      fill="#8c78e0"
                      fillOpacity={0.35}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              ) : (
                <div className="w-full h-full rounded-xl bg-[#faf9fd] border border-[#eeeaf4] flex items-center justify-center text-xs text-[#6b6482]">
                  Competency Radar: Architecture 86% • Core Tech 90% • Communication 88%
                </div>
              )}
            </div>
          </div>

          {/* Historical Score Progression */}
          <div className="p-6 rounded-2xl border border-[#e6e1f2] dark:border-zinc-800 bg-white dark:bg-zinc-900 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-[#241f38] dark:text-white flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-[#2e9e6b]" />
                  Mock Score Trajectory
                </h3>
                <p className="text-xs text-[#6b6482]">Progression from baseline to latest mock</p>
              </div>
              <span className="text-xs font-semibold text-[#2e9e6b] bg-[#e8f8f0] px-2.5 py-0.5 rounded-full">
                +16% Growth
              </span>
            </div>

            <div className="h-64 sm:h-72 w-full">
              {mounted ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={scoreHistoryData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#7561c5" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#7561c5" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#eeeaf4" />
                    <XAxis dataKey="session" stroke="#6b6482" fontSize={11} />
                    <YAxis domain={[50, 100]} stroke="#6b6482" fontSize={11} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#ffffff",
                        borderColor: "#dcd2f9",
                        borderRadius: "0.75rem",
                        color: "#241f38",
                        fontSize: "12px",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="score"
                      stroke="#7561c5"
                      strokeWidth={2.5}
                      fillOpacity={1}
                      fill="url(#scoreGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="w-full h-full rounded-xl bg-[#faf9fd] border border-[#eeeaf4] flex items-center justify-center text-xs text-[#6b6482]">
                  Score Progression: 74 → 79 → 82 → 88 → {interviews[0]?.overallScore || 90}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Strengths & Focus Areas */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 rounded-2xl border border-[#e6e1f2] dark:border-zinc-800 bg-white dark:bg-zinc-900 space-y-4">
            <div className="flex items-center gap-2 text-[#2e9e6b] font-bold text-sm">
              <CheckCircle2 className="w-4 h-4" />
              Top Validated Strengths
            </div>
            <div className="space-y-2.5">
              <div className="p-3 rounded-xl bg-[#e8f8f0] border border-[#bfe8d3] text-xs text-[#1d6343]">
                <strong>React Concurrent Execution:</strong> Fluent with Fiber trees and `startTransition` responsiveness.
              </div>
              <div className="p-3 rounded-xl bg-[#e8f8f0] border border-[#bfe8d3] text-xs text-[#1d6343]">
                <strong>Redis Concurrency:</strong> Solid grasp of atomic operations for high-traffic reservations.
              </div>
              <div className="p-3 rounded-xl bg-[#e8f8f0] border border-[#bfe8d3] text-xs text-[#1d6343]">
                <strong>STAR Communication:</strong> Clear structure linking engineering actions to measurable outcomes.
              </div>
            </div>
          </div>

          <div className="p-6 rounded-2xl border border-[#e6e1f2] dark:border-zinc-800 bg-white dark:bg-zinc-900 space-y-4">
            <div className="flex items-center gap-2 text-amber-600 font-bold text-sm">
              <AlertCircle className="w-4 h-4" />
              Recommended Focus Areas
            </div>
            <div className="space-y-2.5">
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950">
                <strong>Interaction to Next Paint (INP):</strong> Practice breaking up long main-thread tasks cleanly.
              </div>
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950">
                <strong>Compensating Transactions:</strong> Expand on handling partial failures across DB + queues.
              </div>
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950">
                <strong>SQL Query Optimization:</strong> Review composite indexes and `EXPLAIN ANALYZE`.
              </div>
            </div>
          </div>
        </div>

        {/* Past Mock Interviews Table */}
        <div className="rounded-2xl border border-[#e6e1f2] dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden shadow-2xs">
          <div className="p-6 border-b border-[#eeeaf4] dark:border-zinc-800 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-[#241f38] dark:text-white">
                Recent Mock Interviews
              </h3>
              <p className="text-xs text-[#6b6482]">
                Review detailed answers, scores, and AI hiring critiques
              </p>
            </div>
            <Link
              href="/interview/new"
              className="text-xs font-bold text-[#7561c5] hover:underline flex items-center gap-1"
            >
              Take New Interview <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#faf9fd] dark:bg-zinc-950/60 text-[#6b6482] uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3 px-6">Track &amp; Level</th>
                  <th className="py-3 px-6">Date</th>
                  <th className="py-3 px-6">Score</th>
                  <th className="py-3 px-6">Hiring Verdict</th>
                  <th className="py-3 px-6 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eeeaf4] dark:divide-zinc-800">
                {interviews.map((item) => {
                  const verdict = getVerdictDetails(item.verdict);
                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-[#faf9fd] dark:hover:bg-zinc-800/40 transition-colors"
                    >
                      <td className="py-4 px-6 font-medium text-[#241f38] dark:text-white">
                        <div className="flex items-center gap-2">
                          <span>{ROLE_CONFIGS[item.role]?.title || item.role}</span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#f1edfd] text-[#6352b8]">
                            {item.difficulty}
                          </span>
                        </div>
                      </td>
                      <td className="py-4 px-6 text-[#6b6482]">
                        {new Date(item.completedAt || item.createdAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                          timeZone: "UTC",
                        })}
                      </td>
                      <td className="py-4 px-6 font-bold text-[#241f38] dark:text-white">
                        {item.overallScore || 85}
                        <span className="text-[#6b6482] font-normal">/100</span>
                      </td>
                      <td className="py-4 px-6">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${verdict.color}`}
                        >
                          {verdict.label}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right">
                        <Link
                          href={`/interview/result/${item.id}`}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#f1edfd] hover:bg-[#7561c5] hover:text-white text-[#6352b8] font-semibold transition-colors"
                        >
                          <span>Scorecard</span>
                          <ExternalLink className="w-3 h-3" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

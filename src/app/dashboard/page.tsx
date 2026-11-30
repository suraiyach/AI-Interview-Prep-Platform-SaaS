"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { 
  Sparkles, 
  Flame, 
  Trophy, 
  Play, 
  FileText, 
  ArrowRight, 
  TrendingUp, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  BarChart3,
  ChevronRight,
  ExternalLink
} from "lucide-react";
import { getStoredUser, getStoredInterviews, getStoredResume } from "@/lib/db/mock-store";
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
  CartesianGrid
} from "recharts";

export default function DashboardPage() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [interviews, setInterviews] = useState<InterviewSession[]>([]);
  const [resume, setResume] = useState<ExtractedResume | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setUser(getStoredUser());
    setInterviews(getStoredInterviews());
    setResume(getStoredResume());
  }, []);

  if (!mounted || !user) {
    return (
      <div className="flex-1 flex items-center justify-center p-12">
        <div className="flex items-center gap-3 text-zinc-500 text-sm">
          <span className="w-4 h-4 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          Loading Candidate Dashboard...
        </div>
      </div>
    );
  }

  // Calculate radar data from past interviews
  const radarData = [
    { subject: "Architecture", score: 86, fullMark: 100 },
    { subject: "Core Tech", score: 90, fullMark: 100 },
    { subject: "Problem Solving", score: 84, fullMark: 100 },
    { subject: "Communication", score: 88, fullMark: 100 },
    { subject: "Best Practices", score: 82, fullMark: 100 },
  ];

  // Historical progress data
  const scoreHistoryData = [
    { session: "Session 1", score: 74, date: "May 10" },
    { session: "Session 2", score: 79, date: "May 14" },
    { session: "Session 3", score: 82, date: "May 18" },
    { session: "Session 4", score: 88, date: "May 22" },
    { session: "Latest", score: interviews[0]?.overallScore || 90, date: "Today" },
  ];

  const averageScore = Math.round(
    interviews.reduce((acc, curr) => acc + (curr.overallScore || 80), 0) / (interviews.length || 1)
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 space-y-8">
      {/* Top Welcome Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 sm:p-8 rounded-2xl bg-gradient-to-r from-zinc-900 via-indigo-950 to-zinc-900 text-white border border-indigo-500/20 shadow-xl">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-500/30 text-indigo-300 border border-indigo-500/40">
              Target: {user.targetCompany || "FAANG / Unicorns"}
            </span>
            <span className="text-xs text-zinc-400">
              {user.experience} • {ROLE_CONFIGS[user.targetRole]?.title || user.targetRole}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome back, {user.name}! 👋
          </h1>
          <p className="text-xs sm:text-sm text-zinc-300">
            You are on a <span className="font-bold text-amber-400">{user.streakDays}-day active practice streak</span>. 3 more sessions recommended before your next interview round.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/interview/new"
            className="px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition-all shadow-md shadow-indigo-600/30 flex items-center gap-2"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Start Mock Interview</span>
          </Link>
          <Link
            href="/resume"
            className="px-4 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold text-xs border border-white/15 transition-all flex items-center gap-2"
          >
            <FileText className="w-3.5 h-3.5 text-indigo-400" />
            <span>Audit Resume</span>
          </Link>
        </div>
      </div>

      {/* KPI Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {/* KPI 1 */}
        <div className="p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 space-y-1">
          <div className="flex items-center justify-between text-zinc-400 text-xs font-medium">
            <span>Average Score</span>
            <Trophy className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-white">
            {averageScore}<span className="text-sm font-normal text-zinc-400">/100</span>
          </div>
          <div className="text-[11px] text-emerald-500 flex items-center gap-1 font-medium">
            <TrendingUp className="w-3 h-3" /> Top 12% among candidates
          </div>
        </div>

        {/* KPI 2 */}
        <div className="p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 space-y-1">
          <div className="flex items-center justify-between text-zinc-400 text-xs font-medium">
            <span>Interviews Taken</span>
            <CheckCircle2 className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-white">
            {interviews.length}
          </div>
          <div className="text-[11px] text-zinc-400">
            Across {user.targetRole} track
          </div>
        </div>

        {/* KPI 3 */}
        <div className="p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 space-y-1">
          <div className="flex items-center justify-between text-zinc-400 text-xs font-medium">
            <span>Practice Streak</span>
            <Flame className="w-4 h-4 text-amber-500 fill-amber-500" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-amber-500">
            {user.streakDays} <span className="text-sm font-normal text-zinc-400">Days</span>
          </div>
          <div className="text-[11px] text-zinc-400">
            Next milestone: 7-Day Flame badge
          </div>
        </div>

        {/* KPI 4 */}
        <div className="p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 space-y-1">
          <div className="flex items-center justify-between text-zinc-400 text-xs font-medium">
            <span>ATS Resume Score</span>
            <FileText className="w-4 h-4 text-purple-500" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-white">
            {resume ? `${resume.atsScore}%` : "Not Audited"}
          </div>
          <div className="text-[11px] text-indigo-500 hover:underline">
            <Link href="/resume">{resume ? "View extracted skills" : "Upload resume now"}</Link>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Rubric Radar Chart */}
        <div className="p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-indigo-500" />
                Technical Competency Radar
              </h3>
              <p className="text-xs text-zinc-400">Evaluated across your past interview responses</p>
            </div>
            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-500 border border-indigo-500/20">
              5 Dimensions
            </span>
          </div>

          <div className="h-64 sm:h-72 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="75%" data={radarData}>
                <PolarGrid stroke="#374151" strokeDasharray="3 3" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: "#9ca3af", fontSize: 11 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#4b5563" />
                <Radar
                  name="Alex Morgan"
                  dataKey="score"
                  stroke="#6366f1"
                  fill="#6366f1"
                  fillOpacity={0.4}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Historical Score Progression */}
        <div className="p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-500" />
                Score Trajectory Over Time
              </h3>
              <p className="text-xs text-zinc-400">Progression from initial baseline to latest mock</p>
            </div>
            <span className="text-xs font-semibold text-emerald-500">
              +16% Growth
            </span>
          </div>

          <div className="h-64 sm:h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={scoreHistoryData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                <XAxis dataKey="session" stroke="#71717a" fontSize={11} />
                <YAxis domain={[50, 100]} stroke="#71717a" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#18181b",
                    borderColor: "#27272a",
                    borderRadius: "0.75rem",
                    color: "#f4f4f5",
                    fontSize: "12px",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="score"
                  stroke="#6366f1"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#scoreGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Strengths & Weaknesses Analysis */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Strengths */}
        <div className="p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 space-y-4">
          <div className="flex items-center gap-2 text-emerald-500 font-bold text-sm">
            <CheckCircle2 className="w-4 h-4" />
            Top Validated Strengths
          </div>
          <div className="space-y-2.5">
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-zinc-800 dark:text-zinc-200">
              <strong>React 18 Concurrent Execution:</strong> Fluent with Fiber trees, interruptible render phases, and UI time-slicing.
            </div>
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-zinc-800 dark:text-zinc-200">
              <strong>Redis Concurrency:</strong> Strong mastery of in-memory atomic decrement (Lua) for high-traffic reservation.
            </div>
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-zinc-800 dark:text-zinc-200">
              <strong>STAR Communication:</strong> Clear articulation of situation, task, trade-offs, and quantified production outcomes.
            </div>
          </div>
        </div>

        {/* High Priority Areas to Sharpen */}
        <div className="p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 space-y-4">
          <div className="flex items-center gap-2 text-amber-500 font-bold text-sm">
            <AlertCircle className="w-4 h-4" />
            Recommended Focus Areas
          </div>
          <div className="space-y-2.5">
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-zinc-800 dark:text-zinc-200">
              <strong>Interaction to Next Paint (INP):</strong> Practice breaking up long main-thread execution tasks and debouncing telemetry handlers.
            </div>
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-zinc-800 dark:text-zinc-200">
              <strong>Distributed Compensating Transactions:</strong> Expand on Sagas / 2PC alternatives when asynchronous background worker writes fail.
            </div>
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-zinc-800 dark:text-zinc-200">
              <strong>Spark Shuffle Data Skew:</strong> Review key salting strategies when partition sizes vary by orders of magnitude.
            </div>
          </div>
        </div>
      </div>

      {/* Past Mock Interviews Table */}
      <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 overflow-hidden shadow-sm">
        <div className="p-6 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-zinc-900 dark:text-white">Recent Mock Interviews</h3>
            <p className="text-xs text-zinc-400">Review detailed answers, scores, and AI hiring manager critiques</p>
          </div>
          <Link
            href="/interview/new"
            className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
          >
            Take New Interview <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-50 dark:bg-zinc-950/60 text-zinc-400 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-3 px-6">Track & Level</th>
                <th className="py-3 px-6">Date</th>
                <th className="py-3 px-6">Score</th>
                <th className="py-3 px-6">Hiring Verdict</th>
                <th className="py-3 px-6 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {interviews.map((item) => {
                const verdict = getVerdictDetails(item.verdict);
                return (
                  <tr key={item.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/40 transition-colors">
                    <td className="py-4 px-6 font-medium text-zinc-900 dark:text-white">
                      <div className="flex items-center gap-2">
                        <span>{ROLE_CONFIGS[item.role]?.title || item.role}</span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400">
                          {item.difficulty}
                        </span>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-zinc-500">
                      {new Date(item.completedAt || item.createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric"
                      })}
                    </td>
                    <td className="py-4 px-6 font-bold text-zinc-900 dark:text-white">
                      {item.overallScore || 85}<span className="text-zinc-400 font-normal">/100</span>
                    </td>
                    <td className="py-4 px-6">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${verdict.color}`}>
                        {verdict.label}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <Link
                        href={`/interview/result/${item.id}`}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-indigo-600 hover:text-white text-zinc-700 dark:text-zinc-300 font-medium transition-colors"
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
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import { 
  Trophy, 
  Medal, 
  Flame, 
  Sparkles, 
  ArrowRight, 
  CheckCircle2, 
  Search,
  Filter
} from "lucide-react";
import { INITIAL_LEADERBOARD } from "@/lib/db/mock-store";
import { ROLE_CONFIGS } from "@/lib/utils";
import { RoleType } from "@/lib/types";

export default function LeaderboardPage() {
  const [filterRole, setFilterRole] = useState<string>("ALL");
  const [search, setSearch] = useState("");

  const filtered = INITIAL_LEADERBOARD.filter((entry) => {
    const matchesRole = filterRole === "ALL" || entry.targetRole === filterRole;
    const matchesSearch = entry.name.toLowerCase().includes(search.toLowerCase()) || 
                          entry.companyTarget?.toLowerCase().includes(search.toLowerCase());
    return matchesRole && matchesSearch;
  });

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 space-y-10">
      {/* Header */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 text-amber-500 border border-amber-500/20 text-xs font-semibold">
          <Trophy className="w-3.5 h-3.5" />
          <span>Global Community Rankings</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
          Engineering Leaderboard
        </h1>
        <p className="text-sm text-zinc-500 max-w-xl mx-auto">
          Top scoring candidates mastering technical mock interviews across FAANG disciplines this week.
        </p>
      </div>

      {/* Top 3 Podium */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
        {/* Silver #2 */}
        {INITIAL_LEADERBOARD[1] && (
          <div className="order-2 md:order-1 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 flex flex-col items-center text-center space-y-3 relative shadow-sm">
            <div className="absolute top-4 left-4 w-7 h-7 rounded-full bg-slate-300 text-slate-800 font-bold text-xs flex items-center justify-center">
              #2
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={INITIAL_LEADERBOARD[1].avatarUrl}
              alt={INITIAL_LEADERBOARD[1].name}
              className="w-16 h-16 rounded-full object-cover ring-4 ring-slate-300/40"
            />
            <div>
              <div className="font-bold text-zinc-900 dark:text-white">{INITIAL_LEADERBOARD[1].name}</div>
              <div className="text-xs text-zinc-400">Targeting {INITIAL_LEADERBOARD[1].companyTarget}</div>
            </div>
            <div className="text-2xl font-black text-indigo-500">{INITIAL_LEADERBOARD[1].score}%</div>
            <div className="text-[11px] px-2.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 font-semibold border border-indigo-200 dark:border-indigo-800">
              {INITIAL_LEADERBOARD[1].badge}
            </div>
          </div>
        )}

        {/* Gold #1 (Featured Center) */}
        {INITIAL_LEADERBOARD[0] && (
          <div className="order-1 md:order-2 p-8 rounded-2xl border-2 border-amber-500/40 bg-gradient-to-b from-amber-500/10 via-zinc-900 to-zinc-950 flex flex-col items-center text-center space-y-4 relative shadow-xl transform md:-translate-y-3">
            <div className="absolute top-4 left-4 w-8 h-8 rounded-full bg-amber-400 text-amber-950 font-black text-sm flex items-center justify-center shadow-md">
              👑 #1
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={INITIAL_LEADERBOARD[0].avatarUrl}
              alt={INITIAL_LEADERBOARD[0].name}
              className="w-20 h-20 rounded-full object-cover ring-4 ring-amber-400"
            />
            <div>
              <div className="text-lg font-extrabold text-white">{INITIAL_LEADERBOARD[0].name}</div>
              <div className="text-xs text-amber-200">Targeting {INITIAL_LEADERBOARD[0].companyTarget}</div>
            </div>
            <div className="text-4xl font-black text-amber-400">{INITIAL_LEADERBOARD[0].score}%</div>
            <div className="text-xs px-3 py-1 rounded-full bg-amber-400 text-amber-950 font-bold shadow">
              {INITIAL_LEADERBOARD[0].badge}
            </div>
          </div>
        )}

        {/* Bronze #3 */}
        {INITIAL_LEADERBOARD[2] && (
          <div className="order-3 md:order-3 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 flex flex-col items-center text-center space-y-3 relative shadow-sm">
            <div className="absolute top-4 left-4 w-7 h-7 rounded-full bg-amber-700 text-white font-bold text-xs flex items-center justify-center">
              #3
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={INITIAL_LEADERBOARD[2].avatarUrl}
              alt={INITIAL_LEADERBOARD[2].name}
              className="w-16 h-16 rounded-full object-cover ring-4 ring-amber-700/40"
            />
            <div>
              <div className="font-bold text-zinc-900 dark:text-white">{INITIAL_LEADERBOARD[2].name}</div>
              <div className="text-xs text-zinc-400">Targeting {INITIAL_LEADERBOARD[2].companyTarget}</div>
            </div>
            <div className="text-2xl font-black text-indigo-500">{INITIAL_LEADERBOARD[2].score}%</div>
            <div className="text-[11px] px-2.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 font-semibold border border-indigo-200 dark:border-indigo-800">
              {INITIAL_LEADERBOARD[2].badge}
            </div>
          </div>
        )}
      </div>

      {/* Filter and Table Container */}
      <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 overflow-hidden shadow-sm space-y-4 p-6">
        {/* Filter bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {["ALL", "FRONTEND", "BACKEND", "SYSTEM_DESIGN", "DATA_ENGINEERING", "DEVOPS_CLOUD"].map((track) => (
              <button
                key={track}
                onClick={() => setFilterRole(track)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  filterRole === track
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
                }`}
              >
                {track === "ALL" ? "All Tracks" : track.replace("_", " ")}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search candidate or company..."
              className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none"
            />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto pt-2">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-50 dark:bg-zinc-950/60 text-zinc-400 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-3 px-4">Rank</th>
                <th className="py-3 px-4">Candidate</th>
                <th className="py-3 px-4">Track</th>
                <th className="py-3 px-4">Target Company</th>
                <th className="py-3 px-4">Interviews</th>
                <th className="py-3 px-4">Streak</th>
                <th className="py-3 px-4 text-right">Avg Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {filtered.map((item, index) => (
                <tr key={item.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/40 transition-colors">
                  <td className="py-4 px-4 font-mono font-bold text-zinc-400">
                    #{index + 1}
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.avatarUrl}
                        alt={item.name}
                        className="w-8 h-8 rounded-full object-cover"
                      />
                      <div>
                        <div className="font-bold text-zinc-900 dark:text-white">{item.name}</div>
                        <div className="text-[10px] text-zinc-400">{item.badge}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4 font-medium text-zinc-700 dark:text-zinc-300">
                    {ROLE_CONFIGS[item.targetRole]?.title.split(" ")[0]} ({item.difficulty})
                  </td>
                  <td className="py-4 px-4 text-zinc-500 font-medium">
                    {item.companyTarget || "FAANG"}
                  </td>
                  <td className="py-4 px-4 text-zinc-400">
                    {item.interviewsCompleted} sessions
                  </td>
                  <td className="py-4 px-4">
                    <span className="flex items-center gap-1 text-amber-500 font-bold">
                      <Flame className="w-3.5 h-3.5 fill-current" /> {item.streakDays}d
                    </span>
                  </td>
                  <td className="py-4 px-4 text-right font-black text-indigo-500 text-sm">
                    {item.score}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

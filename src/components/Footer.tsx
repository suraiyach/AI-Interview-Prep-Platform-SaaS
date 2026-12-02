"use client";

import Link from "next/link";
import { Sparkles } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-[#e6e1f2] dark:border-zinc-800/80 bg-white dark:bg-zinc-950/40 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 lg:gap-12">
          {/* Brand Info */}
          <div className="md:col-span-1 space-y-4">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#7561c5] to-[#b9a7f1] flex items-center justify-center text-white shadow-sm">
                <Sparkles className="w-4 h-4" />
              </div>
              <span className="font-bold text-base tracking-tight text-[#241f38] dark:text-white">
                InterviewPulse 2.0
              </span>
            </Link>
            <p className="text-xs text-[#6b6482] dark:text-zinc-400 leading-relaxed">
              Beginner-friendly full-stack developer placement platform combining bite-sized Duolingo-style lessons, coding practice, ELARA AI companion, and live voice mock interviews.
            </p>
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400 text-xs font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Learning &amp; Interview Engines Live
            </div>
          </div>

          {/* Placement Roadmap */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#241f38] dark:text-zinc-200 mb-4">
              Beginner Roadmap
            </h4>
            <ul className="space-y-2.5 text-xs text-[#6b6482] dark:text-zinc-400">
              <li>
                <Link href="/learn" className="hover:text-[#7561c5] transition-colors">
                  Full-Stack Learning Path
                </Link>
              </li>
              <li>
                <Link href="/learn/revision" className="hover:text-[#7561c5] transition-colors">
                  Weak-Area Revision Deck
                </Link>
              </li>
              <li>
                <Link href="/excel-practice" className="hover:text-[#7561c5] transition-colors">
                  Interactive Excel Lab
                </Link>
              </li>
              <li>
                <Link href="/elara" className="hover:text-[#7561c5] transition-colors">
                  ELARA ✦ Study Companion
                </Link>
              </li>
            </ul>
          </div>

          {/* Interview Tools */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#241f38] dark:text-zinc-200 mb-4">
              Interview Readiness
            </h4>
            <ul className="space-y-2.5 text-xs text-[#6b6482] dark:text-zinc-400">
              <li>
                <Link href="/interview/new" className="hover:text-[#7561c5] transition-colors">
                  Voice Mock Interviews
                </Link>
              </li>
              <li>
                <Link href="/resume" className="hover:text-[#7561c5] transition-colors">
                  ATS Resume Auditor
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-[#7561c5] transition-colors">
                  Placement Readiness Dashboard
                </Link>
              </li>
              <li>
                <Link href="/leaderboard" className="hover:text-[#7561c5] transition-colors">
                  Community Leaderboard
                </Link>
              </li>
            </ul>
          </div>

          {/* Platform */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#241f38] dark:text-zinc-200">
              Built For Beginners
            </h4>
            <div className="flex flex-wrap gap-1.5 text-[11px]">
              <span className="px-2.5 py-1 rounded-full bg-[#f1edfd] text-[#6352b8] dark:bg-zinc-800 dark:text-zinc-300 font-medium">
                Bite-Sized Lessons
              </span>
              <span className="px-2.5 py-1 rounded-full bg-[#f1edfd] text-[#6352b8] dark:bg-zinc-800 dark:text-zinc-300 font-medium">
                XP &amp; Streaks
              </span>
              <span className="px-2.5 py-1 rounded-full bg-[#f1edfd] text-[#6352b8] dark:bg-zinc-800 dark:text-zinc-300 font-medium">
                Live Coding
              </span>
              <span className="px-2.5 py-1 rounded-full bg-[#f1edfd] text-[#6352b8] dark:bg-zinc-800 dark:text-zinc-300 font-medium">
                5 Languages
              </span>
            </div>
            <p className="text-xs text-[#6b6482] dark:text-zinc-400">
              Go from zero coding confidence to shipping full-stack apps and clearing placement interviews step by step.
            </p>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#e6e1f2] dark:border-zinc-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#6b6482]">
          <div>© 2026 InterviewPulse AI 2.0. Built for full-stack developer placements.</div>
          <div className="flex items-center gap-4">
            <Link href="/pricing" className="hover:text-[#7561c5]">
              Pricing
            </Link>
            <Link href="/admin" className="hover:text-[#7561c5]">
              Admin &amp; DB
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

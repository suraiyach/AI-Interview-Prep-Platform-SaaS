"use client";

import Link from "next/link";
import { Sparkles, CheckCircle2 } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-zinc-200 dark:border-zinc-800/80 bg-zinc-50/50 dark:bg-zinc-950/40 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 lg:gap-12">
          {/* Brand Info */}
          <div className="md:col-span-1 space-y-4">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
                <Sparkles className="w-4 h-4" />
              </div>
              <span className="font-bold text-base tracking-tight text-zinc-900 dark:text-white">
                InterviewPulse
              </span>
            </Link>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed">
              The AI-powered technical interview simulator designed for modern software engineers targeting FAANG, unicorns, and high-growth startups.
            </p>
            {/* Status indicator */}
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              All AI Evaluators Operational
            </div>
          </div>

          {/* Role Tracks */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-900 dark:text-zinc-200 mb-4">
              Interview Tracks
            </h4>
            <ul className="space-y-2.5 text-sm text-zinc-600 dark:text-zinc-400">
              <li>
                <Link href="/interview/new?role=FRONTEND" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                  Frontend Engineering
                </Link>
              </li>
              <li>
                <Link href="/interview/new?role=BACKEND" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                  Backend Systems
                </Link>
              </li>
              <li>
                <Link href="/interview/new?role=SYSTEM_DESIGN" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                  System Design & Scale
                </Link>
              </li>
              <li>
                <Link href="/interview/new?role=DATA_ENGINEERING" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                  Data Engineering & Spark
                </Link>
              </li>
              <li>
                <Link href="/interview/new?role=BEHAVIORAL" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                  Behavioral (STAR Method)
                </Link>
              </li>
            </ul>
          </div>

          {/* Features */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-900 dark:text-zinc-200 mb-4">
              Product & Tools
            </h4>
            <ul className="space-y-2.5 text-sm text-zinc-600 dark:text-zinc-400">
              <li>
                <Link href="/resume" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                  AI Resume Scanner
                </Link>
              </li>
              <li>
                <Link href="/interview/new" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                  Live Voice Interviewer
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                  Skill Radar Analytics
                </Link>
              </li>
              <li>
                <Link href="/leaderboard" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                  Global Leaderboard
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                  Pricing & Pro Passes
                </Link>
              </li>
            </ul>
          </div>

          {/* Tech Stack & Badges */}
          <div className="space-y-4">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-900 dark:text-zinc-200">
              Built With Modern Stack
            </h4>
            <div className="flex flex-wrap gap-1.5 text-xs">
              <span className="px-2 py-1 rounded bg-zinc-200/60 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">Next.js 16</span>
              <span className="px-2 py-1 rounded bg-zinc-200/60 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">Tailwind CSS</span>
              <span className="px-2 py-1 rounded bg-zinc-200/60 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">shadcn/ui</span>
              <span className="px-2 py-1 rounded bg-zinc-200/60 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">PostgreSQL</span>
              <span className="px-2 py-1 rounded bg-zinc-200/60 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">Prisma</span>
              <span className="px-2 py-1 rounded bg-zinc-200/60 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">Web Speech API</span>
            </div>
            <p className="text-xs text-zinc-400">
              Empowering engineers worldwide to practice realistically, conquer interview anxiety, and land their dream offers.
            </p>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-zinc-200 dark:border-zinc-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <div>
            © 2026 InterviewPulse AI. Designed for software engineering excellence.
          </div>
          <div className="flex items-center gap-6">
            <Link href="/pricing" className="hover:underline">Privacy Policy</Link>
            <Link href="/pricing" className="hover:underline">Terms of Service</Link>
            <Link href="/admin" className="hover:underline text-indigo-600 dark:text-indigo-400">Admin Console</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import { 
  Sparkles, 
  CheckCircle2, 
  ArrowRight, 
  Zap, 
  ShieldCheck, 
  HelpCircle,
  Check
} from "lucide-react";
import confetti from "canvas-confetti";
import { getStoredUser, saveStoredUser } from "@/lib/db/mock-store";

export default function PricingPage() {
  const [annual, setAnnual] = useState(true);
  const [upgraded, setUpgraded] = useState(false);

  const handleUpgrade = (planName: string) => {
    const user = getStoredUser();
    saveStoredUser({
      ...user,
      streakDays: user.streakDays + 1
    });
    setUpgraded(true);
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 }
    });
    setTimeout(() => setUpgraded(false), 3500);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-12">
      {/* Header */}
      <div className="text-center space-y-4 max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-500 border border-indigo-500/20 text-xs font-semibold">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Simple, Honest Pricing</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
          Level up your interview game. Land your target offer.
        </h1>
        <p className="text-sm sm:text-base text-zinc-500">
          Prepare with unlimited real-time AI mock sessions, speech transcription, resume-tailored questions, and senior rubric grading.
        </p>

        {/* Monthly / Annual Toggle */}
        <div className="pt-4 flex items-center justify-center gap-3">
          <span className={`text-xs font-semibold ${!annual ? "text-indigo-600 dark:text-indigo-400" : "text-zinc-500"}`}>
            Monthly
          </span>
          <button
            onClick={() => setAnnual(!annual)}
            className="w-12 h-6 rounded-full bg-zinc-200 dark:bg-zinc-800 p-1 flex items-center transition-colors"
          >
            <div
              className={`w-4 h-4 rounded-full bg-indigo-600 transition-transform ${
                annual ? "translate-x-6" : "translate-x-0"
              }`}
            />
          </button>
          <span className={`text-xs font-semibold flex items-center gap-1.5 ${annual ? "text-indigo-600 dark:text-indigo-400" : "text-zinc-500"}`}>
            Yearly
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 font-bold">
              Save 25%
            </span>
          </span>
        </div>
      </div>

      {upgraded && (
        <div className="max-w-md mx-auto p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-semibold text-center flex items-center justify-center gap-2 animate-in fade-in duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          <span>Congratulations! Your Engineer Pro Pass is now active.</span>
        </div>
      )}

      {/* Pricing Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
        {/* Starter Free */}
        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-8 space-y-6 flex flex-col justify-between">
          <div className="space-y-4">
            <div>
              <h3 className="text-xl font-bold text-zinc-900 dark:text-white">Starter Free</h3>
              <p className="text-xs text-zinc-500 mt-1">Foundational interview preparation</p>
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-4xl font-extrabold text-zinc-900 dark:text-white">$0</span>
              <span className="text-xs text-zinc-400">/ forever</span>
            </div>
            <ul className="space-y-3 text-xs text-zinc-600 dark:text-zinc-300">
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-500" /> 3 mock interviews per week
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-500" /> Standard questions across 8 tracks
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-500" /> Basic answer score & feedback
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-500" /> 1 resume ATS audit
              </li>
            </ul>
          </div>

          <Link
            href="/interview/new"
            className="w-full py-3 rounded-xl border border-zinc-300 dark:border-zinc-700 text-center text-xs font-semibold text-zinc-800 dark:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          >
            Start Practicing Free
          </Link>
        </div>

        {/* Engineer Pro (Highlighted) */}
        <div className="relative rounded-2xl border-2 border-indigo-500 bg-gradient-to-b from-indigo-500/10 via-zinc-900 to-zinc-950 p-8 space-y-6 flex flex-col justify-between shadow-2xl">
          <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-indigo-600 text-[10px] font-bold uppercase tracking-wider text-white shadow-md">
            Most Popular
          </div>

          <div className="space-y-4">
            <div>
              <h3 className="text-xl font-bold text-white">Engineer Pro</h3>
              <p className="text-xs text-zinc-400 mt-1">Accelerate your path to top tech offers</p>
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-4xl font-extrabold text-white">
                ${annual ? "14" : "19"}
              </span>
              <span className="text-xs text-zinc-400">/ month, billed {annual ? "annually" : "monthly"}</span>
            </div>
            <ul className="space-y-3 text-xs text-zinc-200">
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-indigo-400" /> Unlimited AI mock interviews
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-indigo-400" /> Interactive AI voice mode (audio in/out)
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-indigo-400" /> Unlimited resume ATS audits & tailoring
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-indigo-400" /> Comprehensive rubric radar & weakness roadmaps
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-indigo-400" /> Shareable verified result cards
              </li>
            </ul>
          </div>

          <button
            onClick={() => handleUpgrade("Pro")}
            className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-center text-xs font-bold text-white shadow-lg shadow-indigo-600/30 transition-all flex items-center justify-center gap-2"
          >
            <Zap className="w-3.5 h-3.5 fill-current" />
            <span>Unlock Engineer Pro Now</span>
          </button>
        </div>

        {/* Bootcamp & University */}
        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-8 space-y-6 flex flex-col justify-between">
          <div className="space-y-4">
            <div>
              <h3 className="text-xl font-bold text-zinc-900 dark:text-white">Bootcamp & Campus</h3>
              <p className="text-xs text-zinc-500 mt-1">For cohorts, universities & engineering teams</p>
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-4xl font-extrabold text-zinc-900 dark:text-white">
                ${annual ? "79" : "99"}
              </span>
              <span className="text-xs text-zinc-400">/ cohort / mo</span>
            </div>
            <ul className="space-y-3 text-xs text-zinc-600 dark:text-zinc-300">
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-500" /> Up to 50 candidate seats
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-500" /> Instructor analytics dashboard
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-500" /> Custom question bank upload
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-500" /> CSV candidate export & dedicated support
              </li>
            </ul>
          </div>

          <button
            onClick={() => handleUpgrade("Campus")}
            className="w-full py-3 rounded-xl border border-zinc-300 dark:border-zinc-700 text-center text-xs font-semibold text-zinc-800 dark:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          >
            Start Cohort Pass
          </button>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useState, useRef } from "react";
import { InterviewSession } from "@/lib/types";
import { getVerdictDetails, ROLE_CONFIGS } from "@/lib/utils";
import { SUPPORTED_LANGUAGES } from "@/lib/voice/languages";
import { Share2, Check, Download, ShieldCheck } from "lucide-react";
import confetti from "canvas-confetti";

interface ShareCardProps {
  interview: InterviewSession;
  candidateName?: string;
}

export function ShareCard({ interview, candidateName = "Alex Morgan" }: ShareCardProps) {
  const [copied, setCopied] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const verdictInfo = getVerdictDetails(interview.verdict);
  const roleConfig = ROLE_CONFIGS[interview.role];
  const langConfig = SUPPORTED_LANGUAGES[interview.selectedLanguage || "en-US"] || SUPPORTED_LANGUAGES["en-US"];

  const handleCopyLink = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      confetti({
        particleCount: 40,
        spread: 60,
        origin: { y: 0.8 },
      });
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleShareTwitter = () => {
    const text = `I completed an AI technical interview on InterviewPulse (${roleConfig?.title || "Engineering"}) and scored ${interview.overallScore}/100 (${verdictInfo.label})! 🚀 Test your technical readiness:`;
    const url = typeof window !== "undefined" ? window.location.href : "https://interviewpulse.ai";
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`, "_blank");
  };

  const handleShareLinkedIn = () => {
    const url = typeof window !== "undefined" ? window.location.href : "https://interviewpulse.ai";
    window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`, "_blank");
  };

  return (
    <div className="space-y-4 text-left">
      {/* The Printable / Renderable Result Card */}
      <div
        ref={cardRef}
        className="relative overflow-hidden rounded-xl p-6 sm:p-8 bg-[#0c0c0f] text-white border border-white/10 shadow-2xl"
      >
        {/* Subtle grid line backdrop */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />

        {/* Top Header */}
        <div className="relative z-10 flex items-center justify-between border-b border-white/10 pb-4 mb-6">
          <div className="flex items-center gap-2.5">
            <div className="w-6 h-6 rounded bg-indigo-600 flex items-center justify-center text-white text-xs font-bold font-mono">
              IP
            </div>
            <span className="font-bold tracking-tight text-xs text-zinc-200 uppercase">
              InterviewPulse AI • Verified Technical Screening
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs text-zinc-400 font-mono">
            <span>{new Date(interview.completedAt || interview.createdAt).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric"
            })}</span>
          </div>
        </div>

        {/* Score & Candidate Info */}
        <div className="relative z-10 grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
          <div className="sm:col-span-8 space-y-2">
            <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              {candidateName}
            </h3>
            <p className="text-sm text-zinc-400 font-medium">
              {roleConfig?.title || interview.role} • {interview.difficulty} Level
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-2">
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded text-xs font-semibold border ${verdictInfo.color}`}>
                Verdict: {verdictInfo.label}
              </span>

              {interview.selectedLanguage && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-xs font-medium bg-zinc-800 text-zinc-300 border border-zinc-700">
                  <span>{langConfig.flag}</span>
                  <span>{langConfig.name}</span>
                </span>
              )}

              <span className="text-xs text-zinc-400 font-mono">
                {interview.totalQuestions} Questions Evaluated
              </span>
            </div>
          </div>

          {/* Big Score Box */}
          <div className="sm:col-span-4 flex flex-col items-center justify-center p-4 rounded-lg bg-zinc-900/90 border border-white/10">
            <div className="flex items-baseline">
              <span className="text-5xl font-black tracking-tight text-white">
                {interview.overallScore || 85}
              </span>
              <span className="text-lg text-zinc-500 font-bold ml-1">/100</span>
            </div>
            <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 mt-1">
              Overall Rubric Score
            </span>
          </div>
        </div>

        {/* Rubric Dimensions */}
        {interview.radarScores && (
          <div className="relative z-10 grid grid-cols-2 sm:grid-cols-5 gap-2 mt-6 pt-5 border-t border-white/10 text-center">
            <div className="p-2.5 rounded bg-zinc-900/60 border border-white/5">
              <div className="text-[10px] text-zinc-400">Architecture</div>
              <div className="text-sm font-bold text-zinc-100">{interview.radarScores.architecture}%</div>
            </div>
            <div className="p-2.5 rounded bg-zinc-900/60 border border-white/5">
              <div className="text-[10px] text-zinc-400">Core Tech</div>
              <div className="text-sm font-bold text-zinc-100">{interview.radarScores.coreTech}%</div>
            </div>
            <div className="p-2.5 rounded bg-zinc-900/60 border border-white/5">
              <div className="text-[10px] text-zinc-400">Problem Solving</div>
              <div className="text-sm font-bold text-zinc-100">{interview.radarScores.problemSolving}%</div>
            </div>
            <div className="p-2.5 rounded bg-zinc-900/60 border border-white/5">
              <div className="text-[10px] text-zinc-400">Communication</div>
              <div className="text-sm font-bold text-zinc-100">{interview.radarScores.communication}%</div>
            </div>
            <div className="p-2.5 rounded bg-zinc-900/60 border border-white/5 col-span-2 sm:col-span-1">
              <div className="text-[10px] text-zinc-400">Best Practices</div>
              <div className="text-sm font-bold text-zinc-100">{interview.radarScores.bestPractices}%</div>
            </div>
          </div>
        )}

        {/* Card Footer Watermark */}
        <div className="relative z-10 flex items-center justify-between mt-5 pt-3 border-t border-white/5 text-[11px] text-zinc-500 font-mono">
          <span>Session: {interview.id.substring(0, 16)}</span>
          <span className="flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            interviewpulse.ai/verify
          </span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          onClick={handleCopyLink}
          className="flex-1 min-w-[140px] flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 text-xs font-semibold hover:bg-zinc-800 dark:hover:bg-zinc-100 transition-colors shadow-sm"
        >
          {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Share2 className="w-4 h-4" />}
          <span>{copied ? "Link copied!" : "Copy share link"}</span>
        </button>

        <button
          onClick={handleShareTwitter}
          className="flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800 text-xs font-medium transition-colors"
        >
          <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
          </svg>
          <span>Post on X</span>
        </button>

        <button
          onClick={handleShareLinkedIn}
          className="flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800 text-xs font-medium transition-colors"
        >
          <svg className="w-3.5 h-3.5 fill-current text-[#0A66C2]" viewBox="0 0 24 24">
            <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/>
          </svg>
          <span>Share on LinkedIn</span>
        </button>
      </div>
    </div>
  );
}

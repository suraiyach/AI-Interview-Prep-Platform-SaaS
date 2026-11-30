"use client";

import { useEffect, useState, use, Suspense } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { 
  Trophy, 
  Sparkles, 
  ArrowRight, 
  CheckCircle2, 
  AlertCircle, 
  BookOpen, 
  Clock, 
  Layers, 
  RotateCcw, 
  LayoutDashboard,
  Check,
  X,
  Mic,
  Activity,
  Gauge,
  Copy,
  Briefcase
} from "lucide-react";
import { getStoredInterviews, getStoredUser } from "@/lib/db/mock-store";
import { InterviewSession, UserProfile } from "@/lib/types";
import { getVerdictDetails, ROLE_CONFIGS, formatSeconds } from "@/lib/utils";
import { SUPPORTED_LANGUAGES } from "@/lib/voice/languages";
import { ShareCard } from "@/components/ShareCard";
import confetti from "canvas-confetti";

function InterviewResultContent({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const resolvedParams = use(params);
  const interviewId = resolvedParams.id;

  const [session, setSession] = useState<InterviewSession | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [bulletCopied, setBulletCopied] = useState(false);

  useEffect(() => {
    setUser(getStoredUser());
    const list = getStoredInterviews();
    const found = list.find((s) => s.id === interviewId);
    if (found) {
      setSession(found);
      confetti({
        particleCount: 100,
        spread: 80,
        origin: { y: 0.5 },
      });
    } else {
      router.push("/dashboard");
    }
  }, [interviewId, router]);

  if (!session) {
    return (
      <div className="flex-1 flex items-center justify-center p-12">
        <div className="flex items-center gap-3 text-zinc-500 text-sm">
          <span className="w-4 h-4 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          Loading interview scorecard...
        </div>
      </div>
    );
  }

  const verdict = getVerdictDetails(session.verdict);
  const roleConfig = ROLE_CONFIGS[session.role];
  const langConfig = SUPPORTED_LANGUAGES[session.selectedLanguage || "en-US"] || SUPPORTED_LANGUAGES["en-US"];

  const resumeBullet = "Integrated neural TTS with a custom cloned interviewer voice across 4 languages, with streaming audio for sub-second response start.";

  const handleCopyBullet = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(resumeBullet);
      setBulletCopied(true);
      setTimeout(() => setBulletCopied(false), 2500);
    }
  };

  // Compute aggregate voice stats across answers
  const voiceAnswers = session.answers.filter(a => a.voiceMetrics);
  const avgWpm = voiceAnswers.length > 0 
    ? Math.round(voiceAnswers.reduce((sum, a) => sum + (a.voiceMetrics?.wpm || 0), 0) / voiceAnswers.length)
    : 135;
  const avgFluency = voiceAnswers.length > 0
    ? Math.round(voiceAnswers.reduce((sum, a) => sum + (a.voiceMetrics?.fluencyScore || 0), 0) / voiceAnswers.length)
    : 90;
  const totalFillers = voiceAnswers.reduce((sum, a) => sum + (a.voiceMetrics?.fillersCount || 0), 0);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 space-y-10">
      {/* Top Banner */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 text-xs font-semibold">
          <Trophy className="w-3.5 h-3.5" />
          <span>Multilingual Voice Interview Completed</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
          Performance Scorecard
        </h1>
        <p className="text-sm text-zinc-500 max-w-xl mx-auto">
          Here is your comprehensive evaluation breakdown calibrated against senior engineering benchmarks.
        </p>
      </div>

      {/* Shareable Result Card Component */}
      <ShareCard interview={session} candidateName={user?.name || "Alex Morgan"} />

      {/* Voice Metrics Summary & Resume Bullet Generator */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Voice Analytics Box */}
        <div className="p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-2">
              <Mic className="w-4 h-4 text-indigo-500" />
              Voice & Speech Delivery Analysis
            </h3>
            <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-500 font-semibold border border-indigo-500/20">
              {langConfig.flag} {langConfig.name} ({langConfig.nativeName})
            </span>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
              <div className="text-[10px] text-zinc-400">Pace (WPM)</div>
              <div className="text-lg font-bold text-zinc-900 dark:text-white">{avgWpm}</div>
              <div className="text-[10px] text-emerald-500 font-medium">Ideal cadence</div>
            </div>

            <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
              <div className="text-[10px] text-zinc-400">Fluency</div>
              <div className="text-lg font-bold text-indigo-500">{avgFluency}%</div>
              <div className="text-[10px] text-zinc-400">Speech clarity</div>
            </div>

            <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
              <div className="text-[10px] text-zinc-400">Fillers Used</div>
              <div className="text-lg font-bold text-amber-500">{totalFillers}</div>
              <div className="text-[10px] text-zinc-400">Across answers</div>
            </div>
          </div>

          <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
            Your verbal answers in <strong>{langConfig.name}</strong> exhibited steady technical pacing with low hesitation. Maintaining pauses rather than filler words reinforces senior authority.
          </p>
        </div>

        {/* Resume Bullet Generator Card */}
        <div className="p-6 rounded-2xl border border-indigo-500/30 bg-gradient-to-br from-indigo-950/40 via-zinc-900/60 to-zinc-950 text-white space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-indigo-400" />
              <span className="text-sm font-bold">Resume Bullet Highlight</span>
            </div>
            <span className="text-[10px] uppercase font-bold text-indigo-400 px-2 py-0.5 rounded bg-indigo-500/20">
              Interview Ready
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-black/40 border border-white/10 text-xs font-mono text-indigo-200 leading-relaxed">
            &ldquo;{resumeBullet}&rdquo;
          </div>

          <div className="flex items-center justify-between pt-1">
            <span className="text-[11px] text-zinc-400">Add to your CV under Projects</span>
            <button
              onClick={handleCopyBullet}
              className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold flex items-center gap-1.5 transition-colors shadow"
            >
              {bulletCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{bulletCopied ? "Bullet Copied!" : "Copy Bullet"}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Action Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/40">
        <div className="flex items-center gap-3">
          <Link
            href="/interview/new"
            className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition-colors flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Practice Another Session</span>
          </Link>
          <Link
            href="/dashboard"
            className="px-4 py-2 rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-800 dark:text-white font-semibold text-xs transition-colors flex items-center gap-1.5"
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            <span>Dashboard</span>
          </Link>
        </div>

        <span className="text-xs text-zinc-400">
          Target Role: {roleConfig?.title || session.role} ({session.difficulty})
        </span>
      </div>

      {/* Detailed Question by Question Review */}
      <div className="space-y-6">
        <div className="border-b border-zinc-200 dark:border-zinc-800 pb-3">
          <h3 className="text-lg font-bold text-zinc-900 dark:text-white">
            Question-by-Question Breakdown
          </h3>
          <p className="text-xs text-zinc-400">
            Compare your spoken responses against expected key points and exemplary model responses.
          </p>
        </div>

        <div className="space-y-6">
          {session.answers.map((ans, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-6 sm:p-8 space-y-5 shadow-sm"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-200 dark:border-zinc-800 pb-4">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-indigo-600 text-white text-xs font-bold flex items-center justify-center">
                    {idx + 1}
                  </span>
                  <span className="text-xs font-bold uppercase tracking-wider text-indigo-500">
                    {ans.category}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  {ans.voiceMetrics && (
                    <span className="text-xs px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 font-medium">
                      ⚡ {ans.voiceMetrics.wpm} WPM • {ans.voiceMetrics.fluencyScore}% Fluency
                    </span>
                  )}
                  <span className="text-xs text-zinc-400 font-mono">
                    Time: {formatSeconds(ans.timeSpentSec)}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                    Score: {ans.evaluation?.score || 85}/100
                  </span>
                </div>
              </div>

              {/* Question */}
              <div className="space-y-1">
                <div className="text-xs font-semibold text-zinc-400">Question Prompt:</div>
                <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  {ans.questionText}
                </p>
              </div>

              {/* Candidate's Answer */}
              <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-1">
                <div className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
                  Your Answer:
                </div>
                <p className="text-xs text-zinc-800 dark:text-zinc-200 whitespace-pre-wrap leading-relaxed">
                  {ans.candidateAnswer}
                </p>
              </div>

              {/* AI Critique */}
              {ans.evaluation && (
                <div className="space-y-3 pt-2">
                  <div className="text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed">
                    <strong>Interviewer Feedback:</strong> {ans.evaluation.critique}
                  </div>

                  {/* Strengths & Improvements */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-300 space-y-1">
                      <div className="font-bold flex items-center gap-1">
                        <Check className="w-3.5 h-3.5 text-emerald-500" /> What Went Well:
                      </div>
                      <ul className="list-disc pl-4 space-y-0.5">
                        {ans.evaluation.strengths.map((s, i) => (
                          <li key={i}>{s}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-300 space-y-1">
                      <div className="font-bold flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5 text-amber-500" /> Recommended Enhancements:
                      </div>
                      <ul className="list-disc pl-4 space-y-0.5">
                        {ans.evaluation.improvements.map((im, i) => (
                          <li key={i}>{im}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Model Answer */}
                  <div className="p-4 rounded-xl bg-indigo-500/5 border border-indigo-500/20 text-xs space-y-1.5">
                    <div className="font-bold text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5" /> Exemplary Model Response ({langConfig.name}):
                    </div>
                    <p className="text-zinc-700 dark:text-zinc-300 italic leading-relaxed">
                      {ans.evaluation.modelAnswer}
                    </p>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function InterviewResultPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense
      fallback={
        <div className="flex-1 flex items-center justify-center p-12">
          <div className="flex items-center gap-3 text-zinc-500 text-sm">
            <span className="w-4 h-4 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
            Loading scorecard...
          </div>
        </div>
      }
    >
      <InterviewResultContent params={params} />
    </Suspense>
  );
}

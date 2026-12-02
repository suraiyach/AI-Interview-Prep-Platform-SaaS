"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Zap,
  BookOpen,
  Sparkles,
  Award,
} from "lucide-react";
import confetti from "canvas-confetti";
import {
  getLearnerState,
  resolveWeakConcept,
  WeakConceptItem,
} from "@/lib/learn/progress-store";

export default function RevisionPage() {
  const [weakItems, setWeakItems] = useState<WeakConceptItem[]>([]);
  const [totalXp, setTotalXp] = useState(0);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [selectedOpt, setSelectedOpt] = useState<string>("");
  const [feedback, setFeedback] = useState<{ passed: boolean; msg: string } | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    Promise.resolve().then(() => {
      setMounted(true);
      const s = getLearnerState();
      setWeakItems(s.weakItems);
      setTotalXp(s.totalXp);
      if (s.weakItems.length > 0) {
        setActiveId(s.weakItems[0].id);
      }
    });
  }, []);

  if (!mounted) {
    return (
      <div className="flex-1 flex items-center justify-center p-12 text-sm text-[#6b6482]">
        Loading revision deck...
      </div>
    );
  }

  const activeItem = weakItems.find((w) => w.id === activeId) || weakItems[0];

  const handleCheck = () => {
    if (!activeItem) return;
    if (activeItem.options && activeItem.options.length > 0) {
      if (!selectedOpt) return;
      const passed = selectedOpt === activeItem.correctAnswer;
      if (passed) {
        const nextState = resolveWeakConcept(activeItem.id, 15);
        setFeedback({
          passed: true,
          msg: `Mastered! +15 Bonus XP earned. ${activeItem.explanation}`,
        });
        setTimeout(() => {
          setWeakItems(nextState.weakItems);
          setTotalXp(nextState.totalXp);
          setSelectedOpt("");
          setFeedback(null);
          if (nextState.weakItems.length > 0) {
            setActiveId(nextState.weakItems[0].id);
          } else {
            confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
          }
        }, 1200);
      } else {
        setFeedback({
          passed: false,
          msg: `Not quite yet — remember: ${activeItem.explanation}`,
        });
      }
    } else {
      // Coding / self-reviewed weak spot
      const nextState = resolveWeakConcept(activeItem.id, 15);
      setWeakItems(nextState.weakItems);
      setTotalXp(nextState.totalXp);
      setFeedback(null);
      if (nextState.weakItems.length > 0) {
        setActiveId(nextState.weakItems[0].id);
      } else {
        confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
      }
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#f7f6fa] dark:bg-[#0d0b14] py-8 px-4">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <Link
              href="/learn"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7561c5] hover:underline"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Learning Roadmap</span>
            </Link>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#241f38] dark:text-white tracking-tight">
              Weak-Area Revision Deck
            </h1>
            <p className="text-xs sm:text-sm text-[#6b6482] dark:text-zinc-400">
              Concepts you missed during lessons automatically appear here so you can master them and earn +15 Bonus XP each.
            </p>
          </div>

          <div className="px-4 py-2 rounded-2xl bg-white dark:bg-zinc-900 border border-[#e6e1f2] dark:border-zinc-800 text-xs font-bold text-[#7561c5] flex items-center gap-1.5 shadow-2xs">
            <Zap className="w-4 h-4 fill-current" />
            <span>{totalXp} XP</span>
          </div>
        </div>

        {weakItems.length === 0 ? (
          <div className="p-10 rounded-3xl bg-white dark:bg-zinc-900 border border-[#dcd2f9] dark:border-zinc-800 text-center space-y-5 shadow-sm">
            <div className="w-16 h-16 mx-auto rounded-full bg-[#e8f8f0] text-[#2e9e6b] flex items-center justify-center">
              <Award className="w-8 h-8" />
            </div>
            <div className="space-y-1.5">
              <h2 className="text-xl font-extrabold text-[#241f38] dark:text-white">
                Zero Weak Spots Right Now!
              </h2>
              <p className="text-sm text-[#6b6482] max-w-md mx-auto">
                Everything you&apos;ve practiced so far is clear. Continue your full-stack roadmap or test yourself in a voice mock interview.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-3">
              <Link
                href="/learn"
                className="px-5 py-2.5 rounded-xl bg-[#7561c5] hover:bg-[#6550b5] text-white font-bold text-xs flex items-center gap-1.5"
              >
                <BookOpen className="w-4 h-4" />
                <span>Continue Roadmap</span>
              </Link>
              <Link
                href="/interview/new"
                className="px-5 py-2.5 rounded-xl bg-[#f1edfd] hover:bg-[#e9e2ff] text-[#6352b8] font-bold text-xs flex items-center gap-1.5"
              >
                <Sparkles className="w-4 h-4" />
                <span>Take Mock Interview</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Queue */}
            <div className="lg:col-span-4 space-y-2.5">
              <div className="text-xs font-bold uppercase tracking-wider text-[#6b6482] px-1">
                Needs Review ({weakItems.length})
              </div>
              {weakItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveId(item.id);
                    setSelectedOpt("");
                    setFeedback(null);
                  }}
                  className={`w-full p-3.5 rounded-2xl border text-left transition-all space-y-1 ${
                    activeItem?.id === item.id
                      ? "bg-white dark:bg-zinc-900 border-[#7561c5] shadow-sm"
                      : "bg-white/60 dark:bg-zinc-900/50 border-[#e6e1f2] dark:border-zinc-800 hover:border-[#b9a7f1]"
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-bold text-[#7561c5]">{item.conceptTag}</span>
                    <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 font-semibold">
                      {item.missedCount}x
                    </span>
                  </div>
                  <div className="text-xs font-semibold text-[#241f38] dark:text-white truncate">
                    {item.lessonTitle}
                  </div>
                </button>
              ))}
            </div>

            {/* Right Active Review Card */}
            {activeItem && (
              <div className="lg:col-span-8 p-6 sm:p-8 rounded-3xl bg-white dark:bg-zinc-900 border border-[#e6e1f2] dark:border-zinc-800 shadow-[0_12px_32px_rgba(117,97,197,0.08)] space-y-5">
                <div className="flex items-center justify-between">
                  <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-bold flex items-center gap-1.5">
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>{activeItem.conceptTag}</span>
                  </span>
                  <Link
                    href={`/learn/${activeItem.lessonId}`}
                    className="text-xs font-semibold text-[#7561c5] hover:underline"
                  >
                    Revisit Lesson →
                  </Link>
                </div>

                <h2 className="text-lg font-bold text-[#241f38] dark:text-white">
                  {activeItem.prompt}
                </h2>

                {activeItem.options && activeItem.options.length > 0 ? (
                  <div className="space-y-2.5">
                    {activeItem.options.map((opt, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setSelectedOpt(opt)}
                        className={`w-full p-3.5 rounded-2xl border-2 text-left text-sm font-medium transition-all flex items-center gap-3 ${
                          selectedOpt === opt
                            ? "border-[#7561c5] bg-[#f5f2fe] dark:bg-indigo-950/40"
                            : "border-[#e6e1f2] dark:border-zinc-800 hover:border-[#b9a7f1]"
                        }`}
                      >
                        <span className="w-6 h-6 rounded-lg bg-[#f1edfd] text-[#6352b8] font-mono text-xs font-bold flex items-center justify-center">
                          {String.fromCharCode(65 + idx)}
                        </span>
                        <span>{opt}</span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 rounded-2xl bg-[#f5f2fe] border border-[#dcd2f9] text-xs space-y-2">
                    <div className="font-bold text-[#6352b8]">Key Solution Reference:</div>
                    <pre className="font-mono text-[#241f38] whitespace-pre-wrap">
                      {activeItem.correctAnswer}
                    </pre>
                    <p className="text-[#6b6482]">{activeItem.explanation}</p>
                  </div>
                )}

                {feedback && (
                  <div
                    className={`p-3.5 rounded-2xl border flex items-start gap-2.5 text-xs ${
                      feedback.passed
                        ? "bg-[#e8f8f0] border-[#9fdcc0] text-[#1d6343]"
                        : "bg-[#fdecef] border-[#f4b6be] text-[#9c2a3a]"
                    }`}
                  >
                    {feedback.passed ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    )}
                    <span>{feedback.msg}</span>
                  </div>
                )}

                <div className="flex justify-end pt-2">
                  <button
                    onClick={handleCheck}
                    disabled={Boolean(activeItem.options?.length && !selectedOpt)}
                    className="px-6 py-3 rounded-2xl bg-[#7561c5] hover:bg-[#6550b5] disabled:opacity-40 text-white font-bold text-xs shadow-sm"
                  >
                    {activeItem.options?.length ? "Verify & Clear Weak Spot (+15 XP)" : "Mark Reviewed (+15 XP)"}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

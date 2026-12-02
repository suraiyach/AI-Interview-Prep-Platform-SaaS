"use client";

import { useState, use, Suspense } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  XCircle,
  Sparkles,
  Zap,
  Play,
  BookOpen,
  Lightbulb,
  Code2,
  Copy,
  Check,
  Award,
  RefreshCw,
} from "lucide-react";
import confetti from "canvas-confetti";
import { findLessonById, getAllLessons, LessonChallenge } from "@/lib/learn/curriculum";
import {
  recordLessonCompletion,
  addWeakConcept,
} from "@/lib/learn/progress-store";
import { getStoredLLMConfig } from "@/lib/db/mock-store";

function evaluateCodeChallenge(challenge: LessonChallenge, userCode: string): {
  passed: boolean;
  output: string;
} {
  const trimmed = userCode.trim();
  if (!trimmed) {
    return { passed: false, output: "Please write your code before running." };
  }

  // Keyword checks for HTML / SQL challenges
  if (challenge.testKeywords && challenge.testKeywords.length > 0) {
    const normalized = trimmed.replace(/\s+/g, " ").toLowerCase();
    const missing = challenge.testKeywords.filter(
      (kw) => !normalized.includes(kw.toLowerCase())
    );
    if (missing.length === 0) {
      return {
        passed: true,
        output: "All syntax & structure checks passed!",
      };
    }
    return {
      passed: false,
      output: `Almost there! Make sure your code includes: ${missing.join(", ")}`,
    };
  }

  // Real JavaScript execution sandbox for JS challenges
  if (challenge.expectedOutput) {
    try {
      const fn = new Function(
        `"use strict";\n${trimmed}\nreturn Boolean(${challenge.expectedOutput});`
      );
      const passed = Boolean(fn());
      return {
        passed,
        output: passed
          ? `Test assertions passed (${challenge.expectedOutput})`
          : `Tests did not pass yet. Expected: ${challenge.expectedOutput}`,
      };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Syntax error";
      return {
        passed: false,
        output: `Code Error: ${msg}`,
      };
    }
  }

  return { passed: true, output: "Checked!" };
}

function LessonRunnerContent({ params }: { params: Promise<{ lessonId: string }> }) {
  const router = useRouter();
  const resolvedParams = use(params);
  const found = findLessonById(resolvedParams.lessonId);

  // stepIndex = 0 -> Concept Intro Card; 1..N -> challenges; N+1 -> Completion Card
  const [stepIndex, setStepIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string>("");
  const [codeInput, setCodeInput] = useState<string>("");
  const [checkedResult, setCheckedResult] = useState<{
    passed: boolean;
    message: string;
  } | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [copiedCode, setCopiedCode] = useState(false);
  const [completedXp, setCompletedXp] = useState<number | null>(null);

  // Ask ELARA Tutor state
  const [tutorReply, setTutorReply] = useState<string | null>(null);
  const [tutorLoading, setTutorLoading] = useState(false);

  const unit = found?.unit;
  const lesson = found?.lesson;
  const totalChallenges = lesson?.challenges.length || 0;
  const totalSteps = totalChallenges + 1;
  const isConceptStep = stepIndex === 0;
  const isCompletedScreen = lesson ? stepIndex > totalChallenges : false;
  const currentChallenge: LessonChallenge | undefined =
    lesson && stepIndex >= 1 && stepIndex <= totalChallenges
      ? lesson.challenges[stepIndex - 1]
      : undefined;

  const goToStep = (nextIdx: number) => {
    setSelectedOption("");
    setCheckedResult(null);
    setTutorReply(null);
    const nextChallenge =
      lesson && nextIdx >= 1 && nextIdx <= totalChallenges
        ? lesson.challenges[nextIdx - 1]
        : undefined;
    setCodeInput(
      nextChallenge?.type === "code_challenge" ? nextChallenge.starterCode || "" : ""
    );
    goToStep(nextIdx);
  };

  if (!found || !lesson || !unit) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="text-2xl font-bold text-[#241f38] dark:text-white">
          Lesson not found
        </h1>
        <p className="text-sm text-[#6b6482]">
          That lesson ID doesn&apos;t exist in the roadmap.
        </p>
        <Link
          href="/learn"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#7561c5] text-white text-xs font-bold"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Roadmap
        </Link>
      </div>
    );
  }

  const progressPct = Math.min(100, Math.round((stepIndex / totalSteps) * 100));

  const handleCopySnippet = () => {
    navigator.clipboard.writeText(lesson.codeExample.code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleCheckAnswer = () => {
    if (!currentChallenge) return;

    let passed = false;
    let message = "";

    if (currentChallenge.type === "code_challenge") {
      const evalRes = evaluateCodeChallenge(currentChallenge, codeInput);
      passed = evalRes.passed;
      message = evalRes.output;
    } else {
      if (!selectedOption) return;
      passed = selectedOption === currentChallenge.correctAnswer;
      message = passed
        ? currentChallenge.explanation
        : `Not quite — expected "${currentChallenge.correctAnswer}". ${currentChallenge.explanation}`;
    }

    setCheckedResult({ passed, message });

    if (passed) {
      setCorrectCount((prev) => prev + 1);
    } else {
      // Save concept to Weak Areas Revision Deck
      addWeakConcept({
        id: currentChallenge.id,
        lessonId: lesson.id,
        lessonTitle: lesson.title,
        unitTitle: unit.title,
        conceptTag: currentChallenge.conceptTag,
        prompt: currentChallenge.prompt,
        options: currentChallenge.options,
        correctAnswer: currentChallenge.correctAnswer,
        explanation: currentChallenge.explanation,
      });
    }
  };

  const handleNextStep = () => {
    const nextIdx = stepIndex + 1;
    if (nextIdx > totalChallenges) {
      const scorePct = Math.round(
        (correctCount / Math.max(1, totalChallenges)) * 100
      );
      const earned = Math.max(15, Math.round(lesson.xpReward * (0.5 + 0.5 * (scorePct / 100))));
      recordLessonCompletion(lesson.id, scorePct, earned);
      setCompletedXp(earned);
      confetti({
        particleCount: 85,
        spread: 70,
        origin: { y: 0.6 },
      });
    }
    goToStep(nextIdx);
  };

  const handleAskElara = async () => {
    setTutorLoading(true);
    setTutorReply(null);
    const contextPrompt = currentChallenge
      ? `I'm a beginner learning "${lesson.title}" (${unit.title}). I'm stuck on this check: "${currentChallenge.prompt}". Explain the underlying concept simply in 3 short sentences without being intimidating.`
      : `I'm reading the lesson "${lesson.title}". Give me one extra beginner-friendly tip and real-world example of why interviewers ask about this.`;

    try {
      const res = await fetch("/api/elara", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [{ role: "user", content: contextPrompt }],
          voiceMode: true,
          llmConfig: getStoredLLMConfig(),
        }),
      });
      const data = await res.json();
      setTutorReply(
        data.success && data.reply
          ? data.reply
          : lesson.beginnerAnalogy
      );
    } catch {
      setTutorReply(lesson.beginnerAnalogy);
    } finally {
      setTutorLoading(false);
    }
  };

  const allLessons = getAllLessons();
  const currentPos = allLessons.findIndex((l) => l.id === lesson.id);
  const nextLesson = currentPos >= 0 && currentPos + 1 < allLessons.length ? allLessons[currentPos + 1] : null;

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#f7f6fa] dark:bg-[#0d0b14] py-8 px-4">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Top Duolingo Progress Header */}
        <div className="flex items-center gap-4">
          <Link
            href="/learn"
            className="p-2 rounded-xl bg-white dark:bg-zinc-900 border border-[#e6e1f2] dark:border-zinc-800 text-[#6b6482] hover:text-[#241f38] transition-colors"
            title="Back to roadmap"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>

          <div className="flex-1 space-y-1">
            <div className="flex items-center justify-between text-[11px] font-semibold text-[#6b6482]">
              <span>
                Unit {unit.number}: {lesson.title}
              </span>
              <span className="text-[#7561c5] font-mono">+{lesson.xpReward} XP</span>
            </div>
            <div className="h-3 rounded-full bg-[#e9e2ff] dark:bg-zinc-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#7561c5] to-[#a78bfa] transition-all duration-300"
                style={{ width: `${isCompletedScreen ? 100 : progressPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Step 0: Bite-Sized Concept Intro */}
        {isConceptStep && (
          <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-zinc-900 border border-[#e6e1f2] dark:border-zinc-800 shadow-[0_12px_35px_rgba(117,97,197,0.08)] space-y-6 animate-in fade-in duration-250">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#e9e2ff] text-[#6352b8] text-xs font-bold">
                <BookOpen className="w-3.5 h-3.5" />
                <span>Concept Guide • {lesson.estimatedMinutes} min</span>
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#241f38] dark:text-white tracking-tight">
                {lesson.title}
              </h1>
              <p className="text-sm text-[#6b6482] dark:text-zinc-400">{lesson.subtitle}</p>
            </div>

            {/* Plain-English Beginner Analogy */}
            <div className="p-4 sm:p-5 rounded-2xl bg-[#f5f2fe] dark:bg-indigo-950/30 border border-[#dcd2f9] dark:border-indigo-800/40 space-y-1.5">
              <div className="text-xs font-bold text-[#6352b8] dark:text-indigo-300 flex items-center gap-1.5">
                <Lightbulb className="w-4 h-4 text-amber-500" />
                <span>Plain-English Analogy</span>
              </div>
              <p className="text-sm text-[#241f38] dark:text-zinc-200 leading-relaxed">
                {lesson.beginnerAnalogy}
              </p>
            </div>

            {/* Key Takeaways */}
            <div className="space-y-2.5">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#6b6482]">
                3 Things to Remember
              </h2>
              <ul className="space-y-2">
                {lesson.keyTakeaways.map((point, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-sm text-[#241f38] dark:text-zinc-200"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#2e9e6b] shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Clean Annotated Example */}
            <div className="rounded-2xl border border-[#e6e1f2] dark:border-zinc-800 overflow-hidden bg-[#faf9fd] dark:bg-zinc-950">
              <div className="px-4 py-2.5 border-b border-[#e6e1f2] dark:border-zinc-800 flex items-center justify-between text-xs">
                <span className="font-semibold text-[#241f38] dark:text-zinc-200 flex items-center gap-1.5">
                  <Code2 className="w-3.5 h-3.5 text-[#7561c5]" />
                  {lesson.codeExample.title}
                </span>
                <button
                  onClick={handleCopySnippet}
                  className="text-[#7561c5] hover:underline flex items-center gap-1 font-medium"
                >
                  {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedCode ? "Copied" : "Copy"}</span>
                </button>
              </div>
              <pre className="p-4 text-xs font-mono text-[#241f38] dark:text-indigo-200 overflow-x-auto leading-relaxed">
                <code>{lesson.codeExample.code}</code>
              </pre>
              <div className="px-4 py-2 border-t border-[#e6e1f2] dark:border-zinc-800 text-[11px] text-[#6b6482]">
                {lesson.codeExample.caption}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={handleAskElara}
                disabled={tutorLoading}
                className="px-4 py-2.5 rounded-xl bg-[#f1edfd] hover:bg-[#e9e2ff] text-[#6352b8] font-semibold text-xs flex items-center gap-1.5 transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{tutorLoading ? "Asking ELARA..." : "Ask ELARA for Extra Example"}</span>
              </button>

              <button
                type="button"
                onClick={() => goToStep(1)}
                className="px-6 py-3 rounded-2xl bg-[#7561c5] hover:bg-[#6550b5] text-white font-bold text-sm shadow-[0_6px_18px_rgba(117,97,197,0.3)] transition-all flex items-center gap-2"
              >
                <span>Start Practice Checks ({totalChallenges})</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Steps 1..N: Interactive Challenge */}
        {currentChallenge && !isCompletedScreen && (
          <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-zinc-900 border border-[#e6e1f2] dark:border-zinc-800 shadow-[0_12px_35px_rgba(117,97,197,0.08)] space-y-6 animate-in fade-in duration-200">
            <div className="flex items-center justify-between">
              <span className="px-3 py-1 rounded-full bg-[#e9e2ff] text-[#6352b8] text-xs font-bold">
                Check {stepIndex} of {totalChallenges} • {currentChallenge.conceptTag}
              </span>
              <button
                type="button"
                onClick={handleAskElara}
                disabled={tutorLoading}
                className="text-xs font-semibold text-[#7561c5] hover:underline flex items-center gap-1"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{tutorLoading ? "Thinking..." : "Ask ELARA Tutor"}</span>
              </button>
            </div>

            <h2 className="text-lg sm:text-xl font-bold text-[#241f38] dark:text-white leading-snug">
              {currentChallenge.prompt}
            </h2>

            {currentChallenge.codeSnippet && (
              <pre className="p-4 rounded-2xl bg-[#f7f6fa] dark:bg-zinc-950 border border-[#e6e1f2] dark:border-zinc-800 text-xs font-mono text-[#241f38] dark:text-indigo-200 overflow-x-auto">
                <code>{currentChallenge.codeSnippet}</code>
              </pre>
            )}

            {/* MCQ / Fill-in-the-blank options */}
            {currentChallenge.type !== "code_challenge" && currentChallenge.options && (
              <div className="space-y-2.5">
                {currentChallenge.options.map((opt, idx) => {
                  const isSelected = selectedOption === opt;
                  const isAnswered = checkedResult !== null;
                  const isCorrectOpt = opt === currentChallenge.correctAnswer;

                  let style =
                    "border-[#e6e1f2] dark:border-zinc-800 bg-white dark:bg-zinc-950/40 hover:border-[#7561c5]";
                  if (isAnswered) {
                    if (isCorrectOpt) {
                      style = "border-[#2e9e6b] bg-[#e8f8f0] text-[#1d6343]";
                    } else if (isSelected && !isCorrectOpt) {
                      style = "border-[#e05365] bg-[#fdecef] text-[#9c2a3a]";
                    }
                  } else if (isSelected) {
                    style =
                      "border-[#7561c5] bg-[#f5f2fe] dark:bg-indigo-950/50 ring-2 ring-[#7561c5]/20";
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={isAnswered}
                      onClick={() => setSelectedOption(opt)}
                      className={`w-full p-4 rounded-2xl border-2 text-left text-sm font-medium transition-all flex items-center gap-3 ${style}`}
                    >
                      <span className="w-7 h-7 rounded-lg bg-[#f1edfd] text-[#6352b8] font-mono text-xs font-bold flex items-center justify-center shrink-0">
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span className="flex-1">{opt}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Live Coding Challenge Pad */}
            {currentChallenge.type === "code_challenge" && (
              <div className="space-y-3">
                <textarea
                  value={codeInput}
                  onChange={(e) => setCodeInput(e.target.value)}
                  rows={6}
                  spellCheck={false}
                  className="w-full p-4 rounded-2xl bg-[#faf9fd] dark:bg-zinc-950 border-2 border-[#dcd2f9] dark:border-zinc-800 font-mono text-xs text-[#241f38] dark:text-indigo-200 focus:outline-none focus:border-[#7561c5]"
                />
                {currentChallenge.validationHint && (
                  <p className="text-xs text-[#6b6482]">
                    Hint: <code className="px-1.5 py-0.5 rounded bg-[#f1edfd] text-[#6352b8]">{currentChallenge.validationHint}</code>
                  </p>
                )}
              </div>
            )}

            {/* Instant Feedback Banner */}
            {checkedResult && (
              <div
                className={`p-4 rounded-2xl border flex items-start gap-3 animate-in fade-in ${
                  checkedResult.passed
                    ? "bg-[#e8f8f0] border-[#9fdcc0] text-[#1d6343]"
                    : "bg-[#fdecef] border-[#f4b6be] text-[#9c2a3a]"
                }`}
              >
                {checkedResult.passed ? (
                  <CheckCircle2 className="w-5 h-5 text-[#2e9e6b] shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-5 h-5 text-[#e05365] shrink-0 mt-0.5" />
                )}
                <div className="space-y-1 text-xs leading-relaxed">
                  <div className="font-bold text-sm">
                    {checkedResult.passed
                      ? "Nice work!"
                      : "Logged to your Revision Deck — let's understand why:"}
                  </div>
                  <p>{checkedResult.message}</p>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex items-center justify-between pt-2">
              {currentChallenge.type === "code_challenge" && checkedResult && !checkedResult.passed ? (
                <button
                  type="button"
                  onClick={() => setCheckedResult(null)}
                  className="px-4 py-2.5 rounded-xl bg-[#f1edfd] text-[#6352b8] font-bold text-xs flex items-center gap-1.5"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Edit &amp; Retry Code</span>
                </button>
              ) : (
                <div />
              )}

              {!checkedResult ? (
                <button
                  type="button"
                  onClick={handleCheckAnswer}
                  disabled={
                    currentChallenge.type === "code_challenge"
                      ? !codeInput.trim()
                      : !selectedOption
                  }
                  className="px-6 py-3 rounded-2xl bg-[#7561c5] hover:bg-[#6550b5] disabled:opacity-40 text-white font-bold text-sm shadow-[0_6px_18px_rgba(117,97,197,0.3)] transition-all flex items-center gap-2"
                >
                  {currentChallenge.type === "code_challenge" ? (
                    <>
                      <Play className="w-4 h-4 fill-current" />
                      <span>Run &amp; Check Code</span>
                    </>
                  ) : (
                    <span>Check Answer</span>
                  )}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleNextStep}
                  className="px-6 py-3 rounded-2xl bg-[#2e9e6b] hover:bg-[#258559] text-white font-bold text-sm shadow-md transition-all flex items-center gap-2"
                >
                  <span>
                    {stepIndex === totalChallenges ? "Finish Lesson" : "Continue"}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* Tutor Help Box (when triggered) */}
        {tutorReply && !isCompletedScreen && (
          <div className="p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-[#c6b8ee] shadow-sm space-y-2 animate-in fade-in">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#7561c5] flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" /> ELARA ✦ Companion Hint
              </span>
              <button
                onClick={() => setTutorReply(null)}
                className="text-xs text-[#6b6482] hover:text-[#241f38]"
              >
                Dismiss
              </button>
            </div>
            <p className="text-xs sm:text-sm text-[#241f38] dark:text-zinc-200 leading-relaxed whitespace-pre-line">
              {tutorReply}
            </p>
          </div>
        )}

        {/* Completion Celebration Card */}
        {isCompletedScreen && (
          <div className="p-8 rounded-3xl bg-white dark:bg-zinc-900 border border-[#dcd2f9] dark:border-zinc-800 shadow-[0_20px_50px_rgba(117,97,197,0.12)] text-center space-y-6 animate-in fade-in duration-300">
            <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-tr from-[#7561c5] to-[#b9a7f1] text-white flex items-center justify-center shadow-[0_0_35px_rgba(185,167,241,0.8)]">
              <Award className="w-10 h-10" />
            </div>

            <div className="space-y-2">
              <span className="px-3 py-1 rounded-full bg-[#e8f8f0] text-[#247a52] text-xs font-bold">
                Lesson Complete!
              </span>
              <h2 className="text-3xl font-extrabold text-[#241f38] dark:text-white">
                {lesson.title}
              </h2>
              <p className="text-sm text-[#6b6482] max-w-md mx-auto">
                You scored{" "}
                <strong className="text-[#241f38] dark:text-white">
                  {correctCount}/{totalChallenges}
                </strong>{" "}
                checks cleanly and earned{" "}
                <strong className="text-[#7561c5]">
                  +{completedXp || lesson.xpReward} XP
                </strong>
                !
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              {nextLesson ? (
                <button
                  onClick={() => router.push(`/learn/${nextLesson.id}`)}
                  className="px-6 py-3 rounded-2xl bg-[#7561c5] hover:bg-[#6550b5] text-white font-bold text-sm shadow-md flex items-center gap-2"
                >
                  <span>Next: {nextLesson.title}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <Link
                  href="/interview/new"
                  className="px-6 py-3 rounded-2xl bg-[#7561c5] hover:bg-[#6550b5] text-white font-bold text-sm shadow-md flex items-center gap-2"
                >
                  <Zap className="w-4 h-4" />
                  <span>Launch Full-Stack Mock Interview</span>
                </Link>
              )}

              <Link
                href="/learn"
                className="px-5 py-3 rounded-2xl bg-[#f1edfd] hover:bg-[#e9e2ff] text-[#6352b8] font-bold text-sm"
              >
                Back to Roadmap
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function LessonPage({ params }: { params: Promise<{ lessonId: string }> }) {
  return (
    <Suspense
      fallback={
        <div className="flex-1 flex items-center justify-center p-12 text-sm text-[#6b6482]">
          Loading lesson studio...
        </div>
      }
    >
      <LessonRunnerContent params={params} />
    </Suspense>
  );
}

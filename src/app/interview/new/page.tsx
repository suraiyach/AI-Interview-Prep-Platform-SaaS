"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { 
  Sparkles, 
  ArrowRight, 
  CheckCircle2, 
  Layers, 
  Clock, 
  FileCheck2, 
  Settings2,
  Mic,
  BrainCircuit,
  Zap
} from "lucide-react";
import { ROLE_CONFIGS } from "@/lib/utils";
import { RoleType, Difficulty } from "@/lib/types";
import { getStoredResume, saveSingleInterview, getStoredLLMConfig } from "@/lib/db/mock-store";
import { SUPPORTED_LANGUAGES } from "@/lib/voice/languages";

function InterviewNewContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const roleParam = searchParams.get("role") as RoleType | null;
  const [selectedRole, setSelectedRole] = useState<RoleType>(roleParam || "FRONTEND");
  const [difficulty, setDifficulty] = useState<Difficulty>("MID");
  const [selectedLanguage, setSelectedLanguage] = useState<string>("en-US");
  const [questionCount, setQuestionCount] = useState<number>(3);
  const [useResume, setUseResume] = useState(true);
  const [resumeData, setResumeData] = useState<any>(null);
  const [isStarting, setIsStarting] = useState(false);

  useEffect(() => {
    const resume = getStoredResume();
    if (resume) {
      setResumeData(resume);
      if (searchParams.get("resume") === "true" && resume.targetRole) {
        setSelectedRole(resume.targetRole);
      }
    }
  }, [searchParams]);

  const handleStart = async () => {
    setIsStarting(true);
    try {
      const llmConfig = getStoredLLMConfig();
      const res = await fetch("/api/interview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role: selectedRole,
          difficulty: difficulty,
          language: selectedLanguage,
          questionCount: questionCount,
          resumeContext: useResume ? resumeData : null,
          llmConfig
        })
      });
      const data = await res.json();
      if (data.success && data.session) {
        saveSingleInterview(data.session);
        router.push(`/interview/${data.session.id}`);
      }
    } catch (e) {
      console.error(e);
      setIsStarting(false);
    }
  };

  const roleKeys = Object.keys(ROLE_CONFIGS) as RoleType[];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 space-y-8">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-500 border border-indigo-500/20 text-xs font-semibold">
          <BrainCircuit className="w-3.5 h-3.5" />
          <span>Interactive Simulation Setup</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
          Configure Your Mock Interview
        </h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 max-w-xl mx-auto">
          Choose your target discipline, calibration level, and resume link. The AI hiring manager will generate realistic questions on the spot.
        </p>
      </div>

      <div className="p-6 sm:p-8 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 shadow-xl space-y-8">
        {/* Step 1: Select Role */}
        <div className="space-y-4">
          <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400">
            1. Select Engineering Discipline
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
            {roleKeys.map((key) => {
              const cfg = ROLE_CONFIGS[key];
              const isSelected = selectedRole === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelectedRole(key)}
                  className={`p-4 rounded-xl text-left border transition-all relative ${
                    isSelected
                      ? "border-indigo-600 bg-indigo-500/10 ring-2 ring-indigo-500/20 text-zinc-900 dark:text-white"
                      : "border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 bg-zinc-50/50 dark:bg-zinc-950/40 text-zinc-700 dark:text-zinc-300"
                  }`}
                >
                  {isSelected && (
                    <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-indigo-500" />
                  )}
                  <div className="text-xs font-bold">{cfg.title.split(" ")[0]}</div>
                  <div className="text-[11px] text-zinc-400 mt-1 line-clamp-1">{cfg.badge}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 2: Difficulty Level */}
        <div className="space-y-4">
          <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400">
            2. Experience & Calibration Level
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { id: "JUNIOR", label: "Junior", desc: "0-2 years • Foundations" },
              { id: "MID", label: "Mid-Level", desc: "3-5 years • Core Systems" },
              { id: "SENIOR", label: "Senior", desc: "5-8 years • Trade-offs & Scale" },
              { id: "STAFF", label: "Staff / Lead", desc: "8+ years • Architecture & Org" },
            ].map((diff) => (
              <button
                key={diff.id}
                type="button"
                onClick={() => setDifficulty(diff.id as Difficulty)}
                className={`p-3.5 rounded-xl text-left border transition-all ${
                  difficulty === diff.id
                    ? "border-indigo-600 bg-indigo-500/10 text-zinc-900 dark:text-white ring-1 ring-indigo-500/30"
                    : "border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-950/40 text-zinc-700 dark:text-zinc-300"
                }`}
              >
                <div className="text-xs font-bold">{diff.label}</div>
                <div className="text-[10px] text-zinc-400 mt-0.5">{diff.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Step 3: Multilingual Voice Selection */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400">
              3. Interview Voice & Spoken Language
            </label>
            <span className="text-[11px] font-semibold text-indigo-500 bg-indigo-500/10 px-2.5 py-0.5 rounded-full border border-indigo-500/20">
              Multilingual Voice AI
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {Object.entries(SUPPORTED_LANGUAGES).map(([code, lang]) => (
              <button
                key={code}
                type="button"
                onClick={() => setSelectedLanguage(code)}
                className={`p-3.5 rounded-xl text-left border transition-all ${
                  selectedLanguage === code
                    ? "border-indigo-600 bg-indigo-500/10 text-zinc-900 dark:text-white ring-2 ring-indigo-500/30"
                    : "border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-950/40 text-zinc-700 dark:text-zinc-300"
                }`}
              >
                <div className="text-lg mb-1">{lang.flag}</div>
                <div className="text-xs font-bold">{lang.name}</div>
                <div className="text-[10px] text-zinc-400 mt-0.5 font-medium">{lang.nativeName}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Step 4: Session Duration */}
        <div className="space-y-4">
          <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400">
            4. Session Format & Question Count
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { count: 2, label: "Quick Blitz", time: "~10 mins", desc: "2 rapid-fire questions" },
              { count: 3, label: "Standard Mock", time: "~18 mins", desc: "3 comprehensive questions (Recommended)" },
              { count: 5, label: "Deep Dive Simulation", time: "~30 mins", desc: "5 rigorous multi-part questions" },
            ].map((fmt) => (
              <button
                key={fmt.count}
                type="button"
                onClick={() => setQuestionCount(fmt.count)}
                className={`p-4 rounded-xl text-left border transition-all ${
                  questionCount === fmt.count
                    ? "border-indigo-600 bg-indigo-500/10 text-zinc-900 dark:text-white ring-1 ring-indigo-500/30"
                    : "border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-950/40 text-zinc-700 dark:text-zinc-300"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold">{fmt.label}</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800 text-zinc-500 font-mono">
                    {fmt.time}
                  </span>
                </div>
                <div className="text-[11px] text-zinc-400 mt-1">{fmt.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Step 4: Resume Integration Toggle */}
        <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <FileCheck2 className="w-4 h-4 text-indigo-500" />
              <span className="text-xs font-bold text-zinc-900 dark:text-white">
                Personalize with Uploaded Resume
              </span>
              {resumeData && (
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 font-medium">
                  {resumeData.fileName}
                </span>
              )}
            </div>
            <p className="text-[11px] text-zinc-400">
              {resumeData
                ? `Questions will reference your ${resumeData.skills.slice(0, 3).join(", ")} skills and past project architectures.`
                : "No resume currently uploaded. Standard curated questions will be generated."}
            </p>
          </div>

          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={useResume && !!resumeData}
              disabled={!resumeData}
              onChange={(e) => setUseResume(e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-9 h-5 bg-zinc-300 dark:bg-zinc-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-indigo-600"></div>
          </label>
        </div>

        {/* Start Button */}
        <button
          onClick={handleStart}
          disabled={isStarting}
          className="w-full py-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold text-sm shadow-xl shadow-indigo-600/30 transition-all flex items-center justify-center gap-2"
        >
          {isStarting ? (
            <>
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              <span>Calibrating AI Interview Room...</span>
            </>
          ) : (
            <>
              <Zap className="w-4 h-4 fill-current" />
              <span>Launch Live Mock Interview</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </div>
    </div>
  );
}

export default function InterviewNewPage() {
  return (
    <Suspense fallback={
      <div className="flex-1 flex items-center justify-center p-12">
        <div className="flex items-center gap-3 text-zinc-500 text-sm">
          <span className="w-4 h-4 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          Loading setup...
        </div>
      </div>
    }>
      <InterviewNewContent />
    </Suspense>
  );
}

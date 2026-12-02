"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Play,
  BookOpen,
  Sparkles,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Mic,
  FileText,
  Table2,
  Flame,
  Zap,
  Target,
  Award,
  Layers,
  Code2,
} from "lucide-react";
import { FULLSTACK_CURRICULUM } from "@/lib/learn/curriculum";
import { ROLE_CONFIGS } from "@/lib/utils";
import { RoleType } from "@/lib/types";

export default function LandingPage() {
  const [selectedOption, setSelectedOption] = useState<string>("");
  const [previewChecked, setPreviewChecked] = useState<boolean | null>(null);
  const [activeTrack, setActiveTrack] = useState<RoleType>("FULLSTACK");

  const previewQuestion = {
    tag: "Unit 2 • JavaScript Essentials",
    prompt: "Which array method returns ONLY items that pass a test condition without modifying the original array?",
    options: [".filter()", ".push()", ".splice()", ".pop()"],
    correct: ".filter()",
    explanation: ".filter() creates a clean new array with every matching item—used everywhere in React & Node interviews!",
  };

  const handleCheckPreview = (opt: string) => {
    setSelectedOption(opt);
    setPreviewChecked(opt === previewQuestion.correct);
  };

  const roleKeys: RoleType[] = [
    "FULLSTACK",
    "FRONTEND",
    "BACKEND",
    "SYSTEM_DESIGN",
    "DATA_ENGINEERING",
    "BEHAVIORAL",
  ];

  const currentConfig = ROLE_CONFIGS[activeTrack];

  return (
    <div className="relative min-h-screen bg-[#f7f6fa] dark:bg-[#0d0b14] lavender-grid">
      {/* Soft Lavender Ambient Wash */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-6xl h-[540px] ambient-glow-lavender pointer-events-none" />

      {/* Hero Section */}
      <section className="relative pt-12 pb-16 md:pt-20 md:pb-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Hero Narrative */}
          <div className="lg:col-span-6 space-y-6 text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white dark:bg-zinc-900 border border-[#dcd2f9] dark:border-zinc-800 text-[#6352b8] dark:text-indigo-300 text-xs font-semibold shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-[#2e9e6b]" />
              <span>InterviewPulse 2.0 • Full-Stack Placement Companion</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-[#241f38] dark:text-white leading-[1.08]">
              Learn full-stack step by step. Crack your placement interviews.
            </h1>

            <p className="text-base sm:text-lg text-[#6b6482] dark:text-zinc-400 max-w-xl leading-relaxed">
              Built for absolute beginners and final-year developers. Master HTML, CSS, JavaScript, React, APIs, and SQL through bite-sized daily challenges—then practice speaking answers out loud with ELARA ✦ and our multilingual voice interviewer.
            </p>

            {/* Primary CTAs */}
            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Link
                href="/learn"
                className="px-7 py-3.5 rounded-2xl bg-[#7561c5] hover:bg-[#6550b5] text-white font-bold text-sm shadow-[0_10px_25px_rgba(117,97,197,0.32)] transition-all flex items-center gap-2"
              >
                <BookOpen className="w-4 h-4" />
                <span>Start Free Learning Path</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                href="/interview/new"
                className="px-6 py-3.5 rounded-2xl bg-white dark:bg-zinc-900 hover:bg-[#f1edfd] text-[#241f38] dark:text-white font-bold text-sm border border-[#dcd2f9] dark:border-zinc-800 shadow-2xs transition-all flex items-center gap-2"
              >
                <Play className="w-4 h-4 fill-[#7561c5] text-[#7561c5]" />
                <span>Mock Interview</span>
              </Link>

              <Link
                href="/elara"
                className="px-5 py-3.5 rounded-2xl bg-[#f1edfd] dark:bg-indigo-950/60 hover:bg-[#e9e2ff] text-[#5e4bb0] dark:text-indigo-300 font-bold text-sm transition-all flex items-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                <span>Talk to ELARA ✦</span>
              </Link>
            </div>

            {/* Beginner Friendly Trust Bar */}
            <div className="pt-2 flex flex-wrap items-center gap-5 text-xs font-medium text-[#6b6482] dark:text-zinc-400">
              <span className="flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-amber-500 fill-amber-500" />
                Daily XP &amp; streaks
              </span>
              <span className="flex items-center gap-1.5">
                <Code2 className="w-4 h-4 text-[#7561c5]" />
                Browser coding pad
              </span>
              <span className="flex items-center gap-1.5">
                <Mic className="w-4 h-4 text-[#2e9e6b]" />
                Voice mocks in 5 languages
              </span>
            </div>
          </div>

          {/* Right Hero: Interactive 30-Second Lesson Preview Card */}
          <div className="lg:col-span-6">
            <div className="rounded-3xl bg-white dark:bg-zinc-900 border border-[#dcd2f9] dark:border-zinc-800 shadow-[0_24px_60px_rgba(117,97,197,0.14)] overflow-hidden">
              <div className="px-6 py-4 border-b border-[#f0ecf8] dark:border-zinc-800 bg-[#faf9fd] dark:bg-zinc-950/60 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-[#e9e2ff] text-[#6352b8] flex items-center justify-center text-xs font-bold">
                    ✦
                  </span>
                  <span className="text-xs font-bold text-[#241f38] dark:text-white">
                    Try a 30-Second Check
                  </span>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-[#e9e2ff] text-[#6352b8] text-[11px] font-bold flex items-center gap-1">
                  <Zap className="w-3 h-3 fill-current" /> +10 XP
                </span>
              </div>

              <div className="p-6 sm:p-7 space-y-5">
                <div className="text-xs font-bold text-[#7561c5]">{previewQuestion.tag}</div>
                <h2 className="text-base sm:text-lg font-bold text-[#241f38] dark:text-white leading-snug">
                  {previewQuestion.prompt}
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {previewQuestion.options.map((opt, idx) => {
                    const isPicked = selectedOption === opt;
                    const isRight = opt === previewQuestion.correct;
                    let cls =
                      "border-[#e6e1f2] dark:border-zinc-800 bg-[#faf9fd] dark:bg-zinc-950/50 hover:border-[#7561c5]";
                    if (previewChecked !== null) {
                      if (isRight) cls = "border-[#2e9e6b] bg-[#e8f8f0] text-[#1d6343]";
                      else if (isPicked) cls = "border-[#e05365] bg-[#fdecef] text-[#9c2a3a]";
                    }

                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => handleCheckPreview(opt)}
                        className={`p-3.5 rounded-2xl border-2 text-left text-xs font-bold transition-all flex items-center gap-2.5 ${cls}`}
                      >
                        <span className="w-6 h-6 rounded-lg bg-white border border-[#e6e1f2] text-[#7561c5] font-mono flex items-center justify-center">
                          {String.fromCharCode(65 + idx)}
                        </span>
                        <span className="font-mono">{opt}</span>
                      </button>
                    );
                  })}
                </div>

                {previewChecked !== null ? (
                  <div
                    className={`p-4 rounded-2xl border flex items-start gap-2.5 text-xs ${
                      previewChecked
                        ? "bg-[#e8f8f0] border-[#9fdcc0] text-[#1d6343]"
                        : "bg-[#fdecef] border-[#f4b6be] text-[#9c2a3a]"
                    }`}
                  >
                    {previewChecked ? (
                      <CheckCircle2 className="w-4 h-4 text-[#2e9e6b] shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-4 h-4 text-[#e05365] shrink-0 mt-0.5" />
                    )}
                    <div className="space-y-2 flex-1">
                      <p className="font-semibold">
                        {previewChecked ? "Spot on!" : "Almost — let's check why:"}{" "}
                        {previewQuestion.explanation}
                      </p>
                      <Link
                        href="/learn"
                        className="inline-flex items-center gap-1 font-bold underline"
                      >
                        Continue Unit 1 on your roadmap <ArrowRight className="w-3 h-3" />
                      </Link>
                    </div>
                  </div>
                ) : (
                  <div className="text-xs text-[#6b6482] flex items-center justify-between pt-1">
                    <span>Click any option above for instant feedback</span>
                    <Link href="/learn" className="text-[#7561c5] font-semibold hover:underline">
                      Open all 15 lessons →
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Full-Stack 5-Unit Roadmap Preview */}
      <section className="py-16 border-t border-[#e6e1f2] dark:border-zinc-800/80 bg-white dark:bg-zinc-950/60 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#f1edfd] text-[#6352b8] text-xs font-bold">
                <Target className="w-3.5 h-3.5" />
                <span>Beginner-to-Placement Curriculum</span>
              </span>
              <h2 className="text-3xl font-extrabold tracking-tight text-[#241f38] dark:text-white">
                Your 5-unit full-stack roadmap
              </h2>
              <p className="text-sm text-[#6b6482] dark:text-zinc-400">
                Every complex engineering topic is broken into 5-minute plain-English analogies, annotated examples, and hands-on coding checks.
              </p>
            </div>

            <Link
              href="/learn"
              className="px-5 py-2.5 rounded-2xl bg-[#7561c5] hover:bg-[#6550b5] text-white font-bold text-xs shadow-sm flex items-center gap-2 self-start md:self-auto"
            >
              <span>Explore Full Roadmap</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {FULLSTACK_CURRICULUM.map((u) => (
              <Link
                key={u.id}
                href={`/learn/${u.lessons[0].id}`}
                className="group p-5 rounded-3xl bg-[#faf9fd] dark:bg-zinc-900 border border-[#e6e1f2] dark:border-zinc-800 hover:border-[#7561c5] hover:shadow-[0_12px_30px_rgba(117,97,197,0.12)] transition-all flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <span
                    className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold"
                    style={{ backgroundColor: u.badgeBg, color: u.accentColor }}
                  >
                    Unit {u.number}
                  </span>
                  <h3 className="text-sm font-extrabold text-[#241f38] dark:text-white group-hover:text-[#7561c5] transition-colors">
                    {u.title}
                  </h3>
                  <p className="text-xs text-[#6b6482] dark:text-zinc-400 leading-relaxed">
                    {u.lessons.map((l) => l.title).join(" • ")}
                  </p>
                </div>

                <div className="text-xs font-bold text-[#7561c5] flex items-center gap-1">
                  <span>{u.lessons.length} lessons</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Complete Suite Tools: ELARA, Voice Mock, Excel Lab, ATS Resume */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <h2 className="text-3xl font-extrabold tracking-tight text-[#241f38] dark:text-white">
            Everything you need to feel ready before your first interview
          </h2>
          <p className="text-sm text-[#6b6482] dark:text-zinc-400">
            Learn gently, revise weak areas automatically, talk things out with ELARA ✦, and validate your resume.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          <Link
            href="/elara"
            className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-[#e6e1f2] dark:border-zinc-800 hover:border-[#7561c5] shadow-2xs hover:shadow-md transition-all space-y-3"
          >
            <div
              className="w-11 h-11 rounded-full shadow-[0_0_20px_rgba(185,167,241,0.85)]"
              style={{
                background: "radial-gradient(circle at 35% 30%, #ffffff, #b9a7f1 42%, #7561c5 88%)",
              }}
            />
            <h3 className="text-base font-extrabold text-[#241f38] dark:text-white">
              ELARA ✦ AI Companion
            </h3>
            <p className="text-xs text-[#6b6482] dark:text-zinc-400 leading-relaxed">
              Minimal white &amp; lavender companion with live voice calls, natural female voice, and user-controlled long-term memory.
            </p>
          </Link>

          <Link
            href="/interview/new"
            className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-[#e6e1f2] dark:border-zinc-800 hover:border-[#7561c5] shadow-2xs hover:shadow-md transition-all space-y-3"
          >
            <div className="w-11 h-11 rounded-2xl bg-[#f1edfd] text-[#7561c5] flex items-center justify-center">
              <Mic className="w-5 h-5" />
            </div>
            <h3 className="text-base font-extrabold text-[#241f38] dark:text-white">
              Multilingual Voice Mocks
            </h3>
            <p className="text-xs text-[#6b6482] dark:text-zinc-400 leading-relaxed">
              Practice interviews in English, Hindi, Kannada, Tamil, or Telugu with pace (WPM) &amp; filler word feedback.
            </p>
          </Link>

          <Link
            href="/excel-practice"
            className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-[#e6e1f2] dark:border-zinc-800 hover:border-[#7561c5] shadow-2xs hover:shadow-md transition-all space-y-3"
          >
            <div className="w-11 h-11 rounded-2xl bg-[#e8f8f0] text-[#2e9e6b] flex items-center justify-center">
              <Table2 className="w-5 h-5" />
            </div>
            <h3 className="text-base font-extrabold text-[#241f38] dark:text-white">
              Interactive Excel Lab
            </h3>
            <p className="text-xs text-[#6b6482] dark:text-zinc-400 leading-relaxed">
              Solve live spreadsheet formulas (`VLOOKUP`, `IFERROR`, `MID`, `FIND`, `XLOOKUP`) directly inside browser grid cells.
            </p>
          </Link>

          <Link
            href="/resume"
            className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-[#e6e1f2] dark:border-zinc-800 hover:border-[#7561c5] shadow-2xs hover:shadow-md transition-all space-y-3"
          >
            <div className="w-11 h-11 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <FileText className="w-5 h-5" />
            </div>
            <h3 className="text-base font-extrabold text-[#241f38] dark:text-white">
              ATS Resume Scanner
            </h3>
            <p className="text-xs text-[#6b6482] dark:text-zinc-400 leading-relaxed">
              Extract technical skills, compute ATS pass scores, and automatically generate tailored mock interview questions.
            </p>
          </Link>
        </div>
      </section>

      {/* Role Tracks Explorer */}
      <section className="py-16 border-t border-[#e6e1f2] dark:border-zinc-800/80 bg-white dark:bg-zinc-950/60 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#241f38] dark:text-white">
                Calibrated mock tracks for your target role
              </h2>
              <p className="text-sm text-[#6b6482] dark:text-zinc-400">
                Choose a discipline when you are ready to simulate a real technical or behavioral round.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {roleKeys.map((key) => {
              const cfg = ROLE_CONFIGS[key];
              const active = activeTrack === key;
              return (
                <button
                  key={key}
                  onClick={() => setActiveTrack(key)}
                  className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                    active
                      ? "bg-[#7561c5] text-white shadow-sm"
                      : "bg-[#f7f6fa] dark:bg-zinc-900 text-[#6b6482] border border-[#e6e1f2] dark:border-zinc-800 hover:border-[#b9a7f1]"
                  }`}
                >
                  {cfg.title.split(" ")[0]}
                </button>
              );
            })}
          </div>

          <div className="rounded-3xl bg-[#faf9fd] dark:bg-zinc-900 border border-[#e6e1f2] dark:border-zinc-800 p-6 sm:p-8 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
            <div className="md:col-span-2 space-y-3">
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#e9e2ff] text-[#6352b8] text-xs font-bold">
                {currentConfig.badge}
              </span>
              <h3 className="text-2xl font-extrabold text-[#241f38] dark:text-white">
                {currentConfig.title}
              </h3>
              <p className="text-sm text-[#6b6482] dark:text-zinc-400 leading-relaxed">
                {currentConfig.shortDesc}
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                {currentConfig.popularTechnologies.map((t) => (
                  <span
                    key={t}
                    className="px-3 py-1 rounded-full bg-white dark:bg-zinc-800 border border-[#e6e1f2] dark:border-zinc-700 text-xs font-medium text-[#241f38] dark:text-zinc-200"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-zinc-950 border border-[#e6e1f2] dark:border-zinc-800 text-center space-y-3 shadow-2xs">
              <div className="text-3xl font-black text-[#7561c5]">
                {currentConfig.sampleQuestionsCount}+
              </div>
              <p className="text-xs text-[#6b6482]">
                Junior to Senior calibrated interview prompts with instant grading.
              </p>
              <Link
                href={`/interview/new?role=${activeTrack}`}
                className="block w-full py-2.5 rounded-xl bg-[#7561c5] hover:bg-[#6550b5] text-white font-bold text-xs transition-colors"
              >
                Start {currentConfig.title.split(" ")[0]} Mock
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Beginner FAQs */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto space-y-6">
        <h2 className="text-2xl font-extrabold text-[#241f38] dark:text-white text-center">
          Frequently asked questions
        </h2>

        <div className="space-y-3">
          {[
            {
              q: "Do I need prior coding experience to start?",
              a: "No! Unit 1 starts from zero—explaining how browsers, HTML, and CSS work using everyday analogies before introducing JavaScript, React, APIs, and SQL.",
            },
            {
              q: "What happens if I miss a question during a lesson?",
              a: "Nothing punishes you. The concept is gently added to your Weak-Area Revision Deck (/learn/revision) so you can review it later and earn bonus XP.",
            },
            {
              q: "Do I need paid API keys for ELARA or Mock Interviews?",
              a: "No. Everything works out of the box with intelligent fallbacks and browser speech. If you want cloud LLMs (Groq, Gemini, OpenAI, Claude) or Supabase SQL persistence, you can connect your own keys anytime in Settings.",
            },
          ].map((faq, idx) => (
            <div
              key={idx}
              className="p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-[#e6e1f2] dark:border-zinc-800 space-y-1.5"
            >
              <h4 className="text-sm font-bold text-[#241f38] dark:text-white">{faq.q}</h4>
              <p className="text-xs text-[#6b6482] dark:text-zinc-400 leading-relaxed">{faq.a}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

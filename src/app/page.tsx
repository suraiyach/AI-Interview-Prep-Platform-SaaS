"use client";

import { useState } from "react";
import Link from "next/link";
import { 
  Play, 
  Mic, 
  FileText, 
  Terminal, 
  Sparkles, 
  Check, 
  Languages, 
  Volume2, 
  Activity, 
  Layers, 
  HelpCircle,
  ShieldCheck,
  Award,
  BookOpen,
  Send,
  Zap,
  Flame,
  ArrowRight,
  Cpu,
  Radio,
  Sliders
} from "lucide-react";
import { ROLE_CONFIGS } from "@/lib/utils";
import { RoleType } from "@/lib/types";
import { SUPPORTED_LANGUAGES } from "@/lib/voice/languages";
import { INTERVIEWER_VOICES } from "@/lib/voice/tts-provider";
import { AudioVisualizer } from "@/components/AudioVisualizer";
import { HologramOrb } from "@/components/HologramOrb";
import { ResumeScannerVisual } from "@/components/ResumeScannerVisual";

export default function LandingPage() {
  const [selectedLang, setSelectedLang] = useState<string>("en-US");
  const [demoAnswer, setDemoAnswer] = useState("");
  const [isGrading, setIsGrading] = useState(false);
  const [isSpeakingPreview, setIsSpeakingPreview] = useState(false);
  const [selectedVoicePreview, setSelectedVoicePreview] = useState<string>("evelyn_vance");
  const [previewSpeed, setPreviewSpeed] = useState<number>(1.0);

  const [demoResult, setDemoResult] = useState<null | {
    score: number;
    verdict: string;
    wpm: number;
    fluency: number;
    critique: string;
    strengths: string[];
    gaps: string[];
  }>(null);

  const [activeTrack, setActiveTrack] = useState<RoleType>("SYSTEM_DESIGN");

  const samplePromptsByLang: Record<string, string> = {
    "en-US": "How does React Fiber break reconciliation into interruptible units of work, and how does startTransition prioritize urgent keystrokes over background renders?",
    "hi-IN": "React Fiber रीकंसिलिएशन को छोटे यूनिट्स में कैसे बांटता है, और startTransition बैकग्राउंड रेंडरिंग की तुलना में यूजर इनपुट को प्राथमिकता कैसे देता है?",
    "kn-IN": "React Fiber ರೀಕಾನ್ಸಿಲಿಯೇಶನ್ ಅನ್ನು ಹೇಗೆ ವಿಭಜಿಸುತ್ತದೆ ಮತ್ತು startTransition ತುರ್ತು ಬಳಕೆದಾರ ಇನ್‌ಪುಟ್‌ಗಳಿಗೆ ಹೇಗೆ ಆದ್ಯತೆ ನೀಡುತ್ತದೆ?",
    "ta-IN": "React Fiber எவ்வாறு reconciliation-ஐ பிரிக்கிறது மற்றும் startTransition பயனர் உள்ளீடுகளுக்கு எவ்வாறு முன்னுரிமை அளிக்கிறது?",
    "te-IN": "React Fiber రీకాన్సిలియేషన్‌ను ఎలా విభజిస్తుంది మరియు startTransition అత్యవసర యూజర్ ఇన్‌పుట్‌లకు ఎలా ప్రాధాన్యత ఇస్తుంది?"
  };

  const handleTestEvaluation = () => {
    if (!demoAnswer.trim()) return;
    setIsGrading(true);
    setTimeout(() => {
      setIsGrading(false);
      const isGood = demoAnswer.length > 50;
      setDemoResult({
        score: isGood ? 92 : 75,
        verdict: isGood ? "Strong hire" : "Lean hire",
        wpm: 138,
        fluency: 94,
        critique: isGood
          ? "Exceptional breakdown of Fiber nodes, workInProgress alternate trees, and cooperative time-slicing via MessageChannel. Demonstrates production-grade trade-off awareness."
          : "Understands the basic premise, but senior interviewers will push for specific time-slicing mechanics and memory implications of alternate trees.",
        strengths: [
          "Accurate distinction between interruptible render vs synchronous commit phase",
          "Balanced speaking pace (138 WPM) with minimal conversational fillers"
        ],
        gaps: [
          "Consider quantifying INP metric thresholds (<200ms target)"
        ]
      });
    }, 1100);
  };

  const currentQuestionText = samplePromptsByLang[selectedLang] || samplePromptsByLang["en-US"];

  const handlePlayVoice = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    if (isSpeakingPreview) {
      setIsSpeakingPreview(false);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(currentQuestionText);
    utterance.lang = selectedLang;
    utterance.rate = previewSpeed;
    utterance.onstart = () => setIsSpeakingPreview(true);
    utterance.onend = () => setIsSpeakingPreview(false);
    utterance.onerror = () => setIsSpeakingPreview(false);
    window.speechSynthesis.speak(utterance);
  };

  const roleKeys: RoleType[] = [
    "SYSTEM_DESIGN",
    "FRONTEND",
    "BACKEND",
    "DATA_ENGINEERING",
    "DEVOPS_CLOUD",
    "BEHAVIORAL"
  ];

  const currentConfig = ROLE_CONFIGS[activeTrack];
  const activeLangConfig = SUPPORTED_LANGUAGES[selectedLang] || SUPPORTED_LANGUAGES["en-US"];
  const activeVoiceObj = INTERVIEWER_VOICES.find(v => v.id === selectedVoicePreview) || INTERVIEWER_VOICES[0];

  return (
    <div className="relative cyber-grid min-h-screen">
      {/* Top Ambient Glow Field */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[650px] ambient-glow-indigo pointer-events-none" />

      {/* Hero Section */}
      <section className="relative pt-12 pb-20 md:pt-20 md:pb-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          
          {/* Left Hero Narrative */}
          <div className="lg:col-span-6 space-y-6 text-left">
            {/* Cyber HUD Status Badge */}
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-indigo-950/60 border border-indigo-500/30 text-indigo-300 text-xs font-mono shadow-[0_0_15px_rgba(99,102,241,0.2)]">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
              <span>VOICE AI INTERVIEW SUITE 2.5 ACTIVE</span>
            </div>

            {/* Kinetic Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white leading-[1.1]">
              Technical mock interviews with a live{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-cyan-400 to-purple-400">
                multilingual voice AI.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-zinc-400 max-w-xl leading-relaxed">
              Quiet LeetCode quizzes don&apos;t prepare you for conversational hiring calls. Practice articulating system architecture, edge cases, and trade-offs out loud in English, Hindi, Kannada, Tamil, or Telugu with sub-second neural audio streaming.
            </p>

            {/* Glowing Action Buttons */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                href="/interview/new"
                className="relative group overflow-hidden px-7 py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 text-white font-bold text-sm shadow-[0_0_25px_rgba(99,102,241,0.4)] hover:shadow-[0_0_35px_rgba(99,102,241,0.6)] transition-all flex items-center gap-2"
              >
                <div className="absolute inset-0 w-1/2 h-full bg-white/20 skew-x-12 -translate-x-full group-hover:translate-x-[300%] transition-transform duration-1000" />
                <Play className="w-4 h-4 fill-current" />
                <span>Launch live interview</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>

              <Link
                href="/resume"
                className="px-6 py-3.5 rounded-xl bg-zinc-900/80 hover:bg-zinc-800 text-zinc-200 font-semibold text-sm border border-white/10 hover:border-indigo-500/40 transition-all flex items-center gap-2 shadow-sm"
              >
                <FileText className="w-4 h-4 text-cyan-400" />
                <span>Laser scan resume (ATS)</span>
              </Link>
            </div>

            {/* Live Telemetry Bar */}
            <div className="pt-4 flex flex-wrap items-center gap-5 text-xs text-zinc-400 font-mono">
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                Streaming TTS &lt; 1.5s
              </span>
              <span>•</span>
              <span className="flex items-center gap-1.5">
                <Radio className="w-3.5 h-3.5 text-indigo-400" />
                Voice barge-in enabled
              </span>
              <span>•</span>
              <span>5 Indian & Global languages</span>
            </div>
          </div>

          {/* Right Hero: Holographic AI Interview Studio Terminal */}
          <div className="lg:col-span-6">
            <div className="relative rounded-2xl glow-border bg-[#0a0a10]/90 backdrop-blur-2xl shadow-[0_0_50px_rgba(99,102,241,0.2)] overflow-hidden border border-white/10">
              
              {/* Studio Header */}
              <div className="px-5 py-3 border-b border-white/10 bg-black/40 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
                  <span className="text-xs font-mono text-zinc-400 ml-2">STUDIO_CONSOLE // AI_EVALUATOR</span>
                </div>

                {/* Language Switcher Pills */}
                <div className="flex items-center gap-1 bg-zinc-950 p-1 rounded-lg border border-white/5">
                  {Object.entries(SUPPORTED_LANGUAGES).map(([code, l]) => (
                    <button
                      key={code}
                      onClick={() => {
                        setSelectedLang(code);
                        if (isSpeakingPreview && typeof window !== "undefined") {
                          window.speechSynthesis?.cancel();
                          setIsSpeakingPreview(false);
                        }
                      }}
                      className={`px-2 py-0.5 rounded text-[10px] font-mono transition-all ${
                        selectedLang === code
                          ? "bg-indigo-600 text-white shadow-sm font-bold"
                          : "text-zinc-400 hover:text-zinc-200"
                      }`}
                    >
                      <span>{l.flag}</span> {l.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Holographic Orb Stage */}
              <div className="p-4 border-b border-white/10 bg-gradient-to-b from-indigo-950/20 to-black/40">
                <HologramOrb
                  isSpeaking={isSpeakingPreview}
                  isListening={demoAnswer.length > 0 && !demoResult}
                  voiceName={activeVoiceObj.name}
                  langFlag={activeLangConfig.flag}
                />
              </div>

              {/* Prompt and Interactive Answer Console */}
              <div className="p-5 space-y-4 text-left">
                {/* Spoken Question */}
                <div className="space-y-2 p-3.5 rounded-xl bg-black/40 border border-white/5">
                  <div className="flex items-center justify-between text-xs text-zinc-400">
                    <span className="font-mono text-indigo-400 flex items-center gap-1.5">
                      <Cpu className="w-3.5 h-3.5" /> Technical Prompt ({activeLangConfig.name})
                    </span>
                    <button
                      onClick={handlePlayVoice}
                      className="px-2.5 py-1 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 font-mono text-xs flex items-center gap-1.5 transition-colors"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>{isSpeakingPreview ? "Halt voice" : "Listen spoken voice"}</span>
                    </button>
                  </div>

                  <p className="text-sm font-medium text-white leading-relaxed">
                    &ldquo;{currentQuestionText}&rdquo;
                  </p>
                </div>

                {/* Answer Input */}
                <div className="space-y-3">
                  <textarea
                    value={demoAnswer}
                    onChange={(e) => setDemoAnswer(e.target.value)}
                    placeholder="Type or speak response here... or click 'Insert sample FAANG answer' below."
                    rows={3}
                    className="w-full p-3.5 rounded-xl bg-black/50 border border-white/10 text-xs sm:text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 leading-relaxed font-sans"
                  />

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <button
                      onClick={() =>
                        setDemoAnswer(
                          "React Fiber splits reconciliation into an interruptible render phase and a synchronous commit phase. Each fiber node is a unit of work. Time-slicing uses MessageChannel to yield control back to the browser when urgent user events occur. startTransition flags non-urgent updates so typing or clicks never drop frames."
                        )
                      }
                      className="text-xs font-mono text-cyan-400 hover:underline"
                    >
                      ⚡ Insert FAANG sample response
                    </button>

                    <button
                      onClick={handleTestEvaluation}
                      disabled={isGrading || !demoAnswer.trim()}
                      className="px-4 py-2 rounded-lg bg-gradient-to-r from-indigo-600 to-cyan-500 hover:opacity-90 disabled:opacity-40 text-white font-mono text-xs font-bold transition-all shadow-md flex items-center gap-1.5"
                    >
                      {isGrading ? (
                        <>
                          <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          <span>EVALUATING RUBRIC...</span>
                        </>
                      ) : (
                        <>
                          <Zap className="w-3.5 h-3.5 fill-current" />
                          <span>EVALUATE RESPONSE</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Immediate Feedback HUD */}
                  {demoResult && (
                    <div className="mt-3 p-4 rounded-xl bg-indigo-950/40 border border-indigo-500/30 space-y-3 animate-in fade-in duration-200">
                      <div className="flex items-center justify-between font-mono text-xs">
                        <span className="text-zinc-300">
                          PACING: <strong className="text-cyan-400">{demoResult.wpm} WPM</strong> • FLUENCY: <strong className="text-emerald-400">{demoResult.fluency}%</strong>
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                          {demoResult.score}/100 • {demoResult.verdict.toUpperCase()}
                        </span>
                      </div>

                      <p className="text-xs text-zinc-300 leading-relaxed">
                        {demoResult.critique}
                      </p>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono">
                        <div className="p-2 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          ✓ {demoResult.strengths[0]}
                        </div>
                        <div className="p-2 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">
                          ! {demoResult.gaps[0]}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Soundboard & Personas Arena */}
      <section className="py-20 border-t border-white/10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-left">
        <div className="max-w-2xl mb-12 space-y-2">
          <div className="text-xs font-mono font-bold text-cyan-400 tracking-wider">
            FEATURE 01 // NEURAL VOICE ENGINE
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight text-white">
            Meet your AI hiring managers
          </h2>
          <p className="text-sm text-zinc-400">
            Switch between interviewer personas, tweak speed cadence, and hear how natural technical screening feels.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {INTERVIEWER_VOICES.map((voice) => {
            const isSelected = selectedVoicePreview === voice.id;
            return (
              <div
                key={voice.id}
                className={`p-6 rounded-2xl border transition-all space-y-4 ${
                  isSelected
                    ? "border-indigo-500 bg-indigo-950/20 shadow-[0_0_30px_rgba(99,102,241,0.2)]"
                    : "border-white/10 bg-zinc-900/40 hover:border-white/20"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="text-xs font-mono px-2 py-0.5 rounded bg-white/5 text-zinc-400">
                    {voice.accent}
                  </div>
                  <span className="text-xs font-mono text-cyan-400">
                    {voice.gender === "female" ? "FEMALE" : "MALE"}
                  </span>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-white">{voice.name}</h3>
                  <p className="text-xs text-zinc-400 mt-1">{voice.description}</p>
                </div>

                <div className="pt-2 flex items-center justify-between">
                  <button
                    onClick={() => {
                      setSelectedVoicePreview(voice.id);
                      if (typeof window !== "undefined" && "speechSynthesis" in window) {
                        window.speechSynthesis.cancel();
                        const utterance = new SpeechSynthesisUtterance(
                          `Hello, I am ${voice.name}. Welcome to your technical interview screening.`
                        );
                        utterance.rate = previewSpeed;
                        window.speechSynthesis.speak(utterance);
                      }
                    }}
                    className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-mono text-xs flex items-center gap-1.5 transition-colors"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Test sample audio</span>
                  </button>

                  <span className="text-[11px] font-mono text-zinc-500">
                    {voice.recommendedLanguages.length} Languages
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Laser ATS Resume Scanner Feature Showcase */}
      <section className="py-20 border-t border-white/10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center text-left">
          <div className="lg:col-span-5 space-y-5">
            <div className="text-xs font-mono font-bold text-cyan-400 tracking-wider">
              FEATURE 02 // RESUME TAILORING
            </div>
            <h2 className="text-3xl font-extrabold tracking-tight text-white leading-tight">
              Resume questions tailored to your actual architecture
            </h2>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Upload your resume and our optical parser extracts your exact frameworks, databases, and past production bottlenecks. Interview questions will directly probe your past architectures, just like a real hiring manager.
            </p>

            <ul className="space-y-2.5 text-xs text-zinc-300 font-mono">
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                ATS keyword density scanner &amp; pass rate
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                Detects quantifiable business impact &amp; metrics
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                Actionable bullet point suggestions before you apply
              </li>
            </ul>

            <div className="pt-2">
              <Link
                href="/resume"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-mono text-xs font-bold transition-all shadow-md shadow-indigo-600/30"
              >
                <span>Upload my resume now</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7">
            <ResumeScannerVisual />
          </div>
        </div>
      </section>

      {/* Engineering Tracks Explorer */}
      <section className="py-20 border-t border-white/10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-left">
        <div className="max-w-2xl mb-8 space-y-2">
          <div className="text-xs font-mono font-bold text-indigo-400 tracking-wider">
            FEATURE 03 // 8 ENGINEERING TRACKS
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight text-white">
            Calibrated for the exact job you want
          </h2>
          <p className="text-sm text-zinc-400">
            From low-level microservices to high-level system design and behavioral STAR leadership.
          </p>
        </div>

        {/* Track Pills */}
        <div className="flex flex-wrap items-center gap-2 mb-6">
          {roleKeys.map((key) => {
            const cfg = ROLE_CONFIGS[key];
            const active = activeTrack === key;
            return (
              <button
                key={key}
                onClick={() => setActiveTrack(key)}
                className={`px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all ${
                  active
                    ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-600/30"
                    : "bg-zinc-900/60 text-zinc-400 hover:text-white border border-white/5"
                }`}
              >
                {cfg.title.split(" ")[0]}
              </button>
            );
          })}
        </div>

        {/* Selected Track Detail Card */}
        <div className="rounded-2xl border border-white/10 bg-[#0d0d14]/90 p-8 grid grid-cols-1 md:grid-cols-3 gap-6 items-center shadow-xl">
          <div className="md:col-span-2 space-y-3">
            <div className="text-xs font-mono text-cyan-400 font-semibold">{currentConfig.badge}</div>
            <h3 className="text-2xl font-bold text-white">{currentConfig.title}</h3>
            <p className="text-sm text-zinc-400 leading-relaxed">{currentConfig.shortDesc}</p>
            
            <div className="pt-2">
              <span className="text-xs text-zinc-500 font-mono block mb-2">Evaluated concepts:</span>
              <div className="flex flex-wrap gap-2">
                {currentConfig.popularTechnologies.map((t) => (
                  <span
                    key={t}
                    className="px-3 py-1 rounded-lg bg-white/5 border border-white/10 text-xs text-zinc-300 font-mono"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="md:col-span-1 p-6 rounded-xl bg-black/60 border border-white/10 space-y-4 text-center">
            <div className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400 font-mono">
              {currentConfig.sampleQuestionsCount}+
            </div>
            <div className="text-xs text-zinc-400 font-mono">
              Curated &amp; AI-generated questions for Junior, Mid, Senior, and Staff levels.
            </div>
            <Link
              href={`/interview/new?role=${activeTrack}`}
              className="block w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-mono text-xs font-bold transition-all shadow-md shadow-indigo-600/30"
            >
              Start {currentConfig.title.split(" ")[0]} interview
            </Link>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-20 border-t border-white/10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-left">
        <div className="max-w-2xl mb-12 space-y-2">
          <div className="text-xs font-mono font-bold text-indigo-400 tracking-wider">
            PRICING // TRANSPARENT
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight text-white">
            Invest in your career. Land a 6-figure offer.
          </h2>
          <p className="text-sm text-zinc-400">
            Start free without a credit card. Upgrade when you are ready for unlimited AI mock sessions.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Free */}
          <div className="p-8 rounded-2xl border border-white/10 bg-zinc-950/60 space-y-6 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="text-base font-bold text-white font-mono">STARTER FREE</div>
              <div className="text-4xl font-black text-white font-mono">$0</div>
              <ul className="space-y-2.5 text-xs text-zinc-400 font-mono">
                <li className="flex items-center gap-2">✓ 3 mock interviews per week</li>
                <li className="flex items-center gap-2">✓ Browser speech audio mode</li>
                <li className="flex items-center gap-2">✓ 1 resume ATS audit</li>
                <li className="flex items-center gap-2">✓ Community leaderboard rank</li>
              </ul>
            </div>
            <Link
              href="/interview/new"
              className="w-full py-2.5 rounded-xl border border-white/15 text-center text-xs font-mono font-bold text-white hover:bg-white/5 transition-colors"
            >
              START FREE
            </Link>
          </div>

          {/* Engineer Pro */}
          <div className="relative p-8 rounded-2xl border-2 border-indigo-500 bg-gradient-to-b from-indigo-950/40 via-zinc-950 to-black space-y-6 flex flex-col justify-between shadow-[0_0_40px_rgba(99,102,241,0.25)]">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-base font-bold text-white font-mono">ENGINEER PRO</span>
                <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-indigo-600 text-white">
                  RECOMMENDED
                </span>
              </div>
              <div className="text-4xl font-black text-white font-mono">
                $19 <span className="text-xs font-normal text-zinc-400">/ mo</span>
              </div>
              <ul className="space-y-2.5 text-xs text-zinc-200 font-mono">
                <li className="flex items-center gap-2">✓ Unlimited AI mock interviews</li>
                <li className="flex items-center gap-2">✓ Multilingual voice mode in 5 languages</li>
                <li className="flex items-center gap-2">✓ Real-time WPM pace &amp; filler detector</li>
                <li className="flex items-center gap-2">✓ Competency radar &amp; weakness roadmap</li>
                <li className="flex items-center gap-2">✓ Verified shareable scorecards</li>
              </ul>
            </div>
            <Link
              href="/pricing"
              className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:opacity-95 text-center text-xs font-mono font-bold text-white shadow-lg shadow-indigo-600/30 transition-all"
            >
              UNLOCK ENGINEER PRO
            </Link>
          </div>

          {/* Campus */}
          <div className="p-8 rounded-2xl border border-white/10 bg-zinc-950/60 space-y-6 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="text-base font-bold text-white font-mono">CAMPUS &amp; COHORT</div>
              <div className="text-4xl font-black text-white font-mono">
                $99 <span className="text-xs font-normal text-zinc-400">/ mo</span>
              </div>
              <ul className="space-y-2.5 text-xs text-zinc-400 font-mono">
                <li className="flex items-center gap-2">✓ Up to 50 candidate seats</li>
                <li className="flex items-center gap-2">✓ Instructor score distribution matrix</li>
                <li className="flex items-center gap-2">✓ Custom institutional question bank</li>
                <li className="flex items-center gap-2">✓ CSV candidate exports &amp; API access</li>
              </ul>
            </div>
            <Link
              href="/pricing"
              className="w-full py-2.5 rounded-xl border border-white/15 text-center text-xs font-mono font-bold text-white hover:bg-white/5 transition-colors"
            >
              CONTACT FOR COHORTS
            </Link>
          </div>
        </div>
      </section>

      {/* Practical FAQs */}
      <section className="py-20 border-t border-white/10 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto text-left">
        <h2 className="text-2xl font-bold tracking-tight text-white mb-6">
          Frequently asked questions
        </h2>

        <div className="space-y-3">
          {[
            {
              q: "How does the voice interviewer handle microphone input and silence?",
              a: "We use the browser Web Speech API with an automatic 2.8s Voice Activity Detection (VAD) silence timer. If you pause, it finalizes your response; if you interrupt the interviewer while it's speaking, the barge-in controller cancels playback immediately."
            },
            {
              q: "Can I take mock interviews in Hindi, Kannada, Tamil, or Telugu?",
              a: "Yes. Questions, spoken voice synthesis, and transcriptions are available in English, Hindi, Kannada, Tamil, and Telugu. Technical terms like 'React Fiber' and 'Redis' remain in English as is standard in tech workplaces."
            },
            {
              q: "How does resume tailoring work?",
              a: "When you upload a PDF or text resume, we parse your core technologies, years of experience, and past project architectures. The AI then references your actual past tech stack during questions."
            },
            {
              q: "Is there a penalty for asking for a hint?",
              a: "No. You can open the interviewer nudge drawer for a subtle hint anytime. In real interviews, asking clarifying questions is viewed favorably."
            }
          ].map((item, idx) => (
            <div key={idx} className="p-4 rounded-xl bg-zinc-950/60 border border-white/10 space-y-1.5">
              <h4 className="text-sm font-semibold text-white">{item.q}</h4>
              <p className="text-xs text-zinc-400 leading-relaxed">{item.a}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

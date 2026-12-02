"use client";

import { useEffect, useState, useRef, use, Suspense } from "react";
import { useRouter } from "next/navigation";
import { 
  Mic, 
  MicOff, 
  Volume2, 
  VolumeX, 
  Clock, 
  Sparkles, 
  ArrowRight, 
  CheckCircle2, 
  AlertCircle, 
  HelpCircle, 
  Send, 
  Code2, 
  ChevronRight,
  RefreshCw,
  Award,
  BookOpen,
  Languages,
  Zap,
  HandMetal,
  Activity,
  Gauge,
  Sliders,
  Settings2,
  Check
} from "lucide-react";
import { getStoredInterviews, saveSingleInterview, getStoredLLMConfig } from "@/lib/db/mock-store";
import { recordLessonCompletion, addWeakConcept } from "@/lib/learn/progress-store";
import { InterviewSession, QuestionItem, AnswerEvaluation, ActiveAnswer } from "@/lib/types";
import { ROLE_CONFIGS, formatSeconds } from "@/lib/utils";
import { SUPPORTED_LANGUAGES, LanguageConfig } from "@/lib/voice/languages";
import { MultilingualAudioPlayer } from "@/lib/voice/voice-pipeline";
import { INTERVIEWER_VOICES, getRandomThinkingFiller } from "@/lib/voice/tts-provider";
import { AudioVisualizer } from "@/components/AudioVisualizer";
import { HologramOrb } from "@/components/HologramOrb";
import confetti from "canvas-confetti";

function InterviewRoomContent({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const resolvedParams = use(params);
  const interviewId = resolvedParams.id;

  const [session, setSession] = useState<InterviewSession | null>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [candidateText, setCandidateText] = useState("");
  
  // Multilingual voice language
  const [activeLang, setActiveLang] = useState<string>("en-US");

  // Timer state
  const [secondsRemaining, setSecondsRemaining] = useState(300); // 5 minutes per question
  const [totalElapsed, setTotalElapsed] = useState(0);

  // Audio / Speech states
  const [isAiSpeaking, setIsAiSpeaking] = useState(false);
  const [liveAgentCaption, setLiveAgentCaption] = useState<string>("");
  const [isVoiceRecording, setIsVoiceRecording] = useState(false);
  const [liveCandidateCaption, setLiveCandidateCaption] = useState<string>("");
  const [voiceSupported, setVoiceSupported] = useState(true);
  const [voiceMuted, setVoiceMuted] = useState(false);
  const [autoDetectSilence, setAutoDetectSilence] = useState(true);

  // Voice Persona & Speed Customization
  const [selectedVoiceId, setSelectedVoiceId] = useState<string>("evelyn_vance");
  const [voiceSpeed, setVoiceSpeed] = useState<number>(1.0);
  const [showVoiceSettings, setShowVoiceSettings] = useState(false);

  const recognitionRef = useRef<any>(null);
  const audioPlayerRef = useRef<MultilingualAudioPlayer | null>(null);
  const silenceTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Hints & Evaluations
  const [showHint, setShowHint] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [currentEvaluation, setCurrentEvaluation] = useState<AnswerEvaluation | null>(null);

  // Initialize audio player
  useEffect(() => {
    audioPlayerRef.current = new MultilingualAudioPlayer(activeLang);
    return () => {
      audioPlayerRef.current?.stop();
    };
  }, []);

  // Update audio player language when activeLang changes
  useEffect(() => {
    if (audioPlayerRef.current) {
      audioPlayerRef.current.setLanguage(activeLang);
    }
  }, [activeLang]);

  // Load session from storage
  useEffect(() => {
    const list = getStoredInterviews();
    const found = list.find((s) => s.id === interviewId);
    if (found) {
      setSession(found);
      setCurrentIdx(found.currentQuestionIndex || 0);
      if (found.selectedLanguage) {
        setActiveLang(found.selectedLanguage);
      }
    } else {
      router.push("/interview/new");
    }
  }, [interviewId, router]);

  const currentQuestion: QuestionItem | undefined = session?.questions[currentIdx];

  // Unified Low-Latency TTS Playback (Cloud Neural / Browser Stream)
  const speakSentenceStreamed = (text: string, onComplete?: () => void) => {
    if (voiceMuted || !audioPlayerRef.current) return;
    setIsAiSpeaking(true);
    setLiveAgentCaption(text.slice(0, 90) + "...");

    audioPlayerRef.current.speak(text, {
      language: activeLang,
      speed: voiceSpeed,
      voiceId: selectedVoiceId,
      onSentenceStart: (sentence) => {
        setIsAiSpeaking(true);
        setLiveAgentCaption(sentence);
      },
      onComplete: () => {
        setIsAiSpeaking(false);
        setLiveAgentCaption("");
        onComplete?.();
      }
    });
  };

  // Barge-in: Interrupt AI when candidate speaks or clicks interrupt
  const handleBargeIn = () => {
    if (audioPlayerRef.current) {
      audioPlayerRef.current.stop();
    }
    setIsAiSpeaking(false);
    setLiveAgentCaption("");
  };

  // When question changes, speak it sentence-by-sentence
  useEffect(() => {
    if (currentQuestion && !voiceMuted) {
      speakSentenceStreamed(currentQuestion.prompt);
    }
    setSecondsRemaining(300);
    setCandidateText("");
    setLiveCandidateCaption("");
    setCurrentEvaluation(null);
    setShowHint(false);
  }, [currentIdx, currentQuestion?.id]);

  // Timer loop
  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsRemaining((prev) => (prev > 0 ? prev - 1 : 0));
      setTotalElapsed((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Initialize SpeechRecognition with dynamic language
  const initSpeechRecognition = (lang: string) => {
    if (typeof window === "undefined") return;
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognition) {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch (e) {}
      }

      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = lang;

      recognition.onresult = (event: any) => {
        // Reset silence timer on every speech event
        if (silenceTimerRef.current) {
          clearTimeout(silenceTimerRef.current);
        }

        let interim = "";
        let final = "";

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            final += transcript + " ";
          } else {
            interim += transcript;
          }
        }

        if (interim) {
          setLiveCandidateCaption(interim);
        }

        if (final) {
          setCandidateText((prev) => (prev ? prev.trim() + " " + final.trim() : final.trim()));
          setLiveCandidateCaption("");
        }

        // Auto-detect silence: pause after 2.5s of no sound
        if (autoDetectSilence) {
          silenceTimerRef.current = setTimeout(() => {
            if (isVoiceRecording && recognitionRef.current) {
              try {
                recognitionRef.current.stop();
                setIsVoiceRecording(false);
              } catch (e) {}
            }
          }, 2800);
        }
      };

      recognition.onerror = () => {
        setIsVoiceRecording(false);
      };

      recognition.onend = () => {
        setIsVoiceRecording(false);
      };

      recognitionRef.current = recognition;
    } else {
      setVoiceSupported(false);
    }
  };

  useEffect(() => {
    initSpeechRecognition(activeLang);
  }, [activeLang]);

  // Keyboard shortcuts (Escape for Barge-In, Cmd/Ctrl+Enter to Submit)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isAiSpeaking) {
        handleBargeIn();
      }
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        if (!isEvaluating && candidateText.trim() && !currentEvaluation) {
          handleSubmitAnswer();
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isAiSpeaking, isEvaluating, candidateText, currentEvaluation]);

  const toggleRecording = () => {
    if (!recognitionRef.current) return;

    if (isVoiceRecording) {
      recognitionRef.current.stop();
      setIsVoiceRecording(false);
      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
    } else {
      // Barge-in: immediately stop AI if it is speaking
      handleBargeIn();

      try {
        recognitionRef.current.start();
        setIsVoiceRecording(true);
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleLanguageChange = (langCode: string) => {
    setActiveLang(langCode);
    handleBargeIn();
    initSpeechRecognition(langCode);
  };

  const handleSubmitAnswer = async () => {
    if (!session || !currentQuestion || !candidateText.trim()) return;

    if (isVoiceRecording && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsVoiceRecording(false);
    }
    handleBargeIn();

    setIsEvaluating(true);
    const timeSpent = 300 - secondsRemaining;

    // Conversational Thinking Filler Line: Keeps the interviewer feeling live
    const filler = getRandomThinkingFiller(activeLang);
    speakSentenceStreamed(filler);

    try {
      const res = await fetch("/api/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          questionText: currentQuestion.prompt,
          category: currentQuestion.category,
          candidateAnswer: candidateText,
          role: session.role,
          difficulty: session.difficulty,
          expectedKeyPoints: currentQuestion.expectedKeyPoints,
          language: activeLang,
          timeSpentSec: timeSpent,
          llmConfig: getStoredLLMConfig()
        }),
      });

      const data = await res.json();
      if (data.success && data.evaluation) {
        setCurrentEvaluation(data.evaluation);

        // Store this answer in session
        const newAnswer: ActiveAnswer = {
          questionId: currentQuestion.id,
          questionText: currentQuestion.prompt,
          category: currentQuestion.category,
          candidateAnswer: candidateText,
          timeSpentSec: timeSpent,
          evaluation: data.evaluation,
          voiceMetrics: data.evaluation.voiceMetrics,
        };

        const updatedAnswers = [...session.answers, newAnswer];
        const nextIndex = currentIdx + 1;
        const isFinished = nextIndex >= session.questions.length;

        // Calculate cumulative score
        const totalScore = Math.round(
          updatedAnswers.reduce((acc, curr) => acc + (curr.evaluation?.score || 75), 0) /
            updatedAnswers.length
        );

        let verdict: any = "HIRE";
        if (totalScore >= 90) verdict = "STRONG_HIRE";
        else if (totalScore >= 80) verdict = "HIRE";
        else if (totalScore >= 70) verdict = "LEAN_HIRE";
        else if (totalScore >= 60) verdict = "LEAN_NO_HIRE";
        else verdict = "NO_HIRE";

        const updatedSession: InterviewSession = {
          ...session,
          answers: updatedAnswers,
          currentQuestionIndex: nextIndex,
          status: isFinished ? "COMPLETED" : "IN_PROGRESS",
          overallScore: totalScore,
          verdict: isFinished ? verdict : undefined,
          completedAt: isFinished ? new Date().toISOString() : undefined,
          radarScores: {
            architecture: Math.min(95, totalScore + 2),
            coreTech: Math.min(95, totalScore + 4),
            problemSolving: Math.max(65, totalScore - 3),
            communication: Math.min(95, totalScore + 1),
            bestPractices: Math.max(65, totalScore - 1),
          },
          strengths: [
            "Structured multilingual response delivery",
            "Clear technical vocabulary and system mechanics",
            "Strong composure and steady pacing",
          ],
          weaknesses: [
            "Could delve deeper into concurrency contention edge cases",
            "Recommend measuring trade-offs with explicit p99 latency targets",
          ],
        };

        saveSingleInterview(updatedSession);
        setSession(updatedSession);

        // Speak the critique feedback back in the target language!
        if (!voiceMuted && data.evaluation.critique) {
          speakSentenceStreamed(data.evaluation.critique);
        }

        if (data.evaluation.score < 70) {
          addWeakConcept({
            id: `mock_${currentQuestion.id}`,
            lessonId: "u5-star-behavioral",
            lessonTitle: `${currentQuestion.category} (Mock Interview)`,
            unitTitle: roleConfig?.title || session.role,
            conceptTag: currentQuestion.category,
            prompt: currentQuestion.prompt,
            correctAnswer: currentQuestion.modelAnswer,
            explanation: data.evaluation.critique,
          });
        }

        if (isFinished) {
          recordLessonCompletion(`mock_${session.id}`, totalScore, 50);
          confetti({
            particleCount: 80,
            spread: 70,
            origin: { y: 0.6 },
          });
        }
      }
    } catch (err) {
      console.error("Evaluation error:", err);
    } finally {
      setIsEvaluating(false);
    }
  };

  const handleNextQuestion = () => {
    if (!session) return;
    handleBargeIn();
    const next = currentIdx + 1;
    if (next < session.questions.length) {
      setCurrentIdx(next);
      setCurrentEvaluation(null);
      setCandidateText("");
      setLiveCandidateCaption("");
    } else {
      router.push(`/interview/result/${session.id}`);
    }
  };

  if (!session || !currentQuestion) {
    return (
      <div className="flex-1 flex items-center justify-center p-12 bg-zinc-950 text-white min-h-[calc(100vh-4rem)]">
        <div className="flex items-center gap-3 text-zinc-400 text-sm">
          <span className="w-4 h-4 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          Initializing multilingual voice room...
        </div>
      </div>
    );
  }

  const roleConfig = ROLE_CONFIGS[session.role];
  const isLastQuestion = currentIdx + 1 >= session.questions.length;
  const currentLangConfig = SUPPORTED_LANGUAGES[activeLang] || SUPPORTED_LANGUAGES["en-US"];
  const currentVoiceObj = INTERVIEWER_VOICES.find(v => v.id === selectedVoiceId) || INTERVIEWER_VOICES[0];

  return (
    <div className="flex-1 flex flex-col bg-zinc-950 text-white min-h-[calc(100vh-4rem)]">
      {/* Top Session Status Bar */}
      <div className="border-b border-zinc-800 bg-zinc-900/60 px-4 sm:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-300">
              {roleConfig?.title || session.role}
            </span>
          </div>
          <span className="text-xs px-2 py-0.5 rounded bg-zinc-800 text-zinc-400 font-mono">
            Question {currentIdx + 1} of {session.questions.length}
          </span>
        </div>

        {/* Middle: Mid-Interview Language Switcher */}
        <div className="flex items-center gap-1.5 bg-zinc-900 px-2 py-1 rounded-xl border border-zinc-800">
          <Languages className="w-3.5 h-3.5 text-indigo-400 mr-1" />
          {Object.entries(SUPPORTED_LANGUAGES).map(([code, l]) => (
            <button
              key={code}
              onClick={() => handleLanguageChange(code)}
              className={`px-2 py-0.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1 ${
                activeLang === code
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "text-zinc-400 hover:text-white"
              }`}
              title={`Switch interview language to ${l.name}`}
            >
              <span>{l.flag}</span>
              <span className="hidden sm:inline">{l.name}</span>
            </button>
          ))}
        </div>

        {/* Right: Controls & Timer */}
        <div className="flex items-center gap-3">
          {/* Barge-in / Interrupt button */}
          {isAiSpeaking && (
            <button
              onClick={handleBargeIn}
              className="px-2.5 py-1 rounded-lg bg-rose-500/20 text-rose-300 border border-rose-500/40 text-xs font-semibold flex items-center gap-1.5 animate-pulse hover:bg-rose-500/30"
              title="Interrupt AI speaking (Barge-in)"
            >
              <HandMetal className="w-3.5 h-3.5 text-rose-400" />
              <span>Barge In (Interrupt)</span>
            </button>
          )}

          {/* Timer */}
          <div
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg font-mono text-xs font-bold ${
              secondsRemaining < 60
                ? "bg-rose-500/20 text-rose-400 border border-rose-500/30 animate-pulse"
                : "bg-zinc-800 text-zinc-200"
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>{formatSeconds(secondsRemaining)}</span>
          </div>

          <button
            onClick={() => {
              const nextMuted = !voiceMuted;
              setVoiceMuted(nextMuted);
              if (audioPlayerRef.current) {
                audioPlayerRef.current.setMuted(nextMuted);
              }
            }}
            className="p-1.5 rounded-lg bg-zinc-800 text-zinc-400 hover:text-white"
            title={voiceMuted ? "Unmute AI Voice" : "Mute AI Voice"}
          >
            {voiceMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-indigo-400" />}
          </button>
        </div>
      </div>

      {/* Main Room Grid */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-0">
        {/* Left Video / AI Interviewer Stage */}
        <div className="lg:col-span-5 border-r border-zinc-800 bg-zinc-900/30 p-6 flex flex-col justify-between space-y-6">
          {/* AI Hologram Stage */}
          <div className="relative rounded-2xl overflow-hidden border border-zinc-800 bg-zinc-950/80 flex flex-col items-center justify-center p-6 text-center shadow-2xl min-h-[340px]">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-indigo-950/40 via-zinc-950 to-zinc-950 pointer-events-none" />

            {/* Hologram Orb with orbital cybernetic rings */}
            <div className="relative z-10 w-full flex flex-col items-center justify-center">
              <HologramOrb
                isSpeaking={isAiSpeaking}
                isListening={isVoiceRecording}
                voiceName={currentVoiceObj.name}
                langFlag={currentLangConfig.flag}
              />
            </div>

            {/* Persona Accent & Description */}
            <div className="relative z-10 space-y-1 mt-2">
              <div className="text-xs text-zinc-400">
                {currentVoiceObj.description} • Native {currentLangConfig.name} ({currentLangConfig.nativeName})
              </div>
            </div>

            {/* Live Agent Speech Subtitle Caption */}
            {liveAgentCaption && (
              <div className="relative z-10 mt-3 px-4 py-2 rounded-xl bg-black/80 backdrop-blur-md border border-indigo-500/40 text-xs text-indigo-200 max-w-[95%] shadow-lg shadow-indigo-950/50 animate-in fade-in">
                <span className="text-indigo-400 font-semibold mr-1">Interviewer:</span> &ldquo;{liveAgentCaption}&rdquo;
              </div>
            )}

            {/* Bottom Status Tag with Voice Config Trigger */}
            <div className="relative z-10 w-full mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-[11px] text-zinc-400">
              <span className="flex items-center gap-1.5">
                <span
                  className={`w-2 h-2 rounded-full ${
                    isAiSpeaking ? "bg-indigo-400 animate-ping" : "bg-emerald-500"
                  }`}
                />
                {isAiSpeaking ? "Streaming neural voice..." : "Listening to Candidate"}
              </span>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => speakSentenceStreamed(currentQuestion.prompt)}
                  className="text-xs text-indigo-400 hover:underline flex items-center gap-1 px-2 py-0.5"
                  title="Replay current question voice"
                >
                  <RefreshCw className="w-3 h-3" /> Replay
                </button>

                <button
                  onClick={() => setShowVoiceSettings(!showVoiceSettings)}
                  className="text-xs text-zinc-400 hover:text-white flex items-center gap-1 px-2 py-0.5 rounded-lg bg-zinc-800/80 hover:bg-zinc-700 transition-colors"
                  title="Configure voice persona & speaking speed"
                >
                  <Settings2 className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Voice Settings</span>
                </button>
              </div>
            </div>
          </div>

          {/* Voice Settings Popover Drawer */}
          {showVoiceSettings && (
            <div className="p-4 rounded-xl border border-indigo-500/30 bg-zinc-900 shadow-xl space-y-3 animate-in fade-in duration-200">
              <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
                <span className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5 text-indigo-400" /> Interviewer Voice & Cadence
                </span>
                <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 font-medium">
                  Streaming Active
                </span>
              </div>

              {/* Voice Personas */}
              <div className="space-y-1.5">
                <label className="text-[11px] text-zinc-400 font-medium">Interviewer Persona:</label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {INTERVIEWER_VOICES.map((v) => (
                    <button
                      key={v.id}
                      onClick={() => {
                        setSelectedVoiceId(v.id);
                        if (audioPlayerRef.current) {
                          audioPlayerRef.current.setVoiceId(v.id);
                        }
                      }}
                      className={`p-2 rounded-lg text-left text-xs border transition-all ${
                        selectedVoiceId === v.id
                          ? "border-indigo-500 bg-indigo-500/10 text-white font-semibold"
                          : "border-zinc-800 bg-zinc-950 text-zinc-400 hover:text-zinc-200"
                      }`}
                    >
                      <div className="font-bold truncate">{v.name}</div>
                      <div className="text-[10px] text-zinc-500">{v.accent}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Speed Slider */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-zinc-400">Speaking Pace:</span>
                  <span className="font-mono text-indigo-400 font-bold">{voiceSpeed}x</span>
                </div>
                <input
                  type="range"
                  min="0.8"
                  max="1.3"
                  step="0.1"
                  value={voiceSpeed}
                  onChange={(e) => {
                    const spd = parseFloat(e.target.value);
                    setVoiceSpeed(spd);
                    if (audioPlayerRef.current) {
                      audioPlayerRef.current.setSpeed(spd);
                    }
                  }}
                  className="w-full accent-indigo-600 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-zinc-500 font-mono">
                  <span>0.8x (Measured)</span>
                  <span>1.0x (Natural)</span>
                  <span>1.3x (Brisk)</span>
                </div>
              </div>
            </div>
          )}

          {/* Current Question Display Box */}
          <div className="p-5 rounded-2xl border border-zinc-800 bg-zinc-900/60 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
                <span>{currentLangConfig.flag}</span>
                <span>{currentQuestion.category}</span>
              </span>
              <button
                onClick={() => setShowHint(!showHint)}
                className="text-xs text-zinc-400 hover:text-white flex items-center gap-1"
              >
                <HelpCircle className="w-3.5 h-3.5 text-amber-400" />
                <span>{showHint ? "Hide Hint" : "Need a Hint?"}</span>
              </button>
            </div>

            <p className="text-base sm:text-lg font-medium text-white leading-relaxed">
              &ldquo;{currentQuestion.prompt}&rdquo;
            </p>

            {/* Hints Box */}
            {showHint && currentQuestion.hints && (
              <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-200 space-y-1.5 animate-in fade-in duration-200">
                <div className="font-bold flex items-center gap-1 text-amber-400">
                  <Sparkles className="w-3 h-3" /> Interviewer Nudge:
                </div>
                <ul className="list-disc pl-4 space-y-1 text-zinc-300">
                  {currentQuestion.hints.map((h, i) => (
                    <li key={i}>{h}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* Right Candidate Response Console */}
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-2">
                <Code2 className="w-4 h-4 text-indigo-500" />
                Candidate Response Console
              </label>

              <div className="flex items-center gap-3">
                {/* Silence detection toggle */}
                <label className="hidden sm:flex items-center gap-1.5 text-xs text-zinc-400 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoDetectSilence}
                    onChange={(e) => setAutoDetectSilence(e.target.checked)}
                    className="rounded bg-zinc-800 border-zinc-700 text-indigo-600 focus:ring-0"
                  />
                  <span>Auto-detect silence</span>
                </label>

                {/* Voice input toggle with pulsing mic */}
                <button
                  type="button"
                  onClick={toggleRecording}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                    isVoiceRecording
                      ? "bg-rose-600 text-white animate-pulse shadow-lg shadow-rose-600/40 ring-2 ring-rose-400"
                      : "bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/20"
                  }`}
                >
                  {isVoiceRecording ? (
                    <>
                      <MicOff className="w-3.5 h-3.5" />
                      <span>Stop Listening</span>
                    </>
                  ) : (
                    <>
                      <Mic className="w-3.5 h-3.5" />
                      <span>Speak in {currentLangConfig.name}</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Candidate Voice Activity Waveform & Live Subtitles */}
            {isVoiceRecording && (
              <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 space-y-2 animate-in fade-in duration-200">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-rose-300 flex items-center gap-2 font-medium">
                    <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
                    Listening in {currentLangConfig.name} ({currentLangConfig.code})... Speak clearly
                  </span>
                  <AudioVisualizer isActive={true} color="bg-rose-500" barsCount={12} />
                </div>
                {liveCandidateCaption && (
                  <div className="text-xs text-zinc-300 bg-black/40 p-2 rounded border border-white/5 font-mono italic">
                    Capturing: &ldquo;{liveCandidateCaption}&rdquo;
                  </div>
                )}
              </div>
            )}

            {/* Response Editor */}
            <textarea
              value={candidateText}
              onChange={(e) => setCandidateText(e.target.value)}
              placeholder={currentLangConfig.placeholder}
              rows={11}
              className="w-full p-4 rounded-2xl bg-zinc-900 border border-zinc-800 text-sm font-sans text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 resize-none leading-relaxed"
            />
          </div>

          {/* Submission and Action Bar */}
          <div className="border-t border-zinc-800 pt-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-xs text-zinc-500 font-mono">
              <span>Words: {candidateText.trim() ? candidateText.trim().split(/\s+/).length : 0}</span>
              <span>•</span>
              <span className="hidden sm:inline-flex items-center gap-1 text-[11px] text-zinc-400">
                <kbd className="px-1 py-0.5 rounded bg-zinc-800 border border-zinc-700 text-[10px]">⌘</kbd>+<kbd className="px-1 py-0.5 rounded bg-zinc-800 border border-zinc-700 text-[10px]">Enter</kbd> submit
              </span>
              <span>•</span>
              <span className="hidden sm:inline-flex items-center gap-1 text-[11px] text-zinc-400">
                <kbd className="px-1 py-0.5 rounded bg-zinc-800 border border-zinc-700 text-[10px]">Esc</kbd> barge in
              </span>
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto">
              {!currentEvaluation ? (
                <button
                  onClick={handleSubmitAnswer}
                  disabled={isEvaluating || !candidateText.trim()}
                  className="w-full sm:w-auto px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white font-bold text-xs shadow-lg shadow-indigo-600/30 transition-all flex items-center justify-center gap-2"
                >
                  {isEvaluating ? (
                    <>
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>Grading Response & Voice Metrics...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      <span>Submit Answer for AI Grading</span>
                    </>
                  )}
                </button>
              ) : (
                <button
                  onClick={handleNextQuestion}
                  className="w-full sm:w-auto px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg shadow-emerald-600/30 transition-all flex items-center justify-center gap-2"
                >
                  <span>{isLastQuestion ? "View Final Scorecard" : "Next Question"}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Instant Evaluation Feedback Card with Voice Analytics */}
          {currentEvaluation && (
            <div className="mt-4 p-6 rounded-2xl border border-indigo-500/30 bg-indigo-950/30 space-y-4 animate-in fade-in duration-300">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Award className="w-5 h-5 text-indigo-400" />
                  <span className="text-sm font-bold text-white">Answer Evaluation Score</span>
                </div>
                <div className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  {currentEvaluation.score} / 100
                </div>
              </div>

              {/* Sub-scores */}
              <div className="grid grid-cols-4 gap-2 text-center text-xs">
                <div className="p-2 rounded-lg bg-zinc-900 border border-zinc-800">
                  <div className="text-[10px] text-zinc-400">Accuracy</div>
                  <div className="font-bold text-indigo-300">{currentEvaluation.accuracyScore}%</div>
                </div>
                <div className="p-2 rounded-lg bg-zinc-900 border border-zinc-800">
                  <div className="text-[10px] text-zinc-400">Clarity</div>
                  <div className="font-bold text-indigo-300">{currentEvaluation.clarityScore}%</div>
                </div>
                <div className="p-2 rounded-lg bg-zinc-900 border border-zinc-800">
                  <div className="text-[10px] text-zinc-400">Depth</div>
                  <div className="font-bold text-indigo-300">{currentEvaluation.depthScore}%</div>
                </div>
                <div className="p-2 rounded-lg bg-zinc-900 border border-zinc-800">
                  <div className="text-[10px] text-zinc-400">Relevance</div>
                  <div className="font-bold text-indigo-300">{currentEvaluation.relevanceScore}%</div>
                </div>
              </div>

              {/* Voice-Specific Feedback Badges */}
              {currentEvaluation.voiceMetrics && (
                <div className="p-3 rounded-xl bg-zinc-900/90 border border-indigo-500/20 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2">
                    <Activity className="w-4 h-4 text-indigo-400" />
                    <span>
                      Pace: <strong>{currentEvaluation.voiceMetrics.wpm} WPM</strong>
                      <span className={`ml-1 text-[10px] px-1.5 py-0.2 rounded font-semibold ${
                        currentEvaluation.voiceMetrics.paceRating === "ideal" ? "bg-emerald-500/20 text-emerald-300" : "bg-amber-500/20 text-amber-300"
                      }`}>
                        {currentEvaluation.voiceMetrics.paceRating}
                      </span>
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Gauge className="w-4 h-4 text-emerald-400" />
                    <span>Fluency: <strong>{currentEvaluation.voiceMetrics.fluencyScore}%</strong></span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-zinc-400">Fillers:</span>
                    <span className={`font-semibold ${currentEvaluation.voiceMetrics.fillersCount > 2 ? "text-amber-400" : "text-emerald-400"}`}>
                      {currentEvaluation.voiceMetrics.fillersCount} detected
                    </span>
                  </div>
                </div>
              )}

              <p className="text-xs text-zinc-300 leading-relaxed">
                {currentEvaluation.critique}
              </p>

              {/* Model answer snippet */}
              <div className="p-3.5 rounded-xl bg-zinc-900/80 border border-zinc-800 text-xs space-y-1">
                <div className="font-semibold text-indigo-400 flex items-center gap-1">
                  <BookOpen className="w-3.5 h-3.5" /> Exemplary Model Response ({currentLangConfig.name}):
                </div>
                <p className="text-zinc-300 italic">{currentEvaluation.modelAnswer}</p>
              </div>

              {/* Probing Follow-Up question */}
              {currentEvaluation.followUpQuestion && (
                <div className="text-xs text-amber-300 bg-amber-500/10 p-3 rounded-xl border border-amber-500/20">
                  <strong>Interviewer Follow-up:</strong> &ldquo;{currentEvaluation.followUpQuestion}&rdquo;
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function InterviewRoomPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense
      fallback={
        <div className="flex-1 flex items-center justify-center p-12 bg-zinc-950 text-white min-h-[calc(100vh-4rem)]">
          <div className="flex items-center gap-3 text-zinc-400 text-sm">
            <span className="w-4 h-4 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
            Connecting to Multilingual AI Interview Room...
          </div>
        </div>
      }
    >
      <InterviewRoomContent params={params} />
    </Suspense>
  );
}

"use client";

import { useState, useEffect, useRef } from "react";
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Send,
  Sparkles,
  Brain,
  Plus,
  Trash2,
  Phone,
  PhoneOff,
  RotateCcw,
  Hand,
  Languages,
  Check,
} from "lucide-react";
import { motion } from "framer-motion";
import {
  getStoredLLMConfig,
  getStoredElaraMemories,
  saveStoredElaraMemories,
  getStoredElaraMemoryEnabled,
  saveStoredElaraMemoryEnabled,
  getStoredElaraMessages,
  saveStoredElaraMessages,
  getStoredSupabaseConfig,
  ElaraMemoryItem,
  ElaraChatMessage,
} from "@/lib/db/mock-store";
import { SUPPORTED_LANGUAGES } from "@/lib/voice/languages";

export default function ElaraCompanionPage() {
  const [messages, setMessages] = useState<ElaraChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isThinking, setIsThinking] = useState(false);

  // Voice & Live Call states
  const [voiceOutputEnabled, setVoiceOutputEnabled] = useState(true);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [liveCallActive, setLiveCallActive] = useState(false);
  const [language, setLanguage] = useState<string>("en-IN");

  // Long-Term Memory Panel (user-controlled)
  const [memories, setMemories] = useState<ElaraMemoryItem[]>([]);
  const [memoryEnabled, setMemoryEnabled] = useState(true);
  const [showMemoryPanel, setShowMemoryPanel] = useState(false);
  const [newMemoryFact, setNewMemoryFact] = useState("");
  const [memoryNotice, setMemoryNotice] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const recognitionRef = useRef<any>(null);
  const liveCallRef = useRef(false);

  useEffect(() => {
    liveCallRef.current = liveCallActive;
  }, [liveCallActive]);

  // Load initial messages & memories
  useEffect(() => {
    setMessages(getStoredElaraMessages());
    const localMemories = getStoredElaraMemories();
    setMemories(localMemories);
    setMemoryEnabled(getStoredElaraMemoryEnabled());

    // Sync from Supabase if connected
    const supa = getStoredSupabaseConfig();
    const headers: Record<string, string> = {};
    if (supa.url && supa.anonKey) {
      headers["x-supabase-url"] = supa.url;
      headers["x-supabase-key"] = supa.anonKey;
    }

    fetch("/api/elara/memories", { headers })
      .then((r) => r.json())
      .then((data) => {
        if (data.success && data.source === "supabase" && Array.isArray(data.memories) && data.memories.length > 0) {
          setMemories(data.memories);
          saveStoredElaraMemories(data.memories);
        }
      })
      .catch(() => {});

    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      try {
        recognitionRef.current?.abort();
      } catch {}
    };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isThinking]);

  const pickNaturalFemaleVoice = (langCode: string): SpeechSynthesisVoice | null => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
    const voices = window.speechSynthesis.getVoices();
    if (!voices.length) return null;

    const preferredNames = [
      "Samantha",
      "Karen",
      "Victoria",
      "Google UK English Female",
      "Google US English",
      "Microsoft Neerja",
      "Microsoft Aria",
      "Heera",
      "Veena",
      "Tessa",
    ];

    // First look for language-matched female/natural voices
    const langPrefix = langCode.split("-")[0].toLowerCase();
    const langMatches = voices.filter((v) => v.lang.toLowerCase().startsWith(langPrefix));
    for (const pref of preferredNames) {
      const hit = langMatches.find((v) => v.name.toLowerCase().includes(pref.toLowerCase()));
      if (hit) return hit;
    }
    const femaleHint = langMatches.find((v) =>
      /(female|woman|samantha|victoria|karen|neerja|aria|heera|veena|lekha|priya)/i.test(v.name)
    );
    if (femaleHint) return femaleHint;
    if (langMatches[0]) return langMatches[0];

    return voices[0];
  };

  const stopSpeaking = () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  };

  const speakAsElara = (text: string) => {
    if (!voiceOutputEnabled || typeof window === "undefined" || !("speechSynthesis" in window)) {
      if (liveCallRef.current) {
        startListeningOnce();
      }
      return;
    }

    window.speechSynthesis.cancel();
    const clean = text.replace(/[*_#`[\]]/g, "");
    const utterance = new SpeechSynthesisUtterance(clean);
    utterance.lang = language;
    utterance.rate = 1.0;
    utterance.pitch = 1.06;

    const chosen = pickNaturalFemaleVoice(language);
    if (chosen) utterance.voice = chosen;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => {
      setIsSpeaking(false);
      if (liveCallRef.current) {
        setTimeout(() => {
          if (liveCallRef.current) startListeningOnce();
        }, 350);
      }
    };
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  const startListeningOnce = () => {
    if (typeof window === "undefined") return;
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Speech recognition is not supported in this browser. Try Chrome or Safari.");
      setLiveCallActive(false);
      return;
    }

    stopSpeaking();

    try {
      recognitionRef.current?.abort();
    } catch {}

    const recognition = new SpeechRecognition();
    recognition.lang = language;
    recognition.continuous = false;
    recognition.interimResults = true;

    let finalTranscript = "";

    recognition.onresult = (event: any) => {
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const piece = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += piece + " ";
        } else {
          interim += piece;
        }
      }
      setInput((finalTranscript + interim).trim());
    };

    recognition.onend = () => {
      setIsListening(false);
      if (finalTranscript.trim()) {
        handleSend(finalTranscript.trim(), true);
      } else if (liveCallRef.current) {
        // Keep live loop gentle if silence timed out
        setLiveCallActive(false);
      }
    };

    recognition.onerror = () => {
      setIsListening(false);
      setLiveCallActive(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
    setIsListening(true);
  };

  const toggleSingleMic = () => {
    if (isListening) {
      try {
        recognitionRef.current?.stop();
      } catch {}
      setIsListening(false);
    } else {
      startListeningOnce();
    }
  };

  const toggleLiveCall = () => {
    if (liveCallActive) {
      setLiveCallActive(false);
      liveCallRef.current = false;
      try {
        recognitionRef.current?.abort();
      } catch {}
      setIsListening(false);
      stopSpeaking();
    } else {
      setVoiceOutputEnabled(true);
      setLiveCallActive(true);
      liveCallRef.current = true;
      startListeningOnce();
    }
  };

  const persistMemoryItem = async (item: ElaraMemoryItem) => {
    const updated = [item, ...memories];
    setMemories(updated);
    saveStoredElaraMemories(updated);
    setMemoryNotice(`Remembered: "${item.fact}"`);
    setTimeout(() => setMemoryNotice(null), 3500);

    const supa = getStoredSupabaseConfig();
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (supa.url && supa.anonKey) {
      headers["x-supabase-url"] = supa.url;
      headers["x-supabase-key"] = supa.anonKey;
    }
    fetch("/api/elara/memories", {
      method: "POST",
      headers,
      body: JSON.stringify(item),
    }).catch(() => {});
  };

  const handleAddMemoryManual = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMemoryFact.trim()) return;
    await persistMemoryItem({
      id: `mem_${Date.now()}`,
      fact: newMemoryFact.trim(),
      category: "preference",
      createdAt: new Date().toISOString(),
    });
    setNewMemoryFact("");
  };

  const handleDeleteMemory = (id: string) => {
    const updated = memories.filter((m) => m.id !== id);
    setMemories(updated);
    saveStoredElaraMemories(updated);

    const supa = getStoredSupabaseConfig();
    const headers: Record<string, string> = {};
    if (supa.url && supa.anonKey) {
      headers["x-supabase-url"] = supa.url;
      headers["x-supabase-key"] = supa.anonKey;
    }
    fetch(`/api/elara/memories?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
      headers,
    }).catch(() => {});
  };

  const handleSend = async (overrideText?: string, spokenTurn = false) => {
    const text = (overrideText ?? input).trim();
    if (!text || isThinking) return;

    const userMsg: ElaraChatMessage = {
      id: `u_${Date.now()}`,
      role: "user",
      content: text,
      timestamp: new Date().toISOString(),
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    saveStoredElaraMessages(nextHistory);
    setInput("");
    setIsThinking(true);

    try {
      const res = await fetch("/api/elara", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextHistory.map((m) => ({ role: m.role, content: m.content })),
          memories: memoryEnabled ? memories.map((m) => m.fact) : [],
          memoryEnabled,
          voiceMode: spokenTurn || liveCallRef.current,
          language,
          llmConfig: getStoredLLMConfig(),
        }),
      });

      const data = await res.json();
      const replyText = data.success
        ? data.reply
        : data.error || "ELARA couldn't respond right now. Please try again.";

      const botMsg: ElaraChatMessage = {
        id: `a_${Date.now()}`,
        role: "assistant",
        content: replyText,
        timestamp: new Date().toISOString(),
      };

      const finalHistory = [...nextHistory, botMsg];
      setMessages(finalHistory);
      saveStoredElaraMessages(finalHistory);

      if (data.suggestedMemory && memoryEnabled) {
        await persistMemoryItem({
          id: `mem_${Date.now()}`,
          fact: data.suggestedMemory.fact,
          category: data.suggestedMemory.category || "preference",
          createdAt: new Date().toISOString(),
        });
      }

      speakAsElara(replyText);
    } catch {
      const errMsg: ElaraChatMessage = {
        id: `e_${Date.now()}`,
        role: "assistant",
        content: "I lost connection for a moment — mind sending that again?",
        timestamp: new Date().toISOString(),
      };
      setMessages([...nextHistory, errMsg]);
    } finally {
      setIsThinking(false);
    }
  };

  const handleResetChat = () => {
    stopSpeaking();
    setMessages([]);
    saveStoredElaraMessages([]);
  };

  const starterChips = [
    "Hey ELARA, tell me something surprising today",
    "Help me practice explaining VLOOKUP & IFERROR simply",
    "Remember that I'm targeting Software & Data roles",
    "Let's brainstorm a creative SaaS idea together",
  ];

  return (
    <div className="min-h-[calc(100vh-3.8rem)] bg-[#f7f6fa] text-[#292638] flex flex-col">
      {/* Minimal White & Lavender Studio Header */}
      <div className="bg-white/85 backdrop-blur-xl border-b border-[#e9e6ef] px-4 sm:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3 sticky top-15 z-30">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#7561c5] to-[#b9a7f1] shadow-[0_0_20px_rgba(167,139,250,0.45)] flex items-center justify-center text-white text-xs font-bold">
            ✦
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-base font-extrabold tracking-tight text-[#292638]">
                ELARA ✦
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#5d9c78] bg-[#5d9c78]/10 px-2 py-0.5 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-[#5d9c78] animate-pulse" />
                {isSpeaking ? "Speaking" : isListening ? "Listening..." : "AI online"}
              </span>
            </div>
            <p className="text-[11px] text-[#898493]">
              Your personal AI companion • Natural voice &amp; long-term memory
            </p>
          </div>
        </div>

        {/* Right Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Language Picker */}
          <div className="flex items-center gap-1 bg-[#f7f6fa] border border-[#e9e6ef] rounded-full px-2.5 py-1 text-xs">
            <Languages className="w-3.5 h-3.5 text-[#7561c5]" />
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="bg-transparent text-xs font-medium text-[#292638] focus:outline-none cursor-pointer"
            >
              <option value="en-IN">🇮🇳 English (India)</option>
              {Object.entries(SUPPORTED_LANGUAGES).map(([code, l]) => (
                <option key={code} value={code}>
                  {l.flag} {l.name}
                </option>
              ))}
            </select>
          </div>

          {/* Live Voice Call Mode */}
          <button
            onClick={toggleLiveCall}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 ${
              liveCallActive
                ? "bg-rose-500 text-white shadow-md shadow-rose-500/30 animate-pulse"
                : "bg-[#806bc7] hover:bg-[#705ab9] text-white shadow-sm"
            }`}
          >
            {liveCallActive ? <PhoneOff className="w-3.5 h-3.5" /> : <Phone className="w-3.5 h-3.5" />}
            <span>{liveCallActive ? "End Live Call" : "Live Voice Call"}</span>
          </button>

          {/* Interrupt AI if speaking */}
          {isSpeaking && (
            <button
              onClick={stopSpeaking}
              className="px-3 py-1.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300 text-xs font-semibold flex items-center gap-1"
            >
              <Hand className="w-3.5 h-3.5" />
              <span>Interrupt</span>
            </button>
          )}

          {/* Voice Output Toggle */}
          <button
            onClick={() => {
              const next = !voiceOutputEnabled;
              setVoiceOutputEnabled(next);
              if (!next) stopSpeaking();
            }}
            className={`p-2 rounded-full border transition-colors ${
              voiceOutputEnabled
                ? "bg-[#e9e2ff] border-[#d3c7fa] text-[#6852b5]"
                : "bg-white border-[#e9e6ef] text-[#898493]"
            }`}
            title={voiceOutputEnabled ? "Mute ELARA's voice" : "Unmute ELARA's voice"}
          >
            {voiceOutputEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          {/* Memory Drawer Button */}
          <button
            onClick={() => setShowMemoryPanel(!showMemoryPanel)}
            className={`px-3 py-1.5 rounded-full border text-xs font-semibold flex items-center gap-1.5 transition-colors ${
              showMemoryPanel
                ? "bg-[#7561c5] text-white border-[#7561c5]"
                : "bg-white border-[#e9e6ef] text-[#292638] hover:border-[#b9a7f1]"
            }`}
          >
            <Brain className="w-3.5 h-3.5" />
            <span>Memory ({memoryEnabled ? memories.length : "Off"})</span>
          </button>

          {messages.length > 0 && (
            <button
              onClick={handleResetChat}
              className="p-2 rounded-full bg-white border border-[#e9e6ef] text-[#898493] hover:text-[#292638]"
              title="New conversation"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Main Content + Optional Memory Side Drawer */}
      <div className="flex-1 flex relative max-w-6xl w-full mx-auto">
        <div className="flex-1 flex flex-col justify-between px-4 sm:px-8 py-6">
          {/* Memory Toast */}
          {memoryNotice && (
            <div className="mb-3 mx-auto px-4 py-1.5 rounded-full bg-[#e9e2ff] border border-[#c6b8ee] text-[#5c47aa] text-xs font-medium flex items-center gap-1.5 shadow-sm">
              <Check className="w-3.5 h-3.5" />
              <span>{memoryNotice}</span>
            </div>
          )}

          {/* Welcome Screen with Luminous Lavender Orb */}
          {messages.length === 0 ? (
            <div className="my-auto py-8 text-center space-y-6 max-w-2xl mx-auto">
              <div className="relative flex items-center justify-center">
                <motion.div
                  animate={
                    isSpeaking
                      ? { scale: [1, 1.14, 0.98, 1.1, 1] }
                      : isListening
                      ? { scale: [1, 1.08, 1] }
                      : { scale: [1, 1.03, 1] }
                  }
                  transition={{ repeat: Infinity, duration: isSpeaking ? 1.4 : 4, ease: "easeInOut" }}
                  className="w-28 h-28 rounded-full shadow-[0_0_55px_rgba(185,167,241,0.85)]"
                  style={{
                    background:
                      "radial-gradient(circle at 35% 30%, #ffffff, #b9a7f1 42%, #7561c5 88%)",
                  }}
                />
              </div>

              <div className="space-y-2">
                <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#292638]">
                  Hello, I&apos;m ELARA.
                </h1>
                <p className="text-sm text-[#898493] max-w-md mx-auto">
                  Intelligent enough to help. Human enough to connect. Ask me anything, talk out loud, or start a live voice call.
                </p>
              </div>

              <div className="flex flex-wrap justify-center gap-2 pt-2">
                {starterChips.map((chip, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSend(chip)}
                    className="px-3.5 py-2 rounded-full bg-white hover:bg-[#f2edff] border border-[#e9e6ef] hover:border-[#c6b8ee] text-xs font-medium text-[#433e59] shadow-xs transition-all flex items-center gap-1.5"
                  >
                    <Sparkles className="w-3 h-3 text-[#7561c5]" />
                    <span>{chip}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            /* Chat Feed */
            <div className="flex-1 overflow-y-auto space-y-4 max-w-3xl w-full mx-auto pb-6">
              {/* Mini animated Orb header while chatting */}
              <div className="flex justify-center pb-2">
                <motion.div
                  animate={
                    isSpeaking
                      ? { scale: [1, 1.18, 0.96, 1.12, 1] }
                      : isListening
                      ? { scale: [1, 1.1, 1] }
                      : { scale: 1 }
                  }
                  transition={{ repeat: Infinity, duration: 1.5 }}
                  className="w-11 h-11 rounded-full shadow-[0_0_28px_rgba(185,167,241,0.75)]"
                  style={{
                    background:
                      "radial-gradient(circle at 35% 30%, #ffffff, #b9a7f1 42%, #7561c5 88%)",
                  }}
                />
              </div>

              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[85%] px-5 py-3.5 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
                      m.role === "user"
                        ? "bg-[#e9e2ff] text-[#292638] rounded-br-sm"
                        : "bg-white border border-[#eeeaf4] text-[#292638] rounded-bl-sm shadow-xs"
                    }`}
                  >
                    {m.content}
                  </div>
                </div>
              ))}

              {isThinking && (
                <div className="flex justify-start">
                  <div className="px-5 py-3.5 rounded-2xl rounded-bl-sm bg-white border border-[#eeeaf4] text-xs text-[#7561c5] flex items-center gap-2 shadow-xs">
                    <span className="w-2 h-2 rounded-full bg-[#7561c5] animate-ping" />
                    <span>ELARA is thinking...</span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          )}

          {/* Bottom Liquid-Glass Composer */}
          <div className="pt-3 max-w-3xl w-full mx-auto">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex items-center gap-2.5 p-2 rounded-full bg-white border border-[#ded9e9] shadow-[0_8px_30px_rgba(117,97,197,0.08)]"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={
                  isListening
                    ? "Listening... speak naturally"
                    : "Talk to ELARA..."
                }
                className="flex-1 bg-transparent px-4 py-2 text-sm text-[#292638] placeholder-[#898493] focus:outline-none"
              />

              <button
                type="button"
                onClick={toggleSingleMic}
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                  isListening
                    ? "bg-rose-500 text-white animate-pulse shadow-md"
                    : "bg-[#f3f0fc] hover:bg-[#e9e2ff] text-[#7561c5]"
                }`}
                title={isListening ? "Stop listening" : "Speak to ELARA"}
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>

              <button
                type="submit"
                disabled={!input.trim() || isThinking}
                className="w-10 h-10 rounded-full bg-[#806bc7] hover:bg-[#6f59b8] disabled:opacity-40 text-white flex items-center justify-center transition-all shadow-sm"
                title="Send message"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>

        {/* User-Controlled Long-Term Memory Panel */}
        {showMemoryPanel && (
          <aside className="w-full sm:w-80 bg-white border-l border-[#e9e6ef] p-5 flex flex-col justify-between space-y-5 shadow-lg">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-[#eeeaf4] pb-3">
                <div className="flex items-center gap-2">
                  <Brain className="w-4 h-4 text-[#7561c5]" />
                  <h3 className="text-sm font-bold text-[#292638]">ELARA Memory</h3>
                </div>
                <label className="flex items-center gap-1.5 text-xs font-medium text-[#5e5872] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={memoryEnabled}
                    onChange={(e) => {
                      setMemoryEnabled(e.target.checked);
                      saveStoredElaraMemoryEnabled(e.target.checked);
                    }}
                    className="accent-[#7561c5]"
                  />
                  <span>Active</span>
                </label>
              </div>

              <p className="text-[11px] text-[#898493] leading-relaxed">
                You control what ELARA remembers across visits. Say &ldquo;Remember that...&rdquo; in chat or add facts manually below.
              </p>

              <form onSubmit={handleAddMemoryManual} className="flex gap-1.5">
                <input
                  type="text"
                  value={newMemoryFact}
                  onChange={(e) => setNewMemoryFact(e.target.value)}
                  placeholder="Add a detail to remember..."
                  className="flex-1 px-3 py-2 rounded-xl bg-[#f7f6fa] border border-[#e9e6ef] text-xs text-[#292638] focus:outline-none focus:border-[#b9a7f1]"
                />
                <button
                  type="submit"
                  className="p-2 rounded-xl bg-[#806bc7] text-white hover:bg-[#705ab9]"
                  title="Add memory"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </form>

              <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
                {memories.length === 0 ? (
                  <p className="text-xs text-[#898493] italic py-4 text-center">
                    No saved memories yet.
                  </p>
                ) : (
                  memories.map((mem) => (
                    <div
                      key={mem.id}
                      className="p-3 rounded-xl bg-[#f7f6fa] border border-[#eeeaf4] text-xs text-[#292638] flex items-start justify-between gap-2"
                    >
                      <span>{mem.fact}</span>
                      <button
                        onClick={() => handleDeleteMemory(mem.id)}
                        className="text-[#898493] hover:text-rose-500 shrink-0"
                        title="Forget this memory"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}

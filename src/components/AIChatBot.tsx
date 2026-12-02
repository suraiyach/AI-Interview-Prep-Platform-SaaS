"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  X,
  Send,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Sparkles,
  RotateCcw,
  Cpu,
  Maximize2,
} from "lucide-react";
import {
  getStoredLLMConfig,
  getStoredElaraMemories,
  getStoredElaraMemoryEnabled,
  saveStoredElaraMemories,
} from "@/lib/db/mock-store";

interface QuickMessage {
  role: "user" | "assistant";
  content: string;
}

export function AIChatBot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<QuickMessage[]>([
    {
      role: "assistant",
      content:
        "Hello! I'm ELARA ✦, your personal AI companion. Ask me anything — from system design and Excel formulas to casual brainstorms.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [voiceSpeechEnabled, setVoiceSpeechEnabled] = useState(true);
  const [isListening, setIsListening] = useState(false);
  const [activeModel, setActiveModel] = useState<string>("ELARA AI");

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const config = getStoredLLMConfig();
    if (config?.provider) {
      setActiveModel(`${config.provider}: ${config.model.split("/").pop()}`);
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen]);

  const toggleListening = () => {
    if (typeof window === "undefined") return;
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech recognition is not supported in this browser. Please use Chrome or Safari.");
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = "en-IN";

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
        }
      };

      recognition.onend = () => setIsListening(false);
      recognition.onerror = () => setIsListening(false);

      recognitionRef.current = recognition;
      recognition.start();
      setIsListening(true);
    }
  };

  const speakText = (text: string) => {
    if (!voiceSpeechEnabled || typeof window === "undefined" || !("speechSynthesis" in window))
      return;
    window.speechSynthesis.cancel();
    const clean = text.replace(/[*_#`[\]]/g, "").slice(0, 320);
    const utterance = new SpeechSynthesisUtterance(clean);
    utterance.rate = 1.02;
    utterance.pitch = 1.06;
    utterance.lang = "en-IN";
    window.speechSynthesis.speak(utterance);
  };

  const handleSend = async (messageText?: string) => {
    const textToSend = messageText || input;
    if (!textToSend.trim() || loading) return;

    const newMessages: QuickMessage[] = [...messages, { role: "user", content: textToSend }];
    setMessages(newMessages);
    setInput("");
    setLoading(true);

    try {
      const llmConfig = getStoredLLMConfig();
      const memEnabled = getStoredElaraMemoryEnabled();
      const memories = memEnabled ? getStoredElaraMemories().map((m) => m.fact) : [];

      const res = await fetch("/api/elara", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: newMessages,
          memories,
          memoryEnabled: memEnabled,
          voiceMode: voiceSpeechEnabled,
          llmConfig,
        }),
      });

      const data = await res.json();
      if (data.success && data.reply) {
        setMessages([...newMessages, { role: "assistant", content: data.reply }]);
        if (data.suggestedMemory && memEnabled) {
          const existing = getStoredElaraMemories();
          saveStoredElaraMemories([
            {
              id: `mem_${Date.now()}`,
              fact: data.suggestedMemory.fact,
              category: data.suggestedMemory.category || "preference",
              createdAt: new Date().toISOString(),
            },
            ...existing,
          ]);
        }
        speakText(data.reply);
      } else {
        setMessages([
          ...newMessages,
          {
            role: "assistant",
            content: "I had trouble responding just now — please check your LLM settings or try again.",
          },
        ]);
      }
    } catch {
      setMessages([
        ...newMessages,
        {
          role: "assistant",
          content: "Connection timeout. Please check your internet or API key.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const quickPrompts = [
    "Tell me a quick tech joke",
    "Explain VLOOKUP + IFERROR simply",
    "Ask me a System Design question",
    "Tips to boost my resume ATS score",
  ];

  return (
    <>
      {/* Floating ELARA Lavender Orb Launcher */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-50 group flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-white text-[#292638] border border-[#ded9e9] font-semibold text-xs shadow-[0_8px_30px_rgba(117,97,197,0.3)] hover:shadow-[0_10px_38px_rgba(117,97,197,0.45)] hover:scale-105 transition-all duration-300"
          title="Talk to ELARA"
        >
          <span
            className="w-5 h-5 rounded-full shadow-[0_0_12px_#b9a7f1]"
            style={{
              background: "radial-gradient(circle at 35% 30%, #ffffff, #b9a7f1 45%, #7561c5 90%)",
            }}
          />
          <span className="font-extrabold tracking-tight">ELARA ✦</span>
          <span className="hidden sm:inline-block px-2 py-0.5 rounded-full bg-[#e9e2ff] text-[10px] font-medium text-[#6952b8]">
            Companion
          </span>
        </button>
      )}

      {/* Expanded Minimal White & Lavender Chat Drawer */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 z-50 w-[360px] sm:w-[410px] h-[560px] max-h-[85vh] rounded-3xl bg-[#f7f6fa] border border-[#e3ddf2] shadow-[0_20px_60px_rgba(117,97,197,0.28)] flex flex-col text-[#292638] overflow-hidden animate-in slide-in-from-bottom-5 duration-250">
          {/* Header */}
          <div className="px-4 py-3 border-b border-[#e9e6ef] bg-white flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div
                className="w-8 h-8 rounded-full shadow-[0_0_16px_rgba(185,167,241,0.8)]"
                style={{
                  background: "radial-gradient(circle at 35% 30%, #ffffff, #b9a7f1 42%, #7561c5 88%)",
                }}
              />
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-extrabold text-[#292638] tracking-tight">
                    ELARA ✦
                  </span>
                  <span className="w-1.5 h-1.5 rounded-full bg-[#5d9c78] animate-pulse" />
                </div>
                <div className="text-[10px] font-mono text-[#7561c5] flex items-center gap-1">
                  <Cpu className="w-3 h-3" />
                  <span className="truncate max-w-[155px]">{activeModel}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1 text-[#898493]">
              <Link
                href="/elara"
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-full hover:bg-[#f2edff] hover:text-[#7561c5] transition-colors"
                title="Open Full ELARA Studio & Live Voice Call"
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </Link>

              <button
                onClick={() => {
                  const next = !voiceSpeechEnabled;
                  setVoiceSpeechEnabled(next);
                  if (!next && typeof window !== "undefined") window.speechSynthesis.cancel();
                }}
                className={`p-1.5 rounded-full transition-colors ${
                  voiceSpeechEnabled
                    ? "text-[#7561c5] bg-[#e9e2ff]"
                    : "hover:bg-[#f2edff] hover:text-[#292638]"
                }`}
                title={voiceSpeechEnabled ? "Mute ELARA Voice" : "Enable ELARA Voice"}
              >
                {voiceSpeechEnabled ? (
                  <Volume2 className="w-4 h-4" />
                ) : (
                  <VolumeX className="w-4 h-4" />
                )}
              </button>

              <button
                onClick={() =>
                  setMessages([
                    {
                      role: "assistant",
                      content: "Fresh start! What's on your mind?",
                    },
                  ])
                }
                className="p-1.5 rounded-full hover:bg-[#f2edff] hover:text-[#292638] transition-colors"
                title="Reset Conversation"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-full hover:bg-[#f2edff] hover:text-[#292638] transition-colors"
                title="Minimize ELARA"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages Feed */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3 font-sans text-xs">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] p-3.5 rounded-2xl leading-relaxed ${
                    m.role === "user"
                      ? "bg-[#e9e2ff] text-[#292638] rounded-br-sm"
                      : "bg-white border border-[#eeeaf4] text-[#292638] rounded-bl-sm shadow-xs"
                  }`}
                >
                  <div className="whitespace-pre-line">{m.content}</div>
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="p-3 rounded-2xl rounded-bl-sm bg-white border border-[#eeeaf4] text-xs text-[#7561c5] flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#7561c5] animate-ping" />
                  <span>ELARA is thinking...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Prompts */}
          {messages.length <= 2 && (
            <div className="px-3 pb-2 flex gap-1.5 overflow-x-auto no-scrollbar">
              {quickPrompts.map((p, i) => (
                <button
                  key={i}
                  onClick={() => handleSend(p)}
                  className="whitespace-nowrap px-2.5 py-1 rounded-full bg-white hover:bg-[#f2edff] text-[11px] text-[#433e59] border border-[#e9e6ef] transition-colors flex items-center gap-1"
                >
                  <Sparkles className="w-3 h-3 text-[#7561c5]" />
                  <span>{p}</span>
                </button>
              ))}
            </div>
          )}

          {/* Input Footer */}
          <div className="p-3 border-t border-[#eeeaf4] bg-white">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex items-center gap-2"
            >
              <div className="relative flex-1">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Talk to ELARA..."
                  className="w-full pl-3.5 pr-9 py-2.5 rounded-full bg-[#f7f6fa] border border-[#ded9e9] text-xs text-[#292638] placeholder-[#898493] focus:outline-none focus:border-[#806bc7] font-sans"
                />
                <button
                  type="button"
                  onClick={toggleListening}
                  className={`absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-full transition-colors ${
                    isListening
                      ? "text-rose-500 animate-pulse bg-rose-100"
                      : "text-[#898493] hover:text-[#7561c5]"
                  }`}
                  title="Voice input"
                >
                  {isListening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                </button>
              </div>

              <button
                type="submit"
                disabled={!input.trim() || loading}
                className="w-9 h-9 rounded-full bg-[#806bc7] hover:bg-[#6f59b8] disabled:opacity-40 text-white shadow-sm transition-all flex items-center justify-center shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

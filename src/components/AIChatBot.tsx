"use client";

import { useState, useEffect, useRef } from "react";
import { 
  Bot, 
  X, 
  Send, 
  Mic, 
  MicOff, 
  Volume2, 
  VolumeX, 
  Sparkles, 
  ChevronDown, 
  RotateCcw, 
  Cpu, 
  Terminal,
  ExternalLink,
  MessageSquare
} from "lucide-react";
import { getStoredLLMConfig } from "@/lib/db/mock-store";
import { BotChatMessage } from "@/app/api/bot/route";

export function AIChatBot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<BotChatMessage[]>([
    {
      role: "assistant",
      content: "👋 Hi! I'm **PulseBot**, your AI Interview Copilot. Ask me any technical question, request a live mock challenge, or ask how our multilingual voice interviews work!"
    }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [voiceSpeechEnabled, setVoiceSpeechEnabled] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [activeModel, setActiveModel] = useState<string>("Pulse Engine");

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

  // Speech Recognition (Web Speech API)
  const toggleListening = () => {
    if (typeof window === "undefined") return;
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech recognition is not supported in this browser. Please use Chrome or Edge.");
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = "en-US";

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          setInput(prev => (prev ? `${prev} ${transcript}` : transcript));
        }
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.onerror = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
      setIsListening(true);
    }
  };

  const speakText = (text: string) => {
    if (!voiceSpeechEnabled || typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    // Strip markdown formatting for cleaner speech
    const clean = text.replace(/[*_#`[\]]/g, "").slice(0, 300);
    const utterance = new SpeechSynthesisUtterance(clean);
    utterance.rate = 1.05;
    window.speechSynthesis.speak(utterance);
  };

  const handleSend = async (messageText?: string) => {
    const textToSend = messageText || input;
    if (!textToSend.trim() || loading) return;

    const newMessages: BotChatMessage[] = [
      ...messages,
      { role: "user", content: textToSend }
    ];

    setMessages(newMessages);
    setInput("");
    setLoading(true);

    try {
      const llmConfig = getStoredLLMConfig();
      const res = await fetch("/api/bot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: newMessages,
          llmConfig
        })
      });

      const data = await res.json();
      if (data.success && data.reply) {
        setMessages([...newMessages, { role: "assistant", content: data.reply }]);
        speakText(data.reply);
      } else {
        setMessages([
          ...newMessages,
          { role: "assistant", content: "Sorry, I had trouble processing that. Please check your LLM settings or try again!" }
        ]);
      }
    } catch (err) {
      setMessages([
        ...newMessages,
        { role: "assistant", content: "Connection timeout. Please verify your internet connection or active API key." }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const quickPrompts = [
    "Ask me a System Design question",
    "How does voice interview mode work?",
    "Tips to boost my resume ATS score",
    "Explain React 19 Actions"
  ];

  return (
    <>
      {/* Floating Launcher Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-50 group flex items-center gap-2.5 px-4 py-3 rounded-full bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 text-white font-semibold text-xs shadow-[0_0_25px_rgba(99,102,241,0.5)] hover:shadow-[0_0_35px_rgba(99,102,241,0.7)] hover:scale-105 transition-all duration-300"
          title="Open AI Interview Copilot"
        >
          <div className="relative">
            <Bot className="w-4 h-4" />
            <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
          </div>
          <span>PulseBot AI</span>
          <span className="hidden sm:inline-block px-1.5 py-0.2 rounded bg-black/30 text-[10px] font-mono text-cyan-300 border border-white/10">
            Copilot
          </span>
        </button>
      )}

      {/* Expanded Chat Drawer */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 z-50 w-[360px] sm:w-[410px] h-[560px] max-h-[85vh] rounded-2xl bg-[#0c0c14]/95 backdrop-blur-2xl border border-white/15 shadow-[0_0_50px_rgba(99,102,241,0.25)] flex flex-col text-white overflow-hidden animate-in slide-in-from-bottom-5 duration-250">
          
          {/* Header */}
          <div className="px-4 py-3 border-b border-white/10 bg-black/40 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 to-cyan-400 flex items-center justify-center text-white shadow-md shadow-indigo-600/30">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold text-white tracking-tight">PulseBot Copilot</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                </div>
                <div className="text-[10px] font-mono text-indigo-300 flex items-center gap-1">
                  <Cpu className="w-3 h-3" />
                  <span className="truncate max-w-[170px]">{activeModel}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1 text-zinc-400">
              <button
                onClick={() => {
                  const next = !voiceSpeechEnabled;
                  setVoiceSpeechEnabled(next);
                  if (!next && typeof window !== "undefined") window.speechSynthesis.cancel();
                }}
                className={`p-1.5 rounded-lg hover:text-white transition-colors ${
                  voiceSpeechEnabled ? "text-cyan-400 bg-cyan-500/10" : ""
                }`}
                title={voiceSpeechEnabled ? "Disable Text-to-Speech" : "Enable Text-to-Speech"}
              >
                {voiceSpeechEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </button>

              <button
                onClick={() => setMessages([
                  {
                    role: "assistant",
                    content: "Chat reset! How can I help you prepare for your next technical interview?"
                  }
                ])}
                className="p-1.5 rounded-lg hover:text-white transition-colors"
                title="Reset Conversation"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg hover:text-white transition-colors"
                title="Minimize Copilot"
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
                  className={`max-w-[85%] p-3 rounded-2xl leading-relaxed ${
                    m.role === "user"
                      ? "bg-gradient-to-r from-indigo-600 to-indigo-500 text-white rounded-br-none shadow-md shadow-indigo-600/20"
                      : "bg-white/5 border border-white/10 text-zinc-200 rounded-bl-none shadow-sm"
                  }`}
                >
                  <div className="whitespace-pre-line">{m.content}</div>
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="p-3 rounded-2xl rounded-bl-none bg-white/5 border border-white/10 text-xs text-indigo-300 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                  <span>PulseBot is formulating response...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Prompts Carousel */}
          {messages.length <= 2 && (
            <div className="px-3 pb-2 flex gap-1.5 overflow-x-auto no-scrollbar">
              {quickPrompts.map((p, i) => (
                <button
                  key={i}
                  onClick={() => handleSend(p)}
                  className="whitespace-nowrap px-2.5 py-1 rounded-full bg-white/5 hover:bg-white/10 text-[11px] text-zinc-300 border border-white/10 transition-colors flex items-center gap-1"
                >
                  <Sparkles className="w-3 h-3 text-cyan-400" />
                  <span>{p}</span>
                </button>
              ))}
            </div>
          )}

          {/* Input Footer */}
          <div className="p-3 border-t border-white/10 bg-black/50">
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
                  placeholder="Ask a technical or interview question..."
                  className="w-full pl-3 pr-9 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-sans"
                />
                <button
                  type="button"
                  onClick={toggleListening}
                  className={`absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-lg transition-colors ${
                    isListening ? "text-rose-400 animate-pulse bg-rose-500/20" : "text-zinc-400 hover:text-white"
                  }`}
                  title="Voice input"
                >
                  {isListening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                </button>
              </div>

              <button
                type="submit"
                disabled={!input.trim() || loading}
                className="p-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white shadow-md shadow-indigo-600/30 transition-all flex items-center justify-center"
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

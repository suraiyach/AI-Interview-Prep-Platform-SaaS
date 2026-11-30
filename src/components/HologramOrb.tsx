"use client";

import { motion } from "framer-motion";
import { Sparkles, Activity } from "lucide-react";

interface HologramOrbProps {
  isSpeaking: boolean;
  isListening: boolean;
  voiceName?: string;
  langFlag?: string;
}

export function HologramOrb({
  isSpeaking,
  isListening,
  voiceName = "Dr. Evelyn Vance",
  langFlag = "🇺🇸",
}: HologramOrbProps) {
  return (
    <div className="relative flex flex-col items-center justify-center p-6">
      {/* Outer ambient glow flare */}
      <div
        className={`absolute w-44 h-44 rounded-full blur-3xl transition-all duration-700 pointer-events-none ${
          isSpeaking
            ? "bg-indigo-500/30 scale-125"
            : isListening
            ? "bg-rose-500/25 scale-110"
            : "bg-indigo-500/10 scale-95"
        }`}
      />

      {/* Rotating Cybernetic Orbital Rings */}
      <div className="relative w-36 h-36 flex items-center justify-center">
        {/* Ring 1 */}
        <motion.div
          className="absolute inset-0 rounded-full border border-dashed border-indigo-500/30"
          animate={{ rotate: 360 }}
          transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
        />

        {/* Ring 2 (counter-rotating with gradient accent) */}
        <motion.div
          className={`absolute inset-2 rounded-full border transition-colors ${
            isSpeaking
              ? "border-cyan-400/50 shadow-[0_0_15px_rgba(6,182,212,0.3)]"
              : isListening
              ? "border-rose-400/50 shadow-[0_0_15px_rgba(244,63,94,0.3)]"
              : "border-indigo-400/20"
          }`}
          animate={{ rotate: -360 }}
          transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
        />

        {/* Pulsing core orb */}
        <motion.div
          className={`relative z-10 w-24 h-24 rounded-full flex flex-col items-center justify-center text-white shadow-2xl transition-all duration-500 ${
            isSpeaking
              ? "bg-gradient-to-tr from-indigo-600 via-purple-600 to-cyan-400 shadow-indigo-500/50 scale-105"
              : isListening
              ? "bg-gradient-to-tr from-rose-600 via-purple-600 to-amber-500 shadow-rose-500/50 scale-105"
              : "bg-gradient-to-tr from-zinc-800 via-indigo-950 to-zinc-900 border border-white/10"
          }`}
          animate={
            isSpeaking
              ? { scale: [1, 1.08, 0.98, 1.05, 1] }
              : isListening
              ? { scale: [1, 1.06, 1] }
              : { scale: 1 }
          }
          transition={{ repeat: Infinity, duration: 2.2, ease: "easeInOut" }}
        >
          {/* Internal energetic shimmer */}
          <Sparkles className="w-8 h-8 text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.8)]" />
          <span className="text-[10px] font-mono font-bold tracking-widest mt-1 text-white/90">
            {isSpeaking ? "SPEAKING" : isListening ? "LISTENING" : "READY"}
          </span>
        </motion.div>
      </div>

      {/* Voice Badge info */}
      <div className="mt-4 text-center space-y-0.5">
        <div className="text-xs font-bold text-white flex items-center justify-center gap-1.5">
          <span>{langFlag}</span>
          <span>{voiceName}</span>
          <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
            NEURAL AI
          </span>
        </div>
        <p className="text-[11px] text-zinc-400 font-mono">
          {isSpeaking
            ? "Streaming synthesized voice response..."
            : isListening
            ? "Listening to microphone input..."
            : "Standing by for your prompt"}
        </p>
      </div>
    </div>
  );
}

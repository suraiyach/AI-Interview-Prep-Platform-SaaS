"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { FileText, CheckCircle2, Zap, Sparkles, ShieldCheck } from "lucide-react";

interface ResumeScannerVisualProps {
  isScanning?: boolean;
  scanComplete?: boolean;
  onTriggerScan?: () => void;
  fileName?: string;
  detectedTags?: string[];
}

export function ResumeScannerVisual({
  isScanning: controlledIsScanning,
  scanComplete: controlledScanComplete,
  onTriggerScan,
  fileName = "ALEX_MORGAN_STAFF_RESUME.PDF",
  detectedTags: customDetectedTags,
}: ResumeScannerVisualProps = {}) {
  const [internalScanning, setInternalScanning] = useState(false);
  const [internalComplete, setInternalComplete] = useState(false);

  const isScanning = controlledIsScanning !== undefined ? controlledIsScanning : internalScanning;
  const scanComplete = controlledScanComplete !== undefined ? controlledScanComplete : internalComplete;

  const startScan = () => {
    if (onTriggerScan) {
      onTriggerScan();
      return;
    }
    setInternalScanning(true);
    setInternalComplete(false);
    setTimeout(() => {
      setInternalScanning(false);
      setInternalComplete(true);
    }, 2400);
  };

  const detectedTags = customDetectedTags || [
    "TypeScript", "React 19", "Next.js", "Redis Caching", "PostgreSQL", "Kafka Pipelines", "AWS EKS", "99.99% SLA"
  ];

  return (
    <div className="relative rounded-2xl p-6 bg-[#0c0c12] border border-white/10 shadow-2xl overflow-hidden text-left space-y-5">
      {/* Laser sweep line */}
      {isScanning && (
        <div className="absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-[0_0_15px_#22d3ee] animate-laser z-20" />
      )}

      {/* Header Bar */}
      <div className="flex items-center justify-between border-b border-white/10 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" />
          <span className="text-xs font-mono text-zinc-300 tracking-wider">
            OPTICAL ATS RESUME SCANNER
          </span>
        </div>
        <span className="text-[11px] font-mono text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">
          PARSER v3.4
        </span>
      </div>

      {/* Simulated Document Preview */}
      <div className="relative p-4 rounded-xl bg-black/60 border border-white/5 space-y-3 font-mono text-[11px]">
        <div className="flex items-center justify-between text-zinc-400">
          <span className="uppercase">{fileName}</span>
          <span className={scanComplete || isScanning ? "text-cyan-400" : "text-emerald-400"}>
            {isScanning ? "SCANNING BUFFER..." : "PARSER READY"}
          </span>
        </div>

        <div className="space-y-1.5 text-zinc-500">
          <div className="h-2 w-3/4 bg-white/10 rounded" />
          <div className="h-2 w-full bg-white/5 rounded" />
          <div className="h-2 w-5/6 bg-white/5 rounded" />
        </div>

        {/* Real-time Extracted Skill Badges with Neon Glow */}
        <div className="pt-2">
          <div className="text-[10px] uppercase text-zinc-400 tracking-wider mb-2">
            Identified Technical Entities:
          </div>
          <div className="flex flex-wrap gap-1.5">
            {detectedTags.map((tag, i) => (
              <motion.span
                key={tag}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.1 * i }}
                className="px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 text-[10px] font-mono shadow-[0_0_10px_rgba(6,182,212,0.15)]"
              >
                {tag}
              </motion.span>
            ))}
          </div>
        </div>
      </div>

      {/* Scan Telemetry & Action Footer */}
      <div className="flex items-center justify-between pt-1 text-xs">
        <div className="flex items-center gap-2 text-zinc-400 font-mono text-[11px]">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>ATS Pass Rate: <strong className="text-white">96% (Tier 1 Ready)</strong></span>
        </div>

        <button
          onClick={startScan}
          disabled={isScanning}
          className="px-3.5 py-1.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 text-xs font-mono transition-all flex items-center gap-1.5 shadow-[0_0_12px_rgba(6,182,212,0.2)] disabled:opacity-50"
        >
          <Zap className="w-3.5 h-3.5 fill-current" />
          <span>{isScanning ? "Processing..." : "Re-Scan Laser"}</span>
        </button>
      </div>
    </div>
  );
}

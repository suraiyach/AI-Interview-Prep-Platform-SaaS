"use client";

import { useState, useEffect } from "react";
import { 
  Cpu, 
  Key, 
  Zap, 
  Check, 
  X, 
  Eye, 
  EyeOff, 
  ExternalLink, 
  Sparkles, 
  ShieldCheck, 
  AlertCircle,
  Activity,
  Sliders
} from "lucide-react";
import { DEFAULT_MODELS, LLMProvider } from "@/lib/ai/llm-provider";
import { getStoredLLMConfig, saveStoredLLMConfig, ClientLLMSettings } from "@/lib/db/mock-store";

interface LLMSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaved?: (settings: ClientLLMSettings) => void;
}

export function LLMSettingsModal({ isOpen, onClose, onSaved }: LLMSettingsModalProps) {
  const [settings, setSettings] = useState<ClientLLMSettings>({
    provider: "groq",
    model: "llama-3.3-70b-versatile",
    apiKey: "",
    temperature: 0.7
  });

  const [showKey, setShowKey] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{
    success: boolean;
    latencyMs?: number;
    error?: string;
  } | null>(null);

  useEffect(() => {
    if (isOpen) {
      const stored = getStoredLLMConfig();
      setSettings(stored);
      setTestResult(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const currentProviderInfo = DEFAULT_MODELS[settings.provider];

  const handleProviderChange = (p: LLMProvider) => {
    const info = DEFAULT_MODELS[p];
    setSettings(prev => ({
      ...prev,
      provider: p,
      model: info.defaultModel
    }));
    setTestResult(null);
  };

  const handleTestConnection = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const res = await fetch("/api/llm/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          config: {
            provider: settings.provider,
            model: settings.model,
            apiKey: settings.apiKey.trim() || undefined,
            baseUrl: settings.baseUrl?.trim() || undefined,
            temperature: settings.temperature
          }
        })
      });
      const data = await res.json();
      if (data.success) {
        setTestResult({
          success: true,
          latencyMs: data.latencyMs
        });
      } else {
        setTestResult({
          success: false,
          error: data.error || "Handshake failed"
        });
      }
    } catch (err: any) {
      setTestResult({
        success: false,
        error: err?.message || "Connection timeout"
      });
    } finally {
      setTesting(false);
    }
  };

  const handleSave = () => {
    saveStoredLLMConfig(settings);
    if (onSaved) onSaved(settings);
    onClose();
  };

  const getKeyHelpLink = () => {
    switch (settings.provider) {
      case "groq":
        return { name: "Get Free Groq API Key (console.groq.com)", url: "https://console.groq.com/keys" };
      case "gemini":
        return { name: "Get Free Gemini API Key (aistudio.google.com)", url: "https://aistudio.google.com/app/apikey" };
      case "openai":
        return { name: "Get OpenAI API Key (platform.openai.com)", url: "https://platform.openai.com/api-keys" };
      case "anthropic":
        return { name: "Get Anthropic API Key (console.anthropic.com)", url: "https://console.anthropic.com/settings/keys" };
      case "openrouter":
        return { name: "Get OpenRouter Key (openrouter.ai)", url: "https://openrouter.ai/keys" };
      case "ollama":
        return { name: "Ollama Local Docs (ollama.com)", url: "https://ollama.com" };
    }
  };

  const help = getKeyHelpLink();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg rounded-2xl bg-zinc-900 border border-zinc-800 text-white shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-5 border-b border-zinc-800 flex items-center justify-between bg-zinc-950/60">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 flex items-center justify-center">
              <Cpu className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold">AI LLM Model Engine Settings</h3>
              <p className="text-[11px] text-zinc-400">Configure your primary inference provider & API keys</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-5 overflow-y-auto">
          {/* Provider Selection */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-zinc-300">Inference Provider</label>
            <div className="grid grid-cols-3 gap-2">
              {(Object.keys(DEFAULT_MODELS) as LLMProvider[]).map((p) => {
                const isSelected = settings.provider === p;
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => handleProviderChange(p)}
                    className={`p-2.5 rounded-xl border text-left text-xs font-medium transition-all ${
                      isSelected
                        ? "bg-indigo-600/20 border-indigo-500 text-indigo-300 shadow-[0_0_12px_rgba(99,102,241,0.2)]"
                        : "bg-zinc-950/40 border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-700"
                    }`}
                  >
                    <div className="font-bold capitalize">{p}</div>
                    <div className="text-[10px] text-zinc-400 truncate">
                      {p === "groq" ? "Ultra-fast" : p === "gemini" ? "Google" : p === "openai" ? "GPT-4o" : p === "ollama" ? "Local" : "Cloud"}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Model Selection Dropdown */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-zinc-300">Model Architecture</label>
            <select
              value={settings.model}
              onChange={(e) => {
                setSettings({ ...settings, model: e.target.value });
                setTestResult(null);
              }}
              className="w-full px-3 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {currentProviderInfo.models.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          {/* API Key Input */}
          {settings.provider !== "ollama" ? (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label className="font-semibold text-zinc-300 flex items-center gap-1.5">
                  <Key className="w-3.5 h-3.5 text-indigo-400" />
                  API Key
                </label>
                <a
                  href={help.url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[11px] text-indigo-400 hover:underline flex items-center gap-1"
                >
                  <span>{help.name}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <div className="relative">
                <input
                  type={showKey ? "text" : "password"}
                  value={settings.apiKey}
                  onChange={(e) => {
                    setSettings({ ...settings, apiKey: e.target.value });
                    setTestResult(null);
                  }}
                  placeholder={`Paste your ${settings.provider.toUpperCase()} API key... (or leave empty to use server env)`}
                  className="w-full pl-3 pr-10 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs font-mono text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <button
                  type="button"
                  onClick={() => setShowKey(!showKey)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
                >
                  {showKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
              <p className="text-[11px] text-zinc-400">
                🔒 Keys are stored strictly in your browser&apos;s localStorage or read from server env variables. Never exposed publicly.
              </p>
            </div>
          ) : (
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-300">Ollama Host URL</label>
              <input
                type="text"
                value={settings.baseUrl || "http://localhost:11434"}
                onChange={(e) => setSettings({ ...settings, baseUrl: e.target.value })}
                placeholder="http://localhost:11434"
                className="w-full px-3 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs font-mono text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          )}

          {/* Temperature Slider */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-zinc-300">Evaluation Strictness (Temperature)</span>
              <span className="font-mono text-indigo-400">{settings.temperature}</span>
            </div>
            <input
              type="range"
              min="0.1"
              max="1.0"
              step="0.1"
              value={settings.temperature}
              onChange={(e) => setSettings({ ...settings, temperature: parseFloat(e.target.value) })}
              className="w-full accent-indigo-600 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-zinc-500 font-mono">
              <span>0.1 (Strict & Deterministic)</span>
              <span>0.7 (Standard)</span>
              <span>1.0 (Creative)</span>
            </div>
          </div>

          {/* Test Status Banner */}
          {testResult && (
            <div
              className={`p-3 rounded-xl border text-xs flex items-center justify-between ${
                testResult.success
                  ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                  : "bg-rose-500/10 border-rose-500/30 text-rose-300"
              }`}
            >
              <div className="flex items-center gap-2">
                {testResult.success ? (
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-rose-400" />
                )}
                <span>
                  {testResult.success
                    ? `LLM Connected Successfully!`
                    : testResult.error}
                </span>
              </div>
              {testResult.latencyMs && (
                <span className="font-mono text-[11px] bg-black/40 px-2 py-0.5 rounded border border-emerald-500/20">
                  {testResult.latencyMs}ms latency
                </span>
              )}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-zinc-800 bg-zinc-950/60 flex items-center justify-between">
          <button
            type="button"
            onClick={handleTestConnection}
            disabled={testing}
            className="px-3.5 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 disabled:opacity-50 text-xs font-semibold text-zinc-200 transition-colors flex items-center gap-1.5"
          >
            {testing ? (
              <>
                <span className="w-3.5 h-3.5 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin" />
                <span>Pinging LLM...</span>
              </>
            ) : (
              <>
                <Activity className="w-3.5 h-3.5 text-indigo-400" />
                <span>Test Connection</span>
              </>
            )}
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-zinc-400 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white shadow-md shadow-indigo-600/30 transition-all flex items-center gap-1.5"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Save & Apply</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

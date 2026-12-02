"use client";

import { useState, useEffect } from "react";
import { 
  ShieldCheck, 
  Users, 
  HelpCircle, 
  Plus, 
  Trash2, 
  Sparkles, 
  CheckCircle2, 
  Search, 
  Layers,
  Database,
  BarChart,
  Check,
  Copy,
  RefreshCw,
  Table2
} from "lucide-react";
import Link from "next/link";
import {
  getStoredQuestions,
  saveStoredQuestions,
  getStoredSupabaseConfig,
  saveStoredSupabaseConfig,
} from "@/lib/db/mock-store";
import { QuestionItem, RoleType, Difficulty } from "@/lib/types";
import { ROLE_CONFIGS } from "@/lib/utils";

export default function AdminPage() {
  const [questions, setQuestions] = useState<QuestionItem[]>([]);
  const [filterRole, setFilterRole] = useState<string>("ALL");
  const [search, setSearch] = useState("");
  
  // New Question Form state
  const [isAdding, setIsAdding] = useState(false);
  const [newRole, setNewRole] = useState<RoleType>("FRONTEND");
  const [newDifficulty, setNewDifficulty] = useState<Difficulty>("MID");
  const [newCategory, setNewCategory] = useState("");
  const [newPrompt, setNewPrompt] = useState("");
  const [newKeyPoints, setNewKeyPoints] = useState("");
  const [newModelAnswer, setNewModelAnswer] = useState("");

  // Supabase SQL Connector state
  const [supaUrl, setSupaUrl] = useState("");
  const [supaKey, setSupaKey] = useState("");
  const [showSupaPanel, setShowSupaPanel] = useState(true);
  const [dbStatus, setDbStatus] = useState<{
    connected: boolean;
    tablesReady?: boolean;
    source?: string;
    message: string;
    excelCount?: number;
    questionCount?: number;
  } | null>(null);
  const [dbBusy, setDbBusy] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);

  const handleCopySchemaSql = async () => {
    try {
      const res = await fetch("/api/db/schema");
      const sqlText = await res.text();
      await navigator.clipboard.writeText(sqlText);
      setCopiedSql(true);
      setTimeout(() => setCopiedSql(false), 3000);
    } catch {}
  };

  const checkDbStatus = async (u?: string, k?: string) => {
    setDbBusy(true);
    try {
      const res = await fetch("/api/db/status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: u ?? supaUrl, anonKey: k ?? supaKey }),
      });
      const data = await res.json();
      setDbStatus(data);

      if (data.connected && data.tablesReady) {
        const headers: Record<string, string> = {};
        if ((u ?? supaUrl) && (k ?? supaKey)) {
          headers["x-supabase-url"] = u ?? supaUrl;
          headers["x-supabase-key"] = k ?? supaKey;
        }
        const qRes = await fetch("/api/questions", { headers });
        const qData = await qRes.json();
        if (qData.success && qData.source === "supabase" && qData.questions.length > 0) {
          setQuestions(qData.questions);
        }
      }
    } catch {
      setDbStatus({ connected: false, message: "Could not check Supabase connection." });
    } finally {
      setDbBusy(false);
    }
  };

  useEffect(() => {
    setQuestions(getStoredQuestions());
    const storedSupa = getStoredSupabaseConfig();
    setSupaUrl(storedSupa.url || "");
    setSupaKey(storedSupa.anonKey || "");
    checkDbStatus(storedSupa.url, storedSupa.anonKey);
  }, []);

  const handleSaveAndTestSupabase = async (e: React.FormEvent) => {
    e.preventDefault();
    saveStoredSupabaseConfig({ url: supaUrl.trim(), anonKey: supaKey.trim() });
    await checkDbStatus(supaUrl.trim(), supaKey.trim());
  };

  const handleSeedSupabase = async () => {
    setDbBusy(true);
    try {
      const res = await fetch("/api/db/status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: supaUrl, anonKey: supaKey, action: "seed" }),
      });
      const data = await res.json();
      if (data.success) {
        await checkDbStatus(supaUrl, supaKey);
      } else {
        setDbStatus({
          connected: true,
          tablesReady: false,
          message: data.error || "Run supabase/schema.sql in Supabase SQL Editor first.",
        });
      }
    } finally {
      setDbBusy(false);
    }
  };

  const handleCreateQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPrompt.trim()) return;

    const created: QuestionItem = {
      id: `admin_q_${Date.now()}`,
      role: newRole,
      difficulty: newDifficulty,
      category: newCategory || "General Architecture",
      prompt: newPrompt,
      hints: ["Focus on production scale", "Discuss edge-cases"],
      expectedKeyPoints: newKeyPoints
        ? newKeyPoints.split(",").map((s) => s.trim())
        : ["Core system mechanics", "Trade-off analysis"],
      modelAnswer: newModelAnswer || "Exemplary architectural response with quantified trade-offs.",
    };

    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (supaUrl && supaKey) {
      headers["x-supabase-url"] = supaUrl;
      headers["x-supabase-key"] = supaKey;
    }

    await fetch("/api/questions", {
      method: "POST",
      headers,
      body: JSON.stringify(created),
    }).catch(() => {});

    const updated = [created, ...questions];
    setQuestions(updated);
    saveStoredQuestions(updated);

    // Reset form
    setNewPrompt("");
    setNewCategory("");
    setNewKeyPoints("");
    setNewModelAnswer("");
    setIsAdding(false);
  };

  const handleDeleteQuestion = async (id: string) => {
    const headers: Record<string, string> = {};
    if (supaUrl && supaKey) {
      headers["x-supabase-url"] = supaUrl;
      headers["x-supabase-key"] = supaKey;
    }
    await fetch(`/api/questions?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
      headers,
    }).catch(() => {});

    const updated = questions.filter((q) => q.id !== id);
    setQuestions(updated);
    saveStoredQuestions(updated);
  };

  const filtered = questions.filter((q) => {
    const matchesRole = filterRole === "ALL" || q.role === filterRole;
    const matchesSearch =
      q.prompt.toLowerCase().includes(search.toLowerCase()) ||
      q.category.toLowerCase().includes(search.toLowerCase());
    return matchesRole && matchesSearch;
  });

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-purple-500/10 text-purple-500 border border-purple-500/20 text-xs font-semibold mb-2">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Admin Management Console</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
            Platform Operations & Question Bank
          </h1>
          <p className="text-xs text-zinc-400">
            Monitor platform metrics, manage engineering tracks, and author customized interview questions.
          </p>
        </div>

        <button
          onClick={() => setIsAdding(!isAdding)}
          className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition-all shadow-md flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>{isAdding ? "Close Author Form" : "Author New Question"}</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 space-y-1">
          <div className="text-xs text-zinc-400 font-medium">Total Questions</div>
          <div className="text-2xl font-bold text-zinc-900 dark:text-white">{questions.length}</div>
          <div className="text-[11px] text-indigo-500">Across 8 tracks</div>
        </div>

        <div className="p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 space-y-1">
          <div className="text-xs text-zinc-400 font-medium">Total Mock Sessions</div>
          <div className="text-2xl font-bold text-zinc-900 dark:text-white">1,428</div>
          <div className="text-[11px] text-emerald-500">+18% this week</div>
        </div>

        <div className="p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 space-y-1">
          <div className="text-xs text-zinc-400 font-medium">Avg Evaluation Score</div>
          <div className="text-2xl font-bold text-zinc-900 dark:text-white">83.4%</div>
          <div className="text-[11px] text-zinc-400">FAANG Calibrated</div>
        </div>

        <div className="p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 space-y-1">
          <div className="text-xs text-zinc-400 font-medium">AI Engine Status</div>
          <div className="text-2xl font-bold text-emerald-500 flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            Active
          </div>
          <div className="text-[11px] text-zinc-400">Gemini & Heuristic Ready</div>
        </div>
      </div>

      {/* Supabase PostgreSQL SQL Database Connector */}
      <div className="p-6 rounded-2xl border border-emerald-500/25 bg-white dark:bg-zinc-900/70 shadow-lg space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center">
              <Database className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                Supabase PostgreSQL SQL Database
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-mono border ${
                    dbStatus?.connected && dbStatus?.tablesReady
                      ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                      : "bg-amber-500/15 text-amber-400 border-amber-500/30"
                  }`}
                >
                  {dbStatus?.connected && dbStatus?.tablesReady
                    ? "Connected & Ready"
                    : dbStatus?.connected
                    ? "Tables Need Setup"
                    : "Local Fallback Mode"}
                </span>
              </h3>
              <p className="text-xs text-zinc-400">
                {dbStatus?.message ||
                  "Connect Supabase SQL to persist Excel Practice Tests & Interview Questions across all users."}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/excel-practice"
              className="px-3 py-1.5 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/20 text-xs font-semibold flex items-center gap-1.5"
            >
              <Table2 className="w-3.5 h-3.5" />
              <span>Open Excel Lab</span>
            </Link>
            <button
              onClick={() => setShowSupaPanel(!showSupaPanel)}
              className="px-3 py-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-xs font-medium text-zinc-700 dark:text-zinc-300"
            >
              {showSupaPanel ? "Hide Config" : "Configure SQL"}
            </button>
          </div>
        </div>

        {showSupaPanel && (
          <form onSubmit={handleSaveAndTestSupabase} className="space-y-4 pt-2 border-t border-zinc-200 dark:border-zinc-800">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">
                  Supabase Project URL (`NEXT_PUBLIC_SUPABASE_URL`)
                </label>
                <input
                  type="url"
                  value={supaUrl}
                  onChange={(e) => setSupaUrl(e.target.value)}
                  placeholder="https://xyzcompany.supabase.co"
                  className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs font-mono text-zinc-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">
                  Supabase Anon / Service Key (`NEXT_PUBLIC_SUPABASE_ANON_KEY`)
                </label>
                <input
                  type="password"
                  value={supaKey}
                  onChange={(e) => setSupaKey(e.target.value)}
                  placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                  className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs font-mono text-zinc-900 dark:text-white"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-[11px] text-zinc-400">
                1. Copy &amp; run the SQL script in{" "}
                <a
                  href="https://supabase.com/dashboard/project/dvitjuvtuwstxuumqksp/sql/new"
                  target="_blank"
                  rel="noreferrer"
                  className="text-emerald-400 hover:underline font-semibold"
                >
                  Supabase SQL Editor ↗
                </a>{" "}
                &nbsp; 2. Paste your Anon Key &amp; click Test &amp; Connect.
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopySchemaSql}
                  className="px-3.5 py-2 rounded-xl bg-cyan-600/20 hover:bg-cyan-600/30 text-xs font-semibold text-cyan-300 border border-cyan-500/30 flex items-center gap-1.5"
                >
                  {copiedSql ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedSql ? "Copied Full SQL!" : "Copy Full SQL Script"}</span>
                </button>

                <button
                  type="button"
                  onClick={handleSeedSupabase}
                  disabled={dbBusy}
                  className="px-3.5 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 disabled:opacity-50 text-xs font-semibold text-zinc-200 border border-zinc-700 flex items-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>Seed All Data to SQL</span>
                </button>

                <button
                  type="submit"
                  disabled={dbBusy}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-xs font-bold text-white flex items-center gap-1.5"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${dbBusy ? "animate-spin" : ""}`} />
                  <span>Test &amp; Connect Supabase</span>
                </button>
              </div>
            </div>
          </form>
        )}
      </div>

      {/* Author New Question Form Drawer */}
      {isAdding && (
        <form
          onSubmit={handleCreateQuestion}
          className="p-6 rounded-2xl border-2 border-indigo-500/30 bg-white dark:bg-zinc-900 shadow-xl space-y-4 animate-in fade-in duration-200"
        >
          <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-3">
            <h3 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-500" />
              Add Question to Bank
            </h3>
            <span className="text-xs text-zinc-400">Available across all candidate sessions</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">Track</label>
              <select
                value={newRole}
                onChange={(e) => setNewRole(e.target.value as RoleType)}
                className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-white"
              >
                <option value="FRONTEND">Frontend Engineering</option>
                <option value="BACKEND">Backend Engineering</option>
                <option value="SYSTEM_DESIGN">System Design & Scale</option>
                <option value="FULLSTACK">Fullstack Engineering</option>
                <option value="DATA_ENGINEERING">Data Engineering</option>
                <option value="DEVOPS_CLOUD">DevOps & Cloud</option>
                <option value="BEHAVIORAL">Behavioral</option>
                <option value="PRODUCT_MANAGEMENT">Product Management</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">Difficulty</label>
              <select
                value={newDifficulty}
                onChange={(e) => setNewDifficulty(e.target.value as Difficulty)}
                className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-white"
              >
                <option value="JUNIOR">Junior</option>
                <option value="MID">Mid-Level</option>
                <option value="SENIOR">Senior</option>
                <option value="STAFF">Staff</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">Category</label>
              <input
                type="text"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                placeholder="e.g. Distributed Caching"
                className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">Question Prompt</label>
            <textarea
              required
              value={newPrompt}
              onChange={(e) => setNewPrompt(e.target.value)}
              placeholder="Write the interview prompt..."
              rows={3}
              className="w-full p-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">
              Expected Key Points (comma separated)
            </label>
            <input
              type="text"
              value={newKeyPoints}
              onChange={(e) => setNewKeyPoints(e.target.value)}
              placeholder="e.g. Invalidation strategy, Thundering herd, Redis clustering"
              className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">Model Answer</label>
            <textarea
              value={newModelAnswer}
              onChange={(e) => setNewModelAnswer(e.target.value)}
              placeholder="Provide the gold-standard exemplary response..."
              rows={3}
              className="w-full p-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-white"
            />
          </div>

          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs"
          >
            Save to Active Question Bank
          </button>
        </form>
      )}

      {/* Questions List Container */}
      <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-6 space-y-4">
        {/* Filters */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {["ALL", "FRONTEND", "BACKEND", "SYSTEM_DESIGN", "DATA_ENGINEERING", "DEVOPS_CLOUD", "BEHAVIORAL"].map((t) => (
              <button
                key={t}
                onClick={() => setFilterRole(t)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  filterRole === t
                    ? "bg-indigo-600 text-white"
                    : "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
                }`}
              >
                {t === "ALL" ? "All" : t.replace("_", " ")}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search prompt or category..."
              className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-white"
            />
          </div>
        </div>

        {/* Questions list */}
        <div className="space-y-3 pt-2">
          {filtered.map((q) => (
            <div
              key={q.id}
              className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-950/40 flex items-start justify-between gap-4 hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors"
            >
              <div className="space-y-1.5 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-500 border border-indigo-500/20">
                    {q.role}
                  </span>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800 text-zinc-500">
                    {q.difficulty}
                  </span>
                  <span className="text-xs font-semibold text-zinc-400">
                    {q.category}
                  </span>
                </div>
                <p className="text-xs font-medium text-zinc-800 dark:text-zinc-200">
                  {q.prompt}
                </p>
                {q.expectedKeyPoints && q.expectedKeyPoints.length > 0 && (
                  <div className="flex flex-wrap gap-1 text-[10px] text-zinc-400 pt-1">
                    <span className="font-semibold text-zinc-500">Expected:</span>
                    {q.expectedKeyPoints.map((kp, idx) => (
                      <span key={idx} className="bg-zinc-200 dark:bg-zinc-800/80 px-1.5 py-0.5 rounded">
                        {kp}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <button
                onClick={() => handleDeleteQuestion(q.id)}
                className="p-2 text-zinc-400 hover:text-rose-500 transition-colors"
                title="Delete question"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  Table2,
  Play,
  CheckCircle2,
  XCircle,
  Sparkles,
  Database,
  Plus,
  RotateCcw,
  Eye,
  EyeOff,
  HelpCircle,
  ExternalLink,
  Award,
  Zap,
  Cpu,
  ChevronRight,
  Trash2,
} from "lucide-react";
import confetti from "canvas-confetti";
import {
  CellGrid,
  evaluateCell,
  formulaUsesRequiredFunctions,
  indexToColLetter,
} from "@/lib/excel/formula-engine";
import {
  ExcelPracticeTest,
  ExcelTask,
  INITIAL_EXCEL_TESTS,
} from "@/lib/excel/excel-tests-data";
import {
  getStoredExcelTests,
  saveStoredExcelTests,
  getStoredSupabaseConfig,
  getStoredLLMConfig,
} from "@/lib/db/mock-store";

interface TaskGrade {
  passed: boolean;
  actualDisplay: string;
  usedFunctions: boolean;
  reason?: string;
}

export default function ExcelPracticePage() {
  const [tests, setTests] = useState<ExcelPracticeTest[]>(INITIAL_EXCEL_TESTS);
  const [activeTestId, setActiveTestId] = useState<string>(INITIAL_EXCEL_TESTS[0].id);
  const [grid, setGrid] = useState<CellGrid>({ ...INITIAL_EXCEL_TESTS[0].initialCells });
  const [selectedCell, setSelectedCell] = useState<string>(
    INITIAL_EXCEL_TESTS[0].tasks[0]?.targetCell || "D2"
  );
  const [grades, setGrades] = useState<Record<string, TaskGrade>>({});
  const [showSolutions, setShowSolutions] = useState<Record<string, boolean>>({});
  const [showHints, setShowHints] = useState<Record<string, boolean>>({});
  const [dbSource, setDbSource] = useState<"supabase" | "local">("local");

  // AI Tutor Explanation
  const [aiExplain, setAiExplain] = useState<string | null>(null);
  const [aiExplaining, setAiExplaining] = useState(false);

  // Add Exercise Drawer
  const [isAdding, setIsAdding] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newLevel, setNewLevel] = useState<"Beginner" | "Intermediate" | "Advanced">("Intermediate");
  const [newDesc, setNewDesc] = useState("");
  const [newFunctions, setNewFunctions] = useState("VLOOKUP, IF, IFERROR");
  const [newTargetCell, setNewTargetCell] = useState("C2");
  const [newInstruction, setNewInstruction] = useState("");
  const [newExpectedVal, setNewExpectedVal] = useState("");
  const [newSolutionFormula, setNewSolutionFormula] = useState("");
  const [newSeedCellsJson, setNewSeedCellsJson] = useState(
    JSON.stringify(
      {
        A1: "Item",
        B1: "Qty",
        C1: "Double Qty",
        A2: "Widget",
        B2: 12,
      },
      null,
      2
    )
  );
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  const activeTest = useMemo(
    () => tests.find((t) => t.id === activeTestId) || tests[0],
    [tests, activeTestId]
  );

  // Load tests from Supabase SQL (if configured) or localStorage
  useEffect(() => {
    const loadTests = async () => {
      const localTests = getStoredExcelTests();
      setTests(localTests);

      const supa = getStoredSupabaseConfig();
      const headers: Record<string, string> = {};
      if (supa.url && supa.anonKey) {
        headers["x-supabase-url"] = supa.url;
        headers["x-supabase-key"] = supa.anonKey;
      }

      try {
        const res = await fetch("/api/excel-tests", { headers });
        const data = await res.json();
        if (data.success && Array.isArray(data.tests) && data.tests.length > 0) {
          setDbSource(data.source === "supabase" ? "supabase" : "local");
          if (data.source === "supabase") {
            setTests(data.tests);
            saveStoredExcelTests(data.tests);
          }
        }
      } catch {
        // Silent fallback to local tests
      }
    };
    loadTests();
  }, []);

  // Reset grid when switching active test
  useEffect(() => {
    if (activeTest) {
      setGrid({ ...activeTest.initialCells });
      setSelectedCell(activeTest.tasks[0]?.targetCell || "A1");
      setGrades({});
      setShowSolutions({});
      setShowHints({});
      setAiExplain(null);
    }
  }, [activeTest]);

  const targetCellMap = useMemo(() => {
    const map: Record<string, ExcelTask> = {};
    activeTest?.tasks.forEach((t) => {
      map[t.targetCell.toUpperCase()] = t;
    });
    return map;
  }, [activeTest]);

  const handleCellChange = (cellRef: string, val: string) => {
    setGrid((prev) => ({
      ...prev,
      [cellRef]: val,
    }));
    // Clear previous grade for this task when edited
    const task = targetCellMap[cellRef];
    if (task && grades[task.id]) {
      setGrades((prev) => {
        const next = { ...prev };
        delete next[task.id];
        return next;
      });
    }
  };

  const handleCheckExam = () => {
    if (!activeTest) return;
    const nextGrades: Record<string, TaskGrade> = {};
    let passedCount = 0;

    for (const task of activeTest.tasks) {
      const cellKey = task.targetCell.toUpperCase();
      const rawFormula = String(grid[cellKey] ?? "").trim();
      const evalRes = evaluateCell(cellKey, grid);
      const expectedStr = String(task.expectedValue).trim().toLowerCase();
      const actualStr = String(evalRes.display).trim().toLowerCase();

      const valueMatches =
        actualStr === expectedStr ||
        (!Number.isNaN(Number(expectedStr)) &&
          !Number.isNaN(Number(actualStr)) &&
          Math.abs(Number(actualStr) - Number(expectedStr)) < 0.01);

      const usedFunctions =
        rawFormula.startsWith("=") &&
        formulaUsesRequiredFunctions(rawFormula, task.requiredFunctions);

      const passed = valueMatches && usedFunctions && !evalRes.isError;
      if (passed) passedCount++;

      let reason: string | undefined;
      if (!rawFormula.startsWith("=")) {
        reason = "Start with '=' to write a dynamic Excel formula.";
      } else if (evalRes.isError) {
        reason = `Formula evaluated to ${evalRes.display}.`;
      } else if (!usedFunctions) {
        reason = `Use required function(s): ${task.requiredFunctions.join(", ")}.`;
      } else if (!valueMatches) {
        reason = `Expected "${task.expectedValue}", got "${evalRes.display}".`;
      }

      nextGrades[task.id] = {
        passed,
        actualDisplay: evalRes.display,
        usedFunctions,
        reason,
      };
    }

    setGrades(nextGrades);

    if (passedCount === activeTest.tasks.length && activeTest.tasks.length > 0) {
      confetti({
        particleCount: 90,
        spread: 70,
        origin: { y: 0.6 },
      });
    }
  };

  const handleResetGrid = () => {
    if (!activeTest) return;
    setGrid({ ...activeTest.initialCells });
    setGrades({});
    setAiExplain(null);
  };

  const handleAskAiTutor = async (task: ExcelTask) => {
    setAiExplaining(true);
    setAiExplain(null);
    const currentFormula = String(grid[task.targetCell] ?? "(empty)");
    try {
      const res = await fetch("/api/bot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          llmConfig: getStoredLLMConfig(),
          messages: [
            {
              role: "user",
              content: `I'm practicing Excel (${activeTest.title}). Task for cell ${task.targetCell}: "${task.instruction}". Required functions: ${task.requiredFunctions.join(", ")}. My current cell entry is: "${currentFormula}". Explain concisely how to solve this formula step-by-step without just dumping spoilers unless needed.`,
            },
          ],
        }),
      });
      const data = await res.json();
      if (data.success && data.reply) {
        setAiExplain(data.reply);
      } else {
        setAiExplain(task.hint);
      }
    } catch {
      setAiExplain(task.hint);
    } finally {
      setAiExplaining(false);
    }
  };

  const handleCreateTest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newInstruction.trim()) return;

    let parsedCells: CellGrid = {};
    try {
      parsedCells = JSON.parse(newSeedCellsJson);
    } catch {
      setSaveMessage("Invalid JSON in Initial Spreadsheet Cells.");
      return;
    }

    const created: ExcelPracticeTest = {
      id: `excel_custom_${Date.now()}`,
      title: newTitle.trim(),
      level: newLevel,
      sourceRef: "User Database",
      description: newDesc.trim() || "Custom Excel practice exercise",
      functionsTested: newFunctions
        .split(",")
        .map((s) => s.trim().toUpperCase())
        .filter(Boolean),
      gridRows: 9,
      gridCols: 8,
      initialCells: parsedCells,
      tasks: [
        {
          id: `task_${Date.now()}`,
          targetCell: newTargetCell.trim().toUpperCase() || "C2",
          instruction: newInstruction.trim(),
          expectedValue: Number.isNaN(Number(newExpectedVal))
            ? newExpectedVal.trim()
            : Number(newExpectedVal),
          requiredFunctions: newFunctions
            .split(",")
            .map((s) => s.trim().toUpperCase())
            .filter(Boolean),
          solutionFormula: newSolutionFormula.trim() || "=",
          hint: `Use ${newFunctions} in cell ${newTargetCell.trim().toUpperCase()}.`,
        },
      ],
    };

    const supa = getStoredSupabaseConfig();
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (supa.url && supa.anonKey) {
      headers["x-supabase-url"] = supa.url;
      headers["x-supabase-key"] = supa.anonKey;
    }

    try {
      const res = await fetch("/api/excel-tests", {
        method: "POST",
        headers,
        body: JSON.stringify(created),
      });
      const data = await res.json();
      if (!data.success) {
        setSaveMessage(`Save error: ${data.error}`);
        return;
      }
      setDbSource(data.source === "supabase" ? "supabase" : "local");
      const updated = [...tests, created];
      setTests(updated);
      saveStoredExcelTests(updated);
      setActiveTestId(created.id);
      setIsAdding(false);
      setSaveMessage(
        data.source === "supabase"
          ? "Saved directly to Supabase PostgreSQL!"
          : "Saved locally (connect Supabase SQL in Admin to persist across devices)."
      );
      setNewTitle("");
      setNewDesc("");
      setNewInstruction("");
      setNewExpectedVal("");
      setNewSolutionFormula("");
    } catch {
      setSaveMessage("Failed to save exercise.");
    }
  };

  const handleDeleteTest = async (id: string) => {
    if (tests.length <= 1) return;
    const supa = getStoredSupabaseConfig();
    const headers: Record<string, string> = {};
    if (supa.url && supa.anonKey) {
      headers["x-supabase-url"] = supa.url;
      headers["x-supabase-key"] = supa.anonKey;
    }

    await fetch(`/api/excel-tests?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
      headers,
    }).catch(() => {});

    const updated = tests.filter((t) => t.id !== id);
    setTests(updated);
    saveStoredExcelTests(updated);
    if (activeTestId === id) {
      setActiveTestId(updated[0].id);
    }
  };

  const totalTasks = activeTest?.tasks.length || 0;
  const passedTasks = Object.values(grades).filter((g) => g.passed).length;
  const gradedCount = Object.keys(grades).length;

  const cols = Array.from({ length: activeTest?.gridCols || 8 }, (_, i) => indexToColLetter(i));
  const rows = Array.from({ length: activeTest?.gridRows || 9 }, (_, i) => i + 1);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-semibold">
              <Table2 className="w-3.5 h-3.5" />
              <span>Interactive Excel Practice Lab</span>
            </span>

            <Link
              href="/admin"
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-mono border transition-colors ${
                dbSource === "supabase"
                  ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                  : "bg-amber-500/10 text-amber-400 border-amber-500/30 hover:bg-amber-500/20"
              }`}
            >
              <Database className="w-3 h-3" />
              <span>
                {dbSource === "supabase"
                  ? "Supabase SQL Connected"
                  : "Local Mode — Connect Supabase SQL →"}
              </span>
            </Link>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
            Spreadsheet Formula Simulator & Practice Exams
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 max-w-2xl">
            Practice real Excel functions (`VLOOKUP`, `IF`, `IFERROR`, `LEFT`, `MID`, `FIND`, `XLOOKUP`, `SUMIF`) directly in browser cells with instant formula verification and AI hints.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setIsAdding(!isAdding)}
            className="px-4 py-2 rounded-xl bg-zinc-900 dark:bg-zinc-800 hover:bg-zinc-800 dark:hover:bg-zinc-700 text-white text-xs font-semibold border border-zinc-700 transition-colors flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5 text-cyan-400" />
            <span>{isAdding ? "Close Builder" : "Add Excel Exercise"}</span>
          </button>

          <Link
            href="/interview/new?role=DATA_ENGINEERING"
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md shadow-indigo-600/20 transition-all flex items-center gap-1.5"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Voice Data Interview</span>
          </Link>
        </div>
      </div>

      {saveMessage && (
        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300 flex items-center justify-between">
          <span>{saveMessage}</span>
          <button onClick={() => setSaveMessage(null)} className="text-emerald-400 hover:underline">
            Dismiss
          </button>
        </div>
      )}

      {/* Add Exercise Form */}
      {isAdding && (
        <form
          onSubmit={handleCreateTest}
          className="p-6 rounded-2xl border-2 border-cyan-500/30 bg-white dark:bg-zinc-900 shadow-xl space-y-4 animate-in fade-in duration-200"
        >
          <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-3">
            <h3 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              Add New Excel Practice Test to Database
            </h3>
            <span className="text-[11px] font-mono text-zinc-400">
              {dbSource === "supabase" ? "Writes to Supabase SQL" : "Writes to Local Store"}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">Exercise Title</label>
              <input
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g. Excel Exam 2 — Nested IFs"
                className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">Difficulty</label>
              <select
                value={newLevel}
                onChange={(e) =>
                  setNewLevel(e.target.value as "Beginner" | "Intermediate" | "Advanced")
                }
                className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-white"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">
                Required Functions (comma separated)
              </label>
              <input
                value={newFunctions}
                onChange={(e) => setNewFunctions(e.target.value)}
                placeholder="VLOOKUP, IF, IFERROR"
                className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">Description</label>
            <input
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="Describe what data problem this test covers..."
              className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1">
                    Target Cell
                  </label>
                  <input
                    required
                    value={newTargetCell}
                    onChange={(e) => setNewTargetCell(e.target.value)}
                    placeholder="C2"
                    className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs font-mono text-zinc-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1">
                    Expected Value
                  </label>
                  <input
                    required
                    value={newExpectedVal}
                    onChange={(e) => setNewExpectedVal(e.target.value)}
                    placeholder="24"
                    className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs font-mono text-zinc-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">
                  Task Instruction
                </label>
                <input
                  required
                  value={newInstruction}
                  onChange={(e) => setNewInstruction(e.target.value)}
                  placeholder="Multiply Qty in B2 by 2 using a formula."
                  className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">
                  Solution Formula
                </label>
                <input
                  required
                  value={newSolutionFormula}
                  onChange={(e) => setNewSolutionFormula(e.target.value)}
                  placeholder="=B2*2"
                  className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs font-mono text-zinc-900 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">
                Initial Grid Cells (JSON)
              </label>
              <textarea
                rows={7}
                value={newSeedCellsJson}
                onChange={(e) => setNewSeedCellsJson(e.target.value)}
                className="w-full p-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs font-mono text-zinc-900 dark:text-white"
              />
            </div>
          </div>

          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-xs transition-colors"
          >
            Save Exercise to Database
          </button>
        </form>
      )}

      {/* Test Selector Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {tests.map((test) => {
          const isSelected = test.id === activeTest?.id;
          return (
            <div
              key={test.id}
              className={`group flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${
                isSelected
                  ? "bg-indigo-600/15 border-indigo-500 text-indigo-400 shadow-sm"
                  : "bg-white dark:bg-zinc-900/60 border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
              }`}
              onClick={() => setActiveTestId(test.id)}
            >
              <span>{test.title}</span>
              <span className="text-[10px] px-1.5 py-0.2 rounded bg-black/20 text-zinc-400">
                {test.level}
              </span>
              {test.id.startsWith("excel_custom_") && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteTest(test.id);
                  }}
                  className="text-zinc-500 hover:text-rose-400"
                  title="Delete custom exercise"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Main Workspace Split */}
      {activeTest && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 7 cols: Interactive Spreadsheet Grid */}
          <div className="lg:col-span-7 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0c0c12] shadow-xl overflow-hidden">
            {/* Formula Bar */}
            <div className="px-4 py-2.5 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 flex items-center gap-3">
              <div className="px-2.5 py-1 rounded bg-zinc-200 dark:bg-zinc-800 font-mono text-xs font-bold text-indigo-500 dark:text-cyan-400 min-w-[44px] text-center">
                {selectedCell}
              </div>
              <span className="font-serif italic text-zinc-400 font-bold text-sm">fx</span>
              <input
                type="text"
                value={String(grid[selectedCell] ?? "")}
                onChange={(e) => handleCellChange(selectedCell, e.target.value)}
                placeholder="Type value or formula starting with = (e.g. =VLOOKUP(...))"
                className="flex-1 bg-white dark:bg-zinc-900 px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 text-xs font-mono text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
              />
              <button
                onClick={handleResetGrid}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
                title="Reset spreadsheet cells"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>

            {/* Grid Table */}
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-xs font-mono">
                <thead>
                  <tr className="bg-zinc-100 dark:bg-zinc-900/90 text-zinc-500">
                    <th className="w-9 border-b border-r border-zinc-200 dark:border-zinc-800 py-1.5 text-center text-[10px]">
                      #
                    </th>
                    {cols.map((col) => (
                      <th
                        key={col}
                        className="min-w-[105px] border-b border-r border-zinc-200 dark:border-zinc-800 py-1.5 text-center font-semibold"
                      >
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r}>
                      <td className="border-b border-r border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900/90 text-zinc-500 text-center py-1.5 text-[10px] font-semibold">
                        {r}
                      </td>
                      {cols.map((col) => {
                        const cellRef = `${col}${r}`;
                        const evalResult = evaluateCell(cellRef, grid);
                        const taskForCell = targetCellMap[cellRef];
                        const isSelected = selectedCell === cellRef;
                        const grade = taskForCell ? grades[taskForCell.id] : undefined;
                        const isHeaderRow = r === 1;

                        let cellBg = isHeaderRow
                          ? "bg-zinc-50 dark:bg-zinc-900/70 font-bold text-zinc-800 dark:text-zinc-200"
                          : "bg-white dark:bg-[#0c0c12] text-zinc-800 dark:text-zinc-200";

                        if (taskForCell) {
                          cellBg =
                            "bg-cyan-500/5 dark:bg-cyan-500/10 text-zinc-900 dark:text-cyan-200";
                        }
                        if (grade?.passed) {
                          cellBg = "bg-emerald-500/15 text-emerald-400 font-semibold";
                        } else if (grade && !grade.passed) {
                          cellBg = "bg-rose-500/15 text-rose-400 font-semibold";
                        }

                        return (
                          <td
                            key={cellRef}
                            onClick={() => setSelectedCell(cellRef)}
                            className={`relative border-b border-r border-zinc-200 dark:border-zinc-800 px-2 py-1.5 cursor-pointer transition-all truncate max-w-[140px] ${cellBg} ${
                              isSelected
                                ? "ring-2 ring-inset ring-cyan-400 z-10"
                                : taskForCell
                                ? "ring-1 ring-inset ring-dashed ring-cyan-500/50"
                                : ""
                            }`}
                            title={
                              evalResult.isFormula
                                ? `Formula: ${evalResult.raw} → ${evalResult.display}`
                                : String(evalResult.display)
                            }
                          >
                            {isSelected ? (
                              <input
                                autoFocus
                                value={String(grid[cellRef] ?? "")}
                                onChange={(e) => handleCellChange(cellRef, e.target.value)}
                                className="w-full bg-transparent outline-none text-xs font-mono text-zinc-900 dark:text-white"
                              />
                            ) : (
                              <span
                                className={
                                  evalResult.isError ? "text-rose-400 font-bold" : undefined
                                }
                              >
                                {evalResult.display || (taskForCell ? "Type =..." : "")}
                              </span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Bottom Sheet Info */}
            <div className="px-4 py-2.5 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-500">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-semibold">
                  Sheet1: Active Exam
                </span>
                <span>• Dashed cyan cells are graded exam tasks</span>
              </div>
              {activeTest.sourceRef?.startsWith("http") && (
                <a
                  href={activeTest.sourceRef}
                  target="_blank"
                  rel="noreferrer"
                  className="text-indigo-400 hover:underline flex items-center gap-1"
                >
                  <span>Reference Exercise</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          </div>

          {/* Right 5 cols: Exam Tasks & Grading */}
          <div className="lg:col-span-5 space-y-4">
            <div className="p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-zinc-900 dark:text-white">
                    {activeTest.title}
                  </h2>
                  <p className="text-xs text-zinc-400 mt-1">{activeTest.description}</p>
                </div>
                {gradedCount > 0 && (
                  <div className="px-2.5 py-1 rounded-xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 font-mono text-xs font-bold whitespace-nowrap">
                    {passedTasks}/{totalTasks} Passed
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-1.5">
                {activeTest.functionsTested.map((fn) => (
                  <span
                    key={fn}
                    className="px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-cyan-300 border border-zinc-200 dark:border-zinc-700 font-mono text-[10px]"
                  >
                    ={fn}()
                  </span>
                ))}
              </div>

              {/* Tasks List */}
              <div className="space-y-3 pt-1">
                {activeTest.tasks.map((task, idx) => {
                  const grade = grades[task.id];
                  const isFocused = selectedCell === task.targetCell.toUpperCase();
                  return (
                    <div
                      key={task.id}
                      onClick={() => setSelectedCell(task.targetCell.toUpperCase())}
                      className={`p-3.5 rounded-xl border transition-all cursor-pointer space-y-2 ${
                        grade?.passed
                          ? "border-emerald-500/40 bg-emerald-500/5"
                          : grade && !grade.passed
                          ? "border-rose-500/40 bg-rose-500/5"
                          : isFocused
                          ? "border-cyan-500/60 bg-cyan-500/5"
                          : "border-zinc-200 dark:border-zinc-800 bg-zinc-50/60 dark:bg-zinc-950/50 hover:border-zinc-700"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded bg-indigo-500/15 text-indigo-400 border border-indigo-500/30 font-mono text-[11px] font-bold">
                            Cell {task.targetCell}
                          </span>
                          <span className="text-[11px] text-zinc-400 font-mono">
                            Task {idx + 1}
                          </span>
                        </div>

                        {grade ? (
                          grade.passed ? (
                            <span className="text-emerald-400 text-xs font-semibold flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Correct
                            </span>
                          ) : (
                            <span className="text-rose-400 text-xs font-semibold flex items-center gap-1">
                              <XCircle className="w-3.5 h-3.5" /> Review
                            </span>
                          )
                        ) : (
                          <ChevronRight className="w-3.5 h-3.5 text-zinc-500" />
                        )}
                      </div>

                      <p className="text-xs text-zinc-700 dark:text-zinc-200 leading-relaxed">
                        {task.instruction}
                      </p>

                      {grade && !grade.passed && grade.reason && (
                        <div className="text-[11px] text-rose-300 bg-rose-500/10 px-2.5 py-1.5 rounded-lg border border-rose-500/20">
                          {grade.reason}
                        </div>
                      )}

                      {/* Controls per task */}
                      <div
                        className="flex flex-wrap items-center gap-3 pt-1 text-[11px]"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          onClick={() =>
                            setShowHints((prev) => ({ ...prev, [task.id]: !prev[task.id] }))
                          }
                          className="text-amber-400 hover:underline flex items-center gap-1"
                        >
                          <HelpCircle className="w-3 h-3" />
                          <span>{showHints[task.id] ? "Hide Hint" : "Hint"}</span>
                        </button>

                        <button
                          onClick={() =>
                            setShowSolutions((prev) => ({
                              ...prev,
                              [task.id]: !prev[task.id],
                            }))
                          }
                          className="text-indigo-400 hover:underline flex items-center gap-1"
                        >
                          {showSolutions[task.id] ? (
                            <EyeOff className="w-3 h-3" />
                          ) : (
                            <Eye className="w-3 h-3" />
                          )}
                          <span>{showSolutions[task.id] ? "Hide Solution" : "Solution"}</span>
                        </button>

                        <button
                          onClick={() => handleAskAiTutor(task)}
                          className="text-cyan-400 hover:underline flex items-center gap-1"
                        >
                          <Cpu className="w-3 h-3" />
                          <span>Ask AI Tutor</span>
                        </button>
                      </div>

                      {showHints[task.id] && (
                        <div className="text-[11px] text-amber-200 bg-amber-500/10 p-2 rounded-lg border border-amber-500/20">
                          {task.hint}
                        </div>
                      )}

                      {showSolutions[task.id] && (
                        <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-emerald-300 bg-black/50 p-2 rounded-lg border border-emerald-500/30">
                          <span className="truncate">{task.solutionFormula}</span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCellChange(task.targetCell.toUpperCase(), task.solutionFormula);
                              setSelectedCell(task.targetCell.toUpperCase());
                            }}
                            className="px-2 py-0.5 rounded bg-emerald-600/30 hover:bg-emerald-600/50 text-emerald-200 whitespace-nowrap"
                          >
                            Apply
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Grade Exam Button */}
              <button
                onClick={handleCheckExam}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white font-bold text-xs shadow-lg shadow-emerald-600/25 transition-all flex items-center justify-center gap-2"
              >
                <Award className="w-4 h-4" />
                <span>Check & Grade Exam Formulas</span>
              </button>
            </div>

            {/* AI Tutor Output Card */}
            {(aiExplaining || aiExplain) && (
              <div className="p-4 rounded-2xl border border-cyan-500/30 bg-cyan-950/20 text-xs text-zinc-200 space-y-2 animate-in fade-in">
                <div className="flex items-center justify-between font-bold text-cyan-400">
                  <span className="flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5" /> PulseBot Formula Tutor
                  </span>
                  {aiExplain && (
                    <button
                      onClick={() => setAiExplain(null)}
                      className="text-[11px] text-zinc-400 hover:text-white"
                    >
                      Close
                    </button>
                  )}
                </div>
                {aiExplaining ? (
                  <div className="text-zinc-400 flex items-center gap-2">
                    <span className="w-3 h-3 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
                    Analyzing spreadsheet context...
                  </div>
                ) : (
                  <p className="whitespace-pre-line leading-relaxed text-zinc-300">{aiExplain}</p>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

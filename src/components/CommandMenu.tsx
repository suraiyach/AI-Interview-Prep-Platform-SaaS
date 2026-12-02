"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Sparkles, FileText, Trophy, ShieldCheck, Home, LayoutDashboard, PlusCircle, Table2, BookOpen, RefreshCw, X } from "lucide-react";

export function CommandMenu() {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
      if (e.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  if (!open) return null;

  const navigateTo = (path: string) => {
    setOpen(false);
    router.push(path);
  };

  const navItems = [
    { label: "Home / Overview", path: "/", icon: Home },
    { label: "Full-Stack Learning Path & Onboarding", path: "/learn", icon: BookOpen },
    { label: "Revision & Weak Areas Drill", path: "/learn/revision", icon: RefreshCw },
    { label: "Placement Readiness Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { label: "Start New Mock Interview", path: "/interview/new", icon: PlusCircle },
    { label: "ELARA ✦ Personal AI Companion", path: "/elara", icon: Sparkles },
    { label: "Excel Practice Lab & Exam 1", path: "/excel-practice", icon: Table2 },
    { label: "Upload & Audit Resume", path: "/resume", icon: FileText },
    { label: "Global Leaderboard", path: "/leaderboard", icon: Trophy },
    { label: "Admin Management Panel", path: "/admin", icon: ShieldCheck },
    { label: "Pricing & Plans", path: "/pricing", icon: Sparkles },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-xl rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-2xl overflow-hidden">
        <div className="flex items-center px-4 py-3 border-b border-zinc-200 dark:border-zinc-800">
          <Search className="w-5 h-5 text-zinc-400 mr-3" />
          <input
            autoFocus
            type="text"
            placeholder="Type a command or jump to..."
            className="flex-1 bg-transparent text-sm text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none"
          />
          <button
            onClick={() => setOpen(false)}
            className="text-xs px-2 py-1 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
          >
            ESC
          </button>
        </div>

        <div className="p-2 max-h-80 overflow-y-auto space-y-1">
          <div className="px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-400">Navigation</div>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.path}
                onClick={() => navigateTo(item.path)}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors text-left"
              >
                <Icon className="w-4 h-4 text-zinc-400" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="px-4 py-2 bg-zinc-50 dark:bg-zinc-950 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between text-xs text-zinc-400">
          <span>Tip: Press <kbd className="px-1 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800 font-mono">⌘K</kbd> anywhere to toggle this menu</span>
          <span>InterviewPulse AI</span>
        </div>
      </div>
    </div>
  );
}

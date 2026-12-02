"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "./ThemeToggle";
import { getStoredUser, getStoredLLMConfig, ClientLLMSettings } from "@/lib/db/mock-store";
import { getLearnerState, LearnerProgressState } from "@/lib/learn/progress-store";
import { LLMSettingsModal } from "./LLMSettingsModal";
import { UserProfile } from "@/lib/types";
import {
  Menu,
  X,
  Flame,
  LayoutDashboard,
  Play,
  FileText,
  ShieldCheck,
  Cpu,
  Table2,
  Sparkles,
  BookOpen,
  Zap,
} from "lucide-react";

export function Navbar() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [learner, setLearner] = useState<LearnerProgressState | null>(null);
  const [llmModalOpen, setLlmModalOpen] = useState(false);
  const [llmSettings, setLlmSettings] = useState<ClientLLMSettings | null>(null);

  useEffect(() => {
    Promise.resolve().then(() => {
      setUser(getStoredUser());
      setLearner(getLearnerState());
      setLlmSettings(getStoredLLMConfig());
    });
  }, [pathname]);

  const navLinks = [
    { href: "/learn", label: "Learn Path", icon: BookOpen },
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/interview/new", label: "Mock Interview", icon: Play },
    { href: "/elara", label: "ELARA ✦", icon: Sparkles },
    { href: "/excel-practice", label: "Excel Lab", icon: Table2 },
    { href: "/resume", label: "Resume Audit", icon: FileText },
    { href: "/admin", label: "Admin", icon: ShieldCheck },
  ];

  const isActive = (path: string) => {
    if (path === "/" && pathname === "/") return true;
    if (path !== "/" && pathname.startsWith(path)) return true;
    return false;
  };

  return (
    <header className="sticky top-0 z-40 w-full glass-panel">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo */}
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#7561c5] to-[#b9a7f1] text-white flex items-center justify-center font-bold text-xs tracking-wider shadow-[0_4px_14px_rgba(117,97,197,0.3)]">
                IP
              </div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-sm tracking-tight text-[#241f38] dark:text-white">
                  InterviewPulse
                </span>
                <span className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded-full bg-[#e9e2ff] text-[#6352b8] dark:bg-indigo-950 dark:text-indigo-300 border border-[#d6cbfa] dark:border-indigo-800">
                  2.0
                </span>
              </div>
            </Link>

            {/* Desktop Nav Links */}
            <nav className="hidden lg:flex items-center gap-1">
              {navLinks.map((link) => {
                const active = isActive(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      active
                        ? "bg-[#e9e2ff] dark:bg-indigo-950/70 text-[#5e4bb0] dark:text-indigo-300 font-semibold"
                        : "text-[#6b6482] dark:text-zinc-400 hover:text-[#241f38] dark:hover:text-white hover:bg-[#f1edfd] dark:hover:bg-zinc-900"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Right Action Bar */}
          <div className="flex items-center gap-2.5">
            {/* Learner XP & Streak Pill */}
            {learner && (
              <Link
                href="/learn"
                title="Open your daily learning roadmap"
                className="hidden sm:flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-white dark:bg-zinc-900 border border-[#e6e1f2] dark:border-zinc-800 text-xs font-semibold shadow-2xs hover:border-[#b9a7f1] transition-colors"
              >
                <span className="flex items-center gap-1 text-amber-600 dark:text-amber-400">
                  <Flame className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                  <span>{learner.streakDays}d</span>
                </span>
                <span className="text-[#d9d2ec] dark:text-zinc-700">|</span>
                <span className="flex items-center gap-1 text-[#7561c5] dark:text-indigo-400 font-mono">
                  <Zap className="w-3.5 h-3.5 fill-current" />
                  <span>{learner.totalXp} XP</span>
                </span>
              </Link>
            )}

            {/* AI Model Settings Pill */}
            <button
              onClick={() => setLlmModalOpen(true)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-lg bg-[#f1edfd] dark:bg-indigo-500/10 hover:bg-[#e9e2ff] dark:hover:bg-indigo-500/20 text-[#6352b8] dark:text-indigo-400 border border-[#dcd2f9] dark:border-indigo-500/20 transition-all font-mono"
              title="Configure AI LLM model provider and API key"
            >
              <Cpu className="w-3.5 h-3.5" />
              <span className="hidden md:inline capitalize">{llmSettings?.provider || "LLM"}</span>
            </button>

            <ThemeToggle />

            {/* Profile or Sign in */}
            {user ? (
              <Link
                href="/dashboard"
                className="flex items-center gap-2 pl-2 border-l border-[#e6e1f2] dark:border-zinc-800"
              >
                {user.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={user.avatarUrl}
                    alt={user.name}
                    className="w-7 h-7 rounded-full object-cover ring-2 ring-[#dcd2f9] dark:ring-zinc-700"
                  />
                ) : (
                  <div className="w-7 h-7 rounded-full bg-[#7561c5] text-white flex items-center justify-center text-xs font-bold">
                    {user.name.charAt(0)}
                  </div>
                )}
              </Link>
            ) : (
              <Link
                href="/login"
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#7561c5] hover:bg-[#6550b5] text-white transition-colors"
              >
                Sign in
              </Link>
            )}

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle navigation menu"
              className="lg:hidden p-1.5 rounded-lg text-[#6b6482] hover:text-[#241f38] hover:bg-[#f1edfd] dark:text-zinc-400 dark:hover:text-white"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[#e6e1f2] dark:border-zinc-800 bg-white dark:bg-zinc-950 p-4 space-y-2 shadow-lg">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium ${
                  active
                    ? "bg-[#e9e2ff] text-[#5e4bb0] dark:bg-indigo-950 dark:text-indigo-300"
                    : "text-[#6b6482] dark:text-zinc-300 hover:bg-[#f7f6fa]"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </div>
      )}

      {/* AI LLM Settings Modal */}
      <LLMSettingsModal
        isOpen={llmModalOpen}
        onClose={() => setLlmModalOpen(false)}
        onSaved={(s) => setLlmSettings(s)}
      />
    </header>
  );
}

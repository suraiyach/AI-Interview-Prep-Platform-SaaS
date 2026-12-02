"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "./ThemeToggle";
import { getStoredUser, getStoredLLMConfig, ClientLLMSettings } from "@/lib/db/mock-store";
import { LLMSettingsModal } from "./LLMSettingsModal";
import { UserProfile } from "@/lib/types";
import { 
  Menu, 
  X, 
  Flame, 
  LayoutDashboard, 
  Play, 
  FileText, 
  Trophy, 
  ShieldCheck, 
  CreditCard,
  Terminal,
  Cpu,
  Table2,
  Sparkles
} from "lucide-react";

export function Navbar() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [llmModalOpen, setLlmModalOpen] = useState(false);
  const [llmSettings, setLlmSettings] = useState<ClientLLMSettings | null>(null);

  useEffect(() => {
    setUser(getStoredUser());
    setLlmSettings(getStoredLLMConfig());
  }, []);

  const navLinks = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/interview/new", label: "Mock interview", icon: Play },
    { href: "/excel-practice", label: "Excel Lab", icon: Table2 },
    { href: "/elara", label: "ELARA ✦", icon: Sparkles },
    { href: "/resume", label: "Resume audit", icon: FileText },
    { href: "/admin", label: "Admin", icon: ShieldCheck },
  ];

  const isActive = (path: string) => {
    if (path === "/" && pathname === "/") return true;
    if (path !== "/" && pathname.startsWith(path)) return true;
    return false;
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-zinc-200 dark:border-zinc-800/80 glass-panel">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-15">
          {/* Brand Logo */}
          <div className="flex items-center gap-7">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold text-xs tracking-wider shadow-sm">
                IP
              </div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-sm tracking-tight text-zinc-950 dark:text-white">
                  InterviewPulse
                </span>
                <span className="text-[10px] font-mono px-1 py-0.2 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-700/60">
                  v2.0
                </span>
              </div>
            </Link>

            {/* Desktop Nav Links */}
            <nav className="hidden md:flex items-center gap-1">
              {navLinks.map((link) => {
                const active = isActive(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                      active
                        ? "bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white font-semibold"
                        : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100/60 dark:hover:bg-zinc-900"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Right Action Bar */}
          <div className="flex items-center gap-3">
            {/* Quick search keycap */}
            <button
              onClick={() => {
                const event = new KeyboardEvent("keydown", { key: "k", metaKey: true });
                document.dispatchEvent(event);
              }}
              className="hidden lg:flex items-center gap-2 px-2.5 py-1 text-xs text-zinc-400 border border-zinc-200 dark:border-zinc-800 rounded-md hover:border-zinc-300 dark:hover:border-zinc-700 bg-zinc-50 dark:bg-zinc-900/60 transition-colors"
            >
              <span>Search</span>
              <kbd className="font-mono text-[10px] bg-zinc-200 dark:bg-zinc-800 px-1 py-0.5 rounded text-zinc-500 dark:text-zinc-400">
                ⌘K
              </kbd>
            </button>

            {/* Streak Badge */}
            {user && (
              <div 
                title={`${user.streakDays}-day active interview practice streak`}
                className="hidden sm:flex items-center gap-1 px-2.5 py-1 rounded-md bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 text-xs font-medium"
              >
                <Flame className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                <span>{user.streakDays}d streak</span>
              </div>
            )}

            {/* AI Model Settings Pill */}
            <button
              onClick={() => setLlmModalOpen(true)}
              className="flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-md bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 border border-indigo-500/20 transition-all font-mono"
              title="Configure AI LLM model provider and API key"
            >
              <Cpu className="w-3.5 h-3.5" />
              <span className="hidden sm:inline capitalize">{llmSettings?.provider || "LLM"}</span>
            </button>

            <ThemeToggle />

            {/* Profile or Sign in */}
            {user ? (
              <Link
                href="/dashboard"
                className="flex items-center gap-2 pl-2 border-l border-zinc-200 dark:border-zinc-800"
              >
                {user.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={user.avatarUrl}
                    alt={user.name}
                    className="w-7 h-7 rounded-full object-cover ring-1 ring-zinc-300 dark:ring-zinc-700"
                  />
                ) : (
                  <div className="w-7 h-7 rounded-full bg-indigo-600 text-white flex items-center justify-center text-xs font-bold">
                    {user.name.charAt(0)}
                  </div>
                )}
                <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300 hidden xl:inline">
                  {user.name.split(" ")[0]}
                </span>
              </Link>
            ) : (
              <Link
                href="/login"
                className="px-3 py-1.5 rounded-md text-xs font-medium bg-indigo-600 hover:bg-indigo-500 text-white transition-colors"
              >
                Sign in
              </Link>
            )}

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-1.5 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-4 pt-3 pb-6 space-y-1.5">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-3 py-2 rounded-md text-xs font-medium ${
                  active
                    ? "bg-zinc-100 dark:bg-zinc-900 text-zinc-900 dark:text-white font-semibold"
                    : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-900"
                }`}
              >
                <Icon className="w-4 h-4 text-zinc-400" />
                <span>{link.label}</span>
              </Link>
            );
          })}

          <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between text-xs">
            {user ? (
              <div className="flex items-center gap-2">
                <span className="font-medium text-zinc-800 dark:text-zinc-200">{user.name}</span>
                <span className="text-zinc-400">({user.targetRole})</span>
              </div>
            ) : (
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center py-2 rounded-md bg-indigo-600 text-white font-medium text-xs"
              >
                Sign in
              </Link>
            )}
          </div>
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

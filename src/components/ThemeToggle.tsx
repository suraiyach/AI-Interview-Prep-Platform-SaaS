"use client";

import { useEffect, useState } from "react";
import { Sun, Moon } from "lucide-react";

export function ThemeToggle() {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    Promise.resolve().then(() => {
      const stored = localStorage.getItem("ace_theme");
      if (stored === "dark") {
        setIsDark(true);
        document.documentElement.classList.add("dark");
      } else {
        setIsDark(false);
        document.documentElement.classList.remove("dark");
      }
    });
  }, []);

  const toggleTheme = () => {
    if (isDark) {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("ace_theme", "light");
      setIsDark(false);
    } else {
      document.documentElement.classList.add("dark");
      localStorage.setItem("ace_theme", "dark");
      setIsDark(true);
    }
  };

  return (
    <button
      onClick={toggleTheme}
      aria-label="Toggle theme"
      title={isDark ? "Switch to Light White & Lavender theme" : "Switch to Dark theme"}
      className="relative p-2 rounded-lg text-[#6b6482] hover:text-[#241f38] dark:text-zinc-400 dark:hover:text-zinc-100 hover:bg-[#f1edfd] dark:hover:bg-zinc-800/60 transition-colors"
    >
      {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-[#7561c5]" />}
    </button>
  );
}

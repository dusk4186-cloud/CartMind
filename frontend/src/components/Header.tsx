"use client";

import React from "react";
import { ShoppingBag, Bot, Activity, Sun, Moon } from "lucide-react";

interface HeaderProps {
  activeTab: "assistant" | "feedback";
  setActiveTab: (tab: "assistant" | "feedback") => void;
  isBackendOnline: boolean;
  theme: "dark" | "light";
  onToggleTheme: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  isBackendOnline,
  theme,
  onToggleTheme,
}) => {
  return (
    <header className="sticky top-0 z-30 shrink-0 w-full border-b border-zinc-200 bg-white/95 dark:border-[#27272a] dark:bg-[#09090b]/95 backdrop-blur-md transition-colors">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-300 bg-zinc-100 shadow-sm dark:border-zinc-700/70 dark:bg-zinc-900">
            <ShoppingBag className="h-4 w-4 text-zinc-900 dark:text-zinc-100" />
          </div>
          <div className="flex flex-col">
            <span className="text-base font-semibold tracking-tight text-zinc-950 dark:text-white">
              CartMind
            </span>
            <p className="hidden text-xs text-zinc-600 dark:text-zinc-300 sm:block">
              Shopping help and customer feedback
            </p>
          </div>
        </div>

        {/* Tab Navigation (Segmented Control) */}
        <nav className="flex items-center gap-1 rounded-lg border border-zinc-200 bg-zinc-100 p-1 dark:border-zinc-800 dark:bg-zinc-900/90">
          <button
            type="button"
            onClick={() => setActiveTab("assistant")}
            className={`flex items-center gap-2 rounded-md px-3 py-1.5 text-xs font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 ${
              activeTab === "assistant"
                ? "bg-white text-zinc-950 shadow-sm dark:bg-zinc-800 dark:text-white"
                : "text-zinc-600 hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white"
            }`}
          >
            <Bot className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Shopping Assistant</span>
            <span className="sm:hidden">Shop</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("feedback")}
            className={`flex items-center gap-2 rounded-md px-3 py-1.5 text-xs font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 ${
              activeTab === "feedback"
                ? "bg-white text-zinc-950 shadow-sm dark:bg-zinc-800 dark:text-white"
                : "text-zinc-600 hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white"
            }`}
          >
            <Activity className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Feedback Triage</span>
            <span className="sm:hidden">Feedback</span>
          </button>
        </nav>

        {/* Status Indicator & Theme Toggle */}
        <div className="flex items-center gap-2.5">
          <div
            className={`flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs font-medium ${
              isBackendOnline
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:border-emerald-500/20 dark:text-emerald-400"
                : "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:border-rose-500/20 dark:text-rose-400"
            }`}
            title={
              isBackendOnline
                ? "Backend service is online"
                : "Cannot reach backend service"
            }
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isBackendOnline
                  ? "bg-emerald-600 dark:bg-emerald-400"
                  : "bg-rose-600 dark:bg-rose-400"
              }`}
            />
            <span className="hidden md:inline">
              {isBackendOnline ? "Online" : "Offline"}
            </span>
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            className="flex h-8 w-8 items-center justify-center rounded-md border border-zinc-200 bg-zinc-100 text-zinc-700 transition-colors hover:border-zinc-300 hover:bg-zinc-200 hover:text-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-white"
            aria-label={
              theme === "dark" ? "Switch to light theme" : "Switch to dark theme"
            }
            title={
              theme === "dark" ? "Switch to light theme" : "Switch to dark theme"
            }
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
};

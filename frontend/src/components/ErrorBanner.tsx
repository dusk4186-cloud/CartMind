"use client";

import React from "react";
import { AlertCircle, AlertTriangle, Info, X } from "lucide-react";

export interface ErrorBannerProps {
  message: string;
  type?: "error" | "warning" | "info";
  title?: string;
  onDismiss?: () => void;
  onRetry?: () => void;
}

export function ErrorBanner({
  message,
  type = "error",
  title,
  onDismiss,
  onRetry,
}: ErrorBannerProps) {
  if (!message) return null;

  const styles = {
    error: {
      bg: "bg-rose-50 border-rose-200 text-rose-900 dark:bg-rose-950/40 dark:border-rose-800/60 dark:text-rose-200",
      icon: (
        <AlertCircle
          className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0"
          aria-hidden="true"
        />
      ),
      btn: "text-rose-600 hover:text-rose-900 focus-visible:ring-rose-500 dark:text-rose-400 dark:hover:text-rose-200 dark:focus-visible:ring-rose-400",
    },
    warning: {
      bg: "bg-amber-50 border-amber-200 text-amber-900 dark:bg-amber-950/40 dark:border-amber-800/60 dark:text-amber-200",
      icon: (
        <AlertTriangle
          className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0"
          aria-hidden="true"
        />
      ),
      btn: "text-amber-700 hover:text-amber-950 focus-visible:ring-amber-500 dark:text-amber-400 dark:hover:text-amber-200 dark:focus-visible:ring-amber-400",
    },
    info: {
      bg: "bg-indigo-50 border-indigo-200 text-indigo-900 dark:bg-indigo-950/40 dark:border-indigo-800/60 dark:text-indigo-200",
      icon: (
        <Info
          className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0"
          aria-hidden="true"
        />
      ),
      btn: "text-indigo-600 hover:text-indigo-900 focus-visible:ring-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-200 dark:focus-visible:ring-indigo-400",
    },
  }[type];

  return (
    <div
      role="alert"
      className={`error-banner flex items-center justify-between p-3.5 rounded-xl border text-sm animate-in fade-in duration-200 ${styles.bg}`}
    >
      <div className="flex items-start gap-3">
        {styles.icon}
        <div className="flex flex-col">
          {title && (
            <span className="font-semibold text-xs uppercase tracking-wider mb-0.5">
              {title}
            </span>
          )}
          <span className="leading-snug">{message}</span>
        </div>
      </div>
      <div className="flex items-center gap-2 shrink-0 ml-3">
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="rounded-md border border-current/25 px-2.5 py-1 text-xs font-medium transition-colors hover:bg-black/5 dark:hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2"
          >
            Retry
          </button>
        )}
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            className={`p-1 rounded transition-colors focus-visible:outline-none focus-visible:ring-2 ${styles.btn}`}
            aria-label="Dismiss banner"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}

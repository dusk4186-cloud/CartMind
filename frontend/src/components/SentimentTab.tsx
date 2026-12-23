"use client";

import React, { useState } from "react";
import {
  Activity,
  Sparkles,
  Lightbulb,
  CheckCircle2,
  AlertTriangle,
  Copy,
  Check,
  RefreshCw,
  Layers,
  Zap,
} from "lucide-react";
import {
  SentimentAnalysisResult,
  BatchAnalysisResult,
  BatchItemResult,
} from "../lib/types";
import { analyzeFeedback, analyzeFeedbackBatch } from "../lib/api";
import { ErrorBanner } from "./ErrorBanner";

const PRESET_SCENARIOS = [
  {
    label: "Positive Statement — Hiking Shoes",
    text: "Great shoes, if you love trekking",
  },
  {
    label: "Sarcastic Complaint — Stiff Leather Belt",
    text: "This belt is so good, feeling like ants biting my waist",
  },
  {
    label: "Damaged Delivery — Leather Jacket",
    text: "The jacket arrived damaged, please replace it.",
  },
  {
    label: "Order Delay Inquiry — Logistics",
    text: "My order was delayed by two weeks, what happened?",
  },
  {
    label: "Defect Complaint — Stitching Problem",
    text: "The stitching on this wallet came undone after just two days.",
  },
];

export const SentimentTab: React.FC = () => {
  // Input mode: preset vs custom
  const [inputMode, setInputMode] = useState<"preset" | "custom">("preset");
  const [selectedPresetIndex, setSelectedPresetIndex] = useState<number>(0);
  const [customText, setCustomText] = useState<string>("");

  // Single analysis state
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [singleResult, setSingleResult] =
    useState<SentimentAnalysisResult | null>(null);
  const [copiedReply, setCopiedReply] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Batch analysis state
  const [isBatchRunning, setIsBatchRunning] = useState<boolean>(false);
  const [batchResult, setBatchResult] = useState<BatchAnalysisResult | null>(
    null
  );
  const [showBatchSection, setShowBatchSection] = useState<boolean>(false);

  // Run single analysis
  const handleAnalyze = async () => {
    const textToAnalyze =
      inputMode === "preset"
        ? PRESET_SCENARIOS[selectedPresetIndex].text
        : customText.trim();

    if (!textToAnalyze) {
      setErrorMessage("Please enter a customer review to analyze.");
      return;
    }

    setErrorMessage(null);
    setIsAnalyzing(true);

    try {
      const result = await analyzeFeedback(textToAnalyze);
      setSingleResult(result);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to analyze review";
      setErrorMessage(message);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Run batch analysis
  const handleRunBatch = async () => {
    setShowBatchSection(true);
    setIsBatchRunning(true);
    setErrorMessage(null);

    const reviews = [
      "Absolutely love this brand! The wallet I bought is stylish and durable.",
      "The leather jacket fits perfectly and feels premium.",
      "The jacket arrived damaged, please replace it.",
      "My order was delayed by two weeks, what happened?",
    ];

    try {
      const data = await analyzeFeedbackBatch(reviews);
      setBatchResult(data);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to run batch analysis";
      setErrorMessage(message);
    } finally {
      setIsBatchRunning(false);
    }
  };

  const copyResponse = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedReply(true);
    setTimeout(() => setCopiedReply(false), 2000);
  };

  const renderSentimentBadge = (sentiment: string) => {
    const s = sentiment?.toLowerCase() || "";
    if (s.includes("pos")) {
      return (
        <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-xs font-medium text-emerald-700 dark:border-emerald-500/20 dark:text-emerald-400">
          <CheckCircle2 className="h-3 w-3" />
          <span>Positive</span>
        </span>
      );
    }
    if (s.includes("neg")) {
      return (
        <span className="inline-flex items-center gap-1 rounded-md border border-rose-500/30 bg-rose-500/10 px-2 py-0.5 text-xs font-medium text-rose-700 dark:border-rose-500/20 dark:text-rose-400">
          <AlertTriangle className="h-3 w-3" />
          <span>Negative</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-md border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-xs font-medium text-amber-700 dark:border-amber-500/20 dark:text-amber-400">
        <span>Neutral</span>
      </span>
    );
  };

  const renderPriorityBadge = (priority: string) => {
    const p = priority?.toUpperCase() || "NONE";
    if (p === "HIGH" || p === "URGENT") {
      return (
        <span className="rounded-md border border-rose-500/30 bg-rose-500/10 px-2 py-0.5 text-[10px] font-medium text-rose-700 dark:border-rose-500/20 dark:text-rose-300">
          HIGH PRIORITY
        </span>
      );
    }
    if (p === "MEDIUM") {
      return (
        <span className="rounded-md border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] font-medium text-amber-700 dark:border-amber-500/20 dark:text-amber-300">
          MEDIUM PRIORITY
        </span>
      );
    }
    return (
      <span className="rounded-md border border-zinc-300 bg-zinc-100 px-2 py-0.5 text-[10px] font-medium text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800/80 dark:text-zinc-300">
        STANDARD
      </span>
    );
  };

  return (
    <div className="flex-1 overflow-y-auto bg-zinc-50 p-4 sm:p-6 lg:p-8 dark:bg-[#09090b] transition-colors">
      <div className="mx-auto max-w-4xl space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-2 border-b border-zinc-200 pb-5 dark:border-[#27272a] sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-zinc-700 dark:text-zinc-300" />
              <h1 className="text-xl font-semibold tracking-tight text-zinc-950 dark:text-white">
                Customer Feedback Triage
              </h1>
            </div>
            <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-300">
              Automated 3-task pipeline: Sentiment Analysis, Auto-Reply Generation, and Ticket Routing.
            </p>
          </div>

          <button
            type="button"
            onClick={handleRunBatch}
            disabled={isBatchRunning}
            className="inline-flex items-center gap-2 rounded-lg border border-zinc-300 bg-white px-3.5 py-1.5 text-xs font-medium text-zinc-800 shadow-sm transition-all hover:bg-zinc-100 hover:text-zinc-950 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800 dark:hover:text-white"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isBatchRunning ? "animate-spin" : ""}`}
            />
            <span>{isBatchRunning ? "Running Batch..." : "Batch Evaluation"}</span>
          </button>
        </div>

        {errorMessage && (
          <ErrorBanner
            type="error"
            title="Analysis Error"
            message={errorMessage}
            onDismiss={() => setErrorMessage(null)}
          />
        )}

        {/* Input Card */}
        <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-[#121215] sm:p-6">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-xs font-medium tracking-wider text-zinc-600 uppercase dark:text-zinc-300">
              Select Input Source
            </span>

            {/* Input Mode Selector */}
            <div className="inline-flex rounded-lg border border-zinc-200 bg-zinc-100 p-1 dark:border-zinc-800 dark:bg-[#09090b]">
              <button
                type="button"
                onClick={() => setInputMode("preset")}
                className={`rounded-md px-3 py-1 text-xs font-medium transition-all ${
                  inputMode === "preset"
                    ? "bg-white text-zinc-950 shadow-sm dark:bg-zinc-800 dark:text-white"
                    : "text-zinc-600 hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white"
                }`}
              >
                Preset Scenario
              </button>
              <button
                type="button"
                onClick={() => setInputMode("custom")}
                className={`rounded-md px-3 py-1 text-xs font-medium transition-all ${
                  inputMode === "custom"
                    ? "bg-white text-zinc-950 shadow-sm dark:bg-zinc-800 dark:text-white"
                    : "text-zinc-600 hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white"
                }`}
              >
                Custom Review
              </button>
            </div>
          </div>

          {/* Conditional Input UI */}
          {inputMode === "preset" ? (
            <div className="space-y-3">
              <label className="text-xs font-medium text-zinc-700 dark:text-zinc-200">
                Choose a pre-configured scenario:
              </label>
              <select
                value={selectedPresetIndex}
                onChange={(e) => setSelectedPresetIndex(Number(e.target.value))}
                className="w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3.5 py-2.5 text-xs text-zinc-900 transition-colors focus:border-zinc-500 focus:outline-none dark:border-zinc-800 dark:bg-[#09090b] dark:text-zinc-100"
              >
                {PRESET_SCENARIOS.map((preset, index) => (
                  <option key={index} value={index}>
                    {preset.label} — &ldquo;{preset.text}&rdquo;
                  </option>
                ))}
              </select>
              <p className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs italic text-zinc-700 dark:border-zinc-800/80 dark:bg-[#16161a] dark:text-zinc-200">
                &ldquo;{PRESET_SCENARIOS[selectedPresetIndex].text}&rdquo;
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <label className="text-xs font-medium text-zinc-700 dark:text-zinc-200">
                Type customer review or feedback:
              </label>
              <textarea
                rows={3}
                value={customText}
                onChange={(e) => setCustomText(e.target.value)}
                placeholder="Enter raw customer review text..."
                className="w-full rounded-lg border border-zinc-300 bg-zinc-50 p-3 text-xs text-zinc-900 placeholder-zinc-500 transition-colors focus:border-zinc-500 focus:outline-none dark:border-zinc-800 dark:bg-[#09090b] dark:text-zinc-100 dark:placeholder-zinc-400"
              />
            </div>
          )}

          {/* Submit Button */}
          <div className="mt-5 flex justify-end">
            <button
              type="button"
              onClick={handleAnalyze}
              disabled={isAnalyzing}
              className="flex items-center gap-2 rounded-lg bg-zinc-900 px-4 py-2 text-xs font-semibold text-white shadow-sm transition-all hover:bg-zinc-800 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
            >
              {isAnalyzing ? (
                <>
                  <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                  <span>Analyzing Pipeline...</span>
                </>
              ) : (
                <>
                  <Zap className="h-3.5 w-3.5" />
                  <span>Analyze Review</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Single Analysis Results Display */}
        {singleResult && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-zinc-700 dark:text-zinc-300" />
              <h2 className="text-sm font-semibold text-zinc-950 dark:text-white">
                Analysis & Routing Results
              </h2>
            </div>

            {/* 3 Result Cards Grid */}
            <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
              {/* Card 1: Sentiment & Category */}
              <div className="flex flex-col justify-between rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-[#121215]">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-semibold tracking-wider text-zinc-600 uppercase dark:text-zinc-300">
                      Sentiment & Category
                    </span>
                    {renderSentimentBadge(singleResult.sentiment.sentiment)}
                  </div>

                  <div className="mt-3.5 space-y-2.5">
                    <div>
                      <span className="text-[10px] tracking-wider text-zinc-600 uppercase dark:text-zinc-400">
                        Intent
                      </span>
                      <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                        {singleResult.sentiment.categorization || "N/A"}
                      </p>
                    </div>

                    <div>
                      <span className="text-[10px] tracking-wider text-zinc-600 uppercase dark:text-zinc-400">
                        Feedback Area
                      </span>
                      <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                        {singleResult.sentiment.feedback_area || "General"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Card 2: Suggested Response */}
              <div className="flex flex-col justify-between rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-[#121215]">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-semibold tracking-wider text-zinc-600 uppercase dark:text-zinc-300">
                      Generated Auto-Reply
                    </span>
                    <button
                      type="button"
                      onClick={() => copyResponse(singleResult.suggested_response)}
                      className="flex items-center gap-1 rounded border border-zinc-300 bg-zinc-50 px-2 py-0.5 text-[10px] text-zinc-700 hover:text-zinc-950 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:text-white"
                      title="Copy response"
                    >
                      {copiedReply ? (
                        <>
                          <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                          <span className="text-emerald-700 dark:text-emerald-400">
                            Copied
                          </span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="mt-3 rounded-lg border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-800/80 dark:bg-[#09090b]">
                    <p className="text-xs leading-relaxed text-zinc-700 italic dark:text-zinc-200">
                      &ldquo;{singleResult.suggested_response}&rdquo;
                    </p>
                  </div>
                </div>
              </div>

              {/* Card 3: Support Action & Routing */}
              <div className="flex flex-col justify-between rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-[#121215]">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-semibold tracking-wider text-zinc-600 uppercase dark:text-zinc-300">
                      Support Action & Routing
                    </span>
                    {renderPriorityBadge(singleResult.routing.priority)}
                  </div>

                  <div className="mt-3.5 space-y-2.5">
                    <div>
                      <span className="text-[10px] tracking-wider text-zinc-600 uppercase dark:text-zinc-400">
                        Routing Target
                      </span>
                      <div className="mt-1">
                        <span className="inline-block rounded border border-zinc-300 bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-900 dark:border-zinc-700 dark:bg-zinc-800/80 dark:text-zinc-100">
                          {singleResult.routing.routing_target || "N/A"}
                        </span>
                      </div>
                    </div>

                    <div>
                      <span className="text-[10px] tracking-wider text-zinc-600 uppercase dark:text-zinc-400">
                        Action
                      </span>
                      <p className="text-xs font-medium text-zinc-800 dark:text-zinc-200">
                        {singleResult.routing.routing_action || "Standard resolution"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Diagnostic Commentary Box */}
            {singleResult.sentiment.commentary && (
              <div className="flex items-start gap-2.5 rounded-lg border border-zinc-200 bg-white p-3.5 text-xs text-zinc-700 dark:border-zinc-700/80 dark:bg-zinc-900/60 dark:text-zinc-200">
                <Lightbulb className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                <div>
                  <span className="font-semibold text-zinc-900 dark:text-white">
                    Diagnostic Commentary:{" "}
                  </span>
                  <span>{singleResult.sentiment.commentary}</span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Batch Evaluation Results Section */}
        {showBatchSection && (
          <div className="space-y-4 pt-4">
            <div className="flex items-center justify-between border-t border-zinc-200 pt-4 dark:border-[#27272a]">
              <div className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-zinc-700 dark:text-zinc-300" />
                <h2 className="text-sm font-semibold text-zinc-950 dark:text-white">
                  Batch Evaluation Results
                </h2>
              </div>
              {batchResult && (
                <span className="text-xs text-zinc-600 dark:text-zinc-300">
                  Processed {batchResult.total_processed} items in{" "}
                  {batchResult.processing_time_ms}ms
                </span>
              )}
            </div>

            {isBatchRunning ? (
              <div className="flex flex-col items-center justify-center rounded-xl border border-zinc-200 bg-white p-10 text-center dark:border-zinc-800 dark:bg-[#121215]">
                <RefreshCw className="h-6 w-6 animate-spin text-zinc-700 dark:text-zinc-300" />
                <p className="mt-2 text-xs font-semibold text-zinc-900 dark:text-white">
                  Running Concurrent LangGraph Triage Pipeline...
                </p>
              </div>
            ) : batchResult ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {batchResult.results.map((item: BatchItemResult, idx: number) => (
                  <div
                    key={idx}
                    className="flex flex-col justify-between rounded-xl border border-zinc-200 bg-white p-4 text-xs transition-all hover:border-zinc-300 dark:border-zinc-800 dark:bg-[#121215] dark:hover:border-zinc-700"
                  >
                    <div>
                      <div className="flex items-center justify-between pb-2 border-b border-zinc-200 dark:border-zinc-800">
                        <span className="text-[10px] font-semibold text-zinc-600 uppercase tracking-wider dark:text-zinc-300">
                          Review {String(idx + 1).padStart(2, "0")}
                        </span>
                        {renderSentimentBadge(item.task1.sentiment.value)}
                      </div>

                      <p className="mt-2.5 font-medium text-zinc-900 dark:text-zinc-100">
                        &ldquo;{item.review}&rdquo;
                      </p>

                      <div className="mt-2.5 flex items-center gap-2 text-[10px]">
                        <span className="rounded bg-zinc-100 px-2 py-0.5 text-zinc-800 dark:bg-[#09090b] dark:text-zinc-200">
                          {item.task1.categorization.value}
                        </span>
                        <span className="rounded bg-zinc-100 px-2 py-0.5 text-zinc-700 dark:bg-[#09090b] dark:text-zinc-300">
                          {item.task1.feedback_area.value}
                        </span>
                      </div>

                      <div className="mt-2.5 rounded-lg border border-zinc-200 bg-zinc-50 p-2.5 dark:border-zinc-800/80 dark:bg-[#09090b]">
                        <span className="text-[10px] font-semibold text-zinc-600 uppercase dark:text-zinc-300">
                          Suggested Response:
                        </span>
                        <p className="mt-1 text-[11px] text-zinc-700 italic dark:text-zinc-200">
                          &ldquo;{item.task2.auto_reply_message}&rdquo;
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-zinc-200 pt-2 text-[10px] dark:border-zinc-800">
                      <span className="text-zinc-600 dark:text-zinc-400">
                        Routing:
                      </span>
                      <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                        {item.task3.routing_action}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
};

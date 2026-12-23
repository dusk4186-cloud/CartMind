"use client";

import React, { useState, useEffect, useCallback } from "react";
import { ExternalLink } from "lucide-react";
import { Header } from "../components/Header";
import { Sidebar } from "../components/Sidebar";
import { ChatArea } from "../components/ChatArea";
import { SentimentTab } from "../components/SentimentTab";
import { ErrorBanner } from "../components/ErrorBanner";
import { Product, ChatMessage } from "../lib/types";
import {
  CONFIGURED_BACKEND_URL,
  checkHealth,
  getProducts,
  sendChatMessage,
} from "../lib/api";

export default function Home() {
  const [activeTab, setActiveTab] = useState<"assistant" | "feedback">("assistant");
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState<boolean>(true);
  const [isBackendOnline, setIsBackendOnline] = useState<boolean>(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState<boolean>(false);
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [theme, setTheme] = useState<"dark" | "light">("dark");

  // Chat state
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isChatLoading, setIsChatLoading] = useState<boolean>(false);
  const [initialPrompt, setInitialPrompt] = useState<string | undefined>(undefined);

  // Hydrate theme from localStorage on mount
  useEffect(() => {
    const saved = window.localStorage.getItem("cartmind-theme");
    const initialTheme: "dark" | "light" = saved === "light" ? "light" : "dark";
    setTheme(initialTheme);
    document.documentElement.classList.toggle("dark", initialTheme === "dark");
  }, []);

  const handleToggleTheme = () => {
    const next: "dark" | "light" = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.classList.toggle("dark", next === "dark");
    window.localStorage.setItem("cartmind-theme", next);
  };

  // Check health and fetch products on mount
  const initialize = useCallback(async () => {
    setIsLoadingProducts(true);
    try {
      const isOnline = await checkHealth();
      setIsBackendOnline(isOnline);

      if (isOnline) {
        const prodData = await getProducts();
        setProducts(prodData.products || []);
        setGeneralError(null);
      } else {
        setGeneralError(
          `FastAPI backend at ${CONFIGURED_BACKEND_URL} is waking up from Render sleep (can take up to ~60s). Retrying automatically...`
        );
      }
    } catch {
      setIsBackendOnline(false);
      setGeneralError(
        "Could not connect to FastAPI server. Please check your network or server status."
      );
    } finally {
      setIsLoadingProducts(false);
    }
  }, []);

  useEffect(() => {
    initialize();
  }, [initialize]);

  // Auto-retry while Render free-tier backend wakes up from sleep (~50-60s)
  useEffect(() => {
    if (isBackendOnline) return;
    let attempts = 0;
    const maxAttempts = 14;
    const timer = setInterval(() => {
      attempts += 1;
      if (attempts > maxAttempts) {
        clearInterval(timer);
        return;
      }
      initialize();
    }, 5000);
    return () => clearInterval(timer);
  }, [isBackendOnline, initialize]);

  // Handle chat message submit
  const handleSendMessage = async (userPrompt: string) => {
    if (!userPrompt.trim()) return;

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: userPrompt,
      timestamp: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    // Append user message immediately
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setIsChatLoading(true);
    setGeneralError(null);

    // Prepare previous history for the API (excluding the current prompt)
    const historyPayload = messages.map((m) => ({
      role: m.role,
      content: m.content,
    }));

    try {
      const response = await sendChatMessage(userPrompt, historyPayload);

      const assistantMessage: ChatMessage = {
        id: `assistant-${Date.now()}`,
        role: "assistant",
        content: response.reply,
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
        blockedBySecurity: response.blocked_by_security,
      };

      setMessages([...updatedMessages, assistantMessage]);
    } catch (err: unknown) {
      const errMsg =
        err instanceof Error
          ? err.message
          : "Failed to communicate with shopping agent.";

      const fallbackAssistantMessage: ChatMessage = {
        id: `assistant-err-${Date.now()}`,
        role: "assistant",
        content: `⚠️ **Error communicating with CartMind backend:**\n\n${errMsg}\n\nPlease verify that the FastAPI backend is online.`,
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };

      setMessages([...updatedMessages, fallbackAssistantMessage]);
    } finally {
      setIsChatLoading(false);
    }
  };

  // Clear chat
  const handleClearChat = () => {
    setMessages([]);
  };

  // Handle clicking "Ask about this" from product sidebar
  const handleSelectProductQuery = (query: string) => {
    if (activeTab !== "assistant") {
      setActiveTab("assistant");
    }
    setInitialPrompt(query);
    setIsMobileSidebarOpen(false);
  };

  return (
    <div className="flex h-[100dvh] w-screen flex-col overflow-hidden bg-zinc-50 text-zinc-950 dark:bg-[#09090b] dark:text-[#fafafa] transition-colors">
      {/* Top Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isBackendOnline={isBackendOnline}
        theme={theme}
        onToggleTheme={handleToggleTheme}
      />

      {/* General Error Banner */}
      {generalError && (
        <div className="px-4 py-2 sm:px-6">
          <ErrorBanner
            type="warning"
            title="Connection Notice"
            message={generalError}
            onRetry={initialize}
            onDismiss={() => setGeneralError(null)}
          />
        </div>
      )}

      {/* Main Content Area */}
      <div className="relative flex flex-1 min-h-0 overflow-hidden">
        {activeTab === "assistant" ? (
          <>
            {/* Left Sidebar (Catalogue) */}
            <Sidebar
              products={products}
              isLoading={isLoadingProducts}
              onSelectProductQuery={handleSelectProductQuery}
              isOpenMobile={isMobileSidebarOpen}
              onCloseMobile={() => setIsMobileSidebarOpen(false)}
            />

            {/* Right Chat Area */}
            <ChatArea
              messages={messages}
              isLoading={isChatLoading}
              onSendMessage={handleSendMessage}
              onClearChat={handleClearChat}
              onOpenMobileSidebar={() => setIsMobileSidebarOpen(true)}
              initialPrompt={initialPrompt}
              onClearInitialPrompt={() => setInitialPrompt(undefined)}
            />
          </>
        ) : (
          /* Customer Feedback Triage Tab */
          <SentimentTab />
        )}
      </div>

      {/* Footer */}
      <footer className="shrink-0 border-t border-zinc-200 bg-white px-4 py-2 dark:border-[#27272a] dark:bg-[#09090b] transition-colors">
        <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-2 text-xs text-zinc-600 dark:text-zinc-300">
          <span>Prototype: sample data, not real prices</span>
          <a
            href="https://cartmind-ldonwp6c2dyc9unjjfedck.streamlit.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-medium text-zinc-700 transition-colors hover:text-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 rounded dark:text-zinc-300 dark:hover:text-white"
            title="Open Streamlit Live Deployment"
          >
            <span>Streamlit Cloud</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </footer>
    </div>
  );
}

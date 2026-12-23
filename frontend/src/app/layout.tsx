import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "CartMind — Agentic AI Shopping & Customer Experience",
  description:
    "Agentic AI shopping assistant with LangChain ReAct loops, LangGraph sentiment triage on Groq, and product comparisons.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} h-full dark`} suppressHydrationWarning>
      <body className="min-h-full bg-[var(--color-bg-primary)] text-[var(--color-text-primary)] font-sans antialiased flex flex-col">
        {children}
        <SpeedInsights />
      </body>
    </html>
  );
}

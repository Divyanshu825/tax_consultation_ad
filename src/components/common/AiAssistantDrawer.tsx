"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  Bot,
  ExternalLink,
  RefreshCw,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import { useUiStore } from "@/stores/ui-store";
import type { ChatMessage } from "@/types/database";

export function AiAssistantDrawer() {
  const open = useUiStore((s) => s.assistantOpen);
  const setOpen = useUiStore((s) => s.setAssistantOpen);
  const language = useUiStore((s) => s.language);
  const setLanguage = useUiStore((s) => s.setLanguage);

  const [configured, setConfigured] = useState<boolean | null>(null);
  const [provider, setProvider] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const localMsgCounter = useRef(0);

  useEffect(() => {
    if (!open) return;
    fetch("/api/public/ai")
      .then((r) => r.json())
      .then(
        (d: {
          configured?: boolean;
          provider?: string | null;
          conversations?: Array<{ id: string; messages: ChatMessage[] }>;
        }) => {
          setConfigured(Boolean(d.configured));
          setProvider(d.provider ?? null);
          if (d.conversations && d.conversations.length > 0 && messages.length === 0) {
            setConversationId(d.conversations[0].id);
            setMessages(d.conversations[0].messages);
          }
        }
      )
      .catch(() => setConfigured(false));
  }, [open, messages.length]);

  const sendPrompt = async (promptText: string) => {
    const clean = promptText.trim();
    if (!clean || loading) return;

    setErrorMsg(null);
    const msgNum = ++localMsgCounter.current;
    const userMsg: ChatMessage = {
      id: `local-u-${msgNum}`,
      role: "user",
      content: clean,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/public/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: clean,
          language,
          conversationId: conversationId || undefined,
        }),
      });
      const data = (await res.json()) as {
        configured?: boolean;
        answer?: string;
        citations?: Array<{ title: string; href: string }>;
        conversationId?: string | null;
        error?: string;
      };

      if (data.configured === false) {
        setConfigured(false);
        setErrorMsg(data.error || "AI credentials are not configured.");
        return;
      }

      if (!res.ok || !data.answer) {
        setErrorMsg(data.error || "Could not get AI response. Please retry.");
        return;
      }

      if (data.conversationId) setConversationId(data.conversationId);
      setMessages((prev) => [
        ...prev,
        {
          id: `local-a-${msgNum}`,
          role: "assistant",
          content: data.answer!,
          citations: data.citations,
          createdAt: new Date().toISOString(),
        },
      ]);
    } catch {
      setErrorMsg("Network error reaching AI Tax Assistant. Please retry.");
    } finally {
      setLoading(false);
    }
  };

  const quickPrompts =
    language === "hi"
      ? [
          "नई और पुरानी कर व्यवस्था में क्या अंतर है?",
          "GST में Input Tax Credit (ITC) के नियम समझाएं",
          "Section 80C और 80D की छूट सीमा क्या है?",
        ]
      : [
          "Compare Old vs New Tax Regime for FY 2025-26",
          "Explain GST Input Tax Credit (ITC) eligibility rules",
          "What is Section 194J TDS threshold & rate?",
        ];

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 bg-navy/55 backdrop-blur-xs"
          />

          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-border bg-surface shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                  <Sparkles className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="font-heading text-sm font-bold text-foreground">
                    TaxPeCharcha AI Assistant
                  </h2>
                  <p className="text-[11px] text-muted-foreground">
                    {provider
                      ? `Powered by ${provider.toUpperCase()} • Educational Guide`
                      : "Income Tax & GST Knowledge Assistant"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setLanguage(language === "en" ? "hi" : "en")}
                  className="rounded-lg border border-border bg-background px-2.5 py-1 text-xs font-semibold text-foreground hover:border-primary"
                >
                  {language === "en" ? "EN → हिंदी" : "हिंदी → EN"}
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close AI Assistant"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted-foreground hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Educational Notice */}
            <div className="border-b border-border bg-blue-soft/60 px-5 py-2.5 text-[11px] leading-relaxed text-foreground">
              Educational tax information only — not formal tax advice or return
              filing. Verify official CBDT/CBIC portals before filing.
            </div>

            {/* Body */}
            <div className="flex-1 space-y-4 overflow-y-auto p-5">
              {configured === false ? (
                <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-5 text-sm">
                  <div className="flex items-center gap-2 font-semibold text-foreground">
                    <AlertCircle className="h-4 w-4 text-amber-600" />
                    <span>AI Provider Setup Required</span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                    No AI API key is configured on the server. To activate live
                    server-side answers, add <code className="font-mono">GEMINI_API_KEY</code> or{" "}
                    <code className="font-mono">OPENAI_API_KEY</code> to{" "}
                    <code className="font-mono">.env.local</code>. TaxPeCharcha
                    never simulates fake AI answers.
                  </p>
                  <Link
                    href="/calculators"
                    onClick={() => setOpen(false)}
                    className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                  >
                    Use Interactive Tax Calculators instead →
                  </Link>
                </div>
              ) : messages.length === 0 ? (
                <div className="space-y-4 py-4">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    <Bot className="h-4 w-4 text-primary" />
                    <span>Ask in English or हिंदी</span>
                  </div>
                  <div className="space-y-2">
                    {quickPrompts.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => sendPrompt(q)}
                        className="block w-full rounded-xl border border-border bg-background p-3 text-left text-xs font-medium text-foreground transition-colors hover:border-primary hover:text-primary"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                messages.map((m) => (
                  <div
                    key={m.id}
                    className={`flex flex-col ${
                      m.role === "user" ? "items-end" : "items-start"
                    }`}
                  >
                    <div
                      className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                        m.role === "user"
                          ? "bg-primary text-primary-foreground"
                          : "border border-border bg-background text-foreground"
                      }`}
                    >
                      {m.content}
                    </div>
                    {m.citations && m.citations.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {m.citations.map((c) => (
                          <Link
                            key={c.href}
                            href={c.href}
                            onClick={() => setOpen(false)}
                            className="inline-flex items-center gap-1 rounded-md border border-border bg-background px-2 py-1 text-[11px] text-primary hover:border-primary"
                          >
                            {c.title}
                            <ExternalLink className="h-3 w-3" />
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                ))
              )}

              {loading && (
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <RefreshCw className="h-3.5 w-3.5 animate-spin text-primary" />
                  <span>Analyzing tax provisions...</span>
                </div>
              )}

              {errorMsg && configured !== false && (
                <div className="flex items-center justify-between gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-600 dark:text-red-400">
                  <span>{errorMsg}</span>
                  <button
                    type="button"
                    onClick={() => {
                      const lastUser = [...messages].reverse().find((m) => m.role === "user");
                      if (lastUser) sendPrompt(lastUser.content);
                    }}
                    className="shrink-0 font-semibold underline"
                  >
                    Retry
                  </button>
                </div>
              )}
            </div>

            {/* Composer */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendPrompt(input);
              }}
              className="border-t border-border p-4"
            >
              <div className="flex gap-2">
                <input
                  type="text"
                  value={input}
                  disabled={configured === false || loading}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={
                    language === "hi"
                      ? "आयकर या जीएसटी के बारे में पूछें..."
                      : "Ask an Income Tax or GST question..."
                  }
                  className="h-10 flex-1 rounded-xl border border-border bg-background px-3.5 text-sm text-foreground focus:border-primary focus:outline-none disabled:opacity-50"
                />
                <button
                  type="submit"
                  disabled={configured === false || loading || !input.trim()}
                  aria-label="Send message"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground transition-colors hover:bg-primary-hover disabled:opacity-50"
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>
            </form>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}

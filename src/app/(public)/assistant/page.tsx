"use client";

import { Bot, Sparkles } from "lucide-react";
import { useUiStore } from "@/stores/ui-store";

export default function AssistantPage() {
  const setAssistantOpen = useUiStore((s) => s.setAssistantOpen);

  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center sm:p-12">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--brand-royal)]/10 text-[var(--brand-royal)]">
          <Bot className="h-7 w-7" />
        </div>
        <h1 className="mt-5 font-heading text-3xl font-extrabold text-[var(--text-primary)]">
          TaxPeCharcha AI Tax Assistant
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[var(--text-secondary)]">
          Ask Indian Income Tax, GST, and TDS procedural questions in English or
          Hindi, summarize relevant TaxPeCharcha articles, and see verifiable
          portal guidance.
        </p>
        <button
          type="button"
          onClick={() => setAssistantOpen(true)}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[var(--brand-royal)] px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          <Sparkles className="h-4 w-4" />
          Open AI Assistant Drawer
        </button>
      </div>
    </div>
  );
}

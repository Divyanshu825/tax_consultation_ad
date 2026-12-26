"use client";

import React from "react";
import { ArrowUpRight, Bot, ShieldCheck, Sparkles } from "lucide-react";
import { useUiStore } from "@/stores/ui-store";

export function AiPromoBanner({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  const setAssistantOpen = useUiStore((s) => s.setAssistantOpen);
  const setLanguage = useUiStore((s) => s.setLanguage);

  return (
    <div className="overflow-hidden rounded-md border border-border-strong bg-navy text-[#F7F6F2]">
      <div className="grid lg:grid-cols-12">
        {/* Left Intelligence Statement */}
        <div className="flex flex-col justify-between p-8 sm:p-12 lg:col-span-6 lg:border-r lg:border-white/10">
          <div>
            <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.14em] text-emerald">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Bilingual Intelligence · English &amp; हिंदी</span>
            </div>

            <h2 className="mt-5 font-editorial text-3xl font-medium leading-[1.14] tracking-tight text-white sm:text-4xl">
              {title}
            </h2>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-slate-300">
              {subtitle}
            </p>
          </div>

          <div className="mt-8 space-y-5">
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  setLanguage("en");
                  setAssistantOpen(true);
                }}
                className="inline-flex h-11 items-center gap-2 rounded-md bg-primary px-5 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-primary-hover"
              >
                Launch Tax AI (EN)
                <ArrowUpRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setLanguage("hi");
                  setAssistantOpen(true);
                }}
                className="inline-flex h-11 items-center gap-2 rounded-md border border-white/20 bg-white/5 px-5 text-xs font-semibold text-white transition-colors hover:border-emerald hover:text-emerald"
              >
                हिंदी में पूछें
              </button>
            </div>

            <div className="flex items-center gap-2 border-t border-white/10 pt-4 font-mono text-[10px] uppercase tracking-wider text-slate-400">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald" />
              <span>
                Server-side verified inference · Distinguishes education from
                legal filing advice
              </span>
            </div>
          </div>
        </div>

        {/* Right Realistic Terminal / Briefing Chat Preview */}
        <div className="bg-navy-deep/80 p-6 sm:p-10 lg:col-span-6">
          <div className="rounded-md border border-white/12 bg-[#060B16] p-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3 font-mono text-[10px] uppercase tracking-wider text-slate-400">
              <span className="flex items-center gap-2 text-emerald">
                <Bot className="h-3.5 w-3.5" />
                TAXPECHARCHA INTELLIGENCE DESK
              </span>
              <span>FY 2025–26 CONTEXT</span>
            </div>

            {/* Simulated Realistic Preview Prompt & Structured Output */}
            <div className="mt-4 space-y-4 text-xs">
              <div className="ml-auto max-w-[85%] rounded-md border border-white/10 bg-white/8 px-3.5 py-2.5 text-slate-100">
                Compare Section 87A rebate limits under New vs Old Tax Regime for
                FY 2025-26.
              </div>

              <div className="space-y-2.5 rounded-md border border-emerald/25 bg-emerald/5 p-3.5 text-slate-200">
                <p className="leading-relaxed">
                  Under the <strong className="text-white">New Tax Regime (u/s 115BAC)</strong>{" "}
                  for FY 2025-26 (AY 2026-27), resident individuals with taxable
                  income up to <span className="font-mono text-emerald">₹12,00,000</span>{" "}
                  qualify for Section 87A rebate up to ₹60,000 (plus ₹75,000
                  standard deduction for salaried taxpayers). Under the{" "}
                  <strong className="text-white">Old Regime</strong>, the 87A
                  ceiling remains ₹5,00,000 (max ₹12,500).
                </p>
                <div className="flex flex-wrap gap-2 pt-1 font-mono text-[10px]">
                  <span className="rounded-xs border border-white/15 px-2 py-0.5 text-slate-300">
                    REF: SEC 87A / 115BAC
                  </span>
                  <span className="rounded-xs border border-white/15 px-2 py-0.5 text-emerald">
                    EDUCATIONAL BRIEF
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Clickable Prompt Triggers */}
            <div className="mt-5 border-t border-white/10 pt-4">
              <p className="mb-2.5 font-mono text-[10px] uppercase tracking-wider text-slate-400">
                Try a live query:
              </p>
              <div className="space-y-1.5">
                {[
                  "Compare Old vs New Tax Regime rebates for FY 2025-26",
                  "Explain GSTR-2B Input Tax Credit matching rules",
                  "Section 194J बनाम 194C TDS दरें समझाएं",
                ].map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => setAssistantOpen(true)}
                    className="flex w-full items-center justify-between gap-2 rounded-sm border border-white/10 px-3 py-2 text-left text-xs text-slate-300 transition-colors hover:border-emerald/50 hover:bg-white/5 hover:text-white"
                  >
                    <span className="truncate">{sample}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-emerald" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

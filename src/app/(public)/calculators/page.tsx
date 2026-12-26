import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { CALCULATOR_CARDS } from "@/config/site";
import { getPublicTaxRules } from "@/services/settings.service";

export const metadata: Metadata = {
  title: "Indian Tax & Financial Calculators",
  description:
    "Interactive Income Tax, GST, HRA, EMI, TDS, Capital Gains, and Advance Tax calculators backed by versioned FY rules.",
};

export default async function CalculatorsHubPage() {
  const rules = await getPublicTaxRules();
  const activeRule = rules[0];

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <header className="border-b-2 border-foreground pb-8">
        <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-primary">
          COMPUTATIONAL SUITE · INDIA TAXATION
        </span>
        <h1 className="mt-3 font-editorial text-4xl font-medium tracking-tight text-foreground sm:text-5xl">
          Precision Tax &amp; Compliance Calculators
        </h1>
        <div className="mt-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Real-time tax engines powered by versioned FY/AY rules in our
            compliance ledger. Compare regimes, compute reverse GST, and
            schedule quarterly advance tax.
          </p>
          {activeRule ? (
            <div className="inline-flex shrink-0 items-center gap-2 border border-border bg-surface px-3.5 py-2 font-mono text-[11px] text-muted-foreground">
              <ShieldCheck className="h-4 w-4 text-emerald" />
              <span>
                ACTIVE RULE: FY {activeRule.financialYear} (v
                {activeRule.version})
              </span>
            </div>
          ) : null}
        </div>
      </header>

      <div className="mt-10 divide-y divide-border border-t border-b border-border bg-surface">
        {CALCULATOR_CARDS.map((card, idx) => (
          <Link
            key={card.href}
            href={card.href}
            className="group grid gap-4 px-5 py-6 transition-colors hover:bg-background sm:grid-cols-12 sm:items-center sm:px-7"
          >
            <div className="flex items-center gap-5 sm:col-span-5">
              <span className="font-editorial text-2xl italic text-muted-foreground group-hover:text-primary">
                0{idx + 1}
              </span>
              <div>
                <span className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-emerald">
                  {card.badge}
                </span>
                <h2 className="mt-0.5 font-heading text-lg font-bold text-foreground group-hover:text-primary">
                  {card.title}
                </h2>
              </div>
            </div>

            <p className="text-xs leading-relaxed text-muted-foreground sm:col-span-5">
              {card.description}
            </p>

            <div className="flex items-center justify-end gap-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-foreground group-hover:text-primary sm:col-span-2">
              <span>Launch</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

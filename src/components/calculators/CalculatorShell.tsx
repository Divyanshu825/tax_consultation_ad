import Link from "next/link";
import { AlertTriangle, ArrowLeft } from "lucide-react";
import { CALCULATOR_CARDS } from "@/config/site";
import { cn } from "@/lib/utils/format";

interface CalculatorShellProps {
  title: string;
  subtitle: string;
  badge: string;
  currentSlug: string;
  formulaNote: string;
  children: React.ReactNode;
}

export function CalculatorShell({
  title,
  subtitle,
  badge,
  currentSlug,
  formulaNote,
  children,
}: CalculatorShellProps) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
        <Link
          href="/calculators"
          className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-muted-foreground hover:text-primary"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All Tax Calculators
        </Link>

        <div className="flex flex-wrap gap-1.5">
          {CALCULATOR_CARDS.map((item) => {
            const active = item.href.endsWith(currentSlug);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-sm px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider transition-colors",
                  active
                    ? "bg-navy text-white dark:bg-primary"
                    : "border border-border bg-surface text-muted-foreground hover:text-foreground"
                )}
              >
                {item.title.replace(" Calculator", "")}
              </Link>
            );
          })}
        </div>
      </div>

      <header className="mb-10 border-b-2 border-foreground pb-7">
        <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-primary">
          TAXPECHARCHA UTILITY ENGINE · {badge}
        </span>
        <h1 className="mt-2 font-editorial text-3xl font-medium tracking-tight text-foreground sm:text-4xl lg:text-5xl">
          {title}
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          {subtitle}
        </p>
      </header>

      {children}

      <div className="mt-12 grid gap-6 border-t border-b border-border bg-surface p-6 text-xs text-muted-foreground md:grid-cols-2">
        <div>
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-foreground">
            Methodology &amp; Versioned Rules Notice
          </p>
          <p className="mt-2 leading-relaxed">{formulaNote}</p>
        </div>
        <div className="flex items-start gap-2.5 border-l-2 border-amber-500 bg-background p-4">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
          <p className="leading-relaxed">
            Calculations are educational estimates built on published TaxRuleSet
            records. Consult a practising Chartered Accountant before filing
            statutory returns.
          </p>
        </div>
      </div>
    </div>
  );
}

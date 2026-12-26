"use client";

import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import { Copy, Printer, RotateCcw } from "lucide-react";
import { DownloadPdfButton } from "@/components/calculators/DownloadPdfButton";

function formatINR(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Math.max(0, Math.round(value)));
}

export function TaxSavingCalcClient() {
  const [fy, setFy] = useState("2025-26");
  const [sec80C, setSec80C] = useState(150000);
  const [sec80D, setSec80D] = useState(25000);
  const [sec80CCD1B, setSec80CCD1B] = useState(50000);
  const [sec80TTA, setSec80TTA] = useState(10000);
  const [marginalRate, setMarginalRate] = useState(30);

  const result = useMemo(() => {
    const eligible80C = Math.min(Math.max(0, sec80C), 150000);
    const eligible80D = Math.min(Math.max(0, sec80D), 100000);
    const eligible80CCD1B = Math.min(Math.max(0, sec80CCD1B), 50000);
    const eligible80TTA = Math.min(Math.max(0, sec80TTA), 10000);

    const totalOldRegimeDeductions =
      eligible80C + eligible80D + eligible80CCD1B + eligible80TTA;

    // New Regime does not allow Chapter VI-A deductions (80C, 80D, 80CCD(1B), 80TTA)
    const totalNewRegimeDeductions = 0;

    const effectiveRateWithCess = (marginalRate / 100) * 1.04;
    const estimatedTaxSavedOld = Math.round(
      totalOldRegimeDeductions * effectiveRateWithCess
    );

    return {
      eligible80C,
      eligible80D,
      eligible80CCD1B,
      eligible80TTA,
      totalOldRegimeDeductions,
      totalNewRegimeDeductions,
      estimatedTaxSavedOld,
    };
  }, [sec80C, sec80D, sec80CCD1B, sec80TTA, marginalRate]);

  const handleReset = () => {
    setSec80C(150000);
    setSec80D(25000);
    setSec80CCD1B(50000);
    setSec80TTA(10000);
    setMarginalRate(30);
  };

  const handleCopy = async () => {
    const text = `TaxPeCharcha Tax Saving Summary (FY ${fy})\nTotal Eligible Deductions (Old Regime): ${formatINR(result.totalOldRegimeDeductions)}\nEstimated Tax Saved (Old Regime @ ${marginalRate}% + 4% Cess): ${formatINR(result.estimatedTaxSavedOld)}\nNew Regime Chapter VI-A Deductions: ₹0`;
    await navigator.clipboard.writeText(text);
    toast.success("Summary copied to clipboard!");
  };

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      {/* Inputs */}
      <div className="space-y-5 rounded-2xl border border-border bg-surface p-6 lg:col-span-6">
        <div className="flex items-center justify-between border-b border-border pb-4">
          <h2 className="font-serif text-xl font-semibold text-heading">
            Eligible Investments &amp; Deductions
          </h2>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-secondary hover:underline"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-heading">
              Financial Year
            </label>
            <select
              value={fy}
              onChange={(e) => setFy(e.target.value)}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-heading outline-none focus:border-secondary"
            >
              <option value="2024-25">FY 2024-25 (AY 2025-26)</option>
              <option value="2025-26">FY 2025-26 (AY 2026-27)</option>
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-heading">
              Marginal Tax Slab (%)
            </label>
            <select
              value={marginalRate}
              onChange={(e) => setMarginalRate(Number(e.target.value))}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-heading outline-none focus:border-secondary"
            >
              <option value={5}>5% Slab</option>
              <option value={20}>20% Slab</option>
              <option value={30}>30% Slab</option>
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-heading">
            Section 80C (PPF, ELSS, LIC, EPF — Max ₹1,50,000)
          </label>
          <input
            type="number"
            min={0}
            value={sec80C}
            onChange={(e) => setSec80C(Math.max(0, Number(e.target.value)))}
            className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-heading outline-none focus:border-secondary"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-heading">
            Section 80D (Health Insurance — Self &amp; Parents)
          </label>
          <input
            type="number"
            min={0}
            value={sec80D}
            onChange={(e) => setSec80D(Math.max(0, Number(e.target.value)))}
            className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-heading outline-none focus:border-secondary"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-heading">
              Sec 80CCD(1B) NPS (Max ₹50,000)
            </label>
            <input
              type="number"
              min={0}
              value={sec80CCD1B}
              onChange={(e) =>
                setSec80CCD1B(Math.max(0, Number(e.target.value)))
              }
              className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-heading outline-none focus:border-secondary"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-heading">
              Sec 80TTA Savings Interest (Max ₹10,000)
            </label>
            <input
              type="number"
              min={0}
              value={sec80TTA}
              onChange={(e) => setSec80TTA(Math.max(0, Number(e.target.value)))}
              className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-heading outline-none focus:border-secondary"
            />
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="space-y-6 rounded-2xl border border-border bg-surface p-6 lg:col-span-6">
        <div className="flex items-center justify-between border-b border-border pb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-secondary">
              FY {fy} Summary
            </p>
            <h2 className="font-serif text-xl font-semibold text-heading">
              Estimated Tax Savings
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <DownloadPdfButton
              getReportOptions={() => ({
                filename: "TaxPeCharcha_Tax_Saving_Report.pdf",
                reportTitle: "Tax Saving & Chapter VI-A Report",
                calculatorName: "Tax Saving Calculator",
                financialYear: fy,
                highlightLabel: "Old Regime Eligible Deductions",
                highlightValue: formatINR(result.totalOldRegimeDeductions),
                highlightSubtext: `Est. Tax Saved: ${formatINR(result.estimatedTaxSavedOld)}`,
                inputs: [
                  { label: "Financial Year", value: fy },
                  { label: "Marginal Tax Slab", value: `${marginalRate}%` },
                  { label: "Section 80C Entered", value: formatINR(sec80C) },
                  { label: "Section 80D Entered", value: formatINR(sec80D) },
                  { label: "Section 80CCD(1B) Entered", value: formatINR(sec80CCD1B) },
                  { label: "Section 80TTA Entered", value: formatINR(sec80TTA) },
                ],
                results: [
                  { label: "Eligible Section 80C (Max ₹1.5L)", value: formatINR(result.eligible80C) },
                  { label: "Eligible Section 80D", value: formatINR(result.eligible80D) },
                  { label: "Eligible Section 80CCD(1B) (Max ₹50K)", value: formatINR(result.eligible80CCD1B) },
                  { label: "Eligible Section 80TTA (Max ₹10K)", value: formatINR(result.eligible80TTA) },
                  { label: "Total Old Regime Deductions", value: formatINR(result.totalOldRegimeDeductions) },
                  { label: "Estimated Tax Saved (incl. 4% Cess)", value: formatINR(result.estimatedTaxSavedOld) },
                  { label: "New Regime Chapter VI-A Deductions", value: "₹0 (Not Applicable)" },
                ],
              })}
            />
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-heading hover:border-secondary"
            >
              <Copy className="h-3.5 w-3.5" />
              Copy
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-heading hover:border-secondary"
            >
              <Printer className="h-3.5 w-3.5" />
              Print
            </button>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-secondary/30 bg-secondary-soft p-5">
            <p className="text-xs font-medium text-secondary">
              Old Regime Eligible Deductions
            </p>
            <p className="mt-2 font-serif text-3xl font-semibold text-heading">
              {formatINR(result.totalOldRegimeDeductions)}
            </p>
            <p className="mt-1 text-xs text-foreground">
              Est. Tax Saved: <strong>{formatINR(result.estimatedTaxSavedOld)}</strong>
            </p>
          </div>

          <div className="rounded-xl border border-border bg-background p-5">
            <p className="text-xs font-medium text-muted-foreground">
              New Regime Chapter VI-A
            </p>
            <p className="mt-2 font-serif text-3xl font-semibold text-heading">
              {formatINR(result.totalNewRegimeDeductions)}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              80C/80D/80CCD(1B) not available
            </p>
          </div>
        </div>

        <div className="space-y-2.5 border-t border-border pt-4 text-sm">
          <div className="flex justify-between">
            <span className="text-foreground">Eligible Section 80C</span>
            <span className="font-semibold text-heading">
              {formatINR(result.eligible80C)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-foreground">Eligible Section 80D</span>
            <span className="font-semibold text-heading">
              {formatINR(result.eligible80D)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-foreground">Eligible Section 80CCD(1B)</span>
            <span className="font-semibold text-heading">
              {formatINR(result.eligible80CCD1B)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-foreground">Eligible Section 80TTA</span>
            <span className="font-semibold text-heading">
              {formatINR(result.eligible80TTA)}
            </span>
          </div>
        </div>

        <p className="rounded-lg border border-border bg-background p-3.5 text-xs leading-relaxed text-muted-foreground">
          <strong>Disclaimer:</strong> This calculator provides educational
          estimates based on standard Chapter VI-A limits. Actual tax savings
          depend on your total taxable income, surcharge, and chosen regime.
        </p>
      </div>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { TaxSavingCalcClient } from "@/components/calculators/TaxSavingCalcClient";

export const metadata: Metadata = {
  title: "Tax Saving Calculator",
  description:
    "Estimate eligible deductions under Sections 80C, 80D, 80CCD(1B), and 80TTA and compare Old vs New Tax Regime impact.",
};

export default function TaxSavingCalculatorPage() {
  return (
    <div className="bg-background py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Link
          href="/calculators"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-secondary hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Calculators Hub
        </Link>

        <div className="mt-6 mb-10">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-secondary">
            Chapter VI-A Deductions
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-heading sm:text-4xl">
            Tax Saving Calculator
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-foreground sm:text-base">
            Calculate your eligible deductions under Sections 80C, 80D,
            80CCD(1B), and 80TTA and see how they impact Old vs. New Tax Regime.
          </p>
        </div>

        <TaxSavingCalcClient />
      </div>
    </div>
  );
}

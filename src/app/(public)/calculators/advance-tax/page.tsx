import type { Metadata } from "next";
import { CalculatorShell } from "@/components/calculators/CalculatorShell";
import { AdvanceTaxCalcClient } from "@/components/calculators/AdvanceTaxCalcClient";

export const metadata: Metadata = {
  title: "Advance Tax Quarterly Installment Calculator",
  description:
    "Calculate quarterly Advance Tax installments (June 15, Sep 15, Dec 15, Mar 15) under Section 208 & 211.",
};

export default function AdvanceTaxCalculatorPage() {
  return (
    <CalculatorShell
      title="Advance Tax Installment Calculator"
      subtitle="Calculate quarterly Section 211 advance tax tranches (15%, 45%, 75%, 100%) after subtracting TDS/TCS credits."
      badge="Quarterly Tax"
      currentSlug="advance-tax"
      formulaNote="Advance tax applies if net tax liability after TDS/TCS is ₹10,000 or more (senior citizens aged 60+ without business income are exempt). Presumptive taxpayers u/s 44AD/44ADA pay 100% by 15 March."
    >
      <AdvanceTaxCalcClient />
    </CalculatorShell>
  );
}

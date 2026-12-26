import type { Metadata } from "next";
import { CalculatorShell } from "@/components/calculators/CalculatorShell";
import { IncomeTaxCalcClient } from "@/components/calculators/IncomeTaxCalcClient";
import { getPublicTaxRules } from "@/services/settings.service";

export const metadata: Metadata = {
  title: "Income Tax Calculator FY 2025-26 & Old vs New Regime",
  description:
    "Compare Old vs New Tax Regime side-by-side with Section 87A rebate, standard deduction, surcharge, 4% cess, and downloadable PDF report.",
};

export default async function IncomeTaxCalculatorPage() {
  const ruleSets = await getPublicTaxRules();

  return (
    <CalculatorShell
      title="Income Tax Calculator (Old vs New Regime)"
      subtitle="Compare your tax liability across FY 2025-26 and FY 2024-25 with standard deduction, Chapter VI-A deductions, Section 87A rebate, surcharge, and 4% Health & Education Cess."
      badge="Income Tax Engine"
      currentSlug="income-tax"
      formulaNote="Powered by TaxRuleSet rules managed in Admin CMS. Includes New Regime marginal relief near the Section 87A rebate ceiling and age-based slabs for the Old Regime."
    >
      <IncomeTaxCalcClient ruleSets={ruleSets} />
    </CalculatorShell>
  );
}

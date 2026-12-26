import type { Metadata } from "next";
import { CalculatorShell } from "@/components/calculators/CalculatorShell";
import { TdsCalcClient } from "@/components/calculators/TdsCalcClient";
import { getPublicTaxRules } from "@/services/settings.service";

export const metadata: Metadata = {
  title: "TDS Calculator (Section 194C, 194J, 194I, 194H, 194A)",
  description:
    "Section-wise TDS deduction calculator using configurable FY threshold and PAN / Section 206AA rules.",
};

export default async function TdsCalculatorPage() {
  const ruleSets = await getPublicTaxRules();

  return (
    <CalculatorShell
      title="Section-Wise TDS Calculator"
      subtitle="Check applicable TDS rates, annual thresholds, and Section 206AA higher rates when PAN is unavailable."
      badge="TDS Compliance"
      currentSlug="tds"
      formulaNote="Rates and thresholds are loaded from Admin-managed TaxRuleSet documents. Verify single vs aggregate annual limit conditions in the relevant Income Tax Act section."
    >
      <TdsCalcClient ruleSets={ruleSets} />
    </CalculatorShell>
  );
}

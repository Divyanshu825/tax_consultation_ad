import type { Metadata } from "next";
import { CalculatorShell } from "@/components/calculators/CalculatorShell";
import { CapitalGainsCalcClient } from "@/components/calculators/CapitalGainsCalcClient";
import { getPublicTaxRules } from "@/services/settings.service";

export const metadata: Metadata = {
  title: "Capital Gains Tax Calculator (STCG & LTCG)",
  description:
    "Calculate STCG and LTCG on equity shares, mutual funds, and real estate property using updated Indian Finance Act rates.",
};

export default async function CapitalGainsCalculatorPage() {
  const ruleSets = await getPublicTaxRules();

  return (
    <CalculatorShell
      title="Capital Gains Tax Calculator (STCG & LTCG)"
      subtitle="Estimate Short-Term and Long-Term Capital Gains tax on listed equity/mutual funds and real estate transfers."
      badge="Investment Tax"
      currentSlug="capital-gains"
      formulaNote="Uses updated Finance Act 2024 capital gains rates stored in TaxRuleSet (20% STCG u/s 111A, 12.5% LTCG u/s 112A with ₹1.25L exemption, 12.5% LTCG on property without indexation)."
    >
      <CapitalGainsCalcClient ruleSets={ruleSets} />
    </CalculatorShell>
  );
}

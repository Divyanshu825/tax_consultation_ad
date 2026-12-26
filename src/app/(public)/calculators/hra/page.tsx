import type { Metadata } from "next";
import { CalculatorShell } from "@/components/calculators/CalculatorShell";
import { HraCalcClient } from "@/components/calculators/HraCalcClient";

export const metadata: Metadata = {
  title: "HRA Exemption Calculator (Section 10(13A))",
  description:
    "Calculate House Rent Allowance exemption under Section 10(13A) and Rule 2A for metro and non-metro cities.",
};

export default function HraCalculatorPage() {
  return (
    <CalculatorShell
      title="HRA Exemption Calculator (Section 10(13A))"
      subtitle="Calculate eligible House Rent Allowance exemption under the Old Tax Regime using all three Rule 2A criteria."
      badge="Salary Exemption"
      currentSlug="hra"
      formulaNote="HRA exemption is the minimum of: actual HRA received, rent paid minus 10% of Basic+DA, and 50% (metro) or 40% (non-metro) of Basic+DA. Applicable only under the Old Tax Regime."
    >
      <HraCalcClient />
    </CalculatorShell>
  );
}

import type { Metadata } from "next";
import { CalculatorShell } from "@/components/calculators/CalculatorShell";
import { EmiCalcClient } from "@/components/calculators/EmiCalcClient";

export const metadata: Metadata = {
  title: "EMI & Loan Amortization Calculator",
  description:
    "Calculate monthly EMI, total interest payable, and monthly amortization schedule for home, car, or business loans.",
};

export default function EmiCalculatorPage() {
  return (
    <CalculatorShell
      title="Loan EMI & Amortization Calculator"
      subtitle="Calculate monthly EMI outgo, principal vs interest cost ratio, and full reducing-balance amortization schedule."
      badge="Loan Planning"
      currentSlug="emi"
      formulaNote="Standard reducing-balance EMI formula: P × r × (1+r)^n / ((1+r)^n - 1), where r is monthly rate (annual/12/100) and n is tenure in months."
    >
      <EmiCalcClient />
    </CalculatorShell>
  );
}

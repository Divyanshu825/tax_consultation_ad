import type { Metadata } from "next";
import { CalculatorShell } from "@/components/calculators/CalculatorShell";
import { GstCalcClient } from "@/components/calculators/GstCalcClient";
import { getPublicTaxRules } from "@/services/settings.service";

export const metadata: Metadata = {
  title: "GST Calculator (Inclusive, Exclusive & Reverse Breakdown)",
  description:
    "Compute CGST, SGST, IGST, and reverse GST extraction accurately for Indian GST invoices.",
};

export default async function GstCalculatorPage() {
  const rules = await getPublicTaxRules();
  const rates = rules[0]?.gstRates ?? [0, 5, 12, 18, 28];

  return (
    <CalculatorShell
      title="GST Calculator (CGST, SGST & IGST)"
      subtitle="Calculate GST-exclusive additions or reverse-calculate taxable value from GST-inclusive prices across standard and custom slabs."
      badge="GST Utility"
      currentSlug="gst"
      formulaNote="Exclusive GST = Base × Rate/100. Inclusive Base = Total ÷ (1 + Rate/100). Intra-state supplies split tax equally into CGST and SGST."
    >
      <GstCalcClient rates={rates} />
    </CalculatorShell>
  );
}

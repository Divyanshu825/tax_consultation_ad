"use client";

import { useMemo, useState } from "react";
import { formatINR } from "@/lib/utils/format";
import type { TaxRuleSet } from "@/types/calculator";

export function CapitalGainsCalcClient({
  ruleSets,
}: {
  ruleSets: TaxRuleSet[];
}) {
  const rule = ruleSets[0];
  const [assetType, setAssetType] = useState<"equity" | "property">("equity");
  const [holdingPeriod, setHoldingPeriod] = useState<"short" | "long">("long");
  const [saleValue, setSaleValue] = useState(1250000);
  const [purchaseCost, setPurchaseCost] = useState(750000);
  const [transferExpenses, setTransferExpenses] = useState(5000);

  const result = useMemo(() => {
    const netGain = Math.max(0, saleValue - purchaseCost - transferExpenses);

    if (assetType === "equity") {
      if (holdingPeriod === "short") {
        const rate = rule.capitalGains.equityStcgRate;
        const baseTax = (netGain * rate) / 100;
        const cess = (baseTax * rule.cessRate) / 100;
        return {
          netGain,
          exemption: 0,
          taxableGain: netGain,
          rate,
          baseTax: Math.round(baseTax),
          cess: Math.round(cess),
          totalTax: Math.round(baseTax + cess),
          note: "Short-term equity / equity mutual fund (< 12 months) under Sec 111A.",
        };
      }
      const exemption = Math.min(netGain, rule.capitalGains.equityLtcgExemption);
      const taxableGain = Math.max(0, netGain - exemption);
      const rate = rule.capitalGains.equityLtcgRate;
      const baseTax = (taxableGain * rate) / 100;
      const cess = (baseTax * rule.cessRate) / 100;
      return {
        netGain,
        exemption,
        taxableGain,
        rate,
        baseTax: Math.round(baseTax),
        cess: Math.round(cess),
        totalTax: Math.round(baseTax + cess),
        note: `Long-term equity (> 12 months) under Sec 112A with ${formatINR(
          rule.capitalGains.equityLtcgExemption
        )} annual exemption.`,
      };
    }

    // Property / real estate
    if (holdingPeriod === "short") {
      return {
        netGain,
        exemption: 0,
        taxableGain: netGain,
        rate: 30,
        baseTax: Math.round(netGain * 0.3),
        cess: Math.round((netGain * 0.3 * rule.cessRate) / 100),
        totalTax: Math.round(netGain * 0.3 * (1 + rule.cessRate / 100)),
        note: "Short-term capital gains on property (< 24 months) are added to slab income (shown at 30% top slab illustration).",
      };
    }

    const rate = rule.capitalGains.propertyLtcgRateNoIndexation;
    const baseTax = (netGain * rate) / 100;
    const cess = (baseTax * rule.cessRate) / 100;
    return {
      netGain,
      exemption: 0,
      taxableGain: netGain,
      rate,
      baseTax: Math.round(baseTax),
      cess: Math.round(cess),
      totalTax: Math.round(baseTax + cess),
      note: "Long-term property (> 24 months) at updated 12.5% rate without indexation (verify grandfathering option for pre-July 23, 2024 acquisitions).",
    };
  }, [assetType, holdingPeriod, saleValue, purchaseCost, transferExpenses, rule]);

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 lg:col-span-5">
        <h2 className="font-heading text-lg font-bold text-[var(--text-primary)]">
          Asset Transfer Details (FY {rule.financialYear})
        </h2>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setAssetType("equity")}
            className={`rounded-xl border py-2 text-xs font-semibold ${
              assetType === "equity"
                ? "border-[var(--brand-royal)] bg-[var(--brand-royal)]/10 text-[var(--brand-royal)]"
                : "border-[var(--border)] text-[var(--text-secondary)]"
            }`}
          >
            Listed Equity / MF
          </button>
          <button
            type="button"
            onClick={() => setAssetType("property")}
            className={`rounded-xl border py-2 text-xs font-semibold ${
              assetType === "property"
                ? "border-[var(--brand-royal)] bg-[var(--brand-royal)]/10 text-[var(--brand-royal)]"
                : "border-[var(--border)] text-[var(--text-secondary)]"
            }`}
          >
            Real Estate / Property
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setHoldingPeriod("long")}
            className={`rounded-xl border py-2 text-xs font-semibold ${
              holdingPeriod === "long"
                ? "border-[var(--brand-emerald)] bg-[var(--brand-emerald)]/10 text-[var(--brand-emerald)]"
                : "border-[var(--border)] text-[var(--text-secondary)]"
            }`}
          >
            Long Term (LTCG)
          </button>
          <button
            type="button"
            onClick={() => setHoldingPeriod("short")}
            className={`rounded-xl border py-2 text-xs font-semibold ${
              holdingPeriod === "short"
                ? "border-[var(--brand-emerald)] bg-[var(--brand-emerald)]/10 text-[var(--brand-emerald)]"
                : "border-[var(--border)] text-[var(--text-secondary)]"
            }`}
          >
            Short Term (STCG)
          </button>
        </div>

        {[
          { label: "Total Sale Consideration (₹)", val: saleValue, set: setSaleValue },
          { label: "Cost of Acquisition (₹)", val: purchaseCost, set: setPurchaseCost },
          { label: "Brokerage / Stamp / Transfer Fees (₹)", val: transferExpenses, set: setTransferExpenses },
        ].map((f) => (
          <div key={f.label}>
            <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
              {f.label}
            </label>
            <input
              type="number"
              min={0}
              value={f.val}
              onChange={(e) => f.set(Math.max(0, Number(e.target.value) || 0))}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--brand-royal)]"
            />
          </div>
        ))}
      </div>

      <div className="space-y-6 lg:col-span-7">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <p className="text-xs font-semibold text-[var(--text-secondary)]">
              Gross Capital Gain
            </p>
            <p className="mt-2 font-heading text-2xl font-extrabold text-[var(--text-primary)]">
              {formatINR(result.netGain)}
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <p className="text-xs font-semibold text-[var(--text-secondary)]">
              Taxable Gain
            </p>
            <p className="mt-2 font-heading text-2xl font-extrabold text-[var(--brand-royal)]">
              {formatINR(result.taxableGain)}
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--brand-emerald)]/30 bg-[var(--brand-emerald)]/10 p-5">
            <p className="text-xs font-semibold text-[var(--brand-emerald)]">
              Total Estimated Tax
            </p>
            <p className="mt-2 font-heading text-2xl font-extrabold text-[var(--text-primary)]">
              {formatINR(result.totalTax)}
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 text-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--brand-royal)]">
            Tax Computation Summary
          </p>
          <p className="mt-2 text-xs text-[var(--text-secondary)]">
            {result.note}
          </p>
          <dl className="mt-4 divide-y divide-[var(--border)]">
            <div className="flex justify-between py-2.5">
              <dt className="text-[var(--text-secondary)]">Exemption Applied</dt>
              <dd className="font-semibold text-[var(--brand-emerald)]">
                -{formatINR(result.exemption)}
              </dd>
            </div>
            <div className="flex justify-between py-2.5">
              <dt className="text-[var(--text-secondary)]">
                Base Tax ({result.rate}%)
              </dt>
              <dd className="font-semibold">{formatINR(result.baseTax)}</dd>
            </div>
            <div className="flex justify-between py-2.5">
              <dt className="text-[var(--text-secondary)]">
                Health &amp; Education Cess ({rule.cessRate}%)
              </dt>
              <dd className="font-semibold">{formatINR(result.cess)}</dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}

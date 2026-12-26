"use client";

import { useMemo, useState } from "react";
import { formatINR } from "@/lib/utils/format";
import type { TaxRuleSet } from "@/types/calculator";

export function TdsCalcClient({ ruleSets }: { ruleSets: TaxRuleSet[] }) {
  const [selectedRuleId, setSelectedRuleId] = useState(ruleSets[0]?.id ?? "");
  const activeRule =
    ruleSets.find((r) => r.id === selectedRuleId) ?? ruleSets[0];

  const [sectionCode, setSectionCode] = useState(
    activeRule.tdsSections[0]?.section ?? "194J"
  );
  const [payeeType, setPayeeType] = useState<"individual" | "others">(
    "individual"
  );
  const [hasPan, setHasPan] = useState(true);
  const [paymentAmount, setPaymentAmount] = useState(150000);

  const selectedSection =
    activeRule.tdsSections.find((s) => s.section === sectionCode) ??
    activeRule.tdsSections[0];

  const calculation = useMemo(() => {
    if (!selectedSection) {
      return { rate: 0, tdsAmount: 0, netPayable: paymentAmount, belowThreshold: false };
    }
    const rate = !hasPan
      ? selectedSection.rateNoPan
      : payeeType === "individual"
      ? selectedSection.rateIndividual
      : selectedSection.rateOthers;
    const belowThreshold = paymentAmount < selectedSection.threshold;
    const tdsAmount = belowThreshold ? 0 : Math.round((paymentAmount * rate) / 100);
    return {
      rate,
      tdsAmount,
      netPayable: Math.max(0, paymentAmount - tdsAmount),
      belowThreshold,
    };
  }, [selectedSection, hasPan, payeeType, paymentAmount]);

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="space-y-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 lg:col-span-5">
        <h2 className="font-heading text-lg font-bold text-[var(--text-primary)]">
          TDS Deduction Parameters
        </h2>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
            Financial Year Rules
          </label>
          <select
            value={selectedRuleId}
            onChange={(e) => setSelectedRuleId(e.target.value)}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3 py-2 text-sm outline-none focus:border-[var(--brand-royal)]"
          >
            {ruleSets.map((r) => (
              <option key={r.id} value={r.id}>
                FY {r.financialYear} (v{r.version})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
            TDS Section / Nature of Payment
          </label>
          <select
            value={sectionCode}
            onChange={(e) => setSectionCode(e.target.value)}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3 py-2 text-sm outline-none focus:border-[var(--brand-royal)]"
          >
            {activeRule.tdsSections.map((sec) => (
              <option key={sec.section} value={sec.section}>
                Sec {sec.section} — {sec.title}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
            Gross Payment / Credit Amount (₹)
          </label>
          <input
            type="number"
            min={0}
            value={paymentAmount}
            onChange={(e) =>
              setPaymentAmount(Math.max(0, Number(e.target.value) || 0))
            }
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--brand-royal)]"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
              Deductee Type
            </label>
            <select
              value={payeeType}
              onChange={(e) =>
                setPayeeType(e.target.value as "individual" | "others")
              }
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3 py-2 text-xs outline-none"
            >
              <option value="individual">Individual / HUF</option>
              <option value="others">Company / Firm</option>
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
              PAN Available?
            </label>
            <select
              value={hasPan ? "yes" : "no"}
              onChange={(e) => setHasPan(e.target.value === "yes")}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3 py-2 text-xs outline-none"
            >
              <option value="yes">Yes (Valid PAN)</option>
              <option value="no">No PAN (Sec 206AA)</option>
            </select>
          </div>
        </div>
      </div>

      <div className="space-y-6 lg:col-span-7">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <p className="text-xs font-semibold text-[var(--text-secondary)]">
              Applicable TDS Rate
            </p>
            <p className="mt-2 font-heading text-2xl font-extrabold text-[var(--brand-royal)]">
              {calculation.rate}%
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <p className="text-xs font-semibold text-[var(--text-secondary)]">
              TDS to Deduct
            </p>
            <p className="mt-2 font-heading text-2xl font-extrabold text-[var(--text-primary)]">
              {formatINR(calculation.tdsAmount)}
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--brand-emerald)]/30 bg-[var(--brand-emerald)]/10 p-5">
            <p className="text-xs font-semibold text-[var(--brand-emerald)]">
              Net Payable to Party
            </p>
            <p className="mt-2 font-heading text-2xl font-extrabold text-[var(--text-primary)]">
              {formatINR(calculation.netPayable)}
            </p>
          </div>
        </div>

        {selectedSection ? (
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
            <h3 className="font-heading text-base font-bold text-[var(--text-primary)]">
              Section {selectedSection.section}: {selectedSection.title}
            </h3>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              {selectedSection.notes}
            </p>
            <div className="mt-4 flex flex-wrap gap-4 text-xs">
              <span>
                Threshold Exemption:{" "}
                <strong>{formatINR(selectedSection.threshold)}</strong>
              </span>
              {calculation.belowThreshold ? (
                <span className="rounded-full bg-[var(--brand-emerald)]/15 px-2.5 py-0.5 font-semibold text-[var(--brand-emerald)]">
                  Payment is below annual threshold — Zero TDS
                </span>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

"use client";

import { useMemo, useState } from "react";
import { calculateAdvanceTaxSchedule } from "@/features/calculators/engine";
import { formatINR } from "@/lib/utils/format";

export function AdvanceTaxCalcClient() {
  const [estimatedTax, setEstimatedTax] = useState(240000);
  const [tdsDeducted, setTdsDeducted] = useState(40000);

  const netPayable = Math.max(0, estimatedTax - tdsDeducted);
  const schedule = useMemo(
    () => calculateAdvanceTaxSchedule(netPayable),
    [netPayable]
  );

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 lg:col-span-5">
        <h2 className="font-heading text-lg font-bold text-[var(--text-primary)]">
          Annual Tax Liability Estimate
        </h2>
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
            Total Estimated Annual Income Tax (Incl. Cess) (₹)
          </label>
          <input
            type="number"
            min={0}
            value={estimatedTax}
            onChange={(e) =>
              setEstimatedTax(Math.max(0, Number(e.target.value) || 0))
            }
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--brand-royal)]"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
            Expected TDS / TCS Credit (₹)
          </label>
          <input
            type="number"
            min={0}
            value={tdsDeducted}
            onChange={(e) =>
              setTdsDeducted(Math.max(0, Number(e.target.value) || 0))
            }
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--brand-royal)]"
          />
        </div>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-secondary)] p-4">
          <p className="text-xs font-semibold text-[var(--text-secondary)]">
            Net Advance Tax Liability
          </p>
          <p className="mt-1 font-heading text-2xl font-extrabold text-[var(--brand-royal)]">
            {formatINR(schedule.totalTax)}
          </p>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            {schedule.applicable
              ? "Section 208 applies (Net tax liability ≥ ₹10,000)."
              : "Advance Tax not mandatory (Net tax liability < ₹10,000)."}
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 lg:col-span-7">
        <h3 className="font-heading text-base font-bold text-[var(--text-primary)]">
          Quarterly Installment Schedule (Section 211)
        </h3>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--border)] text-xs text-[var(--text-secondary)]">
                <th className="py-2.5 pr-4">Due Date</th>
                <th className="py-2.5 pr-4">Cumulative %</th>
                <th className="py-2.5 pr-4">Installment Due</th>
                <th className="py-2.5">Cumulative Paid</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {schedule.installments.map((item) => (
                <tr key={item.dueDate}>
                  <td className="py-3 pr-4 font-semibold">{item.dueDate}</td>
                  <td className="py-3 pr-4">{item.cumulativePercent}%</td>
                  <td className="py-3 pr-4 font-bold text-[var(--brand-royal)]">
                    {formatINR(item.installmentAmount)}
                  </td>
                  <td className="py-3">{formatINR(item.cumulativeAmount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

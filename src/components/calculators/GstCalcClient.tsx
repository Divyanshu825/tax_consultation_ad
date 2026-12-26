"use client";

import { useMemo, useState } from "react";
import { calculateGst } from "@/features/calculators/engine";
import { formatINR } from "@/lib/utils/format";

export function GstCalcClient({ rates }: { rates: number[] }) {
  const [amount, setAmount] = useState(50000);
  const [rate, setRate] = useState(rates.includes(18) ? 18 : rates[0] ?? 18);
  const [mode, setMode] = useState<"exclusive" | "inclusive">("exclusive");
  const [supplyType, setSupplyType] = useState<"intra" | "inter">("intra");

  const res = useMemo(
    () => calculateGst({ amount, rate, mode, supplyType }),
    [amount, rate, mode, supplyType]
  );

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="space-y-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 lg:col-span-5">
        <h2 className="font-heading text-lg font-bold text-[var(--text-primary)]">
          GST Invoice Parameters
        </h2>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
            Calculation Mode
          </label>
          <div className="grid grid-cols-2 gap-2">
            {(["exclusive", "inclusive"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={`rounded-xl border py-2 text-xs font-semibold capitalize transition ${
                  mode === m
                    ? "border-[var(--brand-royal)] bg-[var(--brand-royal)]/10 text-[var(--brand-royal)]"
                    : "border-[var(--border)] text-[var(--text-secondary)]"
                }`}
              >
                GST {m}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
            {mode === "exclusive"
              ? "Taxable Value (Before GST) (₹)"
              : "Gross Invoice Amount (Incl. GST) (₹)"}
          </label>
          <input
            type="number"
            min={0}
            value={amount}
            onChange={(e) => setAmount(Math.max(0, Number(e.target.value) || 0))}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3.5 py-2.5 text-sm font-medium outline-none focus:border-[var(--brand-royal)]"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
            GST Slab Rate (%)
          </label>
          <div className="flex flex-wrap gap-2">
            {rates.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRate(r)}
                className={`rounded-lg border px-3.5 py-1.5 text-xs font-semibold ${
                  rate === r
                    ? "border-[var(--brand-royal)] bg-[var(--brand-royal)] text-white"
                    : "border-[var(--border)] text-[var(--text-secondary)]"
                }`}
              >
                {r}%
              </button>
            ))}
          </div>
          <input
            type="number"
            min={0}
            max={100}
            step={0.1}
            value={rate}
            onChange={(e) => setRate(Math.max(0, Number(e.target.value) || 0))}
            className="mt-2.5 w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3.5 py-2 text-xs outline-none focus:border-[var(--brand-royal)]"
            placeholder="Custom rate %"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
            Supply Jurisdiction
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setSupplyType("intra")}
              className={`rounded-xl border py-2 text-xs font-semibold ${
                supplyType === "intra"
                  ? "border-[var(--brand-emerald)] bg-[var(--brand-emerald)]/10 text-[var(--brand-emerald)]"
                  : "border-[var(--border)] text-[var(--text-secondary)]"
              }`}
            >
              Intra-State (CGST + SGST)
            </button>
            <button
              type="button"
              onClick={() => setSupplyType("inter")}
              className={`rounded-xl border py-2 text-xs font-semibold ${
                supplyType === "inter"
                  ? "border-[var(--brand-emerald)] bg-[var(--brand-emerald)]/10 text-[var(--brand-emerald)]"
                  : "border-[var(--border)] text-[var(--text-secondary)]"
              }`}
            >
              Inter-State (IGST)
            </button>
          </div>
        </div>
      </div>

      <div className="space-y-6 lg:col-span-7">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <p className="text-xs font-semibold text-[var(--text-secondary)]">
              Net Taxable Value
            </p>
            <p className="mt-2 font-heading text-2xl font-extrabold text-[var(--text-primary)]">
              {formatINR(res.baseAmount)}
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <p className="text-xs font-semibold text-[var(--text-secondary)]">
              Total GST ({rate}%)
            </p>
            <p className="mt-2 font-heading text-2xl font-extrabold text-[var(--brand-royal)]">
              {formatINR(res.gstAmount)}
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--brand-emerald)]/30 bg-[var(--brand-emerald)]/10 p-5">
            <p className="text-xs font-semibold text-[var(--brand-emerald)]">
              Gross Invoice Value
            </p>
            <p className="mt-2 font-heading text-2xl font-extrabold text-[var(--text-primary)]">
              {formatINR(res.totalAmount)}
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
          <h3 className="font-heading text-base font-bold text-[var(--text-primary)]">
            Tax Component Breakdown
          </h3>
          <dl className="mt-4 divide-y divide-[var(--border)] text-sm">
            {supplyType === "intra" ? (
              <>
                <div className="flex justify-between py-3">
                  <dt className="text-[var(--text-secondary)]">
                    CGST ({(rate / 2).toFixed(2)}%)
                  </dt>
                  <dd className="font-bold">{formatINR(res.cgst)}</dd>
                </div>
                <div className="flex justify-between py-3">
                  <dt className="text-[var(--text-secondary)]">
                    SGST / UTGST ({(rate / 2).toFixed(2)}%)
                  </dt>
                  <dd className="font-bold">{formatINR(res.sgst)}</dd>
                </div>
              </>
            ) : (
              <div className="flex justify-between py-3">
                <dt className="text-[var(--text-secondary)]">
                  IGST ({rate}%)
                </dt>
                <dd className="font-bold">{formatINR(res.igst)}</dd>
              </div>
            )}
            <div className="flex justify-between py-3 font-semibold">
              <dt>Final Invoice Total</dt>
              <dd className="text-[var(--brand-royal)]">
                {formatINR(res.totalAmount)}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}

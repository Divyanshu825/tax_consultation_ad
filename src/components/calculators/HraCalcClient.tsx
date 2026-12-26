"use client";

import { useMemo, useState } from "react";
import { calculateHraExemption } from "@/features/calculators/engine";
import { formatINR } from "@/lib/utils/format";

export function HraCalcClient() {
  const [basicAnnual, setBasicAnnual] = useState(900000);
  const [hraReceived, setHraReceived] = useState(360000);
  const [rentPaid, setRentPaid] = useState(300000);
  const [isMetro, setIsMetro] = useState(true);

  const res = useMemo(
    () =>
      calculateHraExemption({
        basicPlusDaAnnual: basicAnnual,
        hraReceivedAnnual: hraReceived,
        rentPaidAnnual: rentPaid,
        isMetro,
      }),
    [basicAnnual, hraReceived, rentPaid, isMetro]
  );

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 lg:col-span-5">
        <h2 className="font-heading text-lg font-bold text-[var(--text-primary)]">
          Annual Salary &amp; Rent Details
        </h2>

        {[
          {
            label: "Basic Salary + Dearness Allowance (Annual ₹)",
            val: basicAnnual,
            set: setBasicAnnual,
          },
          {
            label: "HRA Received from Employer (Annual ₹)",
            val: hraReceived,
            set: setHraReceived,
          },
          {
            label: "Actual Rent Paid (Annual ₹)",
            val: rentPaid,
            set: setRentPaid,
          },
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

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
            City Category
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setIsMetro(true)}
              className={`rounded-xl border py-2 text-xs font-semibold ${
                isMetro
                  ? "border-[var(--brand-royal)] bg-[var(--brand-royal)]/10 text-[var(--brand-royal)]"
                  : "border-[var(--border)] text-[var(--text-secondary)]"
              }`}
            >
              Metro (Delhi, Mumbai, Kolkata, Chennai)
            </button>
            <button
              type="button"
              onClick={() => setIsMetro(false)}
              className={`rounded-xl border py-2 text-xs font-semibold ${
                !isMetro
                  ? "border-[var(--brand-royal)] bg-[var(--brand-royal)]/10 text-[var(--brand-royal)]"
                  : "border-[var(--border)] text-[var(--text-secondary)]"
              }`}
            >
              Non-Metro City
            </button>
          </div>
        </div>
      </div>

      <div className="space-y-6 lg:col-span-7">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-[var(--brand-emerald)]/30 bg-[var(--brand-emerald)]/10 p-6">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--brand-emerald)]">
              Exempt HRA (Old Regime)
            </p>
            <p className="mt-2 font-heading text-3xl font-extrabold text-[var(--text-primary)]">
              {formatINR(res.exemptHra)}
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
              Taxable HRA Component
            </p>
            <p className="mt-2 font-heading text-3xl font-extrabold text-[var(--text-primary)]">
              {formatINR(res.taxableHra)}
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
          <h3 className="font-heading text-base font-bold text-[var(--text-primary)]">
            Rule 2A Three-Condition Check (Least of the 3 is Exempt)
          </h3>
          <dl className="mt-4 divide-y divide-[var(--border)] text-sm">
            <div className="flex justify-between py-3">
              <dt className="text-[var(--text-secondary)]">
                1. Actual HRA Received
              </dt>
              <dd className="font-semibold">{formatINR(res.rule1ActualHra)}</dd>
            </div>
            <div className="flex justify-between py-3">
              <dt className="text-[var(--text-secondary)]">
                2. Rent Paid minus 10% of Basic + DA
              </dt>
              <dd className="font-semibold">{formatINR(res.rule2RentExcess)}</dd>
            </div>
            <div className="flex justify-between py-3">
              <dt className="text-[var(--text-secondary)]">
                3. {isMetro ? "50%" : "40%"} of Basic + DA
              </dt>
              <dd className="font-semibold">{formatINR(res.rule3SalaryCap)}</dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}

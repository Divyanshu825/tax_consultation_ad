"use client";

import { useMemo, useState } from "react";
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { calculateEmi } from "@/features/calculators/engine";
import { formatINR } from "@/lib/utils/format";
import { DownloadPdfButton } from "@/components/calculators/DownloadPdfButton";

const MAX_LOAN_AMOUNT = 1_000_000_000; // ₹100 Crore
const MAX_INTEREST_RATE = 50; // 50% p.a.
const MAX_TENURE_YEARS = 30;

export function EmiCalcClient() {
  const [principal, setPrincipal] = useState(3500000);
  const [annualRate, setAnnualRate] = useState(8.65);
  const [tenureYears, setTenureYears] = useState(15);
  const [loanError, setLoanError] = useState<string | null>(null);
  const [rateError, setRateError] = useState<string | null>(null);

  const res = useMemo(
    () =>
      calculateEmi({
        principal,
        annualRatePercent: annualRate,
        tenureMonths: tenureYears * 12,
      }),
    [principal, annualRate, tenureYears]
  );

  const pieData = [
    { name: "Principal", value: principal, color: "#2563EB" },
    { name: "Total Interest", value: res.totalInterest, color: "#10B981" },
  ];

  return (
    <div className="space-y-8">
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 lg:col-span-5">
          <h2 className="font-heading text-lg font-bold text-[var(--text-primary)]">
            Loan Parameters
          </h2>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
              Loan Amount (₹)
            </label>
            <input
              type="number"
              min={0}
              max={MAX_LOAN_AMOUNT}
              step={50000}
              value={principal}
              onChange={(e) => {
                const raw = Number(e.target.value);
                if (!Number.isFinite(raw) || raw < 0) {
                  setLoanError("Please enter a valid positive loan amount.");
                  setPrincipal(0);
                  return;
                }
                if (raw > MAX_LOAN_AMOUNT) {
                  setLoanError(
                    `Maximum supported loan amount is ${formatINR(MAX_LOAN_AMOUNT)}.`
                  );
                  setPrincipal(MAX_LOAN_AMOUNT);
                  return;
                }
                setLoanError(null);
                setPrincipal(Math.round(raw));
              }}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--brand-royal)]"
            />
            {loanError && (
              <p className="mt-1 text-xs text-red-600">{loanError}</p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
              Interest Rate (% p.a.)
            </label>
            <input
              type="number"
              min={0}
              max={MAX_INTEREST_RATE}
              step={0.05}
              value={annualRate}
              onChange={(e) => {
                const raw = Number(e.target.value);
                if (!Number.isFinite(raw) || raw < 0) {
                  setRateError("Interest rate cannot be negative.");
                  setAnnualRate(0);
                  return;
                }
                if (raw > MAX_INTEREST_RATE) {
                  setRateError(`Maximum interest rate is ${MAX_INTEREST_RATE}%.`);
                  setAnnualRate(MAX_INTEREST_RATE);
                  return;
                }
                setRateError(null);
                setAnnualRate(raw);
              }}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--brand-royal)]"
            />
            {rateError && (
              <p className="mt-1 text-xs text-red-600">{rateError}</p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
              Loan Tenure (Years) — {tenureYears * 12} Months
            </label>
            <input
              type="number"
              min={1}
              max={30}
              value={tenureYears}
              onChange={(e) =>
                setTenureYears(
                  Math.min(30, Math.max(1, Number(e.target.value) || 1))
                )
              }
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--brand-royal)]"
            />
          </div>
        </div>

        <div className="grid min-w-0 gap-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:grid-cols-2 lg:col-span-7">
          <div className="min-w-0 space-y-4">
            <div className="rounded-xl bg-[var(--brand-royal)]/10 p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--brand-royal)]">
                  Monthly EMI
                </p>
                <DownloadPdfButton
                  getReportOptions={() => ({
                    filename: "TaxPeCharcha_Loan_EMI_Report.pdf",
                    reportTitle: "Loan EMI & Amortization Report",
                    calculatorName: "Loan & EMI Calculator",
                    highlightLabel: "Monthly EMI",
                    highlightValue: formatINR(res.monthlyEmi),
                    highlightSubtext: `${tenureYears} Years (${tenureYears * 12} Months)`,
                    inputs: [
                      { label: "Loan Amount", value: formatINR(principal) },
                      { label: "Interest Rate (% p.a.)", value: `${annualRate}%` },
                      { label: "Loan Tenure", value: `${tenureYears} Years (${tenureYears * 12} Months)` },
                    ],
                    results: [
                      { label: "Monthly EMI", value: formatINR(res.monthlyEmi) },
                      { label: "Principal Amount", value: formatINR(principal) },
                      { label: "Total Interest Payable", value: formatINR(res.totalInterest) },
                      { label: "Total Repayment", value: formatINR(res.totalPayable) },
                    ],
                    table: {
                      title: `Amortization Schedule (First ${Math.min(24, res.schedule.length)} Months)`,
                      headers: ["Month", "EMI", "Principal", "Interest", "Balance"],
                      rows: res.schedule.slice(0, 24).map((row) => [
                        String(row.month),
                        formatINR(row.emi),
                        formatINR(row.principalPaid),
                        formatINR(row.interestPaid),
                        formatINR(row.balance),
                      ]),
                    },
                  })}
                />
              </div>
              <p className="mt-1 break-words font-heading text-2xl font-extrabold tabular-nums text-[var(--text-primary)] sm:text-3xl">
                {formatINR(res.monthlyEmi)}
              </p>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex items-baseline justify-between gap-2">
                <span className="shrink-0 text-[var(--text-secondary)]">Principal</span>
                <span className="truncate font-semibold tabular-nums">{formatINR(principal)}</span>
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <span className="shrink-0 text-[var(--text-secondary)]">
                  Total Interest
                </span>
                <span className="truncate font-semibold tabular-nums text-[var(--brand-emerald)]">
                  {formatINR(res.totalInterest)}
                </span>
              </div>
              <div className="flex items-baseline justify-between gap-2 border-t border-[var(--border)] pt-2">
                <span className="shrink-0 font-semibold">Total Repayment</span>
                <span className="truncate font-bold tabular-nums">{formatINR(res.totalPayable)}</span>
              </div>
            </div>
          </div>

          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={48}
                  outerRadius={76}
                  paddingAngle={4}
                >
                  {pieData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Amortization Schedule (first 24 months + sample summary) */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
        <h3 className="font-heading text-base font-bold text-[var(--text-primary)]">
          Monthly Amortization Schedule (First 24 Months of {res.schedule.length})
        </h3>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border)] text-[var(--text-secondary)]">
                <th className="py-2 pr-4">Month</th>
                <th className="py-2 pr-4">EMI</th>
                <th className="py-2 pr-4">Principal</th>
                <th className="py-2 pr-4">Interest</th>
                <th className="py-2">Closing Balance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {res.schedule.slice(0, 24).map((row) => (
                <tr key={row.month}>
                  <td className="py-2 pr-4 font-medium">#{row.month}</td>
                  <td className="py-2 pr-4">{formatINR(row.emi)}</td>
                  <td className="py-2 pr-4 text-[var(--brand-royal)]">
                    {formatINR(row.principalPaid)}
                  </td>
                  <td className="py-2 pr-4 text-[var(--brand-emerald)]">
                    {formatINR(row.interestPaid)}
                  </td>
                  <td className="py-2 font-semibold">{formatINR(row.balance)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

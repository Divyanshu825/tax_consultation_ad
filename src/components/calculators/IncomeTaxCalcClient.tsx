"use client";

import { useMemo, useState } from "react";
import { jsPDF } from "jspdf";
import toast from "react-hot-toast";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CheckCircle2, Download, IndianRupee } from "lucide-react";
import { calculateIncomeTaxComparison } from "@/features/calculators/engine";
import { formatINR } from "@/lib/utils/format";
import type { TaxRuleSet } from "@/types/calculator";

export function IncomeTaxCalcClient({ ruleSets }: { ruleSets: TaxRuleSet[] }) {
  const [selectedRuleId, setSelectedRuleId] = useState(
    ruleSets[0]?.id ?? "fy-2025-26"
  );
  const activeRule =
    ruleSets.find((r) => r.id === selectedRuleId) ?? ruleSets[0];

  const [ageGroup, setAgeGroup] = useState<"below60" | "senior" | "superSenior">(
    "below60"
  );
  const [grossSalary, setGrossSalary] = useState(1450000);
  const [businessIncome, setBusinessIncome] = useState(0);
  const [otherIncome, setOtherIncome] = useState(35000);
  const [deduction80C, setDeduction80C] = useState(150000);
  const [deduction80D, setDeduction80D] = useState(25000);
  const [nps80CCD1B, setNps80CCD1B] = useState(50000);
  const [homeLoanInterest24B, setHomeLoanInterest24B] = useState(0);
  const [hraExemption, setHraExemption] = useState(120000);
  const [otherDeductions, setOtherDeductions] = useState(0);

  const result = useMemo(
    () =>
      calculateIncomeTaxComparison(
        {
          financialYear: activeRule.financialYear,
          ageGroup,
          grossSalary,
          businessIncome,
          otherIncome,
          deduction80C,
          deduction80D,
          nps80CCD1B,
          homeLoanInterest24B,
          hraExemption,
          otherDeductions,
        },
        activeRule
      ),
    [
      activeRule,
      ageGroup,
      grossSalary,
      businessIncome,
      otherIncome,
      deduction80C,
      deduction80D,
      nps80CCD1B,
      homeLoanInterest24B,
      hraExemption,
      otherDeductions,
    ]
  );

  const chartData = [
    {
      name: "New Tax Regime",
      BaseTax: result.newRegime.taxAfterRebate,
      Surcharge: result.newRegime.surcharge,
      Cess: result.newRegime.cess,
    },
    {
      name: "Old Tax Regime",
      BaseTax: result.oldRegime.taxAfterRebate,
      Surcharge: result.oldRegime.surcharge,
      Cess: result.oldRegime.cess,
    },
  ];

  const handleDownloadReport = () => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text("TaxPeCharcha - Income Tax Comparison Report", 14, 20);
    doc.setFontSize(10);
    doc.text(
      `Financial Year: ${result.financialYear} (AY ${result.assessmentYear}) | Rule Version: ${activeRule.version}`,
      14,
      28
    );
    doc.text(
      `Gross Income: ${formatINR(result.newRegime.grossIncome)} | Age Bracket: ${ageGroup}`,
      14,
      35
    );

    doc.setFontSize(12);
    doc.text("1. New Tax Regime Breakdown", 14, 48);
    doc.setFontSize(10);
    doc.text(
      `Standard Deduction: ${formatINR(result.newRegime.standardDeduction)} | Taxable: ${formatINR(result.newRegime.taxableIncome)}`,
      14,
      55
    );
    doc.text(
      `Base Tax: ${formatINR(result.newRegime.baseTax)} | Rebate 87A: ${formatINR(result.newRegime.rebate87A)} | Cess (4%): ${formatINR(result.newRegime.cess)}`,
      14,
      62
    );
    doc.text(`Total Payable (New): ${formatINR(result.newRegime.totalTax)}`, 14, 69);

    doc.setFontSize(12);
    doc.text("2. Old Tax Regime Breakdown", 14, 83);
    doc.setFontSize(10);
    doc.text(
      `Total Deductions: ${formatINR(result.oldRegime.totalDeductions)} | Taxable: ${formatINR(result.oldRegime.taxableIncome)}`,
      14,
      90
    );
    doc.text(
      `Base Tax: ${formatINR(result.oldRegime.baseTax)} | Rebate 87A: ${formatINR(result.oldRegime.rebate87A)} | Cess (4%): ${formatINR(result.oldRegime.cess)}`,
      14,
      97
    );
    doc.text(`Total Payable (Old): ${formatINR(result.oldRegime.totalTax)}`, 14, 104);

    doc.setFontSize(11);
    doc.text(
      `Recommendation: ${
        result.recommendedRegime === "new" ? "New Tax Regime" : "Old Tax Regime"
      } saves ${formatINR(result.taxSavings)}`,
      14,
      120
    );
    doc.setFontSize(8);
    doc.text(
      "Educational calculation via TaxPeCharcha. Verify with a Chartered Accountant before filing.",
      14,
      135
    );

    doc.save(`TaxPeCharcha-IncomeTax-FY${result.financialYear}.pdf`);
    fetch("/api/public/calculators/log", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ calculator: "income-tax" }),
    }).catch(() => {});
    toast.success("PDF calculation report downloaded");
  };

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      {/* Inputs */}
      <div className="space-y-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 lg:col-span-5">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-lg font-bold text-[var(--text-primary)]">
            Income &amp; Deductions
          </h2>
          <span className="rounded-md bg-[var(--bg-secondary)] px-2.5 py-1 text-xs font-semibold text-[var(--text-secondary)]">
            Rule {activeRule.version}
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
              Financial Year
            </label>
            <select
              value={selectedRuleId}
              onChange={(e) => setSelectedRuleId(e.target.value)}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3 py-2 text-sm outline-none focus:border-[var(--brand-royal)]"
            >
              {ruleSets.map((rs) => (
                <option key={rs.id} value={rs.id}>
                  FY {rs.financialYear} (AY {rs.assessmentYear})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
              Age Bracket (Old Regime)
            </label>
            <select
              value={ageGroup}
              onChange={(e) =>
                setAgeGroup(
                  e.target.value as "below60" | "senior" | "superSenior"
                )
              }
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3 py-2 text-sm outline-none focus:border-[var(--brand-royal)]"
            >
              <option value="below60">Below 60 Years</option>
              <option value="senior">Senior (60 - 80)</option>
              <option value="superSenior">Super Senior (80+)</option>
            </select>
          </div>
        </div>

        <div className="space-y-3 border-t border-[var(--border)] pt-4">
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--brand-royal)]">
            Annual Income Sources (₹)
          </p>
          {[
            {
              label: "Gross Annual Salary / Pension",
              value: grossSalary,
              setter: setGrossSalary,
            },
            {
              label: "Net Business / Profession Income",
              value: businessIncome,
              setter: setBusinessIncome,
            },
            {
              label: "Interest & Other Income",
              value: otherIncome,
              setter: setOtherIncome,
            },
          ].map((field) => (
            <div key={field.label}>
              <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                {field.label}
              </label>
              <input
                type="number"
                min={0}
                value={field.value}
                onChange={(e) =>
                  field.setter(Math.max(0, Number(e.target.value) || 0))
                }
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3.5 py-2 text-sm font-medium outline-none focus:border-[var(--brand-royal)]"
              />
            </div>
          ))}
        </div>

        <div className="space-y-3 border-t border-[var(--border)] pt-4">
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--brand-emerald)]">
            Old Regime Eligible Deductions (₹)
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              {
                label: "80C (Max ₹1.5L)",
                value: deduction80C,
                setter: setDeduction80C,
              },
              {
                label: "80D Health (Max ₹1L)",
                value: deduction80D,
                setter: setDeduction80D,
              },
              {
                label: "NPS 80CCD(1B) (Max ₹50k)",
                value: nps80CCD1B,
                setter: setNps80CCD1B,
              },
              {
                label: "Home Loan Sec 24(b) (Max ₹2L)",
                value: homeLoanInterest24B,
                setter: setHomeLoanInterest24B,
              },
              {
                label: "HRA Exemption",
                value: hraExemption,
                setter: setHraExemption,
              },
              {
                label: "Other Deductions",
                value: otherDeductions,
                setter: setOtherDeductions,
              },
            ].map((field) => (
              <div key={field.label}>
                <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                  {field.label}
                </label>
                <input
                  type="number"
                  min={0}
                  value={field.value}
                  onChange={(e) =>
                    field.setter(Math.max(0, Number(e.target.value) || 0))
                  }
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3 py-2 text-sm outline-none focus:border-[var(--brand-royal)]"
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Results & Comparison */}
      <div className="space-y-6 lg:col-span-7">
        {/* Recommendation Banner */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--brand-emerald)]/35 bg-[var(--brand-emerald)]/10 p-6">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-[var(--brand-emerald)]" />
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--brand-emerald)]">
                Recommended for FY {result.financialYear}
              </p>
              <h3 className="mt-1 font-heading text-xl font-extrabold text-[var(--text-primary)]">
                {result.recommendedRegime === "new"
                  ? "New Tax Regime saves you "
                  : "Old Tax Regime saves you "}
                {formatINR(result.taxSavings)}
              </h3>
              <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                {activeRule.notes}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleDownloadReport}
            className="inline-flex items-center gap-2 rounded-xl bg-[var(--brand-navy)] px-4 py-2.5 text-xs font-semibold text-white transition hover:opacity-90 dark:bg-[var(--brand-royal)]"
          >
            <Download className="h-4 w-4" />
            Download PDF Report
          </button>
        </div>

        {/* Side-by-Side Metric Cards */}
        <div className="grid gap-4 sm:grid-cols-2">
          {[
            { label: "New Tax Regime", data: result.newRegime },
            { label: "Old Tax Regime", data: result.oldRegime },
          ].map(({ label, data }) => {
            const isRec = data.regime === result.recommendedRegime;
            return (
              <div
                key={data.regime}
                className={`rounded-2xl border bg-[var(--surface)] p-5 ${
                  isRec
                    ? "border-[var(--brand-royal)] ring-1 ring-[var(--brand-royal)]/30"
                    : "border-[var(--border)]"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-heading text-sm font-bold text-[var(--text-primary)]">
                    {label}
                  </span>
                  {isRec ? (
                    <span className="rounded-full bg-[var(--brand-emerald)]/15 px-2.5 py-0.5 text-[10px] font-bold uppercase text-[var(--brand-emerald)]">
                      Optimal
                    </span>
                  ) : null}
                </div>
                <div className="mt-3 flex items-baseline gap-1 font-heading text-2xl font-extrabold text-[var(--text-primary)]">
                  <IndianRupee className="h-5 w-5 text-[var(--brand-royal)]" />
                  {data.totalTax.toLocaleString("en-IN")}
                </div>
                <p className="text-xs text-[var(--text-secondary)]">
                  Effective tax rate: {data.effectiveRate}%
                </p>

                <dl className="mt-4 space-y-1.5 border-t border-[var(--border)] pt-3 text-xs">
                  <div className="flex justify-between">
                    <dt className="text-[var(--text-secondary)]">Gross Income</dt>
                    <dd className="font-semibold">{formatINR(data.grossIncome)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[var(--text-secondary)]">Deductions</dt>
                    <dd className="font-semibold">-{formatINR(data.totalDeductions)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[var(--text-secondary)]">Taxable Income</dt>
                    <dd className="font-semibold">{formatINR(data.taxableIncome)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[var(--text-secondary)]">Slab Tax</dt>
                    <dd className="font-semibold">{formatINR(data.baseTax)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[var(--text-secondary)]">Rebate u/s 87A</dt>
                    <dd className="font-semibold text-[var(--brand-emerald)]">
                      -{formatINR(data.rebate87A)}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[var(--text-secondary)]">Surcharge + 4% Cess</dt>
                    <dd className="font-semibold">
                      {formatINR(data.surcharge + data.cess)}
                    </dd>
                  </div>
                </dl>
              </div>
            );
          })}
        </div>

        {/* Comparison Chart */}
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <h3 className="mb-4 font-heading text-sm font-bold text-[var(--text-primary)]">
            Tax Liability Comparison Breakdown
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="BaseTax" stackId="a" fill="#2563EB" name="Income Tax" />
                <Bar dataKey="Surcharge" stackId="a" fill="#F59E0B" name="Surcharge" />
                <Bar dataKey="Cess" stackId="a" fill="#10B981" name="4% Cess" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Slab Breakdown */}
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <h3 className="mb-3 font-heading text-sm font-bold text-[var(--text-primary)]">
            New Regime Slab-Wise Breakdown (FY {result.financialYear})
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border)] text-[var(--text-secondary)]">
                  <th className="py-2 pr-4 font-semibold">Income Slab</th>
                  <th className="py-2 pr-4 font-semibold">Taxable Slice</th>
                  <th className="py-2 pr-4 font-semibold">Rate</th>
                  <th className="py-2 font-semibold">Tax</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {result.newRegime.slabBreakdown.map((row) => (
                  <tr key={row.label}>
                    <td className="py-2 pr-4 font-medium">{row.label}</td>
                    <td className="py-2 pr-4">{formatINR(row.taxableAmount)}</td>
                    <td className="py-2 pr-4">{row.rate}%</td>
                    <td className="py-2 font-semibold">{formatINR(row.tax)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

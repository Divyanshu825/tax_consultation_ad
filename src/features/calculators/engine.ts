import type {
  IncomeTaxComparisonResult,
  IncomeTaxInput,
  RegimeComputation,
  SurchargeTier,
  TaxRuleSet,
  TaxSlab,
} from "@/types/calculator";
import { formatINR } from "@/lib/utils/format";

function computeSlabTax(taxableIncome: number, slabs: TaxSlab[]) {
  const breakdown: RegimeComputation["slabBreakdown"] = [];
  let prevLimit = 0;
  let totalTax = 0;

  for (const slab of slabs) {
    if (taxableIncome <= prevLimit) break;
    const upper = slab.upto === null ? taxableIncome : Math.min(taxableIncome, slab.upto);
    const slice = Math.max(0, upper - prevLimit);
    const tax = (slice * slab.rate) / 100;
    totalTax += tax;

    const label =
      slab.upto === null
        ? `Above ${formatINR(prevLimit)}`
        : `${formatINR(prevLimit)} – ${formatINR(slab.upto)}`;

    breakdown.push({
      label,
      taxableAmount: slice,
      rate: slab.rate,
      tax,
    });

    if (slab.upto === null) break;
    prevLimit = slab.upto;
  }

  return { breakdown, totalTax };
}

function computeSurcharge(
  taxableIncome: number,
  taxAfterRebate: number,
  tiers: SurchargeTier[],
  capRate?: number
): number {
  let matchedRate = 0;
  for (const tier of tiers) {
    if (taxableIncome > tier.above && (tier.upto === null || taxableIncome <= tier.upto)) {
      matchedRate = tier.rate;
      break;
    }
  }
  if (capRate !== undefined) {
    matchedRate = Math.min(matchedRate, capRate);
  }
  return (taxAfterRebate * matchedRate) / 100;
}

export function calculateIncomeTaxComparison(
  input: IncomeTaxInput,
  rules: TaxRuleSet
): IncomeTaxComparisonResult {
  const grossIncome =
    Math.max(0, input.grossSalary) +
    Math.max(0, input.businessIncome) +
    Math.max(0, input.otherIncome);

  // 1. NEW REGIME
  const newStdDed = input.grossSalary > 0
    ? Math.min(input.grossSalary, rules.newRegime.standardDeduction)
    : 0;
  const newTaxable = Math.max(0, grossIncome - newStdDed);
  const newSlabsRes = computeSlabTax(newTaxable, rules.newRegime.slabs);

  let newRebate = 0;
  if (newTaxable <= rules.newRegime.rebateLimit) {
    newRebate = Math.min(newSlabsRes.totalTax, rules.newRegime.maxRebate);
  } else {
    // Marginal relief just above rebateLimit so tax doesn't exceed excess income over rebateLimit
    const excessIncome = newTaxable - rules.newRegime.rebateLimit;
    if (newSlabsRes.totalTax > excessIncome) {
      newRebate = newSlabsRes.totalTax - excessIncome;
    }
  }

  const newTaxAfterRebate = Math.max(0, newSlabsRes.totalTax - newRebate);
  const newSurcharge = computeSurcharge(
    newTaxable,
    newTaxAfterRebate,
    rules.surchargeTiers,
    rules.newRegime.surchargeCapRate
  );
  const newCess = ((newTaxAfterRebate + newSurcharge) * rules.cessRate) / 100;
  const newTotal = Math.round(newTaxAfterRebate + newSurcharge + newCess);

  const newRegime: RegimeComputation = {
    regime: "new",
    grossIncome,
    standardDeduction: newStdDed,
    totalDeductions: newStdDed,
    taxableIncome: newTaxable,
    slabBreakdown: newSlabsRes.breakdown,
    baseTax: Math.round(newSlabsRes.totalTax),
    rebate87A: Math.round(newRebate),
    taxAfterRebate: Math.round(newTaxAfterRebate),
    surcharge: Math.round(newSurcharge),
    cess: Math.round(newCess),
    totalTax: newTotal,
    effectiveRate: grossIncome > 0 ? Number(((newTotal / grossIncome) * 100).toFixed(2)) : 0,
  };

  // 2. OLD REGIME
  const oldStdDed = input.grossSalary > 0
    ? Math.min(input.grossSalary, rules.oldRegime.standardDeduction)
    : 0;
  const capped80C = Math.min(150000, Math.max(0, input.deduction80C));
  const capped80D = Math.min(100000, Math.max(0, input.deduction80D));
  const cappedNps = Math.min(50000, Math.max(0, input.nps80CCD1B));
  const cappedHomeLoan = Math.min(200000, Math.max(0, input.homeLoanInterest24B));
  const hra = Math.max(0, input.hraExemption);
  const otherDed = Math.max(0, input.otherDeductions);

  const oldTotalDed =
    oldStdDed + capped80C + capped80D + cappedNps + cappedHomeLoan + hra + otherDed;
  const oldTaxable = Math.max(0, grossIncome - oldTotalDed);

  const oldSlabs =
    input.ageGroup === "superSenior"
      ? rules.oldRegime.slabsSuperSenior80Plus
      : input.ageGroup === "senior"
      ? rules.oldRegime.slabsSenior60to80
      : rules.oldRegime.slabsBelow60;

  const oldSlabsRes = computeSlabTax(oldTaxable, oldSlabs);
  const oldRebate =
    oldTaxable <= rules.oldRegime.rebateLimit
      ? Math.min(oldSlabsRes.totalTax, rules.oldRegime.maxRebate)
      : 0;
  const oldTaxAfterRebate = Math.max(0, oldSlabsRes.totalTax - oldRebate);
  const oldSurcharge = computeSurcharge(
    oldTaxable,
    oldTaxAfterRebate,
    rules.surchargeTiers
  );
  const oldCess = ((oldTaxAfterRebate + oldSurcharge) * rules.cessRate) / 100;
  const oldTotal = Math.round(oldTaxAfterRebate + oldSurcharge + oldCess);

  const oldRegime: RegimeComputation = {
    regime: "old",
    grossIncome,
    standardDeduction: oldStdDed,
    totalDeductions: oldTotalDed,
    taxableIncome: oldTaxable,
    slabBreakdown: oldSlabsRes.breakdown,
    baseTax: Math.round(oldSlabsRes.totalTax),
    rebate87A: Math.round(oldRebate),
    taxAfterRebate: Math.round(oldTaxAfterRebate),
    surcharge: Math.round(oldSurcharge),
    cess: Math.round(oldCess),
    totalTax: oldTotal,
    effectiveRate: grossIncome > 0 ? Number(((oldTotal / grossIncome) * 100).toFixed(2)) : 0,
  };

  const recommendedRegime = newTotal <= oldTotal ? "new" : "old";
  const taxSavings = Math.abs(newTotal - oldTotal);

  return {
    financialYear: rules.financialYear,
    assessmentYear: rules.assessmentYear,
    newRegime,
    oldRegime,
    recommendedRegime,
    taxSavings,
  };
}

export function calculateGst(input: {
  amount: number;
  rate: number;
  mode: "exclusive" | "inclusive";
  supplyType: "intra" | "inter";
}) {
  const amt = Math.max(0, input.amount);
  const rate = Math.max(0, input.rate);

  let baseAmount = 0;
  let gstAmount = 0;
  let totalAmount = 0;

  if (input.mode === "exclusive") {
    baseAmount = amt;
    gstAmount = (amt * rate) / 100;
    totalAmount = baseAmount + gstAmount;
  } else {
    totalAmount = amt;
    baseAmount = amt / (1 + rate / 100);
    gstAmount = totalAmount - baseAmount;
  }

  const cgst = input.supplyType === "intra" ? gstAmount / 2 : 0;
  const sgst = input.supplyType === "intra" ? gstAmount / 2 : 0;
  const igst = input.supplyType === "inter" ? gstAmount : 0;

  return {
    baseAmount: Number(baseAmount.toFixed(2)),
    gstAmount: Number(gstAmount.toFixed(2)),
    totalAmount: Number(totalAmount.toFixed(2)),
    cgst: Number(cgst.toFixed(2)),
    sgst: Number(sgst.toFixed(2)),
    igst: Number(igst.toFixed(2)),
  };
}

export function calculateHraExemption(input: {
  basicPlusDaAnnual: number;
  hraReceivedAnnual: number;
  rentPaidAnnual: number;
  isMetro: boolean;
}) {
  const basic = Math.max(0, input.basicPlusDaAnnual);
  const hraReceived = Math.max(0, input.hraReceivedAnnual);
  const rentPaid = Math.max(0, input.rentPaidAnnual);

  const rule1ActualHra = hraReceived;
  const rule2RentExcess = Math.max(0, rentPaid - basic * 0.1);
  const rule3SalaryCap = basic * (input.isMetro ? 0.5 : 0.4);

  const exemptHra = Math.round(Math.min(rule1ActualHra, rule2RentExcess, rule3SalaryCap));
  const taxableHra = Math.max(0, Math.round(hraReceived - exemptHra));

  return {
    rule1ActualHra: Math.round(rule1ActualHra),
    rule2RentExcess: Math.round(rule2RentExcess),
    rule3SalaryCap: Math.round(rule3SalaryCap),
    exemptHra,
    taxableHra,
  };
}

export function calculateEmi(input: {
  principal: number;
  annualRatePercent: number;
  tenureMonths: number;
}) {
  const P = Math.max(0, input.principal);
  const r = Math.max(0, input.annualRatePercent) / 12 / 100;
  const n = Math.max(1, Math.round(input.tenureMonths));

  const emi =
    r === 0
      ? P / n
      : (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);

  const totalPayable = emi * n;
  const totalInterest = totalPayable - P;

  const schedule: Array<{
    month: number;
    emi: number;
    principalPaid: number;
    interestPaid: number;
    balance: number;
  }> = [];

  let balance = P;
  for (let m = 1; m <= Math.min(n, 360); m++) {
    const interestPaid = balance * r;
    const principalPaid = Math.min(balance, emi - interestPaid);
    balance = Math.max(0, balance - principalPaid);
    schedule.push({
      month: m,
      emi: Math.round(emi),
      principalPaid: Math.round(principalPaid),
      interestPaid: Math.round(interestPaid),
      balance: Math.round(balance),
    });
  }

  return {
    monthlyEmi: Math.round(emi),
    totalInterest: Math.round(totalInterest),
    totalPayable: Math.round(totalPayable),
    schedule,
  };
}

export function calculateAdvanceTaxSchedule(estimatedNetTax: number) {
  const tax = Math.max(0, Math.round(estimatedNetTax));
  const applicable = tax >= 10000;
  return {
    applicable,
    totalTax: tax,
    installments: [
      {
        dueDate: "15 June",
        cumulativePercent: 15,
        cumulativeAmount: Math.round(tax * 0.15),
        installmentAmount: Math.round(tax * 0.15),
      },
      {
        dueDate: "15 September",
        cumulativePercent: 45,
        cumulativeAmount: Math.round(tax * 0.45),
        installmentAmount: Math.round(tax * 0.3),
      },
      {
        dueDate: "15 December",
        cumulativePercent: 75,
        cumulativeAmount: Math.round(tax * 0.75),
        installmentAmount: Math.round(tax * 0.3),
      },
      {
        dueDate: "15 March",
        cumulativePercent: 100,
        cumulativeAmount: tax,
        installmentAmount: Math.round(tax * 0.25),
      },
    ],
  };
}

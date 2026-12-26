export interface TaxSlab {
  upto: number | null; // null = above previous limit
  rate: number; // percentage e.g. 5, 10, 20, 30
}

export interface SurchargeTier {
  above: number;
  upto: number | null;
  rate: number;
}

export interface TdsSectionRule {
  section: string;
  title: string;
  threshold: number;
  rateIndividual: number;
  rateOthers: number;
  rateNoPan: number;
  notes: string;
}

export interface TaxRuleSet {
  id: string; // e.g. "fy-2025-26"
  financialYear: string; // "2025-26"
  assessmentYear: string; // "2026-27"
  version: string;
  verifiedBy?: string;
  published: boolean;
  notes: string;
  newRegime: {
    standardDeduction: number;
    rebateLimit: number;
    maxRebate: number;
    slabs: TaxSlab[];
    surchargeCapRate: number;
  };
  oldRegime: {
    standardDeduction: number;
    rebateLimit: number;
    maxRebate: number;
    slabsBelow60: TaxSlab[];
    slabsSenior60to80: TaxSlab[];
    slabsSuperSenior80Plus: TaxSlab[];
  };
  surchargeTiers: SurchargeTier[];
  cessRate: number; // 4
  gstRates: number[];
  tdsSections: TdsSectionRule[];
  capitalGains: {
    equityStcgRate: number;
    equityLtcgRate: number;
    equityLtcgExemption: number;
    propertyLtcgRateNoIndexation: number;
  };
  updatedAt: string;
}

export interface IncomeTaxInput {
  financialYear: string;
  ageGroup: "below60" | "senior" | "superSenior";
  grossSalary: number;
  businessIncome: number;
  otherIncome: number;
  deduction80C: number;
  deduction80D: number;
  nps80CCD1B: number;
  homeLoanInterest24B: number;
  hraExemption: number;
  otherDeductions: number;
}

export interface RegimeComputation {
  regime: "new" | "old";
  grossIncome: number;
  standardDeduction: number;
  totalDeductions: number;
  taxableIncome: number;
  slabBreakdown: Array<{ label: string; taxableAmount: number; rate: number; tax: number }>;
  baseTax: number;
  rebate87A: number;
  taxAfterRebate: number;
  surcharge: number;
  cess: number;
  totalTax: number;
  effectiveRate: number;
}

export interface IncomeTaxComparisonResult {
  financialYear: string;
  assessmentYear: string;
  newRegime: RegimeComputation;
  oldRegime: RegimeComputation;
  recommendedRegime: "new" | "old";
  taxSavings: number;
}

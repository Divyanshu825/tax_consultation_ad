export type SupportedLanguage = "en" | "hi";

export type UserRole = "user" | "author" | "editor" | "admin" | "super_admin";

export const ROLE_HIERARCHY: Record<UserRole, number> = {
  user: 1,
  author: 2,
  editor: 3,
  admin: 4,
  super_admin: 5,
};

export const STAFF_ROLES: UserRole[] = [
  "author",
  "editor",
  "admin",
  "super_admin",
];

export const ADMIN_ROLES: UserRole[] = ["admin", "super_admin"];

export const SITE_CONFIG = {
  name: "TaxPeCharcha",
  tagline: "Indian Tax, GST, Finance & Compliance Intelligence",
  defaultTitle: "TaxPeCharcha — Indian Tax, GST, Finance & Compliance Platform",
  description:
    "Authoritative Income Tax updates, GST notifications, financial calculators, compliance calendar, AI tax assistant, and expert advisory for India.",
  defaultUrl: "http://localhost:3000",
  sessionCookieName: "tpc_session",
  sessionMaxAgeSeconds: 60 * 60 * 24 * 5,
};

export const CALCULATOR_CARDS = [
  {
    slug: "income-tax",
    title: "Income Tax Calculator",
    titleHi: "आयकर कैलकुलेटर",
    description:
      "Compare Old vs New Tax Regime slab-by-slab with deductions, 87A rebate, surcharge, and 4% cess.",
    badge: "FY 2024-25 / 2025-26 / 2026-27",
    href: "/calculators/income-tax",
  },
  {
    slug: "gst",
    title: "GST Calculator",
    titleHi: "जीएसटी कैलकुलेटर",
    description:
      "Inclusive & exclusive GST, reverse GST, and CGST / SGST / IGST invoice breakdown.",
    badge: "5% • 12% • 18% • 28%",
    href: "/calculators/gst",
  },
  {
    slug: "hra",
    title: "HRA Exemption Calculator",
    titleHi: "एचआरए छूट कैलकुलेटर",
    description:
      "Section 10(13A) exemption calculation across metro and non-metro cities.",
    badge: "Sec 10(13A)",
    href: "/calculators/hra",
  },
  {
    slug: "emi",
    title: "Loan & EMI Calculator",
    titleHi: "ईएमआई कैलकुलेटर",
    description:
      "Monthly EMI, total interest, visual charts, and full amortization schedule.",
    badge: "Amortization",
    href: "/calculators/emi",
  },
  {
    slug: "tds",
    title: "TDS Calculator",
    titleHi: "टीडीएस कैलकुलेटर",
    description:
      "Section-wise TDS deduction rates for salary, rent, contractor, and professional fees.",
    badge: "Sec 192–194J",
    href: "/calculators/tds",
  },
  {
    slug: "capital-gains",
    title: "Capital Gains Calculator",
    titleHi: "पूंजीगत लाभ कैलकुलेटर",
    description:
      "Estimate STCG & LTCG tax across equity, mutual funds, and immovable property.",
    badge: "STCG / LTCG",
    href: "/calculators/capital-gains",
  },
  {
    slug: "advance-tax",
    title: "Advance Tax Calculator",
    titleHi: "अग्रिम कर कैलकुलेटर",
    description:
      "Compute quarterly advance tax installments (15%, 45%, 75%, 100%) by due dates.",
    badge: "Sec 208–211",
    href: "/calculators/advance-tax",
  },
] as const;

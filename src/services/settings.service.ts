import { cacheLife, cacheTag } from "next/cache";
import { isFirebaseAdminConfigured } from "@/config/env";
import { SITE_CONFIG } from "@/config/site";
import { DEFAULT_TAX_RULES } from "@/features/calculators/default-rules";
import { getAdminDb } from "@/lib/firebase/admin";
import { CACHE_TAGS } from "@/services/revalidate";
import type { TaxRuleSet } from "@/types/calculator";
import type {
  AppNavItem,
  AppSettings,
  Category,
  HomepageSectionConfig,
} from "@/types/database";

export function getDefaultNavigation(): AppNavItem[] {
  return [
    { id: "nav-home", label: "Home", labelHi: "होम", href: "/", order: 1, enabled: true },
    { id: "nav-blog", label: "Articles", labelHi: "लेख", href: "/blog", order: 2, enabled: true, hasDropdown: true },
    { id: "nav-calc", label: "Calculators", labelHi: "कैलकुलेटर", href: "/calculators", order: 3, enabled: true, hasDropdown: true },
    { id: "nav-calendar", label: "Compliance", labelHi: "अनुपालन", href: "/tax-calendar", order: 4, enabled: true, hasDropdown: true },
    { id: "nav-resources", label: "Knowledge", labelHi: "ज्ञान केंद्र", href: "/resources", order: 5, enabled: true, hasDropdown: true },
    { id: "nav-experts", label: "Consult", labelHi: "परामर्श", href: "/experts", order: 6, enabled: true },
  ];
}

export function getDefaultHomepageSections(): HomepageSectionConfig[] {
  return [
    { id: "sec-ticker", key: "ticker", title: "Live Tax Updates", subtitle: "Recent notices & deadlines", enabled: true, order: 1, itemLimit: 8 },
    { id: "sec-hero", key: "hero", title: "Navigate Indian Taxation & Compliance With Clarity", subtitle: "Authoritative Income Tax updates, GST intelligence, verified calculators, and AI-assisted research built for India.", enabled: true, order: 2, itemLimit: 3 },
    { id: "sec-stats", key: "stats", title: "Platform Pulse", subtitle: "Live ecosystem coverage", enabled: true, order: 3, itemLimit: 4 },
    { id: "sec-featured", key: "featured", title: "Featured & Trending", subtitle: "High-impact briefings from our editorial desk", enabled: true, order: 4, itemLimit: 4 },
    { id: "sec-income-tax", key: "income_tax", title: "Income Tax Desk", subtitle: "Direct tax slabs, ITR rules, deductions & CBDT circulars", enabled: true, order: 5, itemLimit: 4 },
    { id: "sec-gst", key: "gst", title: "GST Intelligence", subtitle: "GSTR filings, Input Tax Credit & Council notifications", enabled: true, order: 6, itemLimit: 4 },
    { id: "sec-finance", key: "finance", title: "Finance & Corporate Compliance", subtitle: "Personal wealth, RBI policy & regulatory briefings", enabled: true, order: 7, itemLimit: 3 },
    { id: "sec-notifications", key: "notifications", title: "Government Notifications & Circulars", subtitle: "Curated alerts with official portal references", enabled: true, order: 8, itemLimit: 4 },
    { id: "sec-deadlines", key: "deadlines", title: "Upcoming Tax Deadlines", subtitle: "Interactive filing schedule across Income Tax, GST & TDS", enabled: true, order: 9, itemLimit: 5 },
    { id: "sec-calculators", key: "calculators", title: "Precision Tax Calculators", subtitle: "Versioned Indian tax computations & regime comparisons", enabled: true, order: 10, itemLimit: 6 },
    { id: "sec-ai", key: "ai_assistant", title: "AI Tax Assistant (English & हिंदी)", subtitle: "Ask Income Tax & GST questions grounded in educational tax references", enabled: true, order: 11, itemLimit: 1 },
    { id: "sec-knowledge", key: "knowledge_center", title: "Knowledge & Download Center", subtitle: "Tax forms, guides, FAQs & statutory glossary", enabled: true, order: 12, itemLimit: 4 },
    { id: "sec-most-read", key: "most_read", title: "Most-Read Briefings", subtitle: "Reader favorites across India", enabled: true, order: 13, itemLimit: 5 },
    { id: "sec-consultation", key: "consultation", title: "Consult Verified Tax Experts", subtitle: "Submit a structured inquiry for Chartered Accountant & advisory review", enabled: true, order: 14, itemLimit: 3 },
    { id: "sec-newsletter", key: "newsletter", title: "The Weekly TaxPeCharcha Dispatch", subtitle: "Verified tax updates & filing alerts delivered to your inbox", enabled: true, order: 15, itemLimit: 1 },
  ];
}

export function getDefaultAppSettings(now = "2026-01-01T00:00:00.000Z"): AppSettings {
  return {
    id: "default",
    siteName: SITE_CONFIG.name,
    tagline: SITE_CONFIG.tagline,
    siteUrl: process.env.NEXT_PUBLIC_SITE_URL?.trim() || SITE_CONFIG.defaultUrl,
    contactEmail: "editorial@taxpecharcha.in",
    contactPhone: "",
    contactAddress: "New Delhi, India",
    footerAbout:
      "TaxPeCharcha is an independent Indian tax, GST, finance, and compliance platform combining editorial rigor, interactive tax utilities, and structured knowledge.",
    copyrightText: "© TaxPeCharcha. All rights reserved.",
    socialLinks: {
      twitter: "",
      linkedin: "",
      youtube: "",
      telegram: "",
    },
    seo: {
      defaultTitle: SITE_CONFIG.defaultTitle,
      titleTemplate: "%s | TaxPeCharcha",
      defaultDescription: SITE_CONFIG.description,
      defaultOgImage: "",
      robotsIndex: true,
    },
    navigation: getDefaultNavigation(),
    homepageSections: getDefaultHomepageSections(),
    announcementEnabled: true,
    updatedAt: now,
  };
}

export function getDefaultCategories(now = "2026-01-01T00:00:00.000Z"): Category[] {
  return [
    {
      id: "income-tax",
      name: "Income Tax",
      nameHi: "आयकर",
      slug: "income-tax",
      description:
        "ITR filing, Old vs New Regime slabs, Section 80C/80D deductions, capital gains, and CBDT circulars.",
      accentColor: "#2563EB",
      parentId: null,
      order: 1,
      enabled: true,
      seoTitle: "Income Tax Updates, Guides & Circulars | TaxPeCharcha",
      metaDescription: "Comprehensive Indian Income Tax updates, ITR guides, and CBDT circulars.",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "gst",
      name: "GST",
      nameHi: "जीएसटी",
      slug: "gst",
      description:
        "GSTR-1/3B compliance, Input Tax Credit (ITC), e-invoicing, HSN rules, and GST Council decisions.",
      accentColor: "#10B981",
      parentId: null,
      order: 2,
      enabled: true,
      seoTitle: "GST Compliance, Returns & Notifications | TaxPeCharcha",
      metaDescription: "Practical GST return guides, ITC rules, and CBIC updates.",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "finance-compliance",
      name: "Finance & Compliance",
      nameHi: "वित्त और अनुपालन",
      slug: "finance-compliance",
      description:
        "Personal finance, TDS/TCS compliance, ROC filings, RBI policy, and Union Budget analysis.",
      accentColor: "#0B132B",
      parentId: null,
      order: 3,
      enabled: true,
      seoTitle: "Finance & Corporate Compliance | TaxPeCharcha",
      metaDescription: "Personal finance, TDS compliance, ROC, and regulatory commentary in India.",
      createdAt: now,
      updatedAt: now,
    },
  ];
}

export async function getPublicAppSettings(): Promise<AppSettings> {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAGS.settings);

  if (!isFirebaseAdminConfigured()) {
    return getDefaultAppSettings();
  }

  const db = getAdminDb();
  if (!db) return getDefaultAppSettings();

  const snap = await db.collection("appSettings").doc("default").get();
  if (!snap.exists) return getDefaultAppSettings();
  return snap.data() as AppSettings;
}

export async function getLiveAppSettings(): Promise<AppSettings> {
  const db = getAdminDb();
  if (!db) return getDefaultAppSettings();
  const snap = await db.collection("appSettings").doc("default").get();
  if (!snap.exists) return getDefaultAppSettings();
  return snap.data() as AppSettings;
}

export async function getPublicTaxRules(): Promise<TaxRuleSet[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAGS.taxRules);

  if (!isFirebaseAdminConfigured()) return DEFAULT_TAX_RULES;
  const db = getAdminDb();
  if (!db) return DEFAULT_TAX_RULES;

  const snap = await db.collection("taxRules").get();
  if (snap.empty) return DEFAULT_TAX_RULES;

  const rules = snap.docs
    .map((d) => d.data() as TaxRuleSet)
    .filter((r) => r.published)
    .sort((a, b) => b.financialYear.localeCompare(a.financialYear));

  return rules.length > 0 ? rules : DEFAULT_TAX_RULES;
}

/**
 * Idempotent bootstrap seed for initial categories, versioned tax rules, and appSettings.
 * Does NOT inject fake production blog articles, fake leads, or fake notifications.
 */
export async function seedInitialPlatformConfig(): Promise<{
  seeded: boolean;
  counts: Record<string, number>;
}> {
  if (!isFirebaseAdminConfigured()) {
    return { seeded: false, counts: {} };
  }
  const db = getAdminDb();
  if (!db) return { seeded: false, counts: {} };

  const now = new Date().toISOString();
  const counts: Record<string, number> = {
    categories: 0,
    taxRules: 0,
    appSettings: 0,
  };

  const catSnap = await db.collection("categories").limit(1).get();
  if (catSnap.empty) {
    const batch = db.batch();
    for (const cat of getDefaultCategories(now)) {
      batch.set(db.collection("categories").doc(cat.id), cat);
      counts.categories += 1;
    }
    await batch.commit();
  }

  const rulesSnap = await db.collection("taxRules").limit(1).get();
  if (rulesSnap.empty) {
    const batch = db.batch();
    for (const rule of DEFAULT_TAX_RULES) {
      batch.set(db.collection("taxRules").doc(rule.id), { ...rule, updatedAt: now });
      counts.taxRules += 1;
    }
    await batch.commit();
  }

  const settingsSnap = await db.collection("appSettings").doc("default").get();
  if (!settingsSnap.exists) {
    await db.collection("appSettings").doc("default").set(getDefaultAppSettings(now));
    counts.appSettings = 1;
  }

  return { seeded: true, counts };
}

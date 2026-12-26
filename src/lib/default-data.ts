import type {
  Blog,
  Category,
  FaqEntry,
  Service,
  Testimonial,
} from "@/types/database";

export const SITE_IMAGES = {
  heroMain:
    "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=1200&q=80",
  aboutOffice:
    "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80",
  whyChoose:
    "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1200&q=80",
  aboutStory:
    "https://images.unsplash.com/photo-1521791136064-7986c2920216?auto=format&fit=crop&w=1200&q=80",
};

export const DEFAULT_SERVICES: Service[] = [
  {
    id: "svc-income-tax-return-filing",
    title: "Income Tax Return Filing",
    slug: "income-tax-return-filing",
    shortDescription:
      "Accurate ITR preparation and filing for salaried individuals, professionals, HUFs, and businesses.",
    fullDescription:
      "Filing the right ITR form with reconciled AIS, TIS, and Form 26AS data is critical for smooth processing. We help you prepare and verify your return with precision.",
    coverImage:
      "https://images.unsplash.com/photo-1554224154-26032ffc0d07?auto=format&fit=crop&w=900&q=80",
    icon: "shield",
    category: "Income Tax",
    benefits: [
      "AIS, TIS & Form 26AS reconciliation",
      "Correct ITR form selection",
      "Capital gains & TDS credit verification",
    ],
    process: [
      "Collect Form 16, AIS, and bank statements",
      "Compute taxable income and verify credits",
      "File and e-verify your ITR",
    ],
    faqs: [
      {
        question: "What documents are typically needed for ITR filing?",
        answer:
          "Commonly Form 16, bank interest certificates, AIS/TIS summary, investment proofs, and capital gains statements if applicable.",
      },
    ],
    order: 1,
    published: true,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: "svc-gst-registration",
    title: "GST Registration",
    slug: "gst-registration-compliance",
    shortDescription:
      "End-to-end assistance with GST registration, threshold assessment, HSN/SAC classification, and ongoing compliance.",
    fullDescription:
      "Understanding when GST registration is mandatory and how to maintain compliant invoicing is essential for Indian businesses. We help you assess threshold limits, prepare registration documentation, and establish clean GST workflows.",
    coverImage:
      "https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=900&q=80",
    icon: "landmark",
    category: "GST",
    benefits: [
      "Threshold & state-wise applicability check",
      "Documentation & ARN tracking guidance",
      "Invoicing & HSN/SAC setup clarity",
    ],
    process: [
      "Assess business turnover and supply type",
      "Prepare and verify registration documents",
      "Complete filing and post-registration setup",
    ],
    faqs: [],
    order: 2,
    published: true,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: "svc-gst-return-filing",
    title: "GST Return Filing",
    slug: "gst-return-filing",
    shortDescription:
      "Timely GSTR-1, GSTR-3B, and annual reconciliation support to keep your input tax credit accurate and compliant.",
    fullDescription:
      "Regular GST return filing and GSTR-2B reconciliation prevent notice triggers and protect eligible Input Tax Credit (ITC). We provide structured support for monthly and quarterly filers.",
    coverImage:
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=900&q=80",
    icon: "file",
    category: "GST",
    benefits: [
      "GSTR-1 & GSTR-3B reconciliation",
      "Input Tax Credit (ITC) verification",
      "Reduced risk of late fees and mismatches",
    ],
    process: [
      "Collate sales and purchase registers",
      "Reconcile ITC against GSTR-2B",
      "Prepare and file returns before due dates",
    ],
    faqs: [],
    order: 3,
    published: true,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: "svc-tax-planning",
    title: "Tax Planning",
    slug: "tax-planning",
    shortDescription:
      "Structured guidance on income tax provisions, regime selection, deductions, and compliance for individuals and businesses.",
    fullDescription:
      "Proactive tax planning helps individuals and businesses evaluate Old vs. New Tax Regime options, eligible deductions, and advance tax schedules well before year-end.",
    coverImage:
      "https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?auto=format&fit=crop&w=900&q=80",
    icon: "calculator",
    category: "Income Tax",
    benefits: [
      "Clarity on Old vs. New Tax Regime",
      "Deduction & exemption eligibility review",
      "Structured documentation checklist",
    ],
    process: [
      "Share your income sources and tax query",
      "Review applicable sections and regime options",
      "Receive a clear compliance roadmap",
    ],
    faqs: [],
    order: 4,
    published: true,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: "svc-tds-compliance",
    title: "TDS Compliance",
    slug: "tds-compliance",
    shortDescription:
      "Quarterly TDS return filing (24Q, 26Q), challan verification, and Form 16/16A generation support.",
    fullDescription:
      "Timely tax deduction at source, challan deposit, and quarterly statement filing are mandatory for businesses and specified individuals. We help streamline your TDS compliance cycle.",
    coverImage:
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=900&q=80",
    icon: "layers",
    category: "Income Tax",
    benefits: [
      "Section-wise TDS rate verification",
      "Quarterly 24Q / 26Q return filing",
      "Form 16 & 16A compliance support",
    ],
    process: [
      "Verify deductee PANs and applicable sections",
      "Reconcile monthly TDS challans",
      "File quarterly returns and issue certificates",
    ],
    faqs: [],
    order: 5,
    published: true,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: "svc-business-tax-advisory",
    title: "Business Tax Advisory",
    slug: "business-tax-advisory",
    shortDescription:
      "Practical tax structuring and compliance planning for startups, MSMEs, partnerships, and private limited companies.",
    fullDescription:
      "Growing businesses face interconnected direct and indirect tax decisions. Our Business Tax Advisory helps founders and finance teams align their operations with Indian tax regulations.",
    coverImage:
      "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=900&q=80",
    icon: "trending",
    category: "Business & Finance",
    benefits: [
      "Entity-level tax efficiency insights",
      "Advance tax & cash-flow planning",
      "Compliance calendar alignment",
    ],
    process: [
      "Review business model and financial structure",
      "Identify statutory obligations and risks",
      "Deliver actionable compliance recommendations",
    ],
    faqs: [],
    order: 6,
    published: true,
    createdAt: "",
    updatedAt: "",
  },
];

export const DEFAULT_CATEGORIES: Category[] = [
  {
    id: "cat-income-tax",
    name: "Income Tax",
    slug: "income-tax",
    description: "ITR filing, tax slabs, deductions, TDS, and direct tax updates.",
    parentId: null,
    order: 1,
    enabled: true,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: "cat-gst",
    name: "GST",
    slug: "gst",
    description: "GST registration, returns, ITC rules, and indirect tax compliance.",
    parentId: null,
    order: 2,
    enabled: true,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: "cat-business-finance",
    name: "Business & Finance",
    slug: "business-finance",
    description: "MSME compliance, startup structuring, accounting, and financial planning.",
    parentId: null,
    order: 3,
    enabled: true,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: "cat-general",
    name: "General",
    slug: "general",
    description: "Practical financial literacy, deadlines, and statutory awareness.",
    parentId: null,
    order: 4,
    enabled: true,
    createdAt: "",
    updatedAt: "",
  },
];

export const DEFAULT_BLOGS: Blog[] = [
  {
    id: "blog-income-tax-slabs",
    title: "Understanding Income Tax Slabs in India: A Complete Guide",
    slug: "understanding-income-tax-slabs-india",
    subtitle:
      "A structured overview of how progressive tax slabs work and how to compare the Old and New Tax Regimes.",
    excerpt:
      "Understand how income tax slabs work in India and learn the key differences between the old and new tax regimes.",
    content: `
      <p><em>Demo Educational Article: This sample article is for educational demonstration only and does not constitute individualized tax advice. Always verify current financial year rates on official Income Tax India portals.</em></p>
      <h2>Introduction</h2>
      <p>India follows a progressive income taxation system, meaning higher portions of your taxable income are taxed at progressively higher rates. Understanding how slabs operate is the first step toward accurate tax planning.</p>
      <h2>Income Tax Regime Overview</h2>
      <p>Taxpayers in India generally evaluate two frameworks: the <strong>Old Tax Regime</strong> (which permits various exemptions and deductions such as Section 80C, 80D, and HRA) and the <strong>New Tax Regime</strong> (which offers simplified, lower slab rates with fewer exemptions).</p>
      <h2>Tax Slab Explanation</h2>
      <p>Under a progressive slab system, only the income falling within each bracket is taxed at that bracket's rate—not your entire income. Applicable surcharge and Health &amp; Education Cess are computed on top of the base tax.</p>
      <h2>Old vs New Regime Comparison</h2>
      <table>
        <thead>
          <tr><th>Aspect</th><th>Old Tax Regime</th><th>New Tax Regime</th></tr>
        </thead>
        <tbody>
          <tr><td>Deductions &amp; Exemptions</td><td>Wide range (80C, 80D, HRA, LTA)</td><td>Limited deductions</td></tr>
          <tr><td>Compliance Simplicity</td><td>Requires investment proofs</td><td>Simpler calculation</td></tr>
          <tr><td>Best Suited For</td><td>Taxpayers with substantial eligible deductions</td><td>Taxpayers preferring lower rates without lock-ins</td></tr>
        </tbody>
      </table>
      <h2>Important Considerations</h2>
      <ul>
        <li>Evaluate your total eligible deductions before choosing a regime.</li>
        <li>Salaried individuals can typically switch regimes annually, whereas business income taxpayers have specific restrictions.</li>
        <li>Reconcile your AIS and Form 26AS before filing your return.</li>
      </ul>
      <h2>Conclusion</h2>
      <p>Choosing between the Old and New Tax Regime depends on your income structure and eligible deductions. Running a side-by-side comparison each financial year ensures clarity and compliance.</p>
    `,
    keyTakeaways: [
      "Progressive slabs tax only the incremental income in each bracket.",
      "Compare Old vs. New Regime based on your actual deductions.",
    ],
    coverImage:
      "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=1200&q=80",
    coverImageAlt: "Financial documents and tax calculation desk",
    categoryId: "cat-income-tax",
    categoryName: "Income Tax",
    categorySlug: "income-tax",
    tagIds: [],
    tags: ["Income Tax", "Tax Slabs", "Tax Regime"],
    authorId: "demo-author",
    authorName: "TaxPeCharcha Editorial (Demo)",
    language: "en",
    financialYear: "Sample",
    assessmentYear: "Sample",
    effectiveDate: "2026-01-01",
    officialCitations: [],
    readingTimeMinutes: 6,
    status: "published",
    featured: true,
    trending: true,
    views: 0,
    helpfulCount: 0,
    notHelpfulCount: 0,
    seo: {
      seoTitle: "Understanding Income Tax Slabs in India: A Complete Guide",
      metaDescription:
        "Understand how income tax slabs work in India and learn the key differences between the old and new tax regimes.",
      focusKeyword: "income tax slabs India",
      canonicalUrl: "/blogs/understanding-income-tax-slabs-india",
      ogImage:
        "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=1200&q=80",
      noIndex: false,
      schemaType: "Article",
    },
    searchKeywords: ["income tax", "slabs", "old regime", "new regime"],
    publishedAt: "2026-01-15T10:00:00.000Z",
    scheduledFor: null,
    createdAt: "2026-01-15T10:00:00.000Z",
    updatedAt: "2026-01-15T10:00:00.000Z",
  },
  {
    id: "blog-gst-returns-guide",
    title: "GST Returns in India: Types, Due Dates and Filing Process",
    slug: "gst-returns-types-due-dates-filing-guide",
    subtitle:
      "A practical introduction to key GST returns, reconciliation, and avoiding common filing errors.",
    excerpt:
      "A practical introduction to different GST returns, their purpose and the general filing process.",
    content: `
      <p><em>Demo Educational Article: This sample guide is for educational demonstration only. Always verify exact due dates on the official GST portal (gst.gov.in).</em></p>
      <h2>Introduction</h2>
      <p>Registered businesses under the Goods and Services Tax (GST) framework are required to file periodic returns reporting their outward supplies, inward supplies, and tax liabilities.</p>
      <h2>Types of GST Returns</h2>
      <ul>
        <li><strong>GSTR-1:</strong> Statement of outward supplies (sales).</li>
        <li><strong>GSTR-3B:</strong> Monthly or quarterly summary return for tax payment.</li>
        <li><strong>GSTR-2B:</strong> Auto-drafted Input Tax Credit (ITC) statement.</li>
        <li><strong>GSTR-9:</strong> Annual GST return for eligible taxpayers.</li>
      </ul>
      <h2>Filing Process</h2>
      <p>A clean GST filing workflow involves collating sales invoices, reconciling purchase registers with GSTR-2B, verifying HSN/SAC summaries, and offsetting tax liability using eligible ITC and cash ledger.</p>
      <h2>Important Due Dates</h2>
      <p>Due dates depend on whether your business is under the monthly scheme or the QRMP (Quarterly Return Monthly Payment) scheme. Filing on time prevents late fees and interest.</p>
      <h2>Common Mistakes</h2>
      <ul>
        <li>Claiming Input Tax Credit without matching GSTR-2B.</li>
        <li>Mismatch between GSTR-1 outward liability and GSTR-3B reporting.</li>
        <li>Missing nil returns when no transactions occurred during a period.</li>
      </ul>
      <h2>Conclusion</h2>
      <p>Consistent monthly reconciliation between your accounting books and the GST portal keeps your compliance clean and protects your working capital.</p>
    `,
    keyTakeaways: [
      "Reconcile purchase registers with GSTR-2B before claiming ITC.",
      "File nil returns on time even during periods with zero turnover.",
    ],
    coverImage:
      "https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=1200&q=80",
    coverImageAlt: "GST compliance and invoice documentation",
    categoryId: "cat-gst",
    categoryName: "GST",
    categorySlug: "gst",
    tagIds: [],
    tags: ["GST", "GSTR-1", "GSTR-3B", "Compliance"],
    authorId: "demo-author",
    authorName: "TaxPeCharcha Editorial (Demo)",
    language: "en",
    financialYear: "Sample",
    assessmentYear: "Sample",
    effectiveDate: "2026-01-01",
    officialCitations: [],
    readingTimeMinutes: 5,
    status: "published",
    featured: false,
    trending: true,
    views: 0,
    helpfulCount: 0,
    notHelpfulCount: 0,
    seo: {
      seoTitle: "GST Returns in India: Types, Due Dates and Filing Process",
      metaDescription:
        "A practical introduction to different GST returns, their purpose and the general filing process.",
      focusKeyword: "GST returns India",
      canonicalUrl: "/blogs/gst-returns-types-due-dates-filing-guide",
      ogImage:
        "https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=1200&q=80",
      noIndex: false,
      schemaType: "Article",
    },
    searchKeywords: ["gst", "gstr-1", "gstr-3b", "itc", "returns"],
    publishedAt: "2026-01-12T10:00:00.000Z",
    scheduledFor: null,
    createdAt: "2026-01-12T10:00:00.000Z",
    updatedAt: "2026-01-12T10:00:00.000Z",
  },
  {
    id: "blog-financial-records-small-business",
    title: "Essential Financial Records Every Small Business Should Maintain",
    slug: "financial-records-small-business",
    subtitle:
      "How organized bookkeeping supports smoother tax filing, audit readiness, and better cash-flow visibility.",
    excerpt:
      "Learn about important financial records that help small businesses maintain better financial organization and compliance.",
    content: `
      <p><em>Demo Educational Article: This sample article is for educational demonstration only.</em></p>
      <h2>Introduction</h2>
      <p>Strong financial organization is the backbone of every compliant small business. Maintaining structured records throughout the year eliminates last-minute stress during tax season.</p>
      <h2>Sales and Purchase Records</h2>
      <p>Maintain sequential tax invoices, credit/debit notes, and vendor bills. Ensure GSTINs, HSN/SAC codes, and tax breakdowns are clearly recorded.</p>
      <h2>Expense Tracking</h2>
      <p>Separate business expenses from personal spending. Retain digital or physical receipts for rent, utilities, software subscriptions, and professional fees.</p>
      <h2>Bank Statements</h2>
      <p>Reconcile business bank accounts monthly so every deposit and withdrawal is accounted for in your books.</p>
      <h2>Tax-Related Records</h2>
      <ul>
        <li>TDS challans and quarterly return acknowledgements</li>
        <li>GST return filings and payment challans</li>
        <li>Previous years' ITR acknowledgements and computation sheets</li>
      </ul>
      <h2>Best Practices</h2>
      <p>Adopt cloud-friendly folder structures, back up digital invoices regularly, and review your profit &amp; loss statement every quarter.</p>
      <h2>Conclusion</h2>
      <p>Clean financial records not only simplify statutory compliance but also give founders clearer insight into business profitability.</p>
    `,
    keyTakeaways: [
      "Separate business and personal bank accounts from day one.",
      "Reconcile bank statements and tax challans monthly.",
    ],
    coverImage:
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80",
    coverImageAlt: "Small business financial analytics and records",
    categoryId: "cat-business-finance",
    categoryName: "Business & Finance",
    categorySlug: "business-finance",
    tagIds: [],
    tags: ["Bookkeeping", "MSME", "Financial Records"],
    authorId: "demo-author",
    authorName: "TaxPeCharcha Editorial (Demo)",
    language: "en",
    financialYear: "Sample",
    assessmentYear: "Sample",
    effectiveDate: "2026-01-01",
    officialCitations: [],
    readingTimeMinutes: 5,
    status: "published",
    featured: false,
    trending: false,
    views: 0,
    helpfulCount: 0,
    notHelpfulCount: 0,
    seo: {
      seoTitle:
        "Essential Financial Records Every Small Business Should Maintain",
      metaDescription:
        "Learn about important financial records that help small businesses maintain better financial organization and compliance.",
      focusKeyword: "small business financial records",
      canonicalUrl: "/blogs/financial-records-small-business",
      ogImage:
        "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80",
      noIndex: false,
      schemaType: "Article",
    },
    searchKeywords: ["small business", "records", "bookkeeping", "msme"],
    publishedAt: "2026-01-10T10:00:00.000Z",
    scheduledFor: null,
    createdAt: "2026-01-10T10:00:00.000Z",
    updatedAt: "2026-01-10T10:00:00.000Z",
  },
  {
    id: "blog-common-compliance-mistakes",
    title: "10 Common Tax Compliance Mistakes Businesses Should Avoid",
    slug: "common-tax-compliance-mistakes-businesses",
    subtitle:
      "Practical ways Indian businesses can prevent avoidable penalties, notices, and reconciliation gaps.",
    excerpt:
      "Explore common compliance mistakes and practical ways businesses can improve their tax and financial record management.",
    content: `
      <p><em>Demo Educational Article: This sample article is for educational demonstration only.</em></p>
      <h2>Introduction</h2>
      <p>Even well-intentioned businesses can run into compliance friction due to missed deadlines or incomplete documentation. Recognizing common pitfalls helps you build stronger internal controls.</p>
      <h2>Common Mistakes</h2>
      <ol>
        <li>Missing statutory filing due dates for GST or TDS.</li>
        <li>Mixing personal and business transactions in the same bank account.</li>
        <li>Ignoring AIS/TIS and Form 26AS mismatches before filing ITR.</li>
        <li>Claiming ineligible Input Tax Credit without valid tax invoices.</li>
        <li>Failing to deduct TDS on applicable vendor or rent payments.</li>
        <li>Not archiving supporting bills and agreements.</li>
        <li>Delaying advance tax estimations until year-end.</li>
        <li>Overlooking state-wise GST registration thresholds.</li>
        <li>Using outdated invoice formats without mandatory fields.</li>
        <li>Ignoring portal notices or compliance communications.</li>
      </ol>
      <h2>Possible Consequences</h2>
      <p>These errors can lead to late fees, interest charges, disallowed credits, and avoidable correspondence with tax authorities.</p>
      <h2>Prevention Strategies &amp; Practical Checklist</h2>
      <p>Maintain a monthly compliance calendar, automate invoice numbering, and conduct quarterly reviews of your books and tax ledgers.</p>
      <h2>Conclusion</h2>
      <p>Proactive compliance is far less costly than reactive corrections. A structured checklist keeps your business on solid ground.</p>
    `,
    keyTakeaways: [
      "Track GST, TDS, and Advance Tax dates on a monthly calendar.",
      "Reconcile AIS, Form 26AS, and GSTR-2B before every filing.",
    ],
    coverImage:
      "https://images.unsplash.com/photo-1521791136064-7986c2920216?auto=format&fit=crop&w=1200&q=80",
    coverImageAlt: "Business compliance review meeting",
    categoryId: "cat-general",
    categoryName: "General",
    categorySlug: "general",
    tagIds: [],
    tags: ["Compliance", "Best Practices", "Business"],
    authorId: "demo-author",
    authorName: "TaxPeCharcha Editorial (Demo)",
    language: "en",
    financialYear: "Sample",
    assessmentYear: "Sample",
    effectiveDate: "2026-01-01",
    officialCitations: [],
    readingTimeMinutes: 6,
    status: "published",
    featured: false,
    trending: false,
    views: 0,
    helpfulCount: 0,
    notHelpfulCount: 0,
    seo: {
      seoTitle: "10 Common Tax Compliance Mistakes Businesses Should Avoid",
      metaDescription:
        "Explore common compliance mistakes and practical ways businesses can improve their tax and financial record management.",
      focusKeyword: "tax compliance mistakes",
      canonicalUrl: "/blogs/common-tax-compliance-mistakes-businesses",
      ogImage:
        "https://images.unsplash.com/photo-1521791136064-7986c2920216?auto=format&fit=crop&w=1200&q=80",
      noIndex: false,
      schemaType: "Article",
    },
    searchKeywords: ["compliance", "mistakes", "checklist", "business"],
    publishedAt: "2026-01-08T10:00:00.000Z",
    scheduledFor: null,
    createdAt: "2026-01-08T10:00:00.000Z",
    updatedAt: "2026-01-08T10:00:00.000Z",
  },
];

export const DEFAULT_TESTIMONIALS: Testimonial[] = [
  {
    id: "demo-testimonial-1",
    clientName: "Aarav Mehta (Demo)",
    designation: "Founder",
    company: "Sample Tech Pvt. Ltd.",
    quote:
      "TaxPeCharcha's structured guides made our GST reconciliation and quarterly compliance much easier to understand.",
    rating: 5,
    approved: true,
    published: true,
    createdAt: "2026-01-10T10:00:00.000Z",
    updatedAt: "2026-01-10T10:00:00.000Z",
  },
  {
    id: "demo-testimonial-2",
    clientName: "Priya Nair (Demo)",
    designation: "Independent Consultant",
    company: "Demo Advisory",
    quote:
      "Clear, jargon-free explanations of Income Tax regimes and TDS rules. A very helpful knowledge resource.",
    rating: 5,
    approved: true,
    published: true,
    createdAt: "2026-01-09T10:00:00.000Z",
    updatedAt: "2026-01-09T10:00:00.000Z",
  },
  {
    id: "demo-testimonial-3",
    clientName: "Rohan Verma (Demo)",
    designation: "Managing Partner",
    company: "Sample Traders",
    quote:
      "The enquiry workflow is straightforward and the compliance checklists save our finance team hours every month.",
    rating: 5,
    approved: true,
    published: true,
    createdAt: "2026-01-08T10:00:00.000Z",
    updatedAt: "2026-01-08T10:00:00.000Z",
  },
];

export const DEFAULT_FAQS: FaqEntry[] = [
  {
    id: "faq-1",
    kind: "faq",
    question: "How does Income Tax Return (ITR) filing work on TaxPeCharcha?",
    answer:
      "You can explore our Income Tax guides or submit a service enquiry with your requirements. We help you understand applicable ITR forms, AIS/26AS reconciliation, and documentation.",
    category: "Income Tax",
    order: 1,
    published: true,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: "faq-2",
    kind: "faq",
    question: "When is GST registration required for a business?",
    answer:
      "GST registration depends on your aggregate turnover, nature of supply (inter-state vs. intra-state), and specific statutory categories. Submit an enquiry for a structured applicability check.",
    category: "GST",
    order: 2,
    published: true,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: "faq-3",
    kind: "faq",
    question: "What is the difference between GSTR-1 and GSTR-3B?",
    answer:
      "GSTR-1 is a detailed statement of outward supplies (sales), whereas GSTR-3B is a summary return used to declare net tax liability and pay GST.",
    category: "GST",
    order: 3,
    published: true,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: "faq-4",
    kind: "faq",
    question: "How can I request a tax consultation?",
    answer:
      "Visit any service page or our Contact Us page and fill out the structured enquiry form with your name, contact details, and query.",
    category: "Consultation",
    order: 4,
    published: true,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: "faq-5",
    kind: "faq",
    question: "What documents are generally required for tax or GST services?",
    answer:
      "Typically PAN, Aadhaar, bank statements, Form 16/26AS (for ITR), or business registration & address proofs (for GST). Exact requirements vary by service.",
    category: "Documents",
    order: 5,
    published: true,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: "faq-6",
    kind: "faq",
    question: "Are the articles on TaxPeCharcha individualized tax advice?",
    answer:
      "No. Published articles are for general educational and informational purposes. For specific situations, please submit an enquiry.",
    category: "General",
    order: 6,
    published: true,
    createdAt: "",
    updatedAt: "",
  },
];

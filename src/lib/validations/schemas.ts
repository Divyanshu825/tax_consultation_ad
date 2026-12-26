import { z } from "zod";

const optionalUrl = z
  .string()
  .trim()
  .refine(
    (v) => v === "" || v.startsWith("/") || v.startsWith("http://") || v.startsWith("https://"),
    "Must be a valid http(s) URL or relative path"
  );

export const blogSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters").max(220),
  titleHi: z.string().trim().max(260).optional().default(""),
  slug: z.string().trim().min(2).max(220).optional(),
  subtitle: z.string().trim().max(300).optional().default(""),
  excerpt: z.string().trim().min(10, "Excerpt must be at least 10 characters").max(500),
  excerptHi: z.string().trim().max(600).optional().default(""),
  content: z.string().min(1, "Article content is required"),
  contentHi: z.string().optional().default(""),
  keyTakeaways: z.array(z.string().trim().min(1).max(300)).optional().default([]),
  aiSummary: z.string().trim().max(1000).optional().default(""),
  coverImage: optionalUrl.optional().default(""),
  coverImageAlt: z.string().trim().max(220).optional().default(""),
  categoryId: z.string().trim().min(1, "Category is required"),
  tagIds: z.array(z.string().trim()).optional().default([]),
  tags: z.array(z.string().trim().min(1).max(60)).optional().default([]),
  authorId: z.string().trim().optional().default(""),
  language: z.enum(["en", "hi", "bilingual"]).default("en"),
  financialYear: z.string().trim().max(30).optional().default(""),
  assessmentYear: z.string().trim().max(30).optional().default(""),
  effectiveDate: z.string().trim().max(30).optional().default(""),
  officialCitations: z
    .array(
      z.object({
        title: z.string().trim().min(1).max(200),
        url: z.string().trim().url("Valid citation URL required"),
        authority: z.string().trim().max(120).optional().default(""),
      })
    )
    .optional()
    .default([]),
  status: z.enum(["draft", "published", "scheduled", "archived"]).default("draft"),
  featured: z.boolean().optional().default(false),
  trending: z.boolean().optional().default(false),
  scheduledFor: z.string().nullable().optional().default(null),
  seo: z
    .object({
      seoTitle: z.string().trim().max(160).optional().default(""),
      metaDescription: z.string().trim().max(320).optional().default(""),
      focusKeyword: z.string().trim().max(120).optional().default(""),
      canonicalUrl: optionalUrl.optional().default(""),
      ogImage: optionalUrl.optional().default(""),
      noIndex: z.boolean().optional().default(false),
      schemaType: z.enum(["Article", "NewsArticle", "HowTo"]).optional().default("Article"),
    })
    .default({
      seoTitle: "",
      metaDescription: "",
      focusKeyword: "",
      canonicalUrl: "",
      ogImage: "",
      noIndex: false,
      schemaType: "Article",
    }),
});

export const categorySchema = z.object({
  name: z.string().trim().min(2).max(100),
  nameHi: z.string().trim().max(120).optional().default(""),
  slug: z.string().trim().min(2).max(120).optional(),
  description: z.string().trim().max(500).optional().default(""),
  imageUrl: optionalUrl.optional().default(""),
  accentColor: z.string().trim().max(30).optional().default(""),
  parentId: z.string().trim().nullable().optional().default(null),
  order: z.number().int().min(0).max(999).default(0),
  enabled: z.boolean().default(true),
  seoTitle: z.string().trim().max(160).optional().default(""),
  metaDescription: z.string().trim().max(320).optional().default(""),
});

export const tagSchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z.string().trim().min(2).max(100).optional(),
  description: z.string().trim().max(300).optional().default(""),
});

export const authorSchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z.string().trim().min(2).max(120).optional(),
  designation: z.string().trim().min(2).max(160),
  qualifications: z.string().trim().max(160).optional().default(""),
  bio: z.string().trim().max(1000).optional().default(""),
  avatarUrl: optionalUrl.optional().default(""),
  specialties: z.array(z.string().trim().min(1).max(80)).optional().default([]),
  linkedinUrl: optionalUrl.optional().default(""),
  twitterUrl: optionalUrl.optional().default(""),
  isExpert: z.boolean().default(true),
  featured: z.boolean().default(false),
  active: z.boolean().default(true),
});

export const calendarEventSchema = z.object({
  title: z.string().trim().min(3).max(200),
  titleHi: z.string().trim().max(240).optional().default(""),
  description: z.string().trim().max(600).optional().default(""),
  category: z.enum(["income-tax", "gst", "tds", "roc", "other"]),
  formName: z.string().trim().max(80).optional().default(""),
  applicableTo: z.string().trim().min(2).max(160),
  financialYear: z.string().trim().min(4).max(30),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD"),
  officialPortalUrl: optionalUrl.optional().default(""),
  published: z.boolean().default(true),
});

export const notificationSchema = z.object({
  title: z.string().trim().min(3).max(220),
  titleHi: z.string().trim().max(260).optional().default(""),
  summary: z.string().trim().min(5).max(500),
  body: z.string().trim().min(5),
  category: z.enum(["income-tax", "gst", "cbdt", "cbic", "rbi", "platform"]),
  referenceNumber: z.string().trim().max(120).optional().default(""),
  officialPortalUrl: optionalUrl.optional().default(""),
  financialYear: z.string().trim().max(30).optional().default(""),
  priority: z.enum(["normal", "important", "urgent"]).default("normal"),
  status: z.enum(["draft", "published"]).default("published"),
  expiresAt: z.string().nullable().optional().default(null),
});

export const resourceSchema = z.object({
  title: z.string().trim().min(3).max(200),
  description: z.string().trim().min(5).max(600),
  category: z.enum(["income-tax", "gst", "tds", "forms", "guides"]),
  fileType: z.enum(["pdf", "xlsx", "docx", "csv", "other"]),
  fileUrl: z.string().trim().url("A valid downloadable file URL is required"),
  fileSizeLabel: z.string().trim().max(40).optional().default(""),
  financialYear: z.string().trim().max(30).optional().default(""),
  published: z.boolean().default(true),
});

export const faqSchema = z.object({
  question: z.string().trim().min(3).max(300),
  questionHi: z.string().trim().max(350).optional().default(""),
  answer: z.string().trim().min(5).max(3000),
  answerHi: z.string().trim().max(3500).optional().default(""),
  category: z.string().trim().min(2).max(100),
  kind: z.enum(["faq", "glossary"]).default("faq"),
  term: z.string().trim().max(140).optional().default(""),
  order: z.number().int().min(0).max(999).default(0),
  published: z.boolean().default(true),
});

export const consultationSchema = z.object({
  name: z.string().trim().min(2, "Full name is required").max(120),
  email: z.string().trim().email("Valid email address is required"),
  phone: z.string().trim().min(7, "Valid phone number is required").max(20),
  category: z.string().trim().min(2).max(120),
  expertId: z.string().trim().optional().default(""),
  preferredContact: z.enum(["email", "phone", "whatsapp"]).default("email"),
  subject: z.string().trim().min(3, "Subject is required").max(200),
  message: z.string().trim().min(10, "Please describe your query in detail").max(3000),
});

export const newsletterSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
  name: z.string().trim().max(120).optional().default(""),
  language: z.enum(["en", "hi"]).optional().default("en"),
  source: z.string().trim().max(80).optional().default("website"),
});

export const feedbackSchema = z.object({
  blogId: z.string().trim().min(1),
  helpful: z.boolean(),
  comment: z.string().trim().max(500).optional().default(""),
});

export const aiAssistantSchema = z.object({
  message: z.string().trim().min(2).max(2000),
  language: z.enum(["en", "hi"]).default("en"),
  conversationId: z.string().trim().optional(),
  articleSlug: z.string().trim().optional(),
});

export const userPreferencesSchema = z.object({
  displayName: z.string().trim().min(2).max(120).optional(),
  phone: z.string().trim().max(25).optional(),
  bio: z.string().trim().max(500).optional(),
  preferences: z
    .object({
      language: z.enum(["en", "hi"]).optional(),
      followedCategories: z.array(z.string()).optional(),
      emailAlerts: z.boolean().optional(),
      deadlineReminders: z.boolean().optional(),
    })
    .optional(),
});

export const adminUserUpdateSchema = z.object({
  role: z.enum(["user", "author", "editor", "admin", "super_admin"]).optional(),
  active: z.boolean().optional(),
  displayName: z.string().trim().min(2).max(120).optional(),
});

export const bootstrapSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(8, "Password must be at least 8 characters"),
  displayName: z.string().trim().min(2).max(120),
  secret: z.string().trim().optional().default(""),
});

export const appSettingsSchema = z.object({
  siteName: z.string().trim().min(2).max(120),
  tagline: z.string().trim().max(240),
  siteUrl: optionalUrl,
  contactEmail: z.string().trim().email().or(z.literal("")),
  contactPhone: z.string().trim().max(40),
  contactAddress: z.string().trim().max(300),
  footerAbout: z.string().trim().max(800),
  copyrightText: z.string().trim().max(200),
  socialLinks: z.object({
    twitter: optionalUrl.optional().default(""),
    linkedin: optionalUrl.optional().default(""),
    youtube: optionalUrl.optional().default(""),
    telegram: optionalUrl.optional().default(""),
  }),
  seo: z.object({
    defaultTitle: z.string().trim().max(180),
    titleTemplate: z.string().trim().max(180),
    defaultDescription: z.string().trim().max(360),
    defaultOgImage: optionalUrl.optional().default(""),
    robotsIndex: z.boolean(),
  }),
  navigation: z.array(
    z.object({
      id: z.string().trim().min(1),
      label: z.string().trim().min(1).max(80),
      labelHi: z.string().trim().max(80).optional().default(""),
      href: z.string().trim().min(1),
      order: z.number().int().min(0),
      enabled: z.boolean(),
      hasDropdown: z.boolean().optional().default(false),
    })
  ),
  homepageSections: z.array(
    z.object({
      id: z.string().trim().min(1),
      key: z.enum([
        "ticker",
        "hero",
        "stats",
        "featured",
        "income_tax",
        "gst",
        "finance",
        "notifications",
        "deadlines",
        "calculators",
        "ai_assistant",
        "knowledge_center",
        "most_read",
        "consultation",
        "newsletter",
      ]),
      title: z.string().trim().min(1).max(200),
      subtitle: z.string().trim().max(400),
      enabled: z.boolean(),
      order: z.number().int().min(0),
      itemLimit: z.number().int().min(1).max(24),
    })
  ),
  announcementEnabled: z.boolean(),
});

import type { SupportedLanguage, UserRole } from "@/config/site";

export interface UserPreferences {
  language: SupportedLanguage;
  followedCategories: string[];
  emailAlerts: boolean;
  deadlineReminders: boolean;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  phone?: string;
  bio?: string;
  role: UserRole;
  active: boolean;
  emailVerified: boolean;
  preferences: UserPreferences;
  savedDeadlines: string[];
  readNotificationIds: string[];
  createdAt: string;
  updatedAt: string;
  lastLoginAt?: string;
}

export type BlogStatus = "draft" | "published" | "scheduled" | "archived";

export interface OfficialCitation {
  title: string;
  url: string;
  authority?: string;
}

export interface Blog {
  id: string;
  title: string;
  titleHi?: string;
  slug: string;
  subtitle: string;
  excerpt: string;
  excerptHi?: string;
  content: string;
  contentHi?: string;
  keyTakeaways: string[];
  aiSummary?: string;
  coverImage: string;
  coverImageAlt: string;
  categoryId: string;
  categoryName: string;
  categorySlug: string;
  tagIds: string[];
  tags: string[];
  authorId: string;
  authorName: string;
  authorAvatar?: string;
  authorDesignation?: string;
  language: "en" | "hi" | "bilingual";
  financialYear: string;
  assessmentYear: string;
  effectiveDate: string;
  officialCitations: OfficialCitation[];
  readingTimeMinutes: number;
  status: BlogStatus;
  featured: boolean;
  trending: boolean;
  views: number;
  helpfulCount: number;
  notHelpfulCount: number;
  seo: {
    seoTitle: string;
    metaDescription: string;
    focusKeyword: string;
    canonicalUrl: string;
    ogImage: string;
    noIndex: boolean;
    schemaType: "Article" | "NewsArticle" | "HowTo";
  };
  searchKeywords: string[];
  publishedAt: string | null;
  scheduledFor: string | null;
  createdAt: string;
  updatedAt: string;
  contentSource?: "native" | "wordpress";
  wpPostId?: number;
  wpSourceUrl?: string;
  wpLastSyncedAt?: string;
  wpSyncStatus?: "synced" | "pending" | "failed" | "conflict";
  wpContentHash?: string;
}

export interface Category {
  id: string;
  name: string;
  nameHi?: string;
  slug: string;
  description: string;
  imageUrl?: string;
  accentColor?: string;
  parentId: string | null;
  order: number;
  enabled: boolean;
  seoTitle?: string;
  metaDescription?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Tag {
  id: string;
  name: string;
  slug: string;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthorProfile {
  id: string;
  uid?: string;
  name: string;
  slug: string;
  designation: string;
  qualifications: string;
  bio: string;
  avatarUrl: string;
  specialties: string[];
  linkedinUrl?: string;
  twitterUrl?: string;
  isExpert: boolean;
  featured: boolean;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Bookmark {
  id: string;
  uid: string;
  blogId: string;
  blogSlug: string;
  blogTitle: string;
  categoryName: string;
  coverImage?: string;
  createdAt: string;
}

export interface ReadingHistoryItem {
  id: string;
  uid: string;
  blogId: string;
  blogSlug: string;
  blogTitle: string;
  categoryName: string;
  progressPercent: number;
  lastReadAt: string;
}

export type NotificationCategory =
  | "income-tax"
  | "gst"
  | "cbdt"
  | "cbic"
  | "rbi"
  | "platform";

export interface PlatformNotification {
  id: string;
  title: string;
  titleHi?: string;
  summary: string;
  body: string;
  category: NotificationCategory;
  referenceNumber?: string;
  officialPortalUrl?: string;
  financialYear?: string;
  priority: "normal" | "important" | "urgent";
  status: "draft" | "published";
  expiresAt?: string | null;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TaxCalendarEvent {
  id: string;
  title: string;
  titleHi?: string;
  description: string;
  category: "income-tax" | "gst" | "tds" | "roc" | "other";
  formName?: string;
  applicableTo: string;
  financialYear: string;
  dueDate: string; // YYYY-MM-DD
  officialPortalUrl?: string;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DownloadResource {
  id: string;
  title: string;
  description: string;
  category: "income-tax" | "gst" | "tds" | "forms" | "guides";
  fileType: "pdf" | "xlsx" | "docx" | "csv" | "other";
  fileUrl: string;
  fileSizeLabel?: string;
  financialYear?: string;
  downloads: number;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface FaqEntry {
  id: string;
  question: string;
  questionHi?: string;
  answer: string;
  answerHi?: string;
  category: string;
  kind: "faq" | "glossary";
  term?: string;
  order: number;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  name?: string;
  language: SupportedLanguage;
  status: "pending" | "subscribed" | "unsubscribed";
  verificationToken?: string;
  source: string;
  createdAt: string;
  updatedAt: string;
}

export type ConsultationStatus = "new" | "contacted" | "scheduled" | "closed";

export interface ConsultationLead {
  id: string;
  uid?: string;
  name: string;
  email: string;
  phone: string;
  category: string;
  expertId?: string;
  expertName?: string;
  preferredContact: "email" | "phone" | "whatsapp";
  subject: string;
  message: string;
  status: ConsultationStatus;
  adminNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ArticleFeedback {
  id: string;
  blogId: string;
  uid?: string;
  helpful: boolean;
  comment?: string;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  citations?: { title: string; href: string }[];
  createdAt: string;
}

export interface AiConversation {
  id: string;
  uid: string;
  title: string;
  language: SupportedLanguage;
  messages: ChatMessage[];
  createdAt: string;
  updatedAt: string;
}

export interface AnalyticsDaily {
  id: string; // YYYY-MM-DD
  date: string;
  pageViews: number;
  articleViews: number;
  calculatorRuns: number;
  aiQueries: number;
  newSubscribers: number;
}

export interface AppNavItem {
  id: string;
  label: string;
  labelHi?: string;
  href: string;
  order: number;
  enabled: boolean;
  hasDropdown?: boolean;
}

export interface HomepageSectionConfig {
  id: string;
  key:
    | "ticker"
    | "hero"
    | "stats"
    | "featured"
    | "income_tax"
    | "gst"
    | "finance"
    | "notifications"
    | "deadlines"
    | "calculators"
    | "ai_assistant"
    | "knowledge_center"
    | "most_read"
    | "consultation"
    | "newsletter";
  title: string;
  subtitle: string;
  enabled: boolean;
  order: number;
  itemLimit: number;
}

export interface AppSettings {
  id: "default";
  siteName: string;
  tagline: string;
  siteUrl: string;
  contactEmail: string;
  contactPhone: string;
  contactAddress: string;
  footerAbout: string;
  copyrightText: string;
  socialLinks: {
    twitter: string;
    linkedin: string;
    youtube: string;
    telegram: string;
  };
  seo: {
    defaultTitle: string;
    titleTemplate: string;
    defaultDescription: string;
    defaultOgImage: string;
    robotsIndex: boolean;
  };
  navigation: AppNavItem[];
  homepageSections: HomepageSectionConfig[];
  announcementEnabled: boolean;
  updatedAt: string;
}

export interface AuditLog {
  id: string;
  actorUid: string;
  actorEmail: string;
  actorName: string;
  action: string;
  entityType: string;
  entityId?: string;
  entityLabel?: string;
  details?: string;
  createdAt: string;
}

export interface ServiceFaq {
  question: string;
  answer: string;
}

export interface Service {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  fullDescription: string;
  coverImage?: string;
  icon: string;
  category: string;
  benefits: string[];
  process: string[];
  faqs: ServiceFaq[];
  seoTitle?: string;
  seoDescription?: string;
  order: number;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

export type EnquiryStatus = "new" | "contacted" | "resolved";

export interface Enquiry {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  serviceInterestedIn: string;
  message: string;
  sourcePage?: string;
  status: EnquiryStatus;
  internalNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Testimonial {
  id: string;
  clientName: string;
  designation?: string;
  company?: string;
  quote: string;
  rating?: number;
  approved: boolean;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PageContent {
  id: string;
  slug: string;
  title: string;
  sections: Record<string, unknown>;
  updatedAt: string;
}

export interface MediaAsset {
  id: string;
  url: string;
  title: string;
  altText: string;
  category?: string;
  createdAt: string;
}

export type ContentSource = "native" | "wordpress";
export type WpSyncStatus = "synced" | "pending" | "failed" | "conflict";

export interface WordPressSyncLog {
  id: string;
  eventId: string;
  wpPostId: number;
  blogId?: string;
  operation: "create" | "update" | "publish" | "draft" | "delete" | "import" | "conflict";
  direction: "wp_to_tpc" | "tpc_to_wp";
  previousStatus?: string;
  currentStatus?: string;
  success: boolean;
  errorMessage?: string;
  retryCount: number;
  createdAt: string;
}

import type {
  WordPressCategory,
  WordPressPost,
  WordPressUpsertPayload,
} from "./wordpress.types";

const mockCategories: WordPressCategory[] = [
  { id: 1, name: "Income Tax", slug: "income-tax", description: "Income Tax updates", count: 1 },
  { id: 2, name: "GST", slug: "gst", description: "GST compliance", count: 1 },
  { id: 3, name: "Business & Finance", slug: "business-finance", description: "Business finance", count: 0 },
  { id: 4, name: "General", slug: "general", description: "General updates", count: 0 },
];

let mockPosts: WordPressPost[] = [
  {
    id: 101,
    date: "2026-01-20T09:00:00.000Z",
    modified: "2026-01-20T09:00:00.000Z",
    slug: "wp-sample-advance-tax-checklist",
    status: "publish",
    link: "https://mock-wp.taxpecharcha.local/wp-sample-advance-tax-checklist",
    title: { rendered: "Advance Tax Checklist for Indian Professionals (WordPress Sample)" },
    content: {
      rendered:
        "<p>This sample article is synchronized from the <strong>Mock WordPress Provider</strong>.</p><h2>Key Takeaways</h2><ul><li>Review quarterly advance tax installments.</li><li>Reconcile TDS credits in Form 26AS and AIS.</li></ul>",
    },
    excerpt: {
      rendered: "A sample WordPress-synced guide on quarterly advance tax planning.",
    },
    featured_media: 0,
    featured_media_url:
      "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=1200&q=80",
    categories: [1],
    category_names: ["Income Tax"],
    tags: [],
    tag_names: ["Advance Tax", "WordPress Sync"],
    author: 1,
    author_name: "WordPress Editorial (Mock)",
  },
];

let nextId = 102;

export const mockWordPressApi = {
  async testConnection() {
    return {
      ok: true,
      mode: "mock" as const,
      siteUrl: "https://mock-wp.taxpecharcha.local",
      postCount: mockPosts.length,
    };
  },

  async listPosts(): Promise<WordPressPost[]> {
    return [...mockPosts];
  },

  async getPost(id: number): Promise<WordPressPost | null> {
    return mockPosts.find((p) => p.id === id) ?? null;
  },

  async createPost(payload: WordPressUpsertPayload): Promise<WordPressPost> {
    const now = new Date().toISOString();
    const id = nextId++;
    const slug =
      payload.slug ||
      payload.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
    const created: WordPressPost = {
      id,
      date: payload.date || now,
      modified: now,
      slug,
      status: payload.status,
      link: `https://mock-wp.taxpecharcha.local/${slug}`,
      title: { rendered: payload.title },
      content: { rendered: payload.content },
      excerpt: { rendered: payload.excerpt || "" },
      featured_media: 0,
      categories: payload.categories || [1],
      category_names: ["Income Tax"],
      tags: payload.tags || [],
      tag_names: [],
      author: 1,
      author_name: "TaxPeCharcha Admin",
    };
    mockPosts = [created, ...mockPosts];
    return created;
  },

  async updatePost(
    id: number,
    payload: Partial<WordPressUpsertPayload>
  ): Promise<WordPressPost> {
    const idx = mockPosts.findIndex((p) => p.id === id);
    if (idx === -1) throw new Error(`Mock WordPress post ${id} not found`);
    const existing = mockPosts[idx];
    const updated: WordPressPost = {
      ...existing,
      modified: new Date().toISOString(),
      slug: payload.slug ?? existing.slug,
      status: payload.status ?? existing.status,
      title: payload.title ? { rendered: payload.title } : existing.title,
      content: payload.content
        ? { rendered: payload.content }
        : existing.content,
      excerpt:
        payload.excerpt !== undefined
          ? { rendered: payload.excerpt }
          : existing.excerpt,
    };
    mockPosts[idx] = updated;
    return updated;
  },

  async deletePost(id: number): Promise<void> {
    mockPosts = mockPosts.filter((p) => p.id !== id);
  },

  async listCategories(): Promise<WordPressCategory[]> {
    return [...mockCategories];
  },
};

import { getWordPressConfig, isWordPressRestConfigured } from "./wordpress.config";
import { mockWordPressApi } from "./wordpress.mock";
import type {
  WordPressCategory,
  WordPressPost,
  WordPressUpsertPayload,
} from "./wordpress.types";

function getAuthHeader(): string {
  const { username, appPassword } = getWordPressConfig();
  const token = Buffer.from(`${username}:${appPassword}`).toString("base64");
  return `Basic ${token}`;
}

async function wpFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const { baseUrl } = getWordPressConfig();
  if (!baseUrl) {
    throw new Error("WORDPRESS_URL is not configured.");
  }

  const res = await fetch(`${baseUrl}/wp-json/wp/v2${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      Authorization: getAuthHeader(),
      ...(init?.headers || {}),
    },
    cache: "no-store",
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`WordPress API ${res.status}: ${text || res.statusText}`);
  }

  return res.json() as Promise<T>;
}

export const wordpressClient = {
  async testConnection() {
    const cfg = getWordPressConfig();
    if (cfg.provider === "mock") {
      return mockWordPressApi.testConnection();
    }
    if (!isWordPressRestConfigured()) {
      return {
        ok: false,
        mode: "rest" as const,
        siteUrl: cfg.baseUrl || "Not configured",
        error:
          "Set WORDPRESS_URL, WORDPRESS_USERNAME, and WORDPRESS_APP_PASSWORD in .env.local.",
      };
    }
    const posts = await wpFetch<WordPressPost[]>("/posts?per_page=1&status=any");
    return {
      ok: true,
      mode: "rest" as const,
      siteUrl: cfg.baseUrl,
      postCount: posts.length,
    };
  },

  async listPosts(page = 1, perPage = 20): Promise<WordPressPost[]> {
    const cfg = getWordPressConfig();
    if (cfg.provider === "mock") return mockWordPressApi.listPosts();
    return wpFetch<WordPressPost[]>(
      `/posts?page=${page}&per_page=${perPage}&status=publish,draft,future&_embed=1`
    );
  },

  async getPost(id: number): Promise<WordPressPost | null> {
    const cfg = getWordPressConfig();
    if (cfg.provider === "mock") return mockWordPressApi.getPost(id);
    return wpFetch<WordPressPost>(`/posts/${id}?_embed=1`);
  },

  async createPost(payload: WordPressUpsertPayload): Promise<WordPressPost> {
    const cfg = getWordPressConfig();
    if (cfg.provider === "mock") return mockWordPressApi.createPost(payload);
    return wpFetch<WordPressPost>("/posts", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async updatePost(
    id: number,
    payload: Partial<WordPressUpsertPayload>
  ): Promise<WordPressPost> {
    const cfg = getWordPressConfig();
    if (cfg.provider === "mock") return mockWordPressApi.updatePost(id, payload);
    return wpFetch<WordPressPost>(`/posts/${id}`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async deletePost(id: number, force = false): Promise<void> {
    const cfg = getWordPressConfig();
    if (cfg.provider === "mock") return mockWordPressApi.deletePost(id);
    await wpFetch(`/posts/${id}?force=${force}`, { method: "DELETE" });
  },

  async listCategories(): Promise<WordPressCategory[]> {
    const cfg = getWordPressConfig();
    if (cfg.provider === "mock") return mockWordPressApi.listCategories();
    return wpFetch<WordPressCategory[]>("/categories?per_page=100");
  },

  async uploadMediaFromUrl(imageUrl: string): Promise<number | null> {
    const cfg = getWordPressConfig();
    if (cfg.provider === "mock" || !cfg.baseUrl || !imageUrl) return null;

    const imgRes = await fetch(imageUrl);
    if (!imgRes.ok) return null;
    const contentType = imgRes.headers.get("content-type") || "image/jpeg";
    const ext = contentType.includes("png")
      ? "png"
      : contentType.includes("webp")
      ? "webp"
      : "jpg";
    const buffer = await imgRes.arrayBuffer();

    const uploadRes = await fetch(`${cfg.baseUrl}/wp-json/wp/v2/media`, {
      method: "POST",
      headers: {
        Authorization: getAuthHeader(),
        "Content-Type": contentType,
        "Content-Disposition": `attachment; filename="taxpecharcha-${Date.now()}.${ext}"`,
      },
      body: buffer,
    });

    if (!uploadRes.ok) return null;
    const media = (await uploadRes.json()) as { id?: number };
    return media.id ?? null;
  },
};

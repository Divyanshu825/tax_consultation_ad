export type WordPressProviderMode = "mock" | "rest";

export interface WordPressPost {
  id: number;
  date: string;
  modified: string;
  slug: string;
  status: "publish" | "draft" | "future" | "trash" | "private";
  link: string;
  title: { rendered: string };
  content: { rendered: string };
  excerpt: { rendered: string };
  featured_media: number;
  featured_media_url?: string;
  categories: number[];
  category_names?: string[];
  tags: number[];
  tag_names?: string[];
  author: number;
  author_name?: string;
  meta?: {
    _yoast_wpseo_title?: string;
    _yoast_wpseo_metadesc?: string;
  };
}

export interface WordPressCategory {
  id: number;
  name: string;
  slug: string;
  description: string;
  count: number;
}

export interface WordPressUpsertPayload {
  title: string;
  slug?: string;
  content: string;
  excerpt?: string;
  status: "publish" | "draft" | "future";
  date?: string;
  categories?: number[];
  tags?: number[];
  featured_media?: number;
}

export interface WordPressConfig {
  provider: WordPressProviderMode;
  baseUrl: string;
  username: string;
  appPassword: string;
  webhookSecret: string;
}

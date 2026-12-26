import type { WordPressConfig, WordPressProviderMode } from "./wordpress.types";

export function getWordPressConfig(): WordPressConfig {
  const providerEnv = (process.env.WORDPRESS_PROVIDER || "mock").toLowerCase();
  const provider: WordPressProviderMode =
    providerEnv === "rest" ? "rest" : "mock";

  return {
    provider,
    baseUrl: (process.env.WORDPRESS_URL || "").replace(/\/+$/, ""),
    username: process.env.WORDPRESS_USERNAME || "",
    appPassword: process.env.WORDPRESS_APP_PASSWORD || "",
    webhookSecret: process.env.WORDPRESS_WEBHOOK_SECRET || "",
  };
}

export function isWordPressRestConfigured(): boolean {
  const cfg = getWordPressConfig();
  return Boolean(cfg.baseUrl && cfg.username && cfg.appPassword);
}

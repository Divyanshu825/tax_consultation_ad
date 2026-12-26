import { revalidatePath, revalidateTag } from "next/cache";

export const CACHE_TAGS = {
  blogs: "tpc-blogs",
  categories: "tpc-categories",
  tags: "tpc-tags",
  authors: "tpc-authors",
  notifications: "tpc-notifications",
  calendar: "tpc-calendar",
  resources: "tpc-resources",
  faqs: "tpc-faqs",
  settings: "tpc-settings",
  taxRules: "tpc-tax-rules",
} as const;

export function revalidatePublicTags(
  tags: string[] = Object.values(CACHE_TAGS),
  paths: string[] = ["/"]
) {
  for (const tag of tags) {
    try {
      revalidateTag(tag, { expire: 0 });
    } catch {
      // Safe outside request context
    }
  }
  for (const path of paths) {
    try {
      revalidatePath(path);
    } catch {
      // Safe outside request context
    }
  }
}

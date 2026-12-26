import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/config/env";
import {
  getAllPublishedBlogs,
  getPublicCategories,
  getPublicTags,
} from "@/services/blog.service";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSiteUrl();
  const [blogs, categories, tags] = await Promise.all([
    getAllPublishedBlogs(),
    getPublicCategories(),
    getPublicTags(),
  ]);

  const staticRoutes = [
    "",
    "/about",
    "/blog",
    "/search",
    "/calculators",
    "/calculators/income-tax",
    "/calculators/gst",
    "/calculators/hra",
    "/calculators/emi",
    "/calculators/tds",
    "/calculators/capital-gains",
    "/calculators/advance-tax",
    "/tax-calendar",
    "/notifications",
    "/resources",
    "/faqs",
    "/tax-glossary",
    "/experts",
    "/book-consultation",
    "/contact",
    "/newsletter",
    "/assistant",
  ];

  const entries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    changeFrequency: route === "" || route === "/blog" ? "daily" : "weekly",
    priority: route === "" ? 1.0 : route.startsWith("/calculators") ? 0.9 : 0.7,
  }));

  blogs.forEach((blog) => {
    entries.push({
      url: `${baseUrl}/blog/${blog.slug}`,
      lastModified: blog.updatedAt || blog.publishedAt || blog.createdAt,
      changeFrequency: "weekly",
      priority: 0.85,
    });
  });

  categories.forEach((cat) => {
    entries.push({
      url: `${baseUrl}/category/${cat.slug}`,
      lastModified: cat.updatedAt || cat.createdAt,
      changeFrequency: "weekly",
      priority: 0.8,
    });
  });

  tags.forEach((tag) => {
    entries.push({
      url: `${baseUrl}/tags/${tag.slug}`,
      lastModified: tag.updatedAt || tag.createdAt,
      changeFrequency: "weekly",
      priority: 0.6,
    });
  });

  return entries;
}

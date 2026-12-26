import { Suspense } from "react";
import type { Metadata } from "next";
import { BlogsListClient } from "@/components/blog/BlogsListClient";
import { DEFAULT_BLOGS, DEFAULT_CATEGORIES } from "@/lib/default-data";
import { getAllPublishedBlogs, getPublicCategories } from "@/services/blog.service";

export const metadata: Metadata = {
  title: "Blogs & Tax Insights",
  description:
    "Practical articles on Income Tax, GST, TDS, and Indian business compliance.",
};

async function BlogsContent({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;

  const [blogsRes, categoriesRes] = await Promise.allSettled([
    getAllPublishedBlogs(),
    getPublicCategories(),
  ]);

  const blogs =
    blogsRes.status === "fulfilled" && blogsRes.value.length > 0
      ? blogsRes.value
      : DEFAULT_BLOGS;
  const categories =
    categoriesRes.status === "fulfilled" && categoriesRes.value.length > 0
      ? categoriesRes.value
      : DEFAULT_CATEGORIES;

  return (
    <div className="bg-background">
      <section className="border-b border-border bg-surface py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-secondary">
            Knowledge Hub
          </p>
          <h1 className="mt-3 font-serif text-4xl font-semibold text-heading sm:text-5xl">
            Tax, GST &amp; Financial Insights
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-foreground">
            In-depth guides, compliance checklists, and practical commentary
            written for Indian taxpayers and businesses.
          </p>
        </div>
      </section>

      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <BlogsListClient
            blogs={blogs}
            categories={categories}
            initialCategory={category || "all"}
          />
        </div>
      </section>
    </div>
  );
}

export default function BlogsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <BlogsContent searchParams={searchParams} />
    </Suspense>
  );
}

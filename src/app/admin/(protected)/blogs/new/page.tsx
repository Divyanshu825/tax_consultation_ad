import { Suspense } from "react";
import { connection } from "next/server";
import { BlogCmsForm } from "@/components/admin/BlogCmsForm";
import {
  getAdminAuthors,
  getAdminBlogs,
  getAdminCategories,
  getAdminTags,
} from "@/services/blog.service";

async function NewBlogContent() {
  await connection();
  const [categories, tags, authors, existingBlogs] = await Promise.all([
    getAdminCategories(),
    getAdminTags(),
    getAdminAuthors(),
    getAdminBlogs(),
  ]);

  return (
    <BlogCmsForm
      categories={categories}
      tags={tags}
      authors={authors}
      existingLinks={existingBlogs
        .filter((b) => b.status === "published")
        .slice(0, 8)
        .map((b) => ({ title: b.title, slug: b.slug }))}
    />
  );
}

export default function AdminNewBlogPage() {
  return (
    <Suspense fallback={<div className="h-64 rounded-xl border border-border bg-surface" />}>
      <NewBlogContent />
    </Suspense>
  );
}

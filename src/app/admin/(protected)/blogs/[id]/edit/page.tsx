import { Suspense } from "react";
import { notFound } from "next/navigation";
import { BlogCmsForm } from "@/components/admin/BlogCmsForm";
import {
  getAdminAuthors,
  getAdminBlogById,
  getAdminBlogs,
  getAdminCategories,
  getAdminTags,
} from "@/services/blog.service";

async function EditBlogLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [blog, categories, tags, authors, existingBlogs] = await Promise.all([
    getAdminBlogById(id),
    getAdminCategories(),
    getAdminTags(),
    getAdminAuthors(),
    getAdminBlogs(),
  ]);

  if (!blog) notFound();

  return (
    <BlogCmsForm
      initialBlog={blog}
      categories={categories}
      tags={tags}
      authors={authors}
      existingLinks={existingBlogs
        .filter((b) => b.id !== blog.id && b.status === "published")
        .slice(0, 8)
        .map((b) => ({ title: b.title, slug: b.slug }))}
    />
  );
}

export default function AdminEditBlogPage(props: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="h-96 animate-pulse rounded-2xl bg-[var(--bg-secondary)]" />
      }
    >
      <EditBlogLoader params={props.params} />
    </Suspense>
  );
}

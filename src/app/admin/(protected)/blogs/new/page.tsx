import { BlogCmsForm } from "@/components/admin/BlogCmsForm";
import {
  getAdminAuthors,
  getAdminBlogs,
  getAdminCategories,
  getAdminTags,
} from "@/services/blog.service";

export default async function AdminNewBlogPage() {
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

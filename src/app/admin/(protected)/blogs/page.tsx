import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { FilePlus2 } from "lucide-react";
import { AdminBlogsTableClient } from "@/components/admin/AdminBlogsTableClient";
import { getAdminBlogs } from "@/services/blog.service";

async function BlogsTableContent() {
  await connection();
  const blogs = await getAdminBlogs();
  return <AdminBlogsTableClient initialBlogs={blogs} />;
}

export default function AdminBlogsPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-[var(--text-primary)]">
            Blog &amp; Editorial Management
          </h1>
          <p className="text-xs text-[var(--text-secondary)]">
            Create, edit, schedule, feature, or delete published and draft
            articles.
          </p>
        </div>

        <Link
          href="/admin/blogs/new"
          className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--brand-royal)] px-4 py-2 text-xs font-semibold text-white"
        >
          <FilePlus2 className="h-4 w-4" />
          Write New Article
        </Link>
      </div>

      <Suspense fallback={<div className="h-48 rounded-xl border border-border bg-surface" />}>
        <BlogsTableContent />
      </Suspense>
    </div>
  );
}

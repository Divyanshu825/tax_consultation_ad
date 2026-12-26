"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { Edit, ExternalLink, Search, Trash2 } from "lucide-react";
import { formatDate } from "@/lib/utils/format";
import type { Blog } from "@/types/database";

export function AdminBlogsTableClient({
  initialBlogs,
}: {
  initialBlogs: Blog[];
}) {
  const [blogs, setBlogs] = useState<Blog[]>(initialBlogs);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return blogs.filter((b) => {
      if (statusFilter !== "all" && b.status !== statusFilter) return false;
      if (!q) return true;
      return (
        b.title.toLowerCase().includes(q) ||
        b.categoryName.toLowerCase().includes(q) ||
        b.authorName.toLowerCase().includes(q)
      );
    });
  }, [blogs, query, statusFilter]);

  const handleDelete = async (blog: Blog) => {
    const confirmed = window.confirm(
      `Permanently delete "${blog.title}"? This action cannot be undone.`
    );
    if (!confirmed) return;

    try {
      const res = await fetch(`/api/admin/blogs/${blog.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const d = await res.json();
        throw new Error(d.error || "Delete failed");
      }
      setBlogs((prev) => prev.filter((item) => item.id !== blog.id));
      toast.success("Article deleted");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Delete failed");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border border-border bg-surface p-3.5">
        <div className="relative min-w-[240px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter articles by title, category, or author..."
            className="w-full rounded-sm border border-border bg-background py-2 pl-9 pr-3 text-xs outline-none focus:border-primary"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-sm border border-border bg-background px-3 py-2 font-mono text-xs font-semibold outline-none"
        >
          <option value="all">ALL ({blogs.length})</option>
          <option value="published">PUBLISHED</option>
          <option value="draft">DRAFT</option>
          <option value="scheduled">SCHEDULED</option>
          <option value="archived">ARCHIVED</option>
        </select>
      </div>

      <div className="overflow-x-auto border border-border bg-surface">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-border bg-background-elevated font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
              <th className="px-4 py-3 font-semibold">Article</th>
              <th className="px-4 py-3 font-semibold">Desk</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold">Views</th>
              <th className="px-4 py-3 font-semibold">Updated</th>
              <th className="px-4 py-3 text-right font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filtered.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-12 text-center text-muted-foreground"
                >
                  No articles found. Click &ldquo;New Article&rdquo; to publish
                  your first brief.
                </td>
              </tr>
            ) : (
              filtered.map((blog) => (
                <tr key={blog.id} className="hover:bg-background/70">
                  <td className="px-4 py-3.5">
                    <Link
                      href={`/admin/blogs/${blog.id}/edit`}
                      className="font-heading text-sm font-bold text-foreground hover:text-primary"
                    >
                      {blog.title}
                    </Link>
                    <p className="mt-0.5 font-mono text-[10px] text-muted-foreground">
                      /{blog.slug} · {blog.authorName}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 font-medium">{blog.categoryName}</td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`rounded-xs px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${
                        blog.status === "published"
                          ? "bg-emerald-soft text-emerald"
                          : blog.status === "scheduled"
                          ? "bg-blue-soft text-primary"
                          : "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                      }`}
                    >
                      {blog.status}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 font-mono font-semibold tabular-nums">
                    {blog.views}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-[11px] text-muted-foreground">
                    {formatDate(blog.updatedAt)}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center justify-end gap-2">
                      {blog.status === "published" ? (
                        <Link
                          href={`/blog/${blog.slug}`}
                          target="_blank"
                          className="rounded-sm p-1.5 text-muted-foreground hover:bg-background hover:text-foreground"
                          title="View live"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </Link>
                      ) : null}
                      <Link
                        href={`/admin/blogs/${blog.id}/edit`}
                        className="rounded-sm p-1.5 text-primary hover:bg-blue-soft"
                        title="Edit"
                      >
                        <Edit className="h-3.5 w-3.5" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDelete(blog)}
                        className="rounded-sm p-1.5 text-rose-500 hover:bg-rose-500/10"
                        title="Delete"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

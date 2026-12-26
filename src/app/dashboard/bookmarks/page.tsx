"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { BookmarkX, ExternalLink } from "lucide-react";
import { formatDate } from "@/lib/utils/format";
import type { Bookmark } from "@/types/database";

export default function BookmarksPage() {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/user/bookmarks")
      .then((r) => r.json())
      .then((d) => setBookmarks(d.bookmarks || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const removeBookmark = async (blogId: string) => {
    try {
      const res = await fetch("/api/user/bookmarks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ blogId }),
      });
      if (!res.ok) throw new Error();
      setBookmarks((prev) => prev.filter((b) => b.blogId !== blogId));
      toast.success("Bookmark removed");
    } catch {
      toast.error("Failed to remove bookmark");
    }
  };

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
      <h1 className="font-heading text-2xl font-extrabold text-[var(--text-primary)]">
        Saved Bookmarks
      </h1>
      <p className="mt-1 text-xs text-[var(--text-secondary)]">
        Quick access to tax guides and circulars you saved for reference.
      </p>

      {loading ? (
        <div className="mt-6 space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-16 animate-pulse rounded-xl bg-[var(--bg-secondary)]"
            />
          ))}
        </div>
      ) : bookmarks.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-[var(--border)] p-10 text-center text-sm text-[var(--text-secondary)]">
          You have no bookmarked articles yet.{" "}
          <Link href="/blog" className="text-[var(--brand-royal)] underline">
            Explore articles
          </Link>
        </div>
      ) : (
        <div className="mt-6 divide-y divide-[var(--border)]">
          {bookmarks.map((bm) => (
            <div
              key={bm.id}
              className="flex flex-wrap items-center justify-between gap-4 py-4"
            >
              <div>
                <span className="text-[11px] font-bold uppercase text-[var(--brand-royal)]">
                  {bm.categoryName}
                </span>
                <Link
                  href={`/blog/${bm.blogSlug}`}
                  className="mt-0.5 block font-heading text-sm font-bold text-[var(--text-primary)] hover:text-[var(--brand-royal)]"
                >
                  {bm.blogTitle}
                </Link>
                <span className="text-xs text-[var(--text-secondary)]">
                  Saved {formatDate(bm.createdAt)}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <Link
                  href={`/blog/${bm.blogSlug}`}
                  className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs font-semibold hover:border-[var(--brand-royal)]"
                >
                  Read <ExternalLink className="h-3 w-3" />
                </Link>
                <button
                  type="button"
                  onClick={() => removeBookmark(bm.blogId)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs font-semibold text-rose-500 hover:bg-rose-500/10"
                >
                  <BookmarkX className="h-3.5 w-3.5" />
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

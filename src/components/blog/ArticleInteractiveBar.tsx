"use client";

import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import {
  Bookmark,
  Check,
  Copy,
  Printer,
  Share2,
  ThumbsDown,
  ThumbsUp,
} from "lucide-react";
import { cn } from "@/lib/utils/format";

interface ArticleInteractiveBarProps {
  blogId: string;
  blogSlug: string;
  blogTitle: string;
  categoryName: string;
  coverImage?: string;
  initialHelpful: number;
  initialNotHelpful: number;
}

export function ArticleInteractiveBar({
  blogId,
  blogSlug,
  blogTitle,
  categoryName,
  initialHelpful,
  initialNotHelpful,
}: ArticleInteractiveBarProps) {
  const [bookmarked, setBookmarked] = useState(false);
  const [copied, setCopied] = useState(false);
  const [voted, setVoted] = useState<"helpful" | "not_helpful" | null>(null);
  const [helpfulCount, setHelpfulCount] = useState(initialHelpful);
  const [notHelpfulCount, setNotHelpfulCount] = useState(initialNotHelpful);
  const trackedRef = useRef(false);

  useEffect(() => {
    if (trackedRef.current) return;
    trackedRef.current = true;

    // Record view & reading history (history silently skips if unauthenticated)
    fetch(`/api/public/blogs/${blogId}/view`, { method: "POST" }).catch(
      () => {}
    );
    fetch("/api/user/history", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        blogId,
        blogSlug,
        blogTitle,
        categoryName,
        progressPercent: 100,
      }),
    }).catch(() => {});

    fetch("/api/user/bookmarks")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.bookmarks && Array.isArray(data.bookmarks)) {
          const exists = data.bookmarks.some(
            (b: { blogId: string }) => b.blogId === blogId
          );
          setBookmarked(exists);
        }
      })
      .catch(() => {});
  }, [blogId, blogSlug, blogTitle, categoryName]);

  const handleBookmark = async () => {
    try {
      const res = await fetch("/api/user/bookmarks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ blogId }),
      });
      if (res.status === 401) {
        toast.error("Please sign in to save bookmarks to your dashboard.");
        return;
      }
      if (!res.ok) {
        throw new Error("Could not update bookmark.");
      }
      const data = (await res.json()) as { bookmarked: boolean };
      setBookmarked(data.bookmarked);
      toast.success(
        data.bookmarked
          ? "Saved to your dashboard bookmarks"
          : "Bookmark removed"
      );
    } catch {
      toast.error("Unable to update bookmark.");
    }
  };

  const handleFeedback = async (type: "helpful" | "not_helpful") => {
    if (voted) {
      toast("You already shared feedback on this article.");
      return;
    }
    try {
      const res = await fetch(`/api/public/blogs/${blogId}/feedback`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ helpful: type === "helpful" }),
      });
      if (!res.ok) throw new Error();
      setVoted(type);
      if (type === "helpful") setHelpfulCount((c) => c + 1);
      else setNotHelpfulCount((c) => c + 1);
      toast.success("Thank you for your feedback!");
    } catch {
      toast.error("Could not submit feedback.");
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      toast.success("Article link copied");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Unable to copy link");
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: blogTitle,
          url: window.location.href,
        });
        return;
      } catch {
        // fallback to copy
      }
    }
    await handleCopy();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleBookmark}
            className={cn(
              "inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors",
              bookmarked
                ? "border-[var(--brand-royal)] bg-[var(--brand-royal)]/10 text-[var(--brand-royal)]"
                : "border-[var(--border)] text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]"
            )}
          >
            <Bookmark
              className={cn("h-4 w-4", bookmarked && "fill-current")}
            />
            {bookmarked ? "Bookmarked" : "Bookmark"}
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-secondary)]"
          >
            {copied ? (
              <Check className="h-4 w-4 text-[var(--brand-emerald)]" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
            {copied ? "Copied" : "Copy Link"}
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-secondary)]"
          >
            <Share2 className="h-4 w-4" />
            Share
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="hidden items-center gap-2 rounded-lg border border-[var(--border)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-secondary)] sm:inline-flex"
          >
            <Printer className="h-4 w-4" />
            Print
          </button>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-[var(--text-secondary)]">
            Helpful?
          </span>
          <button
            type="button"
            onClick={() => handleFeedback("helpful")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors",
              voted === "helpful"
                ? "border-[var(--brand-emerald)] bg-[var(--brand-emerald)]/15 text-[var(--brand-emerald)]"
                : "border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            )}
          >
            <ThumbsUp className="h-3.5 w-3.5" />
            {helpfulCount}
          </button>
          <button
            type="button"
            onClick={() => handleFeedback("not_helpful")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors",
              voted === "not_helpful"
                ? "border-rose-500 bg-rose-500/15 text-rose-500"
                : "border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            )}
          >
            <ThumbsDown className="h-3.5 w-3.5" />
            {notHelpfulCount}
          </button>
        </div>
      </div>
    </div>
  );
}

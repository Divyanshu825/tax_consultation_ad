import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ExternalLink, History } from "lucide-react";
import { getServerSession } from "@/lib/auth/session";
import { formatDate } from "@/lib/utils/format";
import { getUserReadingHistory } from "@/services/user-data.service";

async function HistoryContent() {
  const session = await getServerSession();
  if (!session) redirect("/login");
  const history = await getUserReadingHistory(session.uid);

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
      <div className="flex items-center gap-2">
        <History className="h-5 w-5 text-[var(--brand-royal)]" />
        <h1 className="font-heading text-2xl font-extrabold text-[var(--text-primary)]">
          Reading History
        </h1>
      </div>
      <p className="mt-1 text-xs text-[var(--text-secondary)]">
        Articles you opened while signed in.
      </p>

      {history.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-[var(--border)] p-10 text-center text-sm text-[var(--text-secondary)]">
          No reading history recorded yet.
        </div>
      ) : (
        <div className="mt-6 divide-y divide-[var(--border)]">
          {history.map((item) => (
            <div
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-4 py-4"
            >
              <div>
                <span className="text-[11px] font-bold uppercase text-[var(--brand-royal)]">
                  {item.categoryName}
                </span>
                <Link
                  href={`/blog/${item.blogSlug}`}
                  className="mt-0.5 block font-heading text-sm font-bold text-[var(--text-primary)] hover:text-[var(--brand-royal)]"
                >
                  {item.blogTitle}
                </Link>
                <span className="text-xs text-[var(--text-secondary)]">
                  Last read {formatDate(item.lastReadAt)}
                </span>
              </div>

              <Link
                href={`/blog/${item.blogSlug}`}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs font-semibold hover:border-[var(--brand-royal)]"
              >
                Revisit <ExternalLink className="h-3 w-3" />
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function HistoryPage() {
  return (
    <Suspense
      fallback={
        <div className="h-64 animate-pulse rounded-2xl bg-[var(--bg-secondary)]" />
      }
    >
      <HistoryContent />
    </Suspense>
  );
}

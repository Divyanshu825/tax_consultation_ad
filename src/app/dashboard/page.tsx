import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  Bell,
  Bookmark,
  CalendarClock,
  History,
} from "lucide-react";
import { ArticleCard } from "@/components/blog/ArticleCard";
import { getServerSession } from "@/lib/auth/session";
import { formatDate } from "@/lib/utils/format";
import { getAllPublishedBlogs } from "@/services/blog.service";
import {
  getPublicNotifications,
  getPublicTaxCalendar,
} from "@/services/compliance.service";
import {
  getUserBookmarks,
  getUserReadingHistory,
} from "@/services/user-data.service";

async function OverviewContent() {
  const session = await getServerSession();
  if (!session) redirect("/login");

  const [bookmarks, history, allBlogs, notifications, calendar] =
    await Promise.all([
      getUserBookmarks(session.uid),
      getUserReadingHistory(session.uid),
      getAllPublishedBlogs(),
      getPublicNotifications(),
      getPublicTaxCalendar(),
    ]);

  const followed = session.user.preferences.followedCategories || [];
  const recommended = (
    followed.length > 0
      ? allBlogs.filter((b) => followed.includes(b.categorySlug))
      : allBlogs
  ).slice(0, 3);

  const savedEvents = calendar.filter((ev) =>
    (session.user.savedDeadlines || []).includes(ev.id)
  );

  const unreadCount = notifications.filter(
    (n) => !(session.user.readNotificationIds || []).includes(n.id)
  ).length;

  return (
    <div className="space-y-8">
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
        <h1 className="font-heading text-2xl font-extrabold text-[var(--text-primary)]">
          Welcome back, {session.user.displayName}
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Manage your saved tax articles, compliance deadlines, and reading
          preferences.
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-4">
          {[
            {
              label: "Saved Bookmarks",
              value: bookmarks.length,
              href: "/dashboard/bookmarks",
              icon: Bookmark,
            },
            {
              label: "Articles Read",
              value: history.length,
              href: "/dashboard/history",
              icon: History,
            },
            {
              label: "Saved Deadlines",
              value: savedEvents.length,
              href: "/dashboard/saved-deadlines",
              icon: CalendarClock,
            },
            {
              label: "Unread Alerts",
              value: unreadCount,
              href: "/dashboard/notifications",
              icon: Bell,
            },
          ].map((stat) => (
            <Link
              key={stat.label}
              href={stat.href}
              className="rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] p-4 transition hover:border-[var(--brand-royal)]"
            >
              <stat.icon className="h-4 w-4 text-[var(--brand-royal)]" />
              <p className="mt-2 font-heading text-2xl font-extrabold text-[var(--text-primary)]">
                {stat.value}
              </p>
              <p className="text-xs text-[var(--text-secondary)]">
                {stat.label}
              </p>
            </Link>
          ))}
        </div>
      </div>

      {/* Saved Deadlines & Recent History */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-base font-bold text-[var(--text-primary)]">
              Saved Compliance Deadlines
            </h2>
            <Link
              href="/tax-calendar"
              className="text-xs font-semibold text-[var(--brand-royal)] hover:underline"
            >
              View Calendar
            </Link>
          </div>
          {savedEvents.length === 0 ? (
            <p className="mt-4 text-xs text-[var(--text-secondary)]">
              No saved due dates yet. Visit the{" "}
              <Link href="/tax-calendar" className="text-[var(--brand-royal)] underline">
                Tax Calendar
              </Link>{" "}
              to track important due dates.
            </p>
          ) : (
            <ul className="mt-4 space-y-2.5">
              {savedEvents.slice(0, 4).map((ev) => (
                <li
                  key={ev.id}
                  className="flex items-center justify-between rounded-xl border border-[var(--border)] px-3.5 py-2.5 text-xs"
                >
                  <span className="font-semibold text-[var(--text-primary)]">
                    {ev.title}
                  </span>
                  <span className="font-bold text-[var(--brand-royal)]">
                    {formatDate(ev.dueDate)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-base font-bold text-[var(--text-primary)]">
              Recently Read
            </h2>
            <Link
              href="/dashboard/history"
              className="text-xs font-semibold text-[var(--brand-royal)] hover:underline"
            >
              View All
            </Link>
          </div>
          {history.length === 0 ? (
            <p className="mt-4 text-xs text-[var(--text-secondary)]">
              Articles you read while signed in will appear here automatically.
            </p>
          ) : (
            <ul className="mt-4 space-y-2.5">
              {history.slice(0, 4).map((item) => (
                <li key={item.id}>
                  <Link
                    href={`/blog/${item.blogSlug}`}
                    className="flex items-center justify-between rounded-xl border border-[var(--border)] px-3.5 py-2.5 text-xs hover:border-[var(--brand-royal)]"
                  >
                    <span className="line-clamp-1 font-semibold text-[var(--text-primary)]">
                      {item.blogTitle}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[var(--brand-royal)]" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Recommended Articles */}
      {recommended.length > 0 ? (
        <div>
          <h2 className="mb-4 font-heading text-lg font-bold text-[var(--text-primary)]">
            Recommended For You
          </h2>
          <div className="grid gap-5 md:grid-cols-3">
            {recommended.map((blog) => (
              <ArticleCard key={blog.id} blog={blog} variant="standard" />
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default function DashboardOverviewPage() {
  return (
    <Suspense
      fallback={
        <div className="h-64 animate-pulse rounded-2xl bg-[var(--bg-secondary)]" />
      }
    >
      <OverviewContent />
    </Suspense>
  );
}

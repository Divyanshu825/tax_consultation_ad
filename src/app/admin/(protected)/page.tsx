import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import {
  ArrowUpRight,
  Eye,
  FilePlus2,
  FileText,
  Mail,
  MessageSquareText,
  Users,
} from "lucide-react";
import { AnalyticsChartsClient } from "@/components/admin/AnalyticsChartsClient";
import { formatDate } from "@/lib/utils/format";
import { getAdminAnalyticsOverview } from "@/services/analytics.service";
import { getAdminBlogs, getAdminCategories } from "@/services/blog.service";

async function AdminOverviewContent() {
  await connection();
  const [blogs, categories, overview] = await Promise.all([
    getAdminBlogs(),
    getAdminCategories(),
    getAdminAnalyticsOverview(),
  ]);

  const publishedBlogs = blogs.filter((b) => b.status === "published");
  const draftBlogs = blogs.filter((b) => b.status === "draft");
  const totalViews = blogs.reduce((acc, b) => acc + (b.views || 0), 0);
  const topBlogs = [...blogs]
    .sort((a, b) => (b.views || 0) - (a.views || 0))
    .slice(0, 5);

  const categoryBreakdown = categories.map((cat) => {
    const matching = blogs.filter((b) => b.categoryId === cat.id);
    return {
      name: cat.name,
      count: matching.length,
      views: matching.reduce((s, b) => s + (b.views || 0), 0),
    };
  });

  const stats = [
    {
      label: "Total Articles",
      value: blogs.length,
      sub: `${publishedBlogs.length} live · ${draftBlogs.length} drafts`,
      icon: FileText,
      href: "/admin/blogs",
    },
    {
      label: "Total Views",
      value: totalViews.toLocaleString("en-IN"),
      sub: "Published briefings",
      icon: Eye,
      href: "/admin/analytics",
    },
    {
      label: "Users & Subscribers",
      value: overview.totalUsers,
      sub: `${overview.subscribersCount} newsletter subscribers`,
      icon: Users,
      href: "/admin/users",
    },
    {
      label: "Advisory Leads",
      value: overview.leadsCount,
      sub: "Consultation requests",
      icon: MessageSquareText,
      href: "/admin/leads",
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
        <div>
          <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-primary">
            SYSTEM TELEMETRY
          </span>
          <h1 className="mt-1 font-editorial text-3xl font-medium text-foreground">
            Editorial &amp; Platform Overview
          </h1>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/blogs/new"
            className="inline-flex items-center gap-1.5 rounded-sm bg-navy px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-white hover:bg-primary dark:bg-primary"
          >
            <FilePlus2 className="h-3.5 w-3.5" />
            New Article
          </Link>
          <Link
            href="/admin/settings"
            className="inline-flex items-center gap-1.5 rounded-sm border border-border bg-surface px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-foreground hover:border-primary"
          >
            CMS Settings
          </Link>
        </div>
      </div>

      {/* Ruled KPI Ledger Bar */}
      <div className="grid grid-cols-2 divide-y divide-border border border-border bg-surface lg:grid-cols-4 lg:divide-x lg:divide-y-0">
        {stats.map((st) => (
          <Link
            key={st.label}
            href={st.href}
            className="group p-6 transition-colors hover:bg-background"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                {st.label}
              </span>
              <st.icon className="h-4 w-4 text-primary" />
            </div>
            <p className="mt-3 font-editorial text-3xl font-medium text-foreground tabular-nums group-hover:text-primary">
              {st.value}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">{st.sub}</p>
          </Link>
        ))}
      </div>

      {/* Recharts Visualizations */}
      <AnalyticsChartsClient
        dailySeries={overview.dailySeries}
        categoryBreakdown={categoryBreakdown}
      />

      {/* Popular Articles & Audit Log */}
      <div className="grid gap-8 lg:grid-cols-2">
        <div className="border border-border bg-surface p-6">
          <div className="mb-4 flex items-center justify-between border-b border-border pb-3">
            <h2 className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-foreground">
              Top Articles by Views
            </h2>
            <Link
              href="/admin/blogs"
              className="inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase text-primary hover:underline"
            >
              Manage <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>
          {topBlogs.length === 0 ? (
            <p className="py-6 text-xs text-muted-foreground">
              No articles published yet.
            </p>
          ) : (
            <div className="divide-y divide-border">
              {topBlogs.map((b) => (
                <div
                  key={b.id}
                  className="flex items-center justify-between gap-3 py-3 text-xs"
                >
                  <Link
                    href={`/admin/blogs/${b.id}/edit`}
                    className="line-clamp-1 font-medium text-foreground hover:text-primary"
                  >
                    {b.title}
                  </Link>
                  <div className="flex shrink-0 items-center gap-3 font-mono">
                    <span className="text-[10px] uppercase text-muted-foreground">
                      {b.status}
                    </span>
                    <span className="font-bold text-primary tabular-nums">
                      {b.views}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="border border-border bg-surface p-6">
          <div className="mb-4 flex items-center justify-between border-b border-border pb-3">
            <h2 className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-foreground">
              Audit &amp; Activity Trail
            </h2>
            <Mail className="h-4 w-4 text-muted-foreground" />
          </div>
          {overview.recentLogs.length === 0 ? (
            <p className="py-6 text-xs text-muted-foreground">
              Audit entries appear automatically as editors modify platform
              records.
            </p>
          ) : (
            <div className="divide-y divide-border">
              {overview.recentLogs.slice(0, 7).map((log) => (
                <div
                  key={log.id}
                  className="flex items-start justify-between gap-3 py-2.5 text-xs"
                >
                  <div>
                    <p className="font-mono text-[11px] font-semibold text-foreground">
                      {log.action} · {log.entityType}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {log.actorEmail}{" "}
                      {log.entityLabel ? `— ${log.entityLabel}` : ""}
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-[10px] text-muted-foreground">
                    {formatDate(log.createdAt)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <div className="h-28 animate-pulse rounded-sm bg-background-elevated" />
          <div className="h-64 animate-pulse rounded-sm bg-background-elevated" />
        </div>
      }
    >
      <AdminOverviewContent />
    </Suspense>
  );
}

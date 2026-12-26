import { Suspense } from "react";
import { connection } from "next/server";
import { BarChart3 } from "lucide-react";
import { AnalyticsChartsClient } from "@/components/admin/AnalyticsChartsClient";
import { getAdminAnalyticsOverview } from "@/services/analytics.service";
import { getAdminBlogs, getAdminCategories } from "@/services/blog.service";

async function AnalyticsContent() {
  await connection();
  const [blogs, categories, overview] = await Promise.all([
    getAdminBlogs(),
    getAdminCategories(),
    getAdminAnalyticsOverview(),
  ]);

  const categoryBreakdown = categories.map((cat) => {
    const matching = blogs.filter((b) => b.categoryId === cat.id);
    return {
      name: cat.name,
      count: matching.length,
      views: matching.reduce((s, b) => s + (b.views || 0), 0),
    };
  });

  const totals = overview.dailySeries.reduce(
    (acc, d) => ({
      articleViews: acc.articleViews + (d.articleViews || 0),
      calculatorRuns: acc.calculatorRuns + (d.calculatorRuns || 0),
      aiQueries: acc.aiQueries + (d.aiQueries || 0),
      newSubscribers: acc.newSubscribers + (d.newSubscribers || 0),
    }),
    { articleViews: 0, calculatorRuns: 0, aiQueries: 0, newSubscribers: 0 }
  );

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "14d Article Views", val: totals.articleViews },
          { label: "14d Calculator Runs", val: totals.calculatorRuns },
          { label: "14d AI Queries", val: totals.aiQueries },
          { label: "14d New Subscribers", val: totals.newSubscribers },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5"
          >
            <p className="text-xs font-semibold text-[var(--text-secondary)]">
              {item.label}
            </p>
            <p className="mt-2 font-heading text-2xl font-extrabold text-[var(--text-primary)]">
              {item.val.toLocaleString("en-IN")}
            </p>
          </div>
        ))}
      </div>

      <AnalyticsChartsClient
        dailySeries={overview.dailySeries}
        categoryBreakdown={categoryBreakdown}
      />

      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
        <h2 className="mb-4 font-heading text-base font-bold text-[var(--text-primary)]">
          Article Feedback &amp; Engagement Table
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border)] text-[var(--text-secondary)]">
                <th className="py-2 pr-4">Title</th>
                <th className="py-2 pr-4">Category</th>
                <th className="py-2 pr-4">Views</th>
                <th className="py-2 pr-4">Helpful</th>
                <th className="py-2">Not Helpful</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {blogs.slice(0, 15).map((b) => (
                <tr key={b.id}>
                  <td className="py-2.5 pr-4 font-semibold">{b.title}</td>
                  <td className="py-2.5 pr-4">{b.categoryName}</td>
                  <td className="py-2.5 pr-4">{b.views}</td>
                  <td className="py-2.5 pr-4 text-[var(--brand-emerald)]">
                    {b.helpfulCount}
                  </td>
                  <td className="py-2.5 text-rose-500">{b.notHelpfulCount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default function AdminAnalyticsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <BarChart3 className="h-6 w-6 text-[var(--brand-royal)]" />
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-[var(--text-primary)]">
            Analytics &amp; Telemetry Reports
          </h1>
          <p className="text-xs text-[var(--text-secondary)]">
            Daily Firestore engagement counters across articles, tax
            calculators, and AI queries.
          </p>
        </div>
      </div>

      <Suspense
        fallback={
          <div className="h-80 animate-pulse rounded-2xl bg-[var(--bg-secondary)]" />
        }
      >
        <AnalyticsContent />
      </Suspense>
    </div>
  );
}

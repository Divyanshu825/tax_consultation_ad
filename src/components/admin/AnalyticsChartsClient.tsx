"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { AnalyticsDaily } from "@/types/database";

export function AnalyticsChartsClient({
  dailySeries,
  categoryBreakdown,
}: {
  dailySeries: AnalyticsDaily[];
  categoryBreakdown?: Array<{ name: string; count: number; views: number }>;
}) {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <h3 className="mb-4 font-heading text-sm font-bold text-[var(--text-primary)]">
          Platform Engagement Trend (Article Views, Calculators &amp; AI)
        </h3>
        {dailySeries.length === 0 ? (
          <p className="py-12 text-center text-xs text-[var(--text-secondary)]">
            No daily telemetry points logged yet. Activity populates as readers
            view articles, run calculators, or use the AI assistant.
          </p>
        ) : (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailySeries}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Area
                  type="monotone"
                  dataKey="articleViews"
                  stroke="#2563EB"
                  fill="#2563EB"
                  fillOpacity={0.18}
                  name="Article Views"
                />
                <Area
                  type="monotone"
                  dataKey="calculatorRuns"
                  stroke="#10B981"
                  fill="#10B981"
                  fillOpacity={0.18}
                  name="Calculator Runs"
                />
                <Area
                  type="monotone"
                  dataKey="aiQueries"
                  stroke="#F59E0B"
                  fill="#F59E0B"
                  fillOpacity={0.18}
                  name="AI Queries"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {categoryBreakdown ? (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <h3 className="mb-4 font-heading text-sm font-bold text-[var(--text-primary)]">
            Category Performance (Articles vs Views)
          </h3>
          {categoryBreakdown.length === 0 ? (
            <p className="py-12 text-center text-xs text-[var(--text-secondary)]">
              Publish categorized articles to see category distribution.
            </p>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryBreakdown}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar dataKey="views" fill="#2563EB" name="Total Views" />
                  <Bar dataKey="count" fill="#10B981" name="Article Count" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}

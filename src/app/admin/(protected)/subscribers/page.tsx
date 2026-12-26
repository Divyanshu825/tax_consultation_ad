import { Suspense } from "react";
import { connection } from "next/server";
import { Mail } from "lucide-react";
import { formatDate } from "@/lib/utils/format";
import { getAdminSubscribers } from "@/services/analytics.service";

async function SubscribersContent() {
  await connection();
  const subscribers = await getAdminSubscribers();

  return (
    <>
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-[var(--text-primary)]">
          Newsletter Subscribers ({subscribers.length})
        </h1>
        <p className="text-xs text-[var(--text-secondary)]">
          Verified and pending subscribers captured via homepage, footer, and
          dispatch pages.
        </p>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
        <div className="flex items-center gap-2 border-b border-[var(--border)] px-5 py-3.5">
          <Mail className="h-4 w-4 text-[var(--brand-royal)]" />
          <span className="text-xs font-bold text-[var(--text-primary)]">
            Subscriber Directory
          </span>
        </div>
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-[var(--border)] bg-[var(--bg-secondary)] text-[var(--text-secondary)]">
              <th className="px-4 py-3 font-semibold">Email</th>
              <th className="px-4 py-3 font-semibold">Language</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold">Source</th>
              <th className="px-4 py-3 font-semibold">Subscribed</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {subscribers.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-10 text-center text-[var(--text-secondary)]"
                >
                  No newsletter subscribers yet.
                </td>
              </tr>
            ) : (
              subscribers.map((sub) => (
                <tr key={sub.id}>
                  <td className="px-4 py-3 font-semibold text-[var(--text-primary)]">
                    {sub.email}
                  </td>
                  <td className="px-4 py-3 uppercase">{sub.language}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                        sub.status === "subscribed"
                          ? "bg-[var(--brand-emerald)]/15 text-[var(--brand-emerald)]"
                          : "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                      }`}
                    >
                      {sub.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-[var(--text-secondary)]">
                    {sub.source}
                  </td>
                  <td className="px-4 py-3 text-[var(--text-secondary)]">
                    {formatDate(sub.createdAt)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}

export default function AdminSubscribersPage() {
  return (
    <div className="space-y-6">
      <Suspense fallback={<div className="h-40 rounded-xl border border-border bg-surface" />}>
        <SubscribersContent />
      </Suspense>
    </div>
  );
}

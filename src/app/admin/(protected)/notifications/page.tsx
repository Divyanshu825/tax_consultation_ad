import { Suspense } from "react";
import { connection } from "next/server";
import { NotificationsManagerClient } from "@/components/admin/NotificationsManagerClient";
import { getAdminNotifications } from "@/services/compliance.service";

async function NotificationsContent() {
  await connection();
  const notifications = await getAdminNotifications();
  return <NotificationsManagerClient initialItems={notifications} />;
}

export default function AdminNotificationsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-[var(--text-primary)]">
          Regulatory Notifications &amp; Ticker Alerts
        </h1>
        <p className="text-xs text-[var(--text-secondary)]">
          Manage CBDT/CBIC circulars and platform announcements across{" "}
          <code>/notifications</code> and the live ticker.
        </p>
      </div>
      <Suspense fallback={<div className="h-40 rounded-xl border border-border bg-surface" />}>
        <NotificationsContent />
      </Suspense>
    </div>
  );
}

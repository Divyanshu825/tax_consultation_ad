import { Suspense } from "react";
import { redirect } from "next/navigation";
import { DashboardNotificationsClient } from "@/components/dashboard/DashboardNotificationsClient";
import { getServerSession } from "@/lib/auth/session";
import { getPublicNotifications } from "@/services/compliance.service";

async function NotificationsContent() {
  const session = await getServerSession();
  if (!session) redirect("/login");
  const notifications = await getPublicNotifications();

  return (
    <DashboardNotificationsClient
      notifications={notifications}
      initialReadIds={session.user.readNotificationIds || []}
    />
  );
}

export default function DashboardNotificationsPage() {
  return (
    <Suspense
      fallback={
        <div className="h-64 animate-pulse rounded-2xl bg-[var(--bg-secondary)]" />
      }
    >
      <NotificationsContent />
    </Suspense>
  );
}

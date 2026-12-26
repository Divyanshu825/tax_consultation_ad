import { Suspense } from "react";
import { redirect } from "next/navigation";
import { UserDashboardShell } from "@/components/dashboard/UserDashboardShell";
import { getServerSession } from "@/lib/auth/session";

async function DashboardAuthGate({ children }: { children: React.ReactNode }) {
  const session = await getServerSession();
  if (!session) {
    redirect("/login");
  }
  return <UserDashboardShell user={session.user}>{children}</UserDashboardShell>;
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12">
          <div className="h-96 animate-pulse rounded-2xl bg-[var(--bg-secondary)]" />
        </div>
      }
    >
      <DashboardAuthGate>{children}</DashboardAuthGate>
    </Suspense>
  );
}

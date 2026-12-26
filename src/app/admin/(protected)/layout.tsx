import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { AdminShell } from "@/components/admin/AdminShell";
import { STAFF_ROLES } from "@/config/site";
import { getServerSession } from "@/lib/auth/session";

async function AdminAuthGate({ children }: { children: React.ReactNode }) {
  await connection();
  const session = await getServerSession();
  if (!session) {
    redirect("/admin/login");
  }
  if (!STAFF_ROLES.includes(session.user.role)) {
    redirect("/dashboard");
  }
  return <AdminShell user={session.user}>{children}</AdminShell>;
}

export default function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="p-8">
          <div className="h-96 animate-pulse rounded-2xl bg-[var(--bg-secondary)]" />
        </div>
      }
    >
      <AdminAuthGate>{children}</AdminAuthGate>
    </Suspense>
  );
}

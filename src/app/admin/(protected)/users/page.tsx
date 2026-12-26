import { Suspense } from "react";
import { connection } from "next/server";
import { UsersManagerClient } from "@/components/admin/UsersManagerClient";
import { getAdminUsers } from "@/services/analytics.service";

async function UsersContent() {
  await connection();
  const users = await getAdminUsers();
  return <UsersManagerClient initialUsers={users} />;
}

export default function AdminUsersPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-[var(--text-primary)]">
          User &amp; Role Governance
        </h1>
        <p className="text-xs text-[var(--text-secondary)]">
          Assign editorial roles (`author`, `editor`, `admin`, `super_admin`)
          verified strictly server-side.
        </p>
      </div>
      <Suspense fallback={<div className="h-40 rounded-xl border border-border bg-surface" />}>
        <UsersContent />
      </Suspense>
    </div>
  );
}

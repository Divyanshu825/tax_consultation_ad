"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { Users } from "lucide-react";
import { formatDate } from "@/lib/utils/format";
import type { UserRole } from "@/config/site";
import type { UserProfile } from "@/types/database";

const ROLES: UserRole[] = ["user", "author", "editor", "admin", "super_admin"];

export function UsersManagerClient({
  initialUsers,
}: {
  initialUsers: UserProfile[];
}) {
  const [users, setUsers] = useState<UserProfile[]>(initialUsers);

  const updateUser = async (
    uid: string,
    patch: { role?: UserRole; active?: boolean }
  ) => {
    try {
      const res = await fetch(`/api/admin/users/${uid}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Update failed");
      setUsers((prev) =>
        prev.map((u) => (u.uid === uid ? { ...u, ...patch } : u))
      );
      toast.success("User access updated");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed");
    }
  };

  return (
    <div className="overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
      <div className="flex items-center gap-2 border-b border-[var(--border)] px-5 py-4">
        <Users className="h-5 w-5 text-[var(--brand-royal)]" />
        <h2 className="font-heading text-base font-bold text-[var(--text-primary)]">
          Registered Accounts ({users.length})
        </h2>
      </div>
      <table className="w-full text-left text-xs">
        <thead>
          <tr className="border-b border-[var(--border)] bg-[var(--bg-secondary)] text-[var(--text-secondary)]">
            <th className="px-4 py-3 font-semibold">Name / Email</th>
            <th className="px-4 py-3 font-semibold">Role</th>
            <th className="px-4 py-3 font-semibold">Status</th>
            <th className="px-4 py-3 font-semibold">Joined</th>
            <th className="px-4 py-3 text-right font-semibold">Access</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--border)]">
          {users.map((u) => (
            <tr key={u.uid}>
              <td className="px-4 py-3">
                <p className="font-semibold text-[var(--text-primary)]">
                  {u.displayName}
                </p>
                <p className="text-[11px] text-[var(--text-secondary)]">
                  {u.email}
                </p>
              </td>
              <td className="px-4 py-3">
                <select
                  value={u.role}
                  onChange={(e) =>
                    updateUser(u.uid, { role: e.target.value as UserRole })
                  }
                  className="rounded-lg border border-[var(--border)] bg-[var(--bg-primary)] px-2.5 py-1 text-xs font-semibold outline-none"
                >
                  {ROLES.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </td>
              <td className="px-4 py-3">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                    u.active
                      ? "bg-[var(--brand-emerald)]/15 text-[var(--brand-emerald)]"
                      : "bg-rose-500/15 text-rose-500"
                  }`}
                >
                  {u.active ? "Active" : "Suspended"}
                </span>
              </td>
              <td className="px-4 py-3 text-[var(--text-secondary)]">
                {formatDate(u.createdAt)}
              </td>
              <td className="px-4 py-3 text-right">
                <button
                  type="button"
                  onClick={() => updateUser(u.uid, { active: !u.active })}
                  className="rounded-lg border border-[var(--border)] px-3 py-1 text-xs font-semibold hover:border-[var(--brand-royal)]"
                >
                  {u.active ? "Suspend" : "Activate"}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

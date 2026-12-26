"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut } from "firebase/auth";
import toast from "react-hot-toast";
import {
  Bell,
  Bookmark,
  CalendarClock,
  History,
  LayoutDashboard,
  LogOut,
  Shield,
  Sliders,
  UserCircle,
} from "lucide-react";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import { STAFF_ROLES } from "@/config/site";
import { getFirebaseClientAuth } from "@/lib/firebase/client";
import { cn } from "@/lib/utils/format";
import type { UserProfile } from "@/types/database";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/bookmarks", label: "Bookmarks", icon: Bookmark },
  { href: "/dashboard/history", label: "Reading History", icon: History },
  { href: "/dashboard/saved-deadlines", label: "Saved Deadlines", icon: CalendarClock },
  { href: "/dashboard/notifications", label: "Notifications", icon: Bell },
  { href: "/dashboard/preferences", label: "Preferences", icon: Sliders },
  { href: "/dashboard/profile", label: "Profile", icon: UserCircle },
];

export function UserDashboardShell({
  user,
  children,
}: {
  user: UserProfile;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    try {
      const auth = getFirebaseClientAuth();
      if (auth) await signOut(auth).catch(() => {});
      await fetch("/api/auth/session", { method: "DELETE" });
      toast.success("Signed out");
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Failed to sign out");
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 border-b border-border bg-surface/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <Link href="/" className="font-editorial text-xl font-semibold text-foreground">
              TaxPe<span className="italic text-primary">Charcha</span>
            </Link>
            <span className="hidden border-l border-border pl-4 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground sm:inline">
              Reader Workspace
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            {STAFF_ROLES.includes(user.role) ? (
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 rounded-sm bg-navy px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-white dark:bg-primary"
              >
                <Shield className="h-3.5 w-3.5" />
                CMS Studio
              </Link>
            ) : null}
            <ThemeToggle />
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-sm border border-border px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-muted-foreground hover:text-rose-500"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-12 lg:px-8">
        <aside className="lg:col-span-3">
          <div className="border border-border bg-surface p-4">
            <div className="mb-4 border-b border-border pb-4">
              <p className="truncate font-heading text-sm font-bold text-foreground">
                {user.displayName}
              </p>
              <p className="truncate font-mono text-[11px] text-muted-foreground">
                {user.email}
              </p>
            </div>
            <nav className="flex flex-wrap gap-1 lg:flex-col">
              {NAV_ITEMS.map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-2.5 rounded-sm px-3 py-2 text-xs font-medium transition-colors",
                      active
                        ? "bg-navy font-semibold text-white dark:bg-primary"
                        : "text-muted-foreground hover:bg-background hover:text-foreground"
                    )}
                  >
                    <item.icon className="h-4 w-4 shrink-0" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>
        </aside>

        <main className="lg:col-span-9">{children}</main>
      </div>
    </div>
  );
}

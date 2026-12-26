"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut } from "firebase/auth";
import toast from "react-hot-toast";
import {
  BarChart3,
  Bell,
  CalendarClock,
  ExternalLink,
  FilePlus2,
  FileText,
  FolderKanban,
  FolderOpen,
  Globe,
  Hash,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  MessageSquareText,
  Settings,
  ShieldCheck,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import { getFirebaseClientAuth } from "@/lib/firebase/client";
import { cn } from "@/lib/utils/format";
import type { UserProfile } from "@/types/database";

const ADMIN_NAV = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/blogs", label: "Articles", icon: FileText },
  { href: "/admin/blogs/new", label: "New Article", icon: FilePlus2 },
  { href: "/admin/categories", label: "Categories", icon: FolderKanban },
  { href: "/admin/tags", label: "Tags", icon: Hash },
  { href: "/admin/authors", label: "Authors & Experts", icon: UserCheck },
  { href: "/admin/leads", label: "Consultation Leads", icon: MessageSquareText },
  { href: "/admin/subscribers", label: "Newsletter", icon: Mail },
  { href: "/admin/notifications", label: "Notifications", icon: Bell },
  { href: "/admin/calendar", label: "Tax Calendar", icon: CalendarClock },
  { href: "/admin/resources", label: "Resources & Media", icon: FolderOpen },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/admin/seo", label: "SEO & Audit", icon: Globe },
  { href: "/admin/users", label: "Users & Roles", icon: Users },
  { href: "/admin/settings", label: "CMS Settings", icon: Settings },
  { href: "/admin/wordpress", label: "WordPress", icon: Globe },
];

export function AdminShell({
  user,
  children,
}: {
  user: UserProfile;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    try {
      const auth = getFirebaseClientAuth();
      if (auth) await signOut(auth).catch(() => {});
      await fetch("/api/auth/session", { method: "DELETE" });
      toast.success("Signed out of Admin CMS");
      router.push("/admin/login");
      router.refresh();
    } catch {
      toast.error("Logout failed");
    }
  };

  const navContent = (
    <div className="flex h-full flex-col justify-between bg-navy p-4 text-[#F7F6F2]">
      <div>
        <Link
          href="/admin"
          className="mb-6 flex items-center justify-between border-b border-white/10 px-2 pb-4"
        >
          <span className="font-editorial text-xl font-semibold tracking-tight text-white">
            TaxPe<span className="italic text-emerald">Studio</span>
          </span>
          <span className="rounded-xs border border-emerald/40 px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-emerald">
            CMS
          </span>
        </Link>

        <nav className="space-y-0.5">
          {ADMIN_NAV.map((item) => {
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : item.href === "/admin/blogs"
                ? pathname === "/admin/blogs" ||
                  (pathname.startsWith("/admin/blogs/") &&
                    pathname !== "/admin/blogs/new")
                : pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  "flex items-center gap-2.5 rounded-sm px-3 py-2 text-xs font-medium transition-colors",
                  active
                    ? "bg-primary font-semibold text-white"
                    : "text-slate-400 hover:bg-white/6 hover:text-white"
                )}
              >
                <item.icon className="h-3.5 w-3.5 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="mt-6 border-t border-white/10 pt-4">
        <div className="mb-3 flex items-center gap-2.5 px-2">
          <ShieldCheck className="h-4 w-4 shrink-0 text-emerald" />
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-white">
              {user.displayName}
            </p>
            <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-emerald">
              {user.role.replace("_", " ")}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2 rounded-sm px-3 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-rose-400 transition hover:bg-rose-500/10"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="hidden w-60 shrink-0 border-r border-border-strong bg-navy lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">
          {navContent}
        </div>
      </aside>

      {sidebarOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-60 bg-navy shadow-xl">
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="absolute right-3 top-4 rounded-sm p-1.5 text-slate-400 hover:text-white"
              aria-label="Close sidebar"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="h-full overflow-y-auto">{navContent}</div>
          </aside>
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-surface/95 px-4 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-sm border border-border p-1.5 text-foreground lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Governance &amp; Publishing Console
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-sm border border-border px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-foreground hover:border-primary"
            >
              Live Publication
              <ExternalLink className="h-3 w-3" />
            </Link>
            <ThemeToggle />
          </div>
        </header>

        <main className="flex-1 p-5 sm:p-8">{children}</main>
      </div>
    </div>
  );
}

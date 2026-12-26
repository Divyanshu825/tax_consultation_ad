"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { AlertCircle, CheckCircle2, ShieldPlus } from "lucide-react";

export default function AdminSetupPage() {
  const router = useRouter();
  const [status, setStatus] = useState<{
    configured: boolean;
    needsBootstrap: boolean;
    requiresSecret: boolean;
  } | null>(null);

  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [secret, setSecret] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    fetch("/api/auth/bootstrap")
      .then((r) => r.json())
      .then((d) => setStatus(d))
      .catch(() =>
        setStatus({
          configured: false,
          needsBootstrap: false,
          requiresSecret: false,
        })
      );
  }, []);

  const handleBootstrap = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/bootstrap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ displayName, email, password, secret }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Bootstrap failed");
      setDone(true);
      toast.success("Super Admin created & initial platform config seeded!");
      setTimeout(() => router.push("/admin/login"), 1500);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Bootstrap failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--bg-primary)] px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8">
        <div className="flex items-center gap-2.5">
          <ShieldPlus className="h-6 w-6 text-[var(--brand-royal)]" />
          <h1 className="font-heading text-xl font-extrabold text-[var(--text-primary)]">
            Super Admin Initialization
          </h1>
        </div>
        <p className="mt-1.5 text-xs text-[var(--text-secondary)]">
          Creates the first Super Admin in Firebase Auth &amp; Firestore and
          seeds default Categories, Tax Rules, and Settings.
        </p>

        {!status ? (
          <div className="mt-6 h-40 animate-pulse rounded-xl bg-[var(--bg-secondary)]" />
        ) : !status.configured ? (
          <div className="mt-6 flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-[var(--text-secondary)]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
            <span>
              Firebase Admin SDK is not configured. Set{" "}
              <code>FIREBASE_PROJECT_ID</code>,{" "}
              <code>FIREBASE_CLIENT_EMAIL</code>, and{" "}
              <code>FIREBASE_PRIVATE_KEY</code> in <code>.env.local</code>{" "}
              first.
            </span>
          </div>
        ) : !status.needsBootstrap ? (
          <div className="mt-6 space-y-4 rounded-xl border border-[var(--brand-emerald)]/30 bg-[var(--brand-emerald)]/10 p-5 text-xs">
            <p className="font-bold text-[var(--brand-emerald)]">
              Super Admin Already Configured
            </p>
            <p className="text-[var(--text-secondary)]">
              An administrator account already exists. Setup is locked for
              security.
            </p>
            <Link
              href="/admin/login"
              className="inline-block rounded-lg bg-[var(--brand-royal)] px-4 py-2 font-semibold text-white"
            >
              Go to Admin Sign In
            </Link>
          </div>
        ) : done ? (
          <div className="mt-6 rounded-xl border border-[var(--brand-emerald)]/30 bg-[var(--brand-emerald)]/10 p-5 text-xs">
            <CheckCircle2 className="h-6 w-6 text-[var(--brand-emerald)]" />
            <p className="mt-2 font-bold text-[var(--text-primary)]">
              Initialization Complete! Redirecting to sign in...
            </p>
          </div>
        ) : (
          <form onSubmit={handleBootstrap} className="mt-6 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                Admin Full Name
              </label>
              <input
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Super Admin"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3.5 py-2 text-sm outline-none focus:border-[var(--brand-royal)]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                Email Address
              </label>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="founder@taxpecharcha.in"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3.5 py-2 text-sm outline-none focus:border-[var(--brand-royal)]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                Password (min 8 characters)
              </label>
              <input
                required
                minLength={8}
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3.5 py-2 text-sm outline-none focus:border-[var(--brand-royal)]"
              />
            </div>

            {status.requiresSecret ? (
              <div>
                <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                  Bootstrap Secret (ADMIN_BOOTSTRAP_SECRET)
                </label>
                <input
                  required
                  type="password"
                  value={secret}
                  onChange={(e) => setSecret(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3.5 py-2 text-sm outline-none focus:border-[var(--brand-royal)]"
                />
              </div>
            ) : null}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[var(--brand-royal)] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
            >
              {loading ? "Bootstrapping..." : "Create Super Admin & Seed CMS"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

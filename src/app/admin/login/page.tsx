"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signInWithEmailAndPassword } from "firebase/auth";
import toast from "react-hot-toast";
import { AlertCircle, KeyRound, Lock, Scale } from "lucide-react";
import { isFirebaseClientConfigured } from "@/config/env";
import { STAFF_ROLES } from "@/config/site";
import { getFirebaseClientAuth } from "@/lib/firebase/client";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [needsBootstrap, setNeedsBootstrap] = useState(false);

  const clientReady = isFirebaseClientConfigured();

  useEffect(() => {
    fetch("/api/auth/bootstrap")
      .then((r) => r.json())
      .then((d) => {
        if (d?.needsBootstrap) setNeedsBootstrap(true);
      })
      .catch(() => {});
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const auth = getFirebaseClientAuth();
    if (!auth) {
      toast.error("Firebase client keys are not configured.");
      return;
    }
    setLoading(true);
    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      const idToken = await cred.user.getIdToken(true);
      const res = await fetch("/api/auth/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Sign in failed");

      if (!STAFF_ROLES.includes(data.user?.role)) {
        toast.error("Your account does not have CMS staff privileges.");
        router.push("/dashboard");
        return;
      }

      toast.success("Signed into TaxPeCharcha CMS");
      router.push("/admin");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Invalid login");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--bg-primary)] px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 shadow-sm">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--brand-navy)] text-white dark:bg-[var(--brand-royal)]">
            <Scale className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-heading text-xl font-extrabold text-[var(--text-primary)]">
              TaxPeCharcha Admin CMS
            </h1>
            <p className="text-xs text-[var(--text-secondary)]">
              Editorial &amp; Platform Governance Portal
            </p>
          </div>
        </div>

        {!clientReady ? (
          <div className="mb-4 flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-[var(--text-secondary)]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
            <span>
              Firebase environment variables are not configured yet. Follow{" "}
              <code>docs/SETUP.md</code> to connect Firebase Auth &amp; Firestore.
            </span>
          </div>
        ) : null}

        {needsBootstrap ? (
          <div className="mb-5 rounded-xl border border-[var(--brand-royal)]/30 bg-[var(--brand-royal)]/5 p-4 text-xs">
            <p className="font-bold text-[var(--brand-royal)]">
              No Super Admin account detected
            </p>
            <p className="mt-1 text-[var(--text-secondary)]">
              Initialize the first Super Admin and seed default tax rules &amp;
              categories first.
            </p>
            <Link
              href="/admin/setup"
              className="mt-2.5 inline-flex items-center gap-1.5 font-bold text-[var(--brand-royal)] underline"
            >
              <KeyRound className="h-3.5 w-3.5" />
              Run First-Time Super Admin Setup &rarr;
            </Link>
          </div>
        ) : null}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
              Staff Email
            </label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@taxpecharcha.in"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--brand-royal)]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
              Password
            </label>
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--brand-royal)]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--brand-navy)] px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60 dark:bg-[var(--brand-royal)]"
          >
            <Lock className="h-4 w-4" />
            {loading ? "Verifying session..." : "Sign In to CMS"}
          </button>
        </form>

        <div className="mt-6 flex items-center justify-between text-xs text-[var(--text-secondary)]">
          <Link href="/" className="hover:text-[var(--brand-royal)]">
            &larr; Public Site
          </Link>
          <Link href="/admin/setup" className="hover:text-[var(--brand-royal)]">
            Initial Setup
          </Link>
        </div>
      </div>
    </div>
  );
}

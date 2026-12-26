"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signInWithEmailAndPassword, signInWithPopup } from "firebase/auth";
import toast from "react-hot-toast";
import { AlertCircle, LogIn } from "lucide-react";
import { isFirebaseClientConfigured } from "@/config/env";
import {
  createGoogleAuthProvider,
  getFirebaseClientAuth,
} from "@/lib/firebase/client";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const clientReady = isFirebaseClientConfigured();

  const exchangeSession = async (idToken: string, displayName?: string) => {
    const res = await fetch("/api/auth/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken, displayName }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || "Unable to create server session.");
    }
    toast.success("Signed in successfully");
    router.push("/dashboard");
    router.refresh();
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const auth = getFirebaseClientAuth();
    if (!auth) {
      toast.error("Firebase client keys are not configured yet.");
      return;
    }
    setLoading(true);
    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      const idToken = await cred.user.getIdToken();
      await exchangeSession(idToken, cred.user.displayName ?? undefined);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Invalid credentials.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    const auth = getFirebaseClientAuth();
    if (!auth) {
      toast.error("Firebase client keys are not configured yet.");
      return;
    }
    setLoading(true);
    try {
      const cred = await signInWithPopup(auth, createGoogleAuthProvider());
      const idToken = await cred.user.getIdToken();
      await exchangeSession(idToken, cred.user.displayName ?? undefined);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Google Sign-In failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="font-heading text-2xl font-extrabold text-[var(--text-primary)]">
        Welcome Back
      </h1>
      <p className="mt-1 text-xs text-[var(--text-secondary)]">
        Sign in to access bookmarks, reading history, and saved tax deadlines.
      </p>

      {!clientReady ? (
        <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-[var(--text-secondary)]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
          <span>
            Firebase Web SDK environment variables are not configured. Configure
            `.env.local` using `docs/SETUP.md` to enable sign-in.
          </span>
        </div>
      ) : null}

      <form onSubmit={handleEmailLogin} className="mt-6 space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
            Email Address
          </label>
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--brand-royal)]"
          />
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="text-xs font-semibold text-[var(--text-secondary)]">
              Password
            </label>
            <Link
              href="/forgot-password"
              className="text-xs font-medium text-[var(--brand-royal)] hover:underline"
            >
              Forgot password?
            </Link>
          </div>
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
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--brand-royal)] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
        >
          <LogIn className="h-4 w-4" />
          {loading ? "Signing in..." : "Sign In"}
        </button>
      </form>

      <div className="my-5 flex items-center gap-3 text-xs text-[var(--text-secondary)]">
        <span className="h-px flex-1 bg-[var(--border)]" />
        OR
        <span className="h-px flex-1 bg-[var(--border)]" />
      </div>

      <button
        type="button"
        disabled={loading}
        onClick={handleGoogleLogin}
        className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-primary)] px-4 py-2.5 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--brand-royal)] disabled:opacity-60"
      >
        Continue with Google
      </button>

      <p className="mt-6 text-center text-xs text-[var(--text-secondary)]">
        New to TaxPeCharcha?{" "}
        <Link
          href="/register"
          className="font-semibold text-[var(--brand-royal)] hover:underline"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}

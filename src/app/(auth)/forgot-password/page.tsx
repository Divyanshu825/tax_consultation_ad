"use client";

import { useState } from "react";
import Link from "next/link";
import { sendPasswordResetEmail } from "firebase/auth";
import toast from "react-hot-toast";
import { KeyRound } from "lucide-react";
import { getFirebaseClientAuth } from "@/lib/firebase/client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    const auth = getFirebaseClientAuth();
    if (!auth) {
      toast.error("Firebase client configuration missing.");
      return;
    }
    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setSent(true);
      toast.success("Password reset email sent!");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not send reset email."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="font-heading text-2xl font-extrabold text-[var(--text-primary)]">
        Reset Password
      </h1>
      <p className="mt-1 text-xs text-[var(--text-secondary)]">
        Enter your registered email to receive a password reset link.
      </p>

      {sent ? (
        <div className="mt-6 rounded-xl border border-[var(--brand-emerald)]/30 bg-[var(--brand-emerald)]/10 p-4 text-xs text-[var(--text-primary)]">
          Reset instructions have been sent to <strong>{email}</strong>. Check
          your inbox and spam folder.
        </div>
      ) : (
        <form onSubmit={handleReset} className="mt-6 space-y-4">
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

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--brand-royal)] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
          >
            <KeyRound className="h-4 w-4" />
            {loading ? "Sending..." : "Send Reset Link"}
          </button>
        </form>
      )}

      <p className="mt-6 text-center text-xs text-[var(--text-secondary)]">
        Remembered it?{" "}
        <Link
          href="/login"
          className="font-semibold text-[var(--brand-royal)] hover:underline"
        >
          Back to Sign In
        </Link>
      </p>
    </div>
  );
}

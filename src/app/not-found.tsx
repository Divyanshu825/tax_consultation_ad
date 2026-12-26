import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center bg-background px-4 text-center">
      <p className="font-mono text-sm font-semibold uppercase tracking-[0.2em] text-secondary">
        404 — Page Not Found
      </p>
      <h1 className="mt-3 font-serif text-4xl font-semibold text-heading sm:text-5xl">
        We couldn&apos;t find that page.
      </h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-foreground">
        The page you are looking for may have been moved, renamed, or is
        temporarily unavailable.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover"
      >
        <ArrowLeft className="h-4 w-4" />
        Return to Home
      </Link>
    </div>
  );
}

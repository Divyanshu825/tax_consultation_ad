"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import { BrandLogo } from "@/components/layout/Navbar";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const rootRef = useRef<HTMLDivElement>(null);
  const isRegister = pathname.includes("register");

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced || !rootRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from(".auth-stagger", {
        y: 18,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform",
      });
    }, rootRef);

    return () => ctx.revert();
  }, [pathname]);

  return (
    <div
      ref={rootRef}
      className="flex min-h-screen flex-col bg-background lg:flex-row"
    >
      {/* Left Brand & Editorial Visual Panel */}
      <div className="relative flex flex-col justify-between overflow-hidden bg-primary px-6 py-10 text-primary-foreground sm:px-10 lg:w-1/2 lg:px-14 lg:py-14">
        <img
          src="https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=1200&q=80"
          alt="Indian tax and financial compliance workspace"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-15 mix-blend-luminosity"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(145deg, rgba(20,43,59,0.96) 0%, rgba(15,118,110,0.75) 100%)",
          }}
        />

        <div className="auth-stagger relative z-10 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 text-white focus:outline-none"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-secondary text-white shadow-sm">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path
                  d="M4 6.5H20M12 6.5V19M7.5 11.5H16.5"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <circle cx="17.5" cy="17.5" r="2.5" fill="#C6A15B" />
              </svg>
            </span>
            <span className="font-serif text-xl font-semibold tracking-tight text-white">
              TaxPe<span className="text-accent">Charcha</span>
            </span>
          </Link>
        </div>

        <div className="auth-stagger relative z-10 my-10 max-w-lg lg:my-0">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-medium text-white/90">
            <ShieldCheck className="h-3.5 w-3.5 text-accent" />
            Indian Tax &amp; Compliance Platform
          </span>
          <h1 className="mt-5 font-serif text-3xl font-semibold leading-tight text-white sm:text-4xl lg:text-[2.6rem]">
            {isRegister
              ? "Your Smarter Tax & Compliance Journey Starts Here."
              : "Welcome Back to TaxPeCharcha."}
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-white/80 sm:text-base">
            Access practical tax guides, smart calculators, and structured
            compliance workflows built for Indian individuals and businesses.
          </p>
        </div>

        <div className="auth-stagger relative z-10 hidden items-center justify-between border-t border-white/15 pt-6 text-xs text-white/70 lg:flex">
          <span>Trusted Financial &amp; Compliance Knowledge</span>
          <span>taxpecharcha.in</span>
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="flex flex-1 flex-col justify-between px-4 py-8 sm:px-8 lg:w-1/2 lg:px-14 lg:py-12">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-heading"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Return to Home
          </Link>
          <div className="flex items-center gap-3">
            <div className="lg:hidden">
              <BrandLogo />
            </div>
            <ThemeToggle />
          </div>
        </div>

        <div className="auth-stagger mx-auto my-auto w-full max-w-md py-8">
          <div className="rounded-2xl border border-border bg-surface p-6 shadow-[0_16px_40px_-24px_rgba(20,43,59,0.18)] sm:p-8">
            {children}
          </div>
        </div>

        <p className="text-center text-xs text-muted-foreground">
          Protected by Firebase Authentication &amp; Role-Based Security
        </p>
      </div>
    </div>
  );
}

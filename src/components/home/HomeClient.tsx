"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Briefcase,
  Calculator,
  CheckCircle2,
  ChevronDown,
  Clock,
  FileCheck2,
  Landmark,
  Layers,
  Scale,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { SITE_IMAGES } from "@/lib/default-data";
import type {
  Blog,
  Category,
  FaqEntry,
  Service,
  Testimonial,
} from "@/types/database";

gsap.registerPlugin(ScrollTrigger);

interface HomeClientProps {
  services: Service[];
  blogs: Blog[];
  categories: Category[];
  testimonials: Testimonial[];
  faqs: FaqEntry[];
}

const VALUE_PROPS = [
  {
    number: "01",
    title: "Practical Tax Knowledge",
    description:
      "Clear explanations of Income Tax, GST, and TDS provisions grounded in official notifications and real business scenarios.",
  },
  {
    number: "02",
    title: "Simplified Compliance",
    description:
      "Structured checklists, filing workflows, and plain-language breakdowns that remove ambiguity from statutory obligations.",
  },
  {
    number: "03",
    title: "Business-Focused Insights",
    description:
      "Guidance tailored for founders, MSMEs, professionals, and salaried individuals navigating Indian financial regulations.",
  },
  {
    number: "04",
    title: "Reliable Information",
    description:
      "Carefully reviewed educational resources and structured advisory pathways without hype or unverified claims.",
  },
];

const WHY_CHOOSE_ITEMS = [
  {
    icon: Scale,
    title: "Clear Communication",
    description:
      "Complex statutory language translated into structured, actionable English.",
  },
  {
    icon: BookOpen,
    title: "Practical Knowledge",
    description:
      "Focused on real-world applicability rather than abstract theory.",
  },
  {
    icon: Briefcase,
    title: "Business-Oriented Insights",
    description:
      "Designed around the compliance realities of Indian enterprises and professionals.",
  },
  {
    icon: FileCheck2,
    title: "Simplified Tax Information",
    description:
      "Step-by-step clarity across Income Tax, GST, TDS, and business registrations.",
  },
  {
    icon: Sparkles,
    title: "Updated Educational Content",
    description:
      "Continuously refreshed articles reflecting current financial year rules.",
  },
];

const PROCESS_STEPS = [
  {
    step: "01",
    title: "Understand Your Requirements",
    description:
      "Share your tax, GST, or business compliance context through our structured enquiry workflow.",
  },
  {
    step: "02",
    title: "Identify the Right Solution",
    description:
      "We map your situation to the applicable statutory provisions, filings, and documentation.",
  },
  {
    step: "03",
    title: "Provide Relevant Guidance",
    description:
      "Receive clear, practical next steps and educational clarity tailored to your needs.",
  },
  {
    step: "04",
    title: "Help You Move Forward",
    description:
      "Execute your compliance with confidence and ongoing knowledge support.",
  },
];

function getServiceIcon(iconName: string) {
  switch (iconName) {
    case "calculator":
      return Calculator;
    case "landmark":
      return Landmark;
    case "file":
      return FileCheck2;
    case "trending":
      return TrendingUp;
    case "layers":
      return Layers;
    case "shield":
      return ShieldCheck;
    default:
      return Briefcase;
  }
}

export function HomeClient({
  services,
  blogs,
  categories,
  testimonials,
  faqs,
}: HomeClientProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [openFaqId, setOpenFaqId] = useState<string | null>(
    faqs[0]?.id ?? null
  );

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion || !rootRef.current) return;

    const ctx = gsap.context(() => {
      // Hero entrance (animate transform only so content is never stuck invisible)
      gsap.from(".hero-stagger", {
        y: 18,
        duration: 0.7,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform",
      });

      // Hero image parallax
      gsap.to(".hero-parallax", {
        yPercent: -6,
        ease: "none",
        scrollTrigger: {
          trigger: ".hero-section",
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });

      // Clip-path image reveals
      gsap.utils.toArray<HTMLElement>(".reveal-image").forEach((imgWrap) => {
        gsap.from(imgWrap, {
          clipPath: "inset(0 0 100% 0)",
          duration: 0.9,
          ease: "power3.out",
          clearProps: "clipPath",
          scrollTrigger: {
            trigger: imgWrap,
            start: "top 85%",
            once: true,
          },
        });
      });

      // Scroll-triggered section reveals
      gsap.utils.toArray<HTMLElement>(".reveal-section").forEach((section) => {
        gsap.from(section, {
          y: 20,
          duration: 0.65,
          ease: "power2.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: section,
            start: "top 88%",
            once: true,
          },
        });
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  const featuredBlog = blogs.find((b) => b.featured) || blogs[0];
  const secondaryBlogs = blogs
    .filter((b) => b.id !== featuredBlog?.id)
    .slice(0, 3);

  return (
    <div ref={rootRef} className="w-full overflow-hidden">
      {/* 1. HERO SECTION */}
      <section className="hero-section relative border-b border-border bg-background pb-16 pt-12 sm:pb-24 sm:pt-16 lg:pb-28 lg:pt-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-40 dark:opacity-25"
          style={{
            backgroundImage:
              "radial-gradient(circle at 82% 18%, rgba(198,161,91,0.14), transparent 42%), radial-gradient(circle at 12% 75%, rgba(15,118,110,0.10), transparent 45%)",
          }}
        />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
            {/* Left Editorial Column */}
            <div className="lg:col-span-7">
              <div className="hero-stagger inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3.5 py-1.5 text-xs font-medium text-heading shadow-xs">
                <span className="h-2 w-2 rounded-full bg-accent" />
                <span>Indian Tax, GST &amp; Financial Compliance Platform</span>
              </div>

              <h1 className="hero-stagger mt-6 font-serif text-4xl font-semibold leading-[1.12] tracking-tight text-heading sm:text-5xl lg:text-[3.5rem]">
                Making Tax &amp; Financial Compliance{" "}
                <span className="italic text-secondary">Simpler</span> for Every
                Business.
              </h1>

              <p className="hero-stagger mt-6 max-w-2xl text-base leading-relaxed text-foreground sm:text-lg">
                Practical tax knowledge, reliable guidance, and simplified
                financial insights to help individuals and businesses make
                confident decisions.
              </p>

              <div className="hero-stagger mt-8 flex flex-wrap items-center gap-4">
                <Link
                  href="/services"
                  className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3.5 text-sm font-medium text-primary-foreground shadow-sm transition-all duration-200 hover:bg-primary-hover"
                >
                  Explore Our Services
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/blogs"
                  className="inline-flex items-center gap-2 rounded-lg border border-border-strong bg-surface px-6 py-3.5 text-sm font-medium text-heading transition-colors hover:border-secondary hover:text-secondary"
                >
                  Explore Latest Insights
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="hero-stagger mt-10 flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-border pt-6 text-xs font-medium text-muted-foreground">
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-secondary" />
                  Income Tax &amp; GST Clarity
                </span>
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-secondary" />
                  Structured Advisory Workflows
                </span>
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-secondary" />
                  Updated Educational Briefs
                </span>
              </div>
            </div>

            {/* Right Architectural Visual Composition */}
            <div className="hero-stagger lg:col-span-5">
              <div className="relative overflow-hidden rounded-2xl border border-border bg-surface shadow-[0_20px_50px_-24px_rgba(20,43,59,0.16)]">
                <div className="relative h-56 w-full overflow-hidden sm:h-64">
                  <img
                    src={SITE_IMAGES.heroMain}
                    alt="Indian tax and financial compliance advisory desk"
                    className="hero-parallax h-[112%] w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/20 to-transparent" />
                </div>

                <div className="p-6 sm:p-7">
                  <div className="flex items-center justify-between border-b border-border pb-3.5">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-secondary">
                        Compliance Desk
                      </p>
                      <p className="mt-0.5 font-serif text-lg font-semibold text-heading">
                        Core Practice Pillars
                      </p>
                    </div>
                    <span className="rounded-md bg-accent-soft px-2.5 py-1 text-xs font-semibold text-heading">
                      India
                    </span>
                  </div>

                  <div className="mt-4 space-y-2.5">
                    {[
                      {
                        title: "Direct Tax & ITR",
                        desc: "Individual, professional & corporate tax planning",
                        tag: "Income Tax",
                      },
                      {
                        title: "GST & Indirect Tax",
                        desc: "Registration, monthly returns & reconciliation",
                        tag: "GST",
                      },
                    ].map((item) => (
                      <div
                        key={item.title}
                        className="flex items-start justify-between gap-3 rounded-xl border border-border bg-background/70 p-3.5 transition-colors hover:border-border-strong"
                      >
                        <div>
                          <p className="text-sm font-semibold text-heading">
                            {item.title}
                          </p>
                          <p className="mt-0.5 text-xs leading-relaxed text-foreground">
                            {item.desc}
                          </p>
                        </div>
                        <span className="shrink-0 rounded-md border border-border bg-surface px-2 py-0.5 text-[11px] font-medium text-secondary">
                          {item.tag}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-5 flex items-center justify-between rounded-xl bg-primary px-4 py-3 text-primary-foreground">
                    <div className="text-xs">
                      <p className="font-medium opacity-85">Need guidance?</p>
                      <p className="font-semibold">
                        Submit a structured enquiry
                      </p>
                    </div>
                    <Link
                      href="/contact"
                      className="inline-flex items-center gap-1 rounded-md bg-accent px-3 py-1.5 text-xs font-semibold text-primary transition-opacity hover:opacity-90"
                    >
                      Contact
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. TRUST / VALUE PROPOSITION */}
      <section className="reveal-section border-b border-border bg-surface py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            {VALUE_PROPS.map((item) => (
              <div
                key={item.number}
                className="group border-t-2 border-border pt-5 transition-colors hover:border-secondary"
              >
                <span className="font-mono text-xs font-semibold text-accent">
                  {item.number}
                </span>
                <h2 className="mt-2 font-serif text-xl font-semibold text-heading">
                  {item.title}
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-foreground">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. ABOUT PREVIEW */}
      <section className="reveal-section border-b border-border bg-background py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-secondary">
                About TaxPeCharcha
              </p>
              <h2 className="mt-3 font-serif text-3xl font-semibold leading-tight text-heading sm:text-4xl">
                Built to bridge the gap between complex tax law and practical
                business decisions.
              </h2>
              <p className="mt-5 text-base leading-relaxed text-foreground">
                TaxPeCharcha is an Indian tax, GST, and financial compliance
                knowledge platform. We believe that understanding statutory
                obligations shouldn&apos;t require deciphering dense legal
                jargon.
              </p>
              <p className="mt-4 text-base leading-relaxed text-foreground">
                Our mission is to empower individuals, startups, and growing
                enterprises with structured educational insights and clear
                advisory pathways.
              </p>

              <div className="mt-8">
                <Link
                  href="/about"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-secondary transition-colors hover:text-secondary-hover"
                >
                  Read our story &amp; mission
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="space-y-4 lg:col-span-6">
              <div className="reveal-image overflow-hidden rounded-2xl border border-border">
                <img
                  src={SITE_IMAGES.aboutOffice}
                  alt="Modern Indian financial consultancy workspace"
                  loading="lazy"
                  className="h-56 w-full object-cover sm:h-64"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-border bg-surface p-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">
                    Our Mission
                  </p>
                  <p className="mt-2.5 text-sm leading-relaxed text-foreground">
                    To make Indian tax and financial compliance accessible,
                    transparent, and actionable for every business owner and
                    taxpayer.
                  </p>
                </div>
                <div className="rounded-xl border border-border bg-surface p-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-secondary">
                    Our Vision
                  </p>
                  <p className="mt-2.5 text-sm leading-relaxed text-foreground">
                    To be India&apos;s most trusted digital knowledge and
                    compliance guidance hub for practical financial clarity.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. SERVICES OVERVIEW */}
      <section className="reveal-section border-b border-border bg-surface py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-secondary">
                Our Services
              </p>
              <h2 className="mt-2 font-serif text-3xl font-semibold text-heading sm:text-4xl">
                Structured Tax &amp; Compliance Solutions
              </h2>
            </div>
            <Link
              href="/services"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-secondary hover:text-secondary-hover"
            >
              View all services
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {services.slice(0, 6).map((service) => {
              const Icon = getServiceIcon(service.icon);
              return (
                <Link
                  key={service.id}
                  href={`/services/${service.slug}`}
                  className="group flex flex-col justify-between rounded-xl border border-border bg-background/50 p-6 transition-all duration-200 hover:border-secondary/60 hover:bg-surface hover:shadow-sm"
                >
                  <div>
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-surface text-secondary transition-colors group-hover:bg-secondary group-hover:text-white">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-5 font-serif text-xl font-semibold text-heading">
                      {service.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-foreground">
                      {service.shortDescription}
                    </p>
                    {service.benefits.length > 0 && (
                      <ul className="mt-4 space-y-1.5 border-t border-border pt-4 text-xs text-muted-foreground">
                        {service.benefits.slice(0, 2).map((b) => (
                          <li key={b} className="flex items-center gap-2">
                            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-secondary">
                    Explore service
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4B. TAX CALCULATORS SHOWCASE */}
      <section className="reveal-section border-b border-border bg-background py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-secondary">
                Financial Tools
              </p>
              <h2 className="mt-2 font-serif text-3xl font-semibold text-heading sm:text-4xl">
                Smart Tax Calculators for Better Decisions
              </h2>
            </div>
            <Link
              href="/calculators"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-secondary hover:text-secondary-hover"
            >
              Open Calculators Hub
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {[
              {
                title: "Income Tax Calculator",
                desc: "Compare Old vs. New Tax Regime with slabs, rebate & cess.",
                href: "/calculators/income-tax",
              },
              {
                title: "GST Calculator",
                desc: "Inclusive/exclusive GST with CGST, SGST & IGST split.",
                href: "/calculators/gst",
              },
              {
                title: "HRA Calculator",
                desc: "Compute Section 10(13A) HRA exemption for metro & non-metro.",
                href: "/calculators/hra",
              },
              {
                title: "Tax Saving Calculator",
                desc: "Estimate 80C, 80D & 80CCD(1B) deductions & savings.",
                href: "/calculators/tax-saving",
              },
              {
                title: "TDS Calculator",
                desc: "Section-wise TDS rates and net payable amount.",
                href: "/calculators/tds",
              },
            ].map((calc) => (
              <Link
                key={calc.href}
                href={calc.href}
                className="group flex flex-col justify-between rounded-xl border border-border bg-surface p-5 transition-all hover:border-secondary"
              >
                <div>
                  <Calculator className="h-5 w-5 text-secondary" />
                  <h3 className="mt-4 font-serif text-lg font-semibold text-heading group-hover:text-secondary">
                    {calc.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-foreground">
                    {calc.desc}
                  </p>
                </div>
                <span className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-secondary">
                  Calculate Now
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5. LATEST BLOGS */}
      <section className="reveal-section border-b border-border bg-background py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-secondary">
                Knowledge Hub
              </p>
              <h2 className="mt-2 font-serif text-3xl font-semibold text-heading sm:text-4xl">
                Latest Tax &amp; Financial Insights
              </h2>
            </div>
            <Link
              href="/blogs"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-secondary hover:text-secondary-hover"
            >
              Read all articles
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {blogs.length === 0 ? (
            <div className="mt-10 rounded-xl border border-border bg-surface p-10 text-center">
              <p className="font-serif text-lg text-heading">
                Editorial articles are being prepared.
              </p>
              <p className="mt-2 text-sm text-foreground">
                Check back soon for practical guides on Income Tax, GST, and
                business compliance.
              </p>
            </div>
          ) : (
            <div className="mt-12 grid gap-8 lg:grid-cols-12">
              {/* Featured Article */}
              {featuredBlog && (
                <Link
                  href={`/blogs/${featuredBlog.slug}`}
                  className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-border bg-surface transition-all hover:border-border-strong lg:col-span-7"
                >
                  <div>
                    {featuredBlog.coverImage && (
                      <div className="reveal-image relative h-56 w-full overflow-hidden border-b border-border sm:h-64">
                        <img
                          src={featuredBlog.coverImage}
                          alt={featuredBlog.coverImageAlt || featuredBlog.title}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </div>
                    )}
                    <div className="p-6 lg:p-8">
                      <div className="flex items-center gap-3 text-xs font-medium">
                        <span className="rounded-md bg-secondary-soft px-2.5 py-1 text-secondary">
                          {featuredBlog.categoryName || "Featured"}
                        </span>
                        <span className="flex items-center gap-1 text-muted-foreground">
                          <Clock className="h-3.5 w-3.5" />
                          {featuredBlog.readingTimeMinutes || 5} min read
                        </span>
                      </div>

                      <h3 className="mt-4 font-serif text-2xl font-semibold leading-snug text-heading transition-colors group-hover:text-secondary sm:text-3xl">
                        {featuredBlog.title}
                      </h3>
                      <p className="mt-3 text-sm leading-relaxed text-foreground sm:text-base">
                        {featuredBlog.excerpt}
                      </p>
                    </div>
                  </div>

                  <div className="mx-6 mb-6 flex items-center justify-between border-t border-border pt-5 text-xs text-muted-foreground lg:mx-8 lg:mb-8">
                    <span>
                      {featuredBlog.publishedAt
                        ? new Date(featuredBlog.publishedAt).toLocaleDateString(
                            "en-IN",
                            {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            }
                          )
                        : "Recently published"}
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-secondary">
                      Read Article
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </Link>
              )}

              {/* Secondary Articles */}
              <div className="flex flex-col gap-5 lg:col-span-5">
                {secondaryBlogs.map((blog) => (
                  <Link
                    key={blog.id}
                    href={`/blogs/${blog.slug}`}
                    className="group rounded-xl border border-border bg-surface p-5 transition-all hover:border-border-strong"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-secondary">
                        {blog.categoryName || "Insights"}
                      </span>
                      <span className="text-muted-foreground">
                        {blog.readingTimeMinutes || 4} min read
                      </span>
                    </div>
                    <h3 className="mt-2 font-serif text-lg font-semibold leading-snug text-heading group-hover:text-secondary">
                      {blog.title}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-foreground">
                      {blog.excerpt}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 6. WHY CHOOSE TAXPECHARCHA */}
      <section className="reveal-section border-b border-border bg-surface py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-secondary">
              Why TaxPeCharcha
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-heading sm:text-4xl">
              Designed for clarity, accuracy, and everyday business utility.
            </h2>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
            {WHY_CHOOSE_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-xl border border-border bg-background/60 p-5"
                >
                  <Icon className="h-5 w-5 text-secondary" />
                  <h3 className="mt-4 text-sm font-semibold text-heading">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-foreground">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. TAX & COMPLIANCE CATEGORIES */}
      <section className="reveal-section border-b border-border bg-background py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-secondary">
                Browse by Topic
              </p>
              <h2 className="mt-2 font-serif text-3xl font-semibold text-heading">
                Tax &amp; Compliance Categories
              </h2>
            </div>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/blogs?category=${cat.slug}`}
                className="group flex items-center justify-between rounded-xl border border-border bg-surface p-5 transition-all hover:border-secondary"
              >
                <div>
                  <h3 className="font-serif text-lg font-semibold text-heading group-hover:text-secondary">
                    {cat.name}
                  </h3>
                  <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">
                    {cat.description || "Explore articles & guides"}
                  </p>
                </div>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground transition-colors group-hover:text-secondary" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 8. PROCESS / HOW WE HELP */}
      <section className="reveal-section border-b border-border bg-surface py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-secondary">
              How We Help
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-heading sm:text-4xl">
              A clear four-step approach to resolving your compliance needs.
            </h2>
          </div>

          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {PROCESS_STEPS.map((step) => (
              <div key={step.step} className="relative">
                <div className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-background font-mono text-xs font-bold text-secondary">
                  {step.step}
                </div>
                <h3 className="mt-4 font-serif text-lg font-semibold text-heading">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-foreground">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. TESTIMONIALS (Only rendered if approved testimonials exist) */}
      {testimonials.length > 0 && (
        <section className="reveal-section border-b border-border bg-background py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-secondary">
              Client Feedback
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-heading">
              Trusted by Businesses &amp; Professionals
            </h2>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {testimonials.slice(0, 3).map((t) => (
                <div
                  key={t.id}
                  className="rounded-xl border border-border bg-surface p-6"
                >
                  <p className="font-serif text-base italic leading-relaxed text-heading">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                  <div className="mt-5 border-t border-border pt-4">
                    <p className="text-sm font-semibold text-heading">
                      {t.clientName}
                    </p>
                    {(t.designation || t.company) && (
                      <p className="text-xs text-muted-foreground">
                        {[t.designation, t.company].filter(Boolean).join(", ")}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 10. FAQ */}
      {faqs.length > 0 && (
        <section className="reveal-section border-b border-border bg-background py-20 sm:py-24">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-secondary">
                Common Questions
              </p>
              <h2 className="mt-2 font-serif text-3xl font-semibold text-heading">
                Frequently Asked Questions
              </h2>
            </div>

            <div className="mt-10 space-y-3">
              {faqs.slice(0, 6).map((faq) => {
                const isOpen = openFaqId === faq.id;
                return (
                  <div
                    key={faq.id}
                    className="rounded-xl border border-border bg-surface"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setOpenFaqId(isOpen ? null : faq.id)
                      }
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left"
                    >
                      <span className="text-sm font-semibold text-heading sm:text-base">
                        {faq.question}
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 ${
                          isOpen ? "rotate-180 text-secondary" : ""
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="border-t border-border px-6 py-4 text-sm leading-relaxed text-foreground">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 11. FINAL CTA */}
      <section className="reveal-section bg-primary py-20 text-primary-foreground sm:py-24">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
            Get Clarity Today
          </p>
          <h2 className="mt-3 font-serif text-3xl font-semibold sm:text-4xl">
            Have a Tax or Compliance Question?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base text-primary-foreground/80">
            Let&apos;s make your financial and compliance journey simpler.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-lg bg-accent px-6 py-3.5 text-sm font-semibold text-primary transition-opacity hover:opacity-90"
            >
              Contact Us
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/services"
              className="inline-flex items-center gap-2 rounded-lg border border-primary-foreground/25 px-6 py-3.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-foreground/10"
            >
              Explore Our Services
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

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
  const [activeSlide, setActiveSlide] = useState(0);
  const [isSliderPaused, setIsSliderPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const [testimonialSlide, setTestimonialSlide] = useState(0);
  const [isTestimonialPaused, setIsTestimonialPaused] = useState(false);
  const testimonialTouchX = useRef<number | null>(null);
  const [flippedWhyCard, setFlippedWhyCard] = useState<string | null>(null);
  const [activeProcessStep, setActiveProcessStep] = useState(1);

  const carouselTestimonials =
    testimonials.length >= 4
      ? testimonials
      : [
        ...testimonials,
        {
          id: "demo-testimonial-4",
          clientName: "Sneha Kulkarni (Demo)",
          designation: "Finance Lead",
          company: "Sample Retail LLP",
          quote:
            "Having Income Tax, GST, and TDS calculators with instant PDF reports in one place has streamlined our monthly reviews.",
          approved: true,
          published: true,
          createdAt: "",
          updatedAt: "",
        },
        {
          id: "demo-testimonial-5",
          clientName: "Vikram Joshi (Demo)",
          designation: "Chartered Consultant",
          company: "Demo Practice",
          quote:
            "The plain-language compliance guides and structured enquiry workflow make TaxPeCharcha a dependable knowledge hub.",
          approved: true,
          published: true,
          createdAt: "",
          updatedAt: "",
        },
      ];

  useEffect(() => {
    if (carouselTestimonials.length <= 1) return;

    const timer = setTimeout(() => {
      setTestimonialSlide((prev) => (prev + 1) % carouselTestimonials.length);
    }, 3500);

    return () => clearTimeout(timer);
  }, [testimonialSlide, carouselTestimonials.length]);

  const HERO_SLIDES = [
    {
      eyebrow: "Compliance Desk",
      title: "Core Practice Pillars",
      badge: "India",
      image: SITE_IMAGES.heroMain,
      alt: "Indian tax and financial compliance advisory desk",
      items: [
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
      ],
    },
    {
      eyebrow: "Financial Tools",
      title: "Smart Tax Calculators",
      badge: "FY 2025-26",
      image: SITE_IMAGES.whyChoose,
      alt: "Tax calculation and financial planning tools",
      items: [
        {
          title: "Old vs. New Regime",
          desc: "Instant slab, rebate & cess comparison",
          tag: "Income Tax",
        },
        {
          title: "GST, HRA & TDS",
          desc: "Accurate breakdowns with branded PDF reports",
          tag: "Calculators",
        },
      ],
    },
    {
      eyebrow: "Knowledge Hub",
      title: "Practical Compliance Briefs",
      badge: "Updated",
      image: SITE_IMAGES.aboutStory,
      alt: "Indian business compliance and financial records",
      items: [
        {
          title: "GST Return Workflows",
          desc: "GSTR-1, GSTR-3B & GSTR-2B reconciliation guides",
          tag: "GST",
        },
        {
          title: "Small Business Records",
          desc: "Essential bookkeeping & statutory checklists",
          tag: "Business",
        },
      ],
    },
  ];

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced || isSliderPaused) return;

    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 4500);

    return () => clearInterval(timer);
  }, [isSliderPaused, HERO_SLIDES.length]);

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

      // Hero masked image reveal
      gsap.from(".hero-image-mask", {
        clipPath: "inset(100% 0 0 0)",
        scale: 1.08,
        duration: 1.0,
        ease: "power3.out",
        clearProps: "clipPath,transform",
      });

      // Magnetic CTA buttons & 3D tilt cards (desktop fine-pointer only)
      const cleanupFns: Array<() => void> = [];
      if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        rootRef.current?.querySelectorAll<HTMLElement>(".magnetic-btn").forEach((btn) => {
          const xTo = gsap.quickTo(btn, "x", { duration: 0.35, ease: "power2.out" });
          const yTo = gsap.quickTo(btn, "y", { duration: 0.35, ease: "power2.out" });
          const onMove = (e: MouseEvent) => {
            const r = btn.getBoundingClientRect();
            xTo((e.clientX - (r.left + r.width / 2)) * 0.35);
            yTo((e.clientY - (r.top + r.height / 2)) * 0.35);
          };
          const onLeave = () => {
            xTo(0);
            yTo(0);
          };
          btn.addEventListener("mousemove", onMove);
          btn.addEventListener("mouseleave", onLeave);
          cleanupFns.push(() => {
            btn.removeEventListener("mousemove", onMove);
            btn.removeEventListener("mouseleave", onLeave);
          });
        });

        rootRef.current?.querySelectorAll<HTMLElement>(".tilt-card").forEach((card) => {
          const rxTo = gsap.quickTo(card, "rotationX", { duration: 0.4, ease: "power2.out" });
          const ryTo = gsap.quickTo(card, "rotationY", { duration: 0.4, ease: "power2.out" });
          gsap.set(card, { transformPerspective: 900 });
          const onMove = (e: MouseEvent) => {
            const r = card.getBoundingClientRect();
            const nx = (e.clientX - r.left) / r.width - 0.5;
            const ny = (e.clientY - r.top) / r.height - 0.5;
            rxTo(-ny * 10);
            ryTo(nx * 10);
          };
          const onLeave = () => {
            rxTo(0);
            ryTo(0);
          };
          card.addEventListener("mousemove", onMove);
          card.addEventListener("mouseleave", onLeave);
          cleanupFns.push(() => {
            card.removeEventListener("mousemove", onMove);
            card.removeEventListener("mouseleave", onLeave);
          });
        });
      }

      document.fonts?.ready.then(() => ScrollTrigger.refresh());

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

      // Scroll-linked scrub parallax on section images
      gsap.utils.toArray<HTMLElement>(".scrub-image").forEach((img) => {
        gsap.fromTo(
          img,
          { scale: 1.08, yPercent: -4 },
          {
            scale: 1,
            yPercent: 4,
            ease: "none",
            scrollTrigger: {
              trigger: img,
              start: "top bottom",
              end: "bottom top",
              scrub: 1,
            },
          }
        );
      });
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

      // Why TaxPeCharcha staggered floating card & icon reveal
      const whyTl = gsap.timeline({
        scrollTrigger: {
          trigger: ".why-section",
          start: "top 78%",
          once: true,
        },
      });
      whyTl
        .from(".why-eyebrow", {
          y: 12,
          duration: 0.45,
          ease: "power2.out",
          clearProps: "transform",
        })
        .from(
          ".why-heading",
          {
            y: 18,
            duration: 0.55,
            ease: "power3.out",
            clearProps: "transform",
          },
          "-=0.25"
        )
        .from(
          ".why-card",
          {
            y: 22,
            scale: 0.96,
            duration: 0.55,
            stagger: 0.14,
            ease: "power3.out",
            clearProps: "transform",
          },
          "-=0.3"
        )
        .from(
          ".why-icon",
          {
            scale: 0.75,
            rotation: -8,
            duration: 0.45,
            stagger: 0.14,
            ease: "back.out(1.4)",
            clearProps: "transform",
          },
          "<"
        );

      // Hero mouse-follow parallax (desktop fine pointer only)
      const heroCard = rootRef.current?.querySelector(".hero-card-parallax") as HTMLElement | null;
      const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
      let onHeroMove: ((e: MouseEvent) => void) | null = null;
      let onHeroLeave: (() => void) | null = null;

      if (heroCard && canHover) {
        const xTo = gsap.quickTo(heroCard, "x", { duration: 0.5, ease: "power2.out" });
        const yTo = gsap.quickTo(heroCard, "y", { duration: 0.5, ease: "power2.out" });
        onHeroMove = (e: MouseEvent) => {
          const rect = heroCard.getBoundingClientRect();
          const dx = (e.clientX - (rect.left + rect.width / 2)) / rect.width;
          const dy = (e.clientY - (rect.top + rect.height / 2)) / rect.height;
          xTo(dx * 8);
          yTo(dy * 8);
        };
        onHeroLeave = () => {
          xTo(0);
          yTo(0);
        };
        heroCard.addEventListener("mousemove", onHeroMove);
        heroCard.addEventListener("mouseleave", onHeroLeave);
      }

      // Value Proposition staggered horizontal reveal
      gsap.from(".value-prop-item", {
        x: -18,
        duration: 0.55,
        stagger: 0.1,
        ease: "power2.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: ".value-prop-section",
          start: "top 85%",
          once: true,
        },
      });

      // Process steps pinned centered vertical scroll storytelling
      gsap.fromTo(
        ".process-line-v",
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          transformOrigin: "top center",
          scrollTrigger: {
            trigger: ".process-section",
            start: "top 76px",
            end: "+=800",
            pin: true,
            scrub: true,
            onUpdate: (self) => {
              const p = self.progress;
              if (p < 0.25) setActiveProcessStep(1);
              else if (p < 0.55) setActiveProcessStep(2);
              else if (p < 0.82) setActiveProcessStep(3);
              else setActiveProcessStep(4);
            },
          },
        }
      );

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
                  className="magnetic-btn inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3.5 text-sm font-medium text-primary-foreground shadow-sm transition-all duration-200 hover:bg-primary-hover"
                >
                  Explore Our Services
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/blogs"
                  className="magnetic-btn inline-flex items-center gap-2 rounded-lg border border-border-strong bg-surface px-6 py-3.5 text-sm font-medium text-heading transition-colors hover:border-secondary hover:text-secondary"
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

            {/* Right Architectural Visual Composition (Auto-Slider) */}
            <div
              className="hero-stagger hero-card-parallax lg:col-span-5"
              onMouseEnter={() => setIsSliderPaused(true)}
              onMouseLeave={() => setIsSliderPaused(false)}
              onTouchStart={(e) => {
                touchStartX.current = e.touches[0]?.clientX ?? null;
              }}
              onTouchEnd={(e) => {
                if (touchStartX.current === null) return;
                const diff =
                  touchStartX.current - (e.changedTouches[0]?.clientX ?? 0);
                if (Math.abs(diff) > 40) {
                  setActiveSlide((prev) =>
                    diff > 0
                      ? (prev + 1) % HERO_SLIDES.length
                      : (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length
                  );
                }
                touchStartX.current = null;
              }}
            >
              <div className="relative overflow-hidden rounded-2xl border border-border bg-surface shadow-[0_20px_50px_-24px_rgba(20,43,59,0.16)]">
                <div className="hero-image-mask relative h-56 w-full overflow-hidden sm:h-64">
                  <img
                    key={HERO_SLIDES[activeSlide].image}
                    src={HERO_SLIDES[activeSlide].image}
                    alt={HERO_SLIDES[activeSlide].alt}
                    className="hero-parallax h-[112%] w-full object-cover transition-opacity duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/20 to-transparent" />
                </div>

                <div className="p-6 sm:p-7">
                  <div className="flex items-center justify-between border-b border-border pb-3.5">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-secondary">
                        {HERO_SLIDES[activeSlide].eyebrow}
                      </p>
                      <p className="mt-0.5 font-serif text-lg font-semibold text-heading">
                        {HERO_SLIDES[activeSlide].title}
                      </p>
                    </div>
                    <span className="rounded-md bg-accent-soft px-2.5 py-1 text-xs font-semibold text-heading">
                      {HERO_SLIDES[activeSlide].badge}
                    </span>
                  </div>

                  <div className="mt-4 space-y-2.5">
                    {HERO_SLIDES[activeSlide].items.map((item) => (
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

                  {/* Slider Controls & Dots */}
                  <div className="mt-4 flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      {HERO_SLIDES.map((s, idx) => (
                        <button
                          key={s.title}
                          type="button"
                          onClick={() => setActiveSlide(idx)}
                          aria-label={`Go to slide ${idx + 1}`}
                          className={`h-2 rounded-full transition-all duration-300 ${activeSlide === idx
                            ? "w-6 bg-primary"
                            : "w-2 bg-border-strong hover:bg-secondary"
                            }`}
                        />
                      ))}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          setActiveSlide(
                            (prev) =>
                              (prev - 1 + HERO_SLIDES.length) %
                              HERO_SLIDES.length
                          )
                        }
                        aria-label="Previous slide"
                        className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border bg-background text-xs text-heading hover:border-secondary"
                      >
                        ‹
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setActiveSlide(
                            (prev) => (prev + 1) % HERO_SLIDES.length
                          )
                        }
                        aria-label="Next slide"
                        className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border bg-background text-xs text-heading hover:border-secondary"
                      >
                        ›
                      </button>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between rounded-xl bg-primary px-4 py-3 text-primary-foreground">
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
      <section className="value-prop-section reveal-section border-b border-border bg-surface py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            {VALUE_PROPS.map((item) => (
              <div
                key={item.number}
                className="value-prop-item group border-t-2 border-border pt-5 transition-colors hover:border-secondary"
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
                  className="scrub-image h-56 w-full object-cover sm:h-64"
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
                  className="tilt-card group flex flex-col justify-between rounded-xl border border-border bg-background/50 p-6 transition-all duration-200 hover:border-secondary/60 hover:bg-surface hover:shadow-sm"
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
                className="tilt-card group flex flex-col justify-between rounded-xl border border-border bg-surface p-5 transition-all hover:border-secondary"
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
      <section className="why-section reveal-section border-b border-border bg-surface py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="why-eyebrow text-xs font-semibold uppercase tracking-[0.16em] text-secondary">
              Why TaxPeCharcha
            </p>
            <h2 className="why-heading mt-2 font-serif text-3xl font-semibold text-heading sm:text-4xl">
              Designed for clarity, accuracy, and everyday business utility.
            </h2>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
            {WHY_CHOOSE_ITEMS.map((item) => {
              const Icon = item.icon;
              const isFlipped = flippedWhyCard === item.title;
              return (
                <div
                  key={item.title}
                  onClick={() =>
                    setFlippedWhyCard((prev) =>
                      prev === item.title ? null : item.title
                    )
                  }
                  className="why-card group h-44 cursor-pointer"
                  style={{ perspective: "1000px" }}
                >
                  <div
                    className={`relative h-full w-full transition-transform duration-700 ease-out group-hover:[transform:rotateY(180deg)] ${isFlipped ? "[transform:rotateY(180deg)]" : ""
                      }`}
                    style={{ transformStyle: "preserve-3d" }}
                  >
                    {/* Front Side — Balanced Center Composition */}
                    <div
                      className="absolute inset-0 flex flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-border bg-background/80 p-5 text-center"
                      style={{ backfaceVisibility: "hidden" }}
                    >
                      <span className="absolute inset-x-0 top-0 h-0.5 bg-primary/70" />
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-surface text-secondary shadow-2xs">
                        <Icon className="why-icon h-5 w-5" />
                      </div>
                      <h3 className="text-sm font-semibold leading-snug text-heading">
                        {item.title}
                      </h3>
                      <span className="h-0.5 w-8 rounded-full bg-accent/70" />
                    </div>

                    {/* Back Side — Title + Description */}
                    <div
                      className="absolute inset-0 flex flex-col justify-center rounded-xl border border-secondary/50 bg-surface p-5 shadow-sm"
                      style={{
                        backfaceVisibility: "hidden",
                        transform: "rotateY(180deg)",
                      }}
                    >
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-secondary">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-foreground">
                        {item.description}
                      </p>
                    </div>
                  </div>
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

      {/* 8. PROCESS / HOW WE HELP (Centered Stacked Scroll Storytelling) */}
      <section className="process-section reveal-section border-b border-border bg-surface py-12 sm:py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-secondary">
              How We Help
            </p>
            <h2 className="mt-1.5 font-serif text-2xl font-semibold text-heading sm:text-3xl">
              A clear four-step approach to resolving your compliance needs.
            </h2>
          </div>

          <div className="relative mt-4 pl-14 sm:pl-16">
            {/* Vertical inactive track + active Olive Green progress line */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-14 left-5 top-5 w-0.5 bg-border"
            />
            <div
              aria-hidden="true"
              className="process-line-v pointer-events-none absolute bottom-14 left-5 top-5 w-0.5 bg-primary"
            />

            <div className="space-y-2.5">
              {PROCESS_STEPS.map((step, idx) => {
                const stepNum = idx + 1;
                const isRevealed = stepNum <= activeProcessStep;
                const isCurrent = stepNum === activeProcessStep;
                return (
                  <div
                    key={step.step}
                    className={`relative rounded-xl border p-4 transition-all duration-500 ease-out ${isRevealed
                      ? "translate-y-0 scale-100 opacity-100"
                      : "pointer-events-none translate-y-4 scale-95 opacity-0"
                      } ${isCurrent
                        ? "border-primary/60 bg-background shadow-sm"
                        : "border-border bg-background/60"
                      }`}
                  >
                    <div
                      className={`absolute -left-14 top-5 flex h-10 w-10 items-center justify-center rounded-full border font-mono text-xs font-bold transition-all duration-300 sm:-left-16 ${isRevealed
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-surface text-muted-foreground"
                        }`}
                    >
                      {step.step}
                    </div>
                    <h3 className="font-serif text-lg font-semibold text-heading">
                      {step.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-foreground">
                      {step.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 9. TESTIMONIALS (Auto-Sliding Carousel) */}
      {carouselTestimonials.length > 0 && (
        <section
          className="reveal-section border-b border-border bg-background py-20 sm:py-24"
          onMouseEnter={() => setIsTestimonialPaused(true)}
          onMouseLeave={() => setIsTestimonialPaused(false)}
          onTouchStart={(e) => {
            testimonialTouchX.current = e.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            if (testimonialTouchX.current === null) return;
            const diff =
              testimonialTouchX.current -
              (e.changedTouches[0]?.clientX ?? 0);
            if (Math.abs(diff) > 40) {
              setTestimonialSlide((prev) =>
                diff > 0
                  ? (prev + 1) % carouselTestimonials.length
                  : (prev - 1 + carouselTestimonials.length) %
                  carouselTestimonials.length
              );
            }
            testimonialTouchX.current = null;
          }}
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-secondary">
                  Client Feedback
                </p>
                <h2 className="mt-2 font-serif text-3xl font-semibold text-heading">
                  Trusted by Businesses &amp; Professionals
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setTestimonialSlide(
                      (prev) =>
                        (prev - 1 + carouselTestimonials.length) %
                        carouselTestimonials.length
                    )
                  }
                  aria-label="Previous testimonial"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface text-sm text-heading transition-colors hover:border-secondary"
                >
                  ‹
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setTestimonialSlide(
                      (prev) => (prev + 1) % carouselTestimonials.length
                    )
                  }
                  aria-label="Next testimonial"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface text-sm text-heading transition-colors hover:border-secondary"
                >
                  ›
                </button>
              </div>
            </div>

            <div className="relative mt-10 overflow-hidden py-3">
              <div className="relative mx-auto h-[230px] max-w-sm sm:h-[210px]">
                {carouselTestimonials.map((t, idx) => {
                  const total = carouselTestimonials.length;
                  let rel = (idx - testimonialSlide + total) % total;
                  if (rel > total / 2) rel -= total;

                  const isCenter = rel === 0;
                  const isAdjacent = Math.abs(rel) === 1;
                  const isVisible = isCenter || isAdjacent;

                  return (
                    <div
                      key={t.id}
                      style={{
                        transform: `translateX(${rel * 96}%) scale(${isCenter ? 1 : 0.88
                          })`,
                        opacity: isCenter ? 1 : isAdjacent ? 0.78 : 0,
                        zIndex: isCenter ? 20 : isAdjacent ? 10 : 0,
                      }}
                      className={`absolute inset-0 flex flex-col justify-between rounded-xl border bg-surface p-6 transition-all duration-700 ease-out ${isCenter
                        ? "border-secondary/40 shadow-sm"
                        : "border-border"
                        } ${isVisible ? "" : "pointer-events-none"}`}
                    >
                      <p className="line-clamp-4 font-serif text-base italic leading-relaxed text-heading">
                        &ldquo;{t.quote}&rdquo;
                      </p>
                      <div className="mt-4 border-t border-border pt-3.5">
                        <p className="text-sm font-semibold text-heading">
                          {t.clientName}
                        </p>
                        {(t.designation || t.company) && (
                          <p className="text-xs text-muted-foreground">
                            {[t.designation, t.company]
                              .filter(Boolean)
                              .join(", ")}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-6 flex items-center justify-center gap-1.5">
              {carouselTestimonials.map((t, idx) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTestimonialSlide(idx)}
                  aria-label={`Go to testimonial ${idx + 1}`}
                  className={`h-2 rounded-full transition-all duration-300 ${testimonialSlide === idx
                    ? "w-6 bg-primary"
                    : "w-2 bg-border-strong hover:bg-secondary"
                    }`}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 10. FAQ — Premium Two-Column Editorial Layout */}
      {faqs.length > 0 && (
        <section className="reveal-section border-b border-border bg-background py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
              {/* Left Column — Editorial Introduction */}
              <div className="lg:col-span-5">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-secondary">
                  Frequently Asked Questions
                </p>
                <h2 className="mt-3 font-serif text-3xl font-semibold leading-tight text-heading sm:text-4xl">
                  Clarity on Indian Tax &amp; Compliance.
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-foreground sm:text-base">
                  Answers to common questions about Income Tax filing, GST
                  registration, documentation, and how our structured enquiry
                  process works.
                </p>

                <div className="mt-8 rounded-xl border border-border bg-surface p-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">
                    Need Specific Guidance?
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-foreground">
                    If your question isn&apos;t listed here, submit a structured
                    enquiry and our team will respond promptly.
                  </p>
                  <Link
                    href="/contact"
                    className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
                  >
                    Ask a Question
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>

              {/* Right Column — Interactive Accordion */}
              <div className="space-y-3 lg:col-span-7">
                {faqs.slice(0, 6).map((faq, idx) => {
                  const isOpen = openFaqId === faq.id;
                  const num = String(idx + 1).padStart(2, "0");
                  return (
                    <div
                      key={faq.id}
                      className={`overflow-hidden rounded-xl border bg-surface transition-all duration-300 ${
                        isOpen
                          ? "border-primary/50 border-l-4 border-l-primary shadow-xs"
                          : "border-border hover:border-border-strong"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                        aria-expanded={isOpen}
                        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-background/40"
                      >
                        <div className="flex items-center gap-3.5">
                          <span
                            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md font-mono text-[11px] font-bold transition-colors duration-300 ${
                              isOpen
                                ? "bg-primary text-primary-foreground"
                                : "bg-background text-muted-foreground"
                            }`}
                          >
                            {num}
                          </span>
                          <span className="text-sm font-semibold text-heading sm:text-base">
                            {faq.question}
                          </span>
                        </div>
                        <span
                          aria-hidden="true"
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-sm font-medium transition-all duration-300 ${
                            isOpen
                              ? "rotate-180 border-primary bg-primary/10 text-primary"
                              : "border-border text-muted-foreground"
                          }`}
                        >
                          {isOpen ? "−" : "+"}
                        </span>
                      </button>

                      <div
                        className={`grid transition-all duration-300 ease-out ${
                          isOpen
                            ? "grid-rows-[1fr] opacity-100"
                            : "grid-rows-[0fr] opacity-0"
                        }`}
                      >
                        <div className="overflow-hidden">
                          <div className="border-t border-border/70 px-5 py-4 pl-[3.75rem] text-sm leading-relaxed text-foreground">
                            {faq.answer}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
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

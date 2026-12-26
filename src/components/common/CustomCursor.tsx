"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

export function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canHover = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    ).matches;
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (!canHover || reducedMotion) return;

    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;

    gsap.set([dot, ring], { xPercent: -50, yPercent: -50, opacity: 0 });

    const xDot = gsap.quickTo(dot, "x", { duration: 0.1, ease: "power3.out" });
    const yDot = gsap.quickTo(dot, "y", { duration: 0.1, ease: "power3.out" });
    const xRing = gsap.quickTo(ring, "x", { duration: 0.3, ease: "power3.out" });
    const yRing = gsap.quickTo(ring, "y", { duration: 0.3, ease: "power3.out" });

    let visible = false;

    const onMouseMove = (e: MouseEvent) => {
      if (!visible) {
        visible = true;
        gsap.to([dot, ring], { opacity: 1, duration: 0.25 });
      }
      xDot(e.clientX);
      yDot(e.clientY);
      xRing(e.clientX);
      yRing(e.clientY);
    };

    const onMouseLeave = () => {
      visible = false;
      gsap.to([dot, ring], { opacity: 0, duration: 0.2 });
    };

    const onMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      if (target.closest("input, textarea, select, [contenteditable='true']")) {
        gsap.to([dot, ring], { opacity: 0, duration: 0.15 });
        return;
      }

      if (visible) {
        gsap.to([dot, ring], { opacity: 1, duration: 0.15 });
      }

      if (target.closest("button, [role='button']")) {
        gsap.to(ring, {
          scale: 1.5,
          borderColor: "var(--secondary)",
          backgroundColor: "rgba(15, 118, 110, 0.08)",
          duration: 0.25,
          ease: "power2.out",
        });
        gsap.to(dot, { scale: 0.75, duration: 0.2 });
        return;
      }

      if (target.closest("a")) {
        gsap.to(ring, {
          scale: 1.35,
          borderColor: "var(--accent)",
          backgroundColor: "rgba(198, 161, 91, 0.08)",
          duration: 0.25,
          ease: "power2.out",
        });
        gsap.to(dot, { scale: 0.85, duration: 0.2 });
        return;
      }

      if (target.closest("img")) {
        gsap.to(ring, {
          scale: 1.6,
          borderColor: "var(--secondary)",
          backgroundColor: "rgba(20, 43, 59, 0.06)",
          duration: 0.25,
          ease: "power2.out",
        });
        return;
      }

      gsap.to(ring, {
        scale: 1,
        borderColor: "var(--secondary)",
        backgroundColor: "transparent",
        duration: 0.25,
        ease: "power2.out",
      });
      gsap.to(dot, { scale: 1, duration: 0.2 });
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    document.addEventListener("mouseleave", onMouseLeave);
    document.addEventListener("mouseover", onMouseOver, { passive: true });

    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseleave", onMouseLeave);
      document.removeEventListener("mouseover", onMouseOver);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[9999] hidden md:block">
      <div
        ref={ringRef}
        className="fixed left-0 top-0 h-8 w-8 rounded-full border border-secondary/70 transition-colors"
        style={{ willChange: "transform, opacity" }}
      />
      <div
        ref={dotRef}
        className="fixed left-0 top-0 h-1.5 w-1.5 rounded-full bg-accent"
        style={{ willChange: "transform, opacity" }}
      />
    </div>
  );
}

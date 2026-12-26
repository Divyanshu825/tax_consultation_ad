"use client";

import { useEffect, useState } from "react";

export function ReadingProgressBar() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const update = () => {
      const article = document.getElementById("article-reading-root");
      if (!article) {
        const scrollTop = window.scrollY;
        const height =
          document.documentElement.scrollHeight - window.innerHeight;
        setProgress(height > 0 ? Math.min(100, (scrollTop / height) * 100) : 0);
        return;
      }

      const rect = article.getBoundingClientRect();
      const total = Math.max(article.offsetHeight - window.innerHeight * 0.6, 1);
      const passed = Math.max(0, -rect.top + window.innerHeight * 0.25);
      setProgress(Math.min(100, Math.round((passed / total) * 100)));
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <div className="fixed inset-x-0 top-16 z-40 h-0.5 bg-transparent">
      <div
        className="h-full bg-gradient-to-r from-[var(--brand-royal)] to-[var(--brand-emerald)] transition-[width] duration-150"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}

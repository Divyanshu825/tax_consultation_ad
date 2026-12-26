import { Suspense } from "react";
import { connection } from "next/server";
import type { Metadata } from "next";
import { HomeClient } from "@/components/home/HomeClient";
import {
  DEFAULT_BLOGS,
  DEFAULT_CATEGORIES,
  DEFAULT_FAQS,
  DEFAULT_SERVICES,
  DEFAULT_TESTIMONIALS,
} from "@/lib/default-data";
import { getPublicCategories, queryPublishedBlogs } from "@/services/blog.service";
import { getPublicFaqsAndGlossary } from "@/services/compliance.service";
import { getPublishedServices, getPublishedTestimonials } from "@/services/platform.service";

export const metadata: Metadata = {
  title: "TaxPeCharcha — Making Tax & Financial Compliance Simpler",
  description:
    "Practical Indian tax knowledge, GST compliance guidance, and simplified financial insights for individuals and businesses.",
};

async function HomeContent() {
  await connection();
  const [blogsRes, categoriesRes, faqsRes, servicesRes, testimonialsRes] =
    await Promise.allSettled([
      queryPublishedBlogs({ limit: 6 }),
      getPublicCategories(),
      getPublicFaqsAndGlossary(),
      getPublishedServices(),
      getPublishedTestimonials(),
    ]);

  const blogs =
    blogsRes.status === "fulfilled" && blogsRes.value.items.length > 0
      ? blogsRes.value.items
      : DEFAULT_BLOGS;
  const categories =
    categoriesRes.status === "fulfilled" && categoriesRes.value.length > 0
      ? categoriesRes.value
      : DEFAULT_CATEGORIES;
  const faqs =
    faqsRes.status === "fulfilled" && faqsRes.value.length > 0
      ? faqsRes.value
      : DEFAULT_FAQS;
  const services =
    servicesRes.status === "fulfilled" && servicesRes.value.length > 0
      ? servicesRes.value
      : DEFAULT_SERVICES;
  const testimonials =
    testimonialsRes.status === "fulfilled" && testimonialsRes.value.length > 0
      ? testimonialsRes.value
      : DEFAULT_TESTIMONIALS;

  return (
    <HomeClient
      services={services}
      blogs={blogs}
      categories={categories}
      testimonials={testimonials}
      faqs={faqs}
    />
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <HomeContent />
    </Suspense>
  );
}

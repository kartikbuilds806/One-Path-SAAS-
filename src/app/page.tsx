import React from "react";
import type { Metadata } from "next";
import LandingNav from "@/components/landing/LandingNav";
import HeroSection from "@/components/landing/HeroSection";
import PhilosophySection from "@/components/landing/PhilosophySection";
import HowItWorksSection from "@/components/landing/HowItWorksSection";
import BenefitsSection from "@/components/landing/BenefitsSection";
import PricingTeaserSection from "@/components/landing/PricingTeaserSection";
import FinalCtaSection from "@/components/landing/FinalCtaSection";
import LandingFooter from "@/components/landing/LandingFooter";
import StructuredData from "@/components/landing/StructuredData";

// Page-level Metadata per Next.js App Router convention (Doc Ref: Next.js Metadata API)
export const metadata: Metadata = {
  title: "One Path — The Single-Goal Focus System",
  description:
    "Commit to one goal at a time. Define three daily action pillars, build consistency streaks, and leverage AI performance coaching.",
  openGraph: {
    title: "One Path — The Single-Goal Focus System",
    description:
      "Commit to one goal at a time. Define three daily action pillars, build consistency streaks, and leverage AI performance coaching.",
    type: "website",
    siteName: "One Path",
  },
  twitter: {
    card: "summary_large_image",
    title: "One Path — The Single-Goal Focus System",
    description:
      "Commit to one goal at a time. Define three daily action pillars, build consistency streaks, and leverage AI performance coaching.",
  },
};

export default function Home() {
  return (
    <div className="min-h-screen bg-bg-base text-txt-primary flex flex-col relative overflow-hidden selection:bg-focus/20 selection:text-focus">
      {/* JSON-LD Schema Markup for AEO & SEO */}
      <StructuredData />

      {/* Grid Pattern Background */}
      <div className="absolute inset-0 bg-grid-pattern -z-10 pointer-events-none opacity-40 dark:opacity-20" />

      {/* Sticky Navigation Bar */}
      <LandingNav />

      {/* Main Single-Scroll Body */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 z-10 space-y-8">
        <HeroSection />
        <PhilosophySection />
        <HowItWorksSection />
        <BenefitsSection />
        <PricingTeaserSection />
        <FinalCtaSection />
      </main>

      {/* Landing Footer */}
      <LandingFooter />
    </div>
  );
}

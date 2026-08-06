"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import { Sparkles, ArrowRight, ChevronDown } from "lucide-react";
import ScreenshotFrame from "./ScreenshotFrame";

// PLACEHOLDER COPY — review before launch
export default function HeroSection() {
  const shouldReduceMotion = useReducedMotion();
  const heroRef = useRef<HTMLDivElement>(null);

  // 3D Scroll Perspective Reveal Animation Hooks
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const rotateX = useTransform(scrollYProgress, [0, 0.5], [0, 12]);
  const scale = useTransform(scrollYProgress, [0, 0.5], [1, 0.95]);
  const opacity = useTransform(scrollYProgress, [0, 0.6], [1, 0.8]);

  const motionProps: React.ComponentProps<typeof motion.div> = shouldReduceMotion
    ? {}
    : {
        initial: { opacity: 0, y: 16 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.5, ease: "easeOut" as const },
      };

  return (
    <section ref={heroRef} className="relative pt-12 md:pt-20 pb-16 space-y-12 text-center [perspective:1200px]">
      {/* Background Radial Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[350px] radial-glow-spot -z-10 pointer-events-none opacity-50 dark:opacity-35" />

      {/* Hero Headline & CTA Stack */}
      <motion.div {...motionProps} className="max-w-3xl mx-auto space-y-6 px-4">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-border-line bg-card text-txt-primary text-[11px] font-mono font-medium uppercase tracking-wider shadow-subtle">
          <Sparkles className="w-3.5 h-3.5 text-txt-secondary" />
          <span>The Single-Goal Focus System</span>
        </div>

        {/* H1 Title */}
        <h1 className="font-heading text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-txt-primary leading-[1.1] max-w-4xl mx-auto">
          Commit to One Path. <br />
          <span className="text-txt-secondary font-medium">Build Compounding Consistency.</span>
        </h1>

        {/* Subtitle */}
        {/* PLACEHOLDER COPY — review before launch */}
        <p className="text-xs sm:text-sm md:text-base text-txt-secondary max-w-2xl mx-auto leading-relaxed">
          Break free from fragmented task lists. Lock into a single 90-day goal, define three daily action pillars, build verifiable streaks, and leverage AI performance coaching.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
          <Link
            href="/auth"
            className="px-6 py-3 bg-txt-primary text-bg-base font-semibold text-xs rounded-xl hover:bg-txt-primary/90 transition-all shadow-card hover:scale-[1.02] flex items-center gap-2"
          >
            <span>Start Your Goal</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>

          <a
            href="#how-it-works"
            className="px-6 py-3 border border-border-line bg-card hover:bg-border-line text-txt-primary font-semibold text-xs rounded-xl transition-all shadow-subtle flex items-center gap-2 hover:scale-[1.02]"
          >
            <span>How It Works</span>
            <ChevronDown className="w-3.5 h-3.5 text-txt-secondary" />
          </a>
        </div>
      </motion.div>

      {/* Hero Product Screenshot Frame with 3D Scroll Perspective */}
      <motion.div
        style={
          shouldReduceMotion
            ? {}
            : {
                rotateX,
                scale,
                opacity,
                transformStyle: "preserve-3d",
              }
        }
        className="px-4"
      >
        <ScreenshotFrame
          src="/screenshots/dashboard-heatmap.png"
          alt="One Path Console Dashboard & Streak Heatmap"
          priority={true}
          caption="One Path Console Dashboard featuring 365-day consistency heatmap and daily pillar tracking"
        />
      </motion.div>
    </section>
  );
}

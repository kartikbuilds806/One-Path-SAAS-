"use client";

import React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";

// PLACEHOLDER COPY — review before launch
export default function FinalCtaSection() {
  const shouldReduceMotion = useReducedMotion();

  const motionProps: React.ComponentProps<typeof motion.div> = shouldReduceMotion
    ? {}
    : {
        initial: { opacity: 0, y: 20 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true },
        transition: { duration: 0.5, ease: "easeOut" as const },
      };

  return (
    <section className="py-16 md:py-24 border-t border-border-line/60">
      <motion.div
        {...motionProps}
        className="max-w-5xl mx-auto px-6 py-12 md:py-16 rounded-3xl border border-border-line/80 bg-card shadow-card-hero text-center space-y-6 relative overflow-hidden"
      >
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-border-line bg-bg-base text-txt-primary text-[11px] font-mono font-medium uppercase tracking-wider shadow-subtle">
          <Sparkles className="w-3.5 h-3.5 text-txt-secondary" />
          <span>Lock In Your Focus</span>
        </div>

        <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl font-extrabold text-txt-primary tracking-tight max-w-2xl mx-auto">
          Ready to Master Your Single Goal?
        </h2>

        {/* PLACEHOLDER COPY — review before launch */}
        <p className="text-xs sm:text-sm text-txt-secondary max-w-xl mx-auto leading-relaxed">
          Stop juggling fragmented task lists. Define your three daily action pillars and build your consistency heatmap today.
        </p>

        <div className="pt-2 flex justify-center">
          <Link
            href="/auth"
            className="px-8 py-3.5 bg-txt-primary text-bg-base font-semibold text-xs rounded-xl hover:bg-txt-primary/90 transition-all shadow-card hover:scale-[1.02] flex items-center gap-2"
          >
            <span>Start Free Now</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </motion.div>
    </section>
  );
}

"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ShieldCheck, Target, Zap } from "lucide-react";

// PLACEHOLDER COPY — review before launch
export default function PhilosophySection() {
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
    <section id="philosophy" className="py-16 md:py-24 border-t border-border-line/60 space-y-12">
      <motion.div {...motionProps} className="text-center max-w-2xl mx-auto space-y-4 px-4">
        <span className="text-[11px] font-mono uppercase tracking-widest text-txt-secondary font-semibold">
          Core Philosophy
        </span>
        <h2 className="font-heading text-3xl sm:text-4xl font-extrabold text-txt-primary tracking-tight">
          Eliminate Multitasking. Force Execution.
        </h2>
        {/* PLACEHOLDER COPY — review before launch */}
        <p className="text-xs sm:text-sm text-txt-secondary leading-relaxed">
          Traditional productivity tools allow unlimited active goals, leading to divided attention and half-finished projects. One Path enforces a single active goal constraint at the database layer.
        </p>
      </motion.div>

      {/* Philosophy Illustration & Feature Comparison Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto px-4 items-center">
        {/* Custom Lightweight Inline SVG Illustration: Scattered vs One Path */}
        <motion.div
          {...motionProps}
          className="border border-border-line/80 bg-card rounded-2xl p-6 shadow-card space-y-4 relative overflow-hidden"
        >
          <div className="flex items-center justify-between font-mono text-xs text-txt-secondary border-b border-border-line/40 pb-3">
            <span>Visual Concept</span>
            <span className="text-txt-primary font-semibold">// Focus Energy Vector</span>
          </div>

          <div className="py-6 flex flex-col items-center justify-center space-y-8">
            {/* Scattered Vector (Multi-Tasking) */}
            <div className="w-full space-y-2">
              <div className="flex justify-between text-[11px] font-mono text-txt-secondary">
                <span>Multi-Goal Fragmentation</span>
                <span className="text-txt-secondary/60">Energy Split x5</span>
              </div>
              <svg viewBox="0 0 400 40" className="w-full h-10 stroke-txt-secondary/40 fill-none">
                <line x1="10" y1="20" x2="70" y2="8" strokeWidth="2" strokeDasharray="4 2" />
                <line x1="10" y1="20" x2="80" y2="28" strokeWidth="2" strokeDasharray="4 2" />
                <line x1="10" y1="20" x2="60" y2="38" strokeWidth="2" strokeDasharray="4 2" />
                <line x1="10" y1="20" x2="75" y2="2" strokeWidth="2" strokeDasharray="4 2" />
                <circle cx="10" cy="20" r="4" fill="currentColor" />
                <circle cx="70" cy="8" r="3" />
                <circle cx="80" cy="28" r="3" />
                <circle cx="60" cy="38" r="3" />
                <circle cx="75" cy="2" r="3" />
              </svg>
            </div>

            {/* Focused Vector (One Path) */}
            <div className="w-full space-y-2">
              <div className="flex justify-between text-[11px] font-mono text-txt-primary font-semibold">
                <span className="text-txt-primary">The One Path Engine</span>
                <span className="text-txt-primary font-bold">100% Vector Momentum</span>
              </div>
              <svg viewBox="0 0 400 40" className="w-full h-10 fill-none">
                <line x1="10" y1="20" x2="380" y2="20" stroke="currentColor" className="text-txt-primary" strokeWidth="3" />
                <circle cx="10" cy="20" r="5" fill="currentColor" className="text-txt-primary" />
                <circle cx="380" cy="20" r="6" fill="currentColor" className="text-txt-primary" />
              </svg>
            </div>
          </div>
        </motion.div>

        {/* Bullet Points */}
        <motion.div {...motionProps} className="space-y-6">
          <div className="flex gap-4 items-start">
            <div className="w-9 h-9 rounded-xl border border-border-line bg-card flex items-center justify-center text-txt-primary shrink-0 mt-0.5 shadow-subtle">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div className="space-y-1">
              <h4 className="font-heading font-bold text-sm text-txt-primary">Database-Enforced Singular Constraint</h4>
              <p className="text-xs text-txt-secondary leading-relaxed">
                You cannot open a new goal until your current active goal is completed or intentionally abandoned with reflection.
              </p>
            </div>
          </div>

          <div className="flex gap-4 items-start">
            <div className="w-9 h-9 rounded-xl border border-border-line bg-card flex items-center justify-center text-txt-primary shrink-0 mt-0.5 shadow-subtle">
              <Target className="w-4 h-4" />
            </div>
            <div className="space-y-1">
              <h4 className="font-heading font-bold text-sm text-txt-primary">Three Non-Negotiable Pillars</h4>
              <p className="text-xs text-txt-secondary leading-relaxed">
                Every goal is broken down into exactly three daily action pillars to maintain daily execution velocity.
              </p>
            </div>
          </div>

          <div className="flex gap-4 items-start">
            <div className="w-9 h-9 rounded-xl border border-border-line bg-card flex items-center justify-center text-txt-primary shrink-0 mt-0.5 shadow-subtle">
              <Zap className="w-4 h-4" />
            </div>
            <div className="space-y-1">
              <h4 className="font-heading font-bold text-sm text-txt-primary">Reflective Goal Abandonment</h4>
              <p className="text-xs text-txt-secondary leading-relaxed">
                Quitting requires recording lessons learned and root cause analysis, preventing trivial goal-hopping.
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

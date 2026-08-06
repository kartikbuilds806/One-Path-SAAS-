"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Layers, ShieldCheck, Zap, Flame, Activity, Clock } from "lucide-react";

// PLACEHOLDER COPY — review before launch
export default function BenefitsSection() {
  const shouldReduceMotion = useReducedMotion();

  const benefits = [
    {
      icon: Layers,
      title: "Singular Goal Isolation",
      description: "Database-enforced single active goal constraint eliminates goal fatigue and split focus.",
    },
    {
      icon: ShieldCheck,
      title: "3-Pillar Daily Execution",
      description: "Deconstruct your target into three non-negotiable daily action items for relentless execution.",
    },
    {
      icon: Flame,
      title: "365-Day Consistency Heatmap",
      description: "Visual calendar matrix tracking focus, distraction, and missed days with real-time streak counters.",
    },
    {
      icon: Zap,
      title: "AI Performance Copilot",
      description: "Automated analysis pinpoints distraction patterns and delivers weekly actionable feedback.",
    },
    {
      icon: Activity,
      title: "Social Partner Sync",
      description: "Connect accountability partners to inspect logs, send nudges, and maintain commitment.",
    },
    {
      icon: Clock,
      title: "Reflective Abandonment",
      description: "Goal cancellation requires mandatory reflection logs to analyze friction before restarting.",
    },
  ];

  return (
    <section id="benefits" className="py-16 md:py-24 border-t border-border-line/60 space-y-12">
      {/* Section Header */}
      <div className="text-center max-w-2xl mx-auto space-y-4 px-4">
        <span className="text-[11px] font-mono uppercase tracking-widest text-txt-secondary font-semibold">
          Built For Execution
        </span>
        <h2 className="font-heading text-3xl sm:text-4xl font-extrabold text-txt-primary tracking-tight">
          Engineered Features, Zero Noise
        </h2>
        {/* PLACEHOLDER COPY — review before launch */}
        <p className="text-xs sm:text-sm text-txt-secondary leading-relaxed">
          Every tool inside One Path is designed around behavioral commitment and friction reduction.
        </p>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto px-4">
        {benefits.map((benefit, idx) => {
          const IconComponent = benefit.icon;
          const motionProps: React.ComponentProps<typeof motion.div> = shouldReduceMotion
            ? {}
            : {
                initial: { opacity: 0, y: 16 },
                whileInView: { opacity: 1, y: 0 },
                viewport: { once: true },
                transition: { duration: 0.4, delay: idx * 0.08, ease: "easeOut" as const },
              };

          return (
            <motion.div
              key={benefit.title}
              {...motionProps}
              className="border border-border-line/80 bg-card rounded-2xl p-6 shadow-subtle hover:border-border-line transition-all hover:scale-[1.01] space-y-4"
            >
              <div className="w-10 h-10 rounded-xl border border-border-line bg-bg-base/80 flex items-center justify-center text-txt-primary shadow-subtle">
                <IconComponent className="w-5 h-5" />
              </div>
              <h3 className="font-heading font-bold text-txt-primary text-base">{benefit.title}</h3>
              <p className="text-xs text-txt-secondary leading-relaxed">{benefit.description}</p>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}

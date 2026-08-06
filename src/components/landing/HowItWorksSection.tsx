"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import ScreenshotFrame from "./ScreenshotFrame";

// PLACEHOLDER COPY — review before launch
export default function HowItWorksSection() {
  const shouldReduceMotion = useReducedMotion();

  const steps = [
    {
      num: "01",
      title: "Lock In Your Active Goal & Pillars",
      description: "Define your 90-day target and three non-negotiable daily action pillars using the setup wizard.",
      screenshot: "/screenshots/wizard-step3.png",
      alt: "Goal Creation Wizard & 3-Pillar Setup",
    },
    {
      num: "02",
      title: "Record Daily Focus Logs",
      description: "Log focus, distraction, or missed outcomes each day to update your 365-day consistency heatmap.",
      screenshot: "/screenshots/hero-streak-card.png",
      alt: "Daily Focus Logging & Consistency Heatmap",
    },
    {
      num: "03",
      title: "Sync with Accountability Partners",
      description: "Invite partners to view your live execution feed, validate logs, and keep commitment high.",
      screenshot: "/screenshots/partner-chat.png",
      alt: "Partner Accountability Feed & Chat Verification",
    },
  ];

  return (
    <section id="how-it-works" className="py-16 md:py-24 border-t border-border-line/60 space-y-16">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-4 px-4">
        <span className="text-[11px] font-mono uppercase tracking-widest text-txt-secondary font-semibold">
          System Architecture
        </span>
        <h2 className="font-heading text-3xl sm:text-4xl font-extrabold text-txt-primary tracking-tight">
          How One Path Operates
        </h2>
        {/* PLACEHOLDER COPY — review before launch */}
        <p className="text-xs sm:text-sm text-txt-secondary leading-relaxed">
          A structured 4-stage execution loop engineered for measurable progress and long-term habits.
        </p>
      </div>

      {/* Step Sequence Grid */}
      <div className="max-w-5xl mx-auto px-4 space-y-16">
        {steps.map((step, idx) => {
          const motionProps: React.ComponentProps<typeof motion.div> = shouldReduceMotion
            ? {}
            : {
                initial: { opacity: 0, y: 24 },
                whileInView: { opacity: 1, y: 0 },
                viewport: { once: true },
                transition: { duration: 0.5, delay: idx * 0.1, ease: "easeOut" as const },
              };

          return (
            <motion.div
              key={step.num}
              {...motionProps}
              className={`grid grid-cols-1 md:grid-cols-12 gap-8 items-center ${
                idx % 2 === 1 ? "md:flex-row-reverse" : ""
              }`}
            >
              {/* Step Info */}
              <div className={`md:col-span-5 space-y-4 ${idx % 2 === 1 ? "md:order-2" : "md:order-1"}`}>
                <span className="inline-block text-xs font-mono font-semibold px-3 py-1 rounded-md border border-border-line bg-card text-txt-primary shadow-subtle">
                  STEP {step.num}
                </span>
                <h3 className="font-heading text-xl font-bold text-txt-primary">{step.title}</h3>
                <p className="text-xs text-txt-secondary leading-relaxed">{step.description}</p>
              </div>

              {/* Step Screenshot Frame */}
              <div className={`md:col-span-7 ${idx % 2 === 1 ? "md:order-1" : "md:order-2"}`}>
                <ScreenshotFrame src={step.screenshot} alt={step.alt} caption={`Step ${step.num}: ${step.title}`} />
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}

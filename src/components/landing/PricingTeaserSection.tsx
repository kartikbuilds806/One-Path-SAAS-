"use client";

import React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { Check, ArrowRight } from "lucide-react";

// STATIC MARKETING DISPLAY — NO LIVE CHECKOUT (Stripe/Razorpay checkout integrated in future phase)
// PLACEHOLDER COPY — review before launch
export default function PricingTeaserSection() {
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
    <section id="pricing" className="py-16 md:py-24 border-t border-border-line/60 space-y-12">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-4 px-4">
        <span className="text-[11px] font-mono uppercase tracking-widest text-txt-secondary font-semibold">
          Transparent Membership
        </span>
        <h2 className="font-heading text-3xl sm:text-4xl font-extrabold text-txt-primary tracking-tight">
          Simple, Predictable Plans
        </h2>
        {/* PLACEHOLDER COPY — review before launch */}
        <p className="text-xs sm:text-sm text-txt-secondary leading-relaxed">
          Start for free during early access. Upgrade when you are ready to unlock AI coaching reports and accountability partner sync.
        </p>
      </div>

      {/* Pricing Cards Grid */}
      <motion.div {...motionProps} className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto px-4">
        {/* Free Starter Card */}
        <div className="border border-border-line/80 bg-card rounded-2xl p-8 shadow-card flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-heading font-bold text-lg text-txt-primary">Free Starter</h3>
              <span className="text-[10px] font-mono font-semibold uppercase px-2.5 py-1 rounded bg-bg-base border border-border-line text-txt-secondary">
                Early Access
              </span>
            </div>
            <div className="flex items-baseline gap-1">
              <span className="font-mono text-4xl font-extrabold text-txt-primary">$0</span>
              <span className="text-xs text-txt-secondary">/ forever</span>
            </div>
            <p className="text-xs text-txt-secondary leading-relaxed">
              Essential singular goal tracking for individual focused builders.
            </p>
            <hr className="border-border-line/60" />
            <ul className="space-y-3 text-xs text-txt-secondary font-medium">
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-txt-primary shrink-0" />
                <span>1 Active Goal at a time</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-txt-primary shrink-0" />
                <span>3 Daily Action Pillars</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-txt-primary shrink-0" />
                <span>365-Day Consistency Heatmap</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-txt-primary shrink-0" />
                <span>Reflective Goal Abandonment</span>
              </li>
            </ul>
          </div>

          <Link
            href="/auth"
            className="w-full py-3 text-center border border-border-line bg-bg-base hover:bg-border-line text-txt-primary font-semibold text-xs rounded-xl transition-all shadow-sm block"
          >
            Get Started Free
          </Link>
        </div>

        {/* Pro Focus Card */}
        <div className="border border-border-line/90 bg-card rounded-2xl p-8 shadow-card-hero flex flex-col justify-between space-y-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 px-3 py-1 bg-txt-primary text-bg-base font-mono text-[10px] font-bold rounded-bl-xl uppercase tracking-wider">
            Most Popular
          </div>

          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-heading font-bold text-lg text-txt-primary">Pro Focus</h3>
            </div>
            <div className="flex items-baseline gap-1">
              <span className="font-mono text-4xl font-extrabold text-txt-primary">$12</span>
              <span className="text-xs text-txt-secondary">/ month</span>
            </div>
            <p className="text-xs text-txt-secondary leading-relaxed">
              Complete focus suite with AI coaching analysis and live partner accountability.
            </p>
            <hr className="border-border-line/60" />
            <ul className="space-y-3 text-xs text-txt-secondary font-medium">
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-txt-primary shrink-0" />
                <span>Everything in Free Starter</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-txt-primary shrink-0" />
                <span>AI Performance Copilot Analysis</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-txt-primary shrink-0" />
                <span>Social Accountability Partner Sync</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-txt-primary shrink-0" />
                <span>Distraction Pattern Intelligence Reports</span>
              </li>
            </ul>
          </div>

          <Link
            href="/auth"
            className="w-full py-3 text-center bg-txt-primary text-bg-base hover:bg-txt-primary/95 font-semibold text-xs rounded-xl transition-all shadow-md flex items-center justify-center gap-2"
          >
            <span>Get Started</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </motion.div>
    </section>
  );
}

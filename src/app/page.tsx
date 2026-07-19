"use client";

import React from "react";
import Link from "next/link";
import { useTheme } from "@/context/ThemeContext";
import SandboxPreview from "@/components/SandboxPreview";
import { Sun, Moon, Sparkles, Layers, ShieldCheck, Zap, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

export default function Home() {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden transition-colors duration-200">
      {/* Background Grid Pattern & Radial Glow */}
      <div className="absolute inset-0 bg-grid-pattern -z-10 pointer-events-none opacity-40 dark:opacity-20" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] radial-glow-spot -z-10 pointer-events-none opacity-60 dark:opacity-30" />

      {/* HEADER NAVBAR */}
      <header className="border-b border-border-line/60 bg-card/65 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-heading text-base font-extrabold tracking-tight text-txt-primary">
              ONE PATH <span className="text-focus">/</span>
            </span>
          </div>

          <div className="flex items-center gap-3">
            {/* Theme Toggle Button */}
            <button
              onClick={toggleTheme}
              className="p-2 border border-border-line rounded-lg bg-bg-base/80 hover:bg-border-line text-txt-primary transition-all cursor-pointer shadow-sm hover:scale-[1.03]"
              title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {theme === "dark" ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            </button>

            <Link
              href="/dashboard"
              className="text-xs font-semibold px-4 py-2 border border-border-line hover:bg-border-line text-txt-primary rounded-lg transition-all shadow-sm"
            >
              Enter Console
            </Link>
            <Link
              href="/dashboard"
              className="text-xs font-semibold px-4 py-2 bg-txt-primary text-bg-base hover:bg-txt-primary/95 rounded-lg transition-all shadow-sm flex items-center gap-1.5 hover:scale-[1.02]"
            >
              <span>Start Free</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>
      </header>

      {/* MAIN CONTAINER */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-16 md:py-24 space-y-24 z-10">
        {/* HERO TITLE & TEXT */}
        <section className="text-center max-w-3xl mx-auto space-y-6">
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-focus/20 bg-focus/10 text-focus text-xs font-semibold uppercase tracking-wider shadow-sm"
          >
            <Sparkles className="w-3 h-3 animate-pulse" />
            <span>Redefining Focus & Commitment</span>
          </motion.div>
          <motion.h1 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="font-heading text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-txt-primary leading-[1.1] max-w-4xl mx-auto"
          >
            Clarity is the ultimate focus engine.
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="text-xs sm:text-sm md:text-base text-txt-secondary max-w-2xl mx-auto leading-relaxed"
          >
            Commit to one path. Define exactly three daily action pillars. Build consistency streaks, invite accountability partners, and get AI coaching feedback.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.3 }}
            className="flex flex-wrap justify-center gap-4 pt-4"
          >
            <Link
              href="/dashboard"
              className="px-6 py-3 bg-txt-primary text-bg-base font-semibold text-xs rounded-lg hover:bg-txt-primary/95 transition-all shadow-md hover:scale-[1.02] flex items-center gap-1.5"
            >
              <span>Get Started Now</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <button
              onClick={() => window.open("https://github.com")}
              className="px-6 py-3 border border-border-line bg-card hover:bg-border-line text-txt-primary font-semibold text-xs rounded-lg transition-all shadow-sm flex items-center gap-2 hover:scale-[1.02] cursor-pointer"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
              </svg>
              <span>Star on GitHub</span>
            </button>
          </motion.div>
        </section>

        {/* INTERACTIVE CORE SANDBOX */}
        <motion.section 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="space-y-8"
        >
          <div className="text-center max-w-lg mx-auto space-y-2">
            <h2 className="font-heading text-2xl font-extrabold text-txt-primary tracking-tight">Interactive Goal Sandbox</h2>
            <p className="text-xs text-txt-secondary leading-relaxed">
              Design a sample goal, commit to action pillars, and simulate calendar streaks immediately.
            </p>
          </div>
          
          <div className="glass-card rounded-2xl p-4 md:p-6 shadow-premium relative">
            <div className="absolute top-0 right-0 w-24 h-24 bg-focus/5 rounded-full blur-2xl pointer-events-none" />
            <SandboxPreview />
          </div>
        </motion.section>

        {/* FEATURES BRIEF SHOWCASE */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-12 border-t border-border-line/60">
          <div className="glass-card border border-border-line rounded-2xl p-6 shadow-premium hover:scale-[1.02] transition-all space-y-4">
            <div className="w-10 h-10 rounded-xl bg-focus/10 flex items-center justify-center text-focus">
              <Layers className="w-5 h-5" />
            </div>
            <h4 className="font-heading font-bold text-txt-primary text-base">Strict Focus Constraint</h4>
            <p className="text-xs text-txt-secondary leading-relaxed">
              No list hoards. Force singular execution by only allowing one active goal at a time. Complete or reflect to abandon.
            </p>
          </div>

          <div className="glass-card border border-border-line rounded-2xl p-6 shadow-premium hover:scale-[1.02] transition-all space-y-4">
            <div className="w-10 h-10 rounded-xl bg-focus/10 flex items-center justify-center text-focus">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h4 className="font-heading font-bold text-txt-primary text-base">Social Accountability</h4>
            <p className="text-xs text-txt-secondary leading-relaxed">
              Pair with partners to view live logs. Trigger realtime nudges and status alerts to maintain streak commitments.
            </p>
          </div>

          <div className="glass-card border border-border-line rounded-2xl p-6 shadow-premium hover:scale-[1.02] transition-all space-y-4">
            <div className="w-10 h-10 rounded-xl bg-focus/10 flex items-center justify-center text-focus">
              <Zap className="w-5 h-5" />
            </div>
            <h4 className="font-heading font-bold text-txt-primary text-base">AI Copilot Alignment</h4>
            <p className="text-xs text-txt-secondary leading-relaxed">
              Real-time analysis checks during goal setting. Weekly synthesis reports pinpoint and resolve distraction patterns.
            </p>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-border-line/60 bg-card/40 backdrop-blur-md py-10 text-xs text-txt-secondary font-medium mt-12">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <span>&copy; 2026 One Path. Built with Next.js, Supabase, and Stripe.</span>
          <div className="flex gap-6">
            <a href="#" className="hover:text-txt-primary transition-all">Privacy Policy</a>
            <a href="#" className="hover:text-txt-primary transition-all">Terms of Service</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

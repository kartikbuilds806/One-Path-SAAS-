"use client";

import React, { useState } from "react";
import { useTheme } from "@/context/ThemeContext";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { motion } from "framer-motion";
import { fadeUpVariant, staggerContainer, hoverScaleVariant } from "@/lib/motion";
import { Sun, Moon, Sparkles, Check, ArrowRight } from "lucide-react";

export default function DesignPreviewPage() {
  const { theme, toggleTheme } = useTheme();
  const [inputValue, setInputValue] = useState("");
  const [staggerItems] = useState([
    "Monochrome Dashboard UI",
    "Restrained Motion Physics",
    "Soft-Shadow Cards",
    "Hairline Dividers Only",
  ]);

  return (
    <div className="min-h-screen bg-bg-base text-txt-primary transition-colors duration-300">
      {/* Top Header / Nav */}
      <header className="border-b border-border-line/60 bg-card py-4 px-6 sticky top-0 z-50 shadow-subtle flex items-center justify-between">
        <div>
          <span className="text-xs tracking-wider uppercase font-mono text-txt-secondary">Internal Tool</span>
          <h1 className="text-xl font-bold tracking-tight">One Path Design Foundations</h1>
        </div>
        <div className="flex items-center gap-4">
          <Button variant="outline" size="sm" onClick={toggleTheme} className="flex items-center gap-2">
            {theme === "light" ? (
              <>
                <Moon className="w-4 h-4" />
                <span>Switch to Dark</span>
              </>
            ) : (
              <>
                <Sun className="w-4 h-4" />
                <span>Switch to Light</span>
              </>
            )}
          </Button>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-5xl mx-auto py-12 px-6 space-y-16">
        {/* Intro */}
        <section className="space-y-4">
          <h2 className="text-3xl font-extrabold tracking-tight">Phase A: Design Tokens & Primitives</h2>
          <p className="text-txt-secondary text-sm max-w-2xl leading-relaxed">
            This internal preview page presents the core design tokens (typography, color scales, border radius, shadows)
            and updated UI primitive components. These patterns establish a clean monochrome direction for subsequent phases.
          </p>
        </section>

        <hr className="border-border-line/60" />

        {/* 1. Typography */}
        <section className="space-y-6">
          <div className="space-y-1">
            <h3 className="text-xs font-mono tracking-widest uppercase text-txt-secondary">01 / Typography</h3>
            <h2 className="text-xl font-bold">Space Grotesk Heading + Inter Body + JetBrains Mono</h2>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8 bg-card border border-border-line/40 rounded-lg p-6 shadow-subtle">
            {/* Heading Scale */}
            <div className="space-y-4">
              <span className="text-xs font-mono text-txt-secondary block border-b border-border-line/40 pb-2">Heading Type Scale (Space Grotesk)</span>
              <div className="space-y-3">
                <div>
                  <span className="text-[10px] font-mono text-txt-secondary block">h1 - 3xl</span>
                  <h1 className="text-3xl font-extrabold tracking-tight">Build your Singular Path.</h1>
                </div>
                <div>
                  <span className="text-[10px] font-mono text-txt-secondary block">h2 - 2xl</span>
                  <h2 className="text-2xl font-bold tracking-tight">Daily AI Accountability</h2>
                </div>
                <div>
                  <span className="text-[10px] font-mono text-txt-secondary block">h3 - xl</span>
                  <h3 className="text-xl font-semibold tracking-tight">3 Key Action Pillars</h3>
                </div>
                <div>
                  <span className="text-[10px] font-mono text-txt-secondary block">h4 - lg</span>
                  <h4 className="text-lg font-semibold">Morning Alignment Protocol</h4>
                </div>
                <div>
                  <span className="text-[10px] font-mono text-txt-secondary block">h5 - base</span>
                  <h5 className="text-base font-semibold">Distraction Logs</h5>
                </div>
                <div>
                  <span className="text-[10px] font-mono text-txt-secondary block">h6 - sm</span>
                  <h6 className="text-sm font-semibold">Focus Streak Details</h6>
                </div>
              </div>
            </div>

            {/* Body & Monospace */}
            <div className="space-y-6">
              <div className="space-y-2">
                <span className="text-xs font-mono text-txt-secondary block border-b border-border-line/40 pb-2">Body Copy (Inter)</span>
                <p className="text-sm text-txt-primary leading-relaxed">
                  The primary body font is Inter, configured for readability. Body text should be kept clean, soft, and readable, employing a mid-gray color for secondary content and text.
                </p>
                <p className="text-xs text-txt-secondary leading-relaxed">
                  Secondary body text is styled with a lower weight and neutral color (text-txt-secondary), providing optimal hierarchy without introducing unrelated colors.
                </p>
              </div>

              <div className="space-y-2">
                <span className="text-xs font-mono text-txt-secondary block border-b border-border-line/40 pb-2">Data & Stats (JetBrains Mono)</span>
                <div className="space-y-1">
                  <span className="text-[10px] font-mono text-txt-secondary block">mono-stat</span>
                  <div className="text-3xl font-bold font-mono tracking-tight text-txt-primary">94.2%</div>
                  <p className="text-xs text-txt-secondary">Consistency rating calculated over last 28 days.</p>
                </div>
                <div className="mt-2 p-2 bg-bg-base border border-border-line/60 rounded font-mono text-xs text-txt-secondary">
                  const streak = 14; // current daily focus streak
                </div>
              </div>
            </div>
          </div>
        </section>

        <hr className="border-border-line/60" />

        {/* 2. Color System */}
        <section className="space-y-6">
          <div className="space-y-1">
            <h3 className="text-xs font-mono tracking-widest uppercase text-txt-secondary">02 / Color Tokens</h3>
            <h2 className="text-xl font-bold">Pure Monochrome Theme Scales</h2>
          </div>

          <div className="bg-card border border-border-line/40 rounded-lg p-6 shadow-subtle space-y-8">
            <p className="text-xs text-txt-secondary max-w-xl">
              The application uses a pure neutral monochrome scale. Zero colors are loaded into the core branding. Primary tokens map to a dark color in light mode, and a light color in dark mode.
            </p>

            <div className="grid md:grid-cols-2 gap-8">
              {/* Background & Surface Swatches */}
              <div className="space-y-3">
                <h4 className="text-sm font-semibold border-b border-border-line/40 pb-2">Surface Swatches</h4>
                <div className="space-y-2">
                  <div className="flex items-center justify-between p-3 rounded-md bg-bg-base border border-border-line/60">
                    <span className="text-xs font-mono">bg-bg-base</span>
                    <span className="text-xs font-mono text-txt-secondary">Page Background</span>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-md bg-card border border-border-line/40 shadow-subtle">
                    <span className="text-xs font-mono">bg-card</span>
                    <span className="text-xs font-mono text-txt-secondary">Card surface (lifted)</span>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-md bg-muted text-txt-primary">
                    <span className="text-xs font-mono">bg-muted</span>
                    <span className="text-xs font-mono text-txt-secondary">Muted container</span>
                  </div>
                </div>
              </div>

              {/* Text & Line Swatches */}
              <div className="space-y-3">
                <h4 className="text-sm font-semibold border-b border-border-line/40 pb-2">Text & Divider Swatches</h4>
                <div className="space-y-2">
                  <div className="flex items-center justify-between p-3 rounded-md">
                    <span className="text-xs font-semibold text-txt-primary">text-txt-primary</span>
                    <span className="text-xs text-txt-primary">Near-black / Near-white text</span>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-md">
                    <span className="text-xs text-txt-secondary">text-txt-secondary</span>
                    <span className="text-xs text-txt-secondary font-medium">Mid-gray secondary text</span>
                  </div>
                  <div className="flex items-center justify-between p-3 border-b border-border-line/60">
                    <span className="text-xs font-mono text-txt-secondary">border-border-line</span>
                    <span className="text-xs font-mono text-txt-secondary">Hairline divider strength</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Heatmap Semantic Colors */}
            <div className="space-y-3">
              <h4 className="text-sm font-semibold border-b border-border-line/40 pb-2">Heatmap Semantic Colors (Unchanged)</h4>
              <div className="grid grid-cols-3 gap-4">
                <div className="p-4 rounded-md border border-focus/20 bg-focus/5 flex flex-col justify-between h-20">
                  <span className="text-xs font-semibold text-focus">Focus (Green)</span>
                  <span className="text-[10px] font-mono text-txt-secondary">bg-focus / text-focus</span>
                </div>
                <div className="p-4 rounded-md border border-distraction/20 bg-distraction/5 flex flex-col justify-between h-20">
                  <span className="text-xs font-semibold text-distraction">Distraction (Amber)</span>
                  <span className="text-[10px] font-mono text-txt-secondary">bg-distraction</span>
                </div>
                <div className="p-4 rounded-md border border-missed/20 bg-missed/5 flex flex-col justify-between h-20">
                  <span className="text-xs font-semibold text-missed">Missed (Red)</span>
                  <span className="text-[10px] font-mono text-txt-secondary">bg-missed / text-missed</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <hr className="border-border-line/60" />

        {/* 3. Primitives */}
        <section className="space-y-6">
          <div className="space-y-1">
            <h3 className="text-xs font-mono tracking-widest uppercase text-txt-secondary">03 / Primitives</h3>
            <h2 className="text-xl font-bold">Button, Input & Card Components</h2>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Buttons & Inputs */}
            <div className="bg-card border border-border-line/40 rounded-lg p-6 shadow-subtle space-y-6">
              <h4 className="text-sm font-semibold border-b border-border-line/40 pb-2">Buttons (Monochrome Only)</h4>
              
              <div className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  <Button variant="default">Default Button</Button>
                  <Button variant="secondary">Secondary</Button>
                  <Button variant="outline">Outline</Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button variant="ghost">Ghost Button</Button>
                  <Button variant="link">Link Style</Button>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <Button size="sm">Small</Button>
                  <Button size="default">Default size</Button>
                  <Button size="lg">Large Size</Button>
                  <Button size="icon" variant="outline"><Sparkles className="w-4 h-4" /></Button>
                </div>
                <div className="flex gap-2">
                  <Button variant="default" disabled className="flex-1">Disabled Primary</Button>
                  <Button variant="outline" disabled className="flex-1">Disabled Outline</Button>
                </div>
              </div>

              <h4 className="text-sm font-semibold border-b border-border-line/40 pb-2 pt-4">Input Component</h4>
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-txt-secondary">Enter focus pillar title</label>
                  <Input 
                    placeholder="e.g. Code 4 hours without distractions"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                  />
                  {inputValue && (
                    <p className="text-xs font-mono text-txt-secondary">Live value: {inputValue}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-txt-secondary">Disabled state</label>
                  <Input disabled placeholder="Cannot edit this input..." />
                </div>
              </div>
            </div>

            {/* Card Example */}
            <div className="flex flex-col gap-6 justify-start">
              <div>
                <span className="text-xs font-mono text-txt-secondary block border-b border-border-line/40 pb-2 mb-3">Standard Card (Default variant, 16px radius, soft shadow, generous padding)</span>
                <Card className="hover:scale-[1.01] hover:shadow-md transition-all duration-200">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <span className="text-[10px] font-mono tracking-wider text-txt-secondary uppercase">Active Path</span>
                      <span className="w-2 h-2 rounded-full bg-focus animate-pulse" />
                    </div>
                    <CardTitle className="mt-2">Singular Focus Path</CardTitle>
                    <CardDescription>
                      Establish your foundations, test components, and iterate directly in code.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-sm text-txt-primary">
                      This Card represents an actionable item unit. Cards receive a soft shadow lift and hairline borders to group information elegantly.
                    </p>
                    <div className="p-3 bg-bg-base border border-border-line/60 rounded-md">
                      <span className="block text-[10px] uppercase font-semibold text-txt-secondary">Daily Streak Tracker</span>
                      <span className="text-2xl font-bold font-mono text-txt-primary">28 Days Consistent</span>
                    </div>
                  </CardContent>
                  <CardFooter className="justify-between">
                    <Button variant="ghost" size="sm">Abandon Plan</Button>
                    <Button variant="default" size="sm" className="flex items-center gap-1.5">
                      <span>Proceed</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Button>
                  </CardFooter>
                </Card>
              </div>

              <div>
                <span className="text-xs font-mono text-txt-secondary block border-b border-border-line/40 pb-2 mb-3">Hero Card (Hero variant, inverted monochrome standout styling, elevated shadow)</span>
                <Card variant="hero" className="hover:scale-[1.01] hover:shadow-md transition-all duration-200">
                  <CardHeader>
                    <div className="flex justify-between items-start opacity-90">
                      <span className="text-[10px] font-mono tracking-wider opacity-85 uppercase">Featured Metric</span>
                      <span className="w-2 h-2 rounded-full bg-bg-base animate-pulse" />
                    </div>
                    <CardTitle className="mt-2 text-bg-base">Core Progress Standout</CardTitle>
                    <CardDescription className="text-bg-base/70">
                      Highlight a singular focus milestone or daily streak details using monochrome standout styling.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-sm opacity-90">
                      The hero card utilizes the monochrome theme's standout color configuration, ensuring maximum visual focus while remaining purely monochrome.
                    </p>
                    <div className="p-3 bg-bg-base/15 border border-bg-base/20 rounded-md">
                      <span className="block text-[10px] uppercase font-semibold opacity-75">Focus Streak Record</span>
                      <span className="text-2xl font-bold font-mono">14 Days Consistent</span>
                    </div>
                  </CardContent>
                  <CardFooter className="justify-between">
                    <Button variant="ghost" size="sm" className="text-bg-base hover:bg-bg-base/10 hover:text-bg-base">Secondary Action</Button>
                    <button className="px-3 py-1.5 bg-bg-base hover:bg-bg-base/90 text-txt-primary font-semibold text-xs rounded-md shadow-subtle flex items-center gap-1.5 border-none transition-colors duration-200 cursor-pointer">
                      <span>Hero Primary</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </CardFooter>
                </Card>
              </div>

              <div className="p-4 border border-border-line/30 rounded-lg bg-card text-center text-xs text-txt-secondary">
                ℹ️ Actionable units are rendered in Cards. Simple metadata or context groupings will use hairline dividers rather than nested border cards.
              </div>
            </div>
          </div>
        </section>

        <hr className="border-border-line/60" />

        {/* 4. Motion Primitives */}
        <section className="space-y-6">
          <div className="space-y-1">
            <h3 className="text-xs font-mono tracking-widest uppercase text-txt-secondary">04 / Motion Primitives</h3>
            <h2 className="text-xl font-bold">Mount, Scroll, and Hover Transitions</h2>
          </div>

          <div className="bg-card border border-border-line/40 rounded-lg p-6 shadow-subtle space-y-8">
            <div className="grid md:grid-cols-2 gap-8">
              {/* Mount Reveal */}
              <div className="space-y-4">
                <span className="text-xs font-mono text-txt-secondary block border-b border-border-line/40 pb-2">FadeUp Mount Reveal</span>
                <motion.div
                  initial="hidden"
                  animate="visible"
                  variants={fadeUpVariant}
                  className="p-6 rounded-md bg-bg-base border border-border-line/60 text-center"
                >
                  <h4 className="font-semibold text-sm">FadeUp Animation Box</h4>
                  <p className="text-xs text-txt-secondary mt-2">
                    This panel animated smoothly from y: 20 to 0 and opacity 0 to 1 on mount.
                  </p>
                </motion.div>
              </div>

              {/* Stagger List */}
              <div className="space-y-4">
                <span className="text-xs font-mono text-txt-secondary block border-b border-border-line/40 pb-2">Staggered Children List</span>
                <motion.div
                  initial="hidden"
                  animate="visible"
                  variants={staggerContainer}
                  className="space-y-2"
                >
                  {staggerItems.map((item, index) => (
                    <motion.div
                      key={index}
                      variants={fadeUpVariant}
                      className="p-3 bg-bg-base border border-border-line/40 rounded-md text-xs flex justify-between items-center"
                    >
                      <span>{item}</span>
                      <Check className="w-3.5 h-3.5 text-focus" />
                    </motion.div>
                  ))}
                </motion.div>
              </div>
            </div>

            {/* Hover Lift */}
            <div className="pt-4 border-t border-border-line/40">
              <span className="text-xs font-mono text-txt-secondary block pb-2">Hover Scales (Spring-less, 150-200ms easeOut transition)</span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[1, 2, 3, 4].map((num) => (
                  <motion.div
                    key={num}
                    whileHover="hover"
                    variants={hoverScaleVariant}
                    className="p-4 bg-bg-base border border-border-line/60 rounded-md text-center cursor-pointer shadow-subtle hover:border-txt-primary/20"
                  >
                    <span className="text-xs font-semibold">Hover Me {num}</span>
                    <span className="block text-[10px] text-txt-secondary mt-1">Scale to 1.02</span>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

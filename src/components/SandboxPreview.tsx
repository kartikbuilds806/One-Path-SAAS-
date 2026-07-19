"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Flame, Activity, Calendar, Lock, Cpu, Sparkles, UserCheck } from "lucide-react";

interface Log {
  dateOffset: number;
  status: "focus" | "distraction" | "missed" | "empty";
  actionText: string;
}

export default function SandboxPreview() {
  const [goalTitle, setGoalTitle] = useState("Launch One Path SaaS");
  const [targetDate, setTargetDate] = useState("2026-08-31");
  const [pillars, setPillars] = useState([
    "Code core features for 3 hours daily",
    "Conduct 1 user feedback session per day",
    "Post 1 building-in-public update"
  ]);
  const [logs, setLogs] = useState<Log[]>([]);
  const [activeInput, setActiveInput] = useState<number | null>(null);
  const [showAuthDialog, setShowAuthDialog] = useState(false);

  // Initialize a mock 28-day grid of logs
  useEffect(() => {
    const initialLogs: Log[] = [];
    // Populate some default focus days, distraction days and missed days to make it feel alive
    for (let i = 27; i >= 0; i--) {
      let status: "focus" | "distraction" | "missed" | "empty" = "empty";
      let actionText = "";

      if (i > 18) {
        status = "focus";
        actionText = "Completed Next.js routing and Tailwind v4 setup.";
      } else if (i === 15) {
        status = "distraction";
        actionText = "Got sidetracked browsing design systems on Twitter.";
      } else if (i > 10) {
        status = "focus";
        actionText = "Built Express API controllers and mongoose models.";
      } else if (i === 8) {
        status = "missed";
        actionText = "Took a sick day, didn't do any coding.";
      } else if (i > 2) {
        status = "focus";
        actionText = "Integrated Stripe webhook event listener logic.";
      }
      initialLogs.push({ dateOffset: i, status, actionText });
    }
    setLogs(initialLogs);
  }, []);

  // Compute metrics
  const totalLogged = logs.filter(l => l.status !== "empty").length;
  const focusDays = logs.filter(l => l.status === "focus").length;
  const consistency = totalLogged > 0 ? Math.round((focusDays / totalLogged) * 100) : 0;

  // Calculate current streak of consecutive focus days
  const calculateStreak = () => {
    let currentStreak = 0;
    // Iterate from today (last element of array) backwards
    const reversedLogs = [...logs].reverse();
    for (const log of reversedLogs) {
      if (log.status === "focus") {
        currentStreak++;
      } else if (log.status === "empty") {
        // Skip check for unlogged future days
        continue;
      } else {
        // Distraction or Missed breaks the streak
        break;
      }
    }
    return currentStreak;
  };

  const streak = calculateStreak();

  const handleDayClick = (index: number) => {
    const updatedLogs = [...logs];
    const currentStatus = updatedLogs[index].status;
    let nextStatus: "focus" | "distraction" | "missed" | "empty" = "empty";

    if (currentStatus === "empty") nextStatus = "focus";
    else if (currentStatus === "focus") nextStatus = "distraction";
    else if (currentStatus === "distraction") nextStatus = "missed";

    updatedLogs[index] = {
      ...updatedLogs[index],
      status: nextStatus,
      actionText: nextStatus === "focus" 
        ? "Accomplished a key focus activity today!" 
        : nextStatus === "distraction" 
          ? "Got distracted by notifications." 
          : nextStatus === "missed" 
            ? "Skipped this day entirely." 
            : ""
    };
    setLogs(updatedLogs);
  };

  return (
    <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* LEFT COLUMN: Interactive Blueprint Form */}
      <div className="lg:col-span-7 bg-card border border-border-line rounded-xl p-6 md:p-8 shadow-sm">
        <div className="flex items-center gap-2 mb-6">
          <Sparkles className="w-5 h-5 text-focus" />
          <h3 className="font-heading text-lg font-semibold text-txt-primary">Sandbox Goal Architect</h3>
        </div>

        <div className="space-y-6">
          {/* Goal Title */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-txt-secondary mb-2">My Singular Goal</label>
            <input
              type="text"
              value={goalTitle}
              onChange={(e) => setGoalTitle(e.target.value)}
              className="w-full px-4 py-3 bg-bg-base border border-border-line rounded-lg text-txt-primary focus:outline-none focus:border-focus transition-all font-heading font-medium"
              placeholder="e.g. Launch Business Platform"
            />
          </div>

          {/* Target Date */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-txt-secondary mb-2">Target Date</label>
            <input
              type="date"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              className="w-full px-4 py-3 bg-bg-base border border-border-line rounded-lg text-txt-primary focus:outline-none focus:border-focus transition-all font-mono"
            />
          </div>

          {/* Three Action Pillars */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-txt-secondary">3 Key Action Pillars</label>
              <span className="text-[10px] text-focus bg-focus/15 px-2 py-0.5 rounded-full font-medium">Exactly 3 Required</span>
            </div>
            <div className="space-y-3">
              {pillars.map((pillar, idx) => (
                <div key={idx} className="relative">
                  <span className="absolute left-4 top-3.5 text-xs font-mono text-txt-secondary">{idx + 1}.</span>
                  <input
                    type="text"
                    value={pillar}
                    onChange={(e) => {
                      const newPillars = [...pillars];
                      newPillars[idx] = e.target.value;
                      setPillars(newPillars);
                    }}
                    onFocus={() => setActiveInput(idx)}
                    onBlur={() => setActiveInput(null)}
                    className="w-full pl-8 pr-4 py-3 bg-bg-base border border-border-line rounded-lg text-txt-primary focus:outline-none focus:border-focus transition-all text-sm"
                    placeholder={`Pillar ${idx + 1}`}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* AI Copilot Real-time Feedback Box */}
          <div className="bg-bg-base border border-border-line rounded-lg p-4 flex gap-3">
            <Cpu className="w-5 h-5 text-focus shrink-0 mt-0.5" />
            <div className="text-xs">
              <span className="font-semibold text-txt-primary">AI Copilot Analysis</span>
              <p className="text-txt-secondary mt-1">
                {activeInput !== null 
                  ? `Refining Pillar ${activeInput + 1}. Make sure this represents a clear daily action metric.`
                  : "Your current path is well-defined. Singular goals increase your chance of completion by 3x compared to multiple trackers."}
              </p>
            </div>
          </div>

          {/* Lock Goal Action */}
          <button
            onClick={() => setShowAuthDialog(true)}
            className="w-full flex items-center justify-center gap-2 bg-txt-primary text-bg-base font-semibold py-3 px-6 rounded-lg hover:bg-txt-primary/95 transition-all text-sm cursor-pointer shadow-sm"
          >
            <Lock className="w-4 h-4" />
            Commit & Lock Goal Path
          </button>
        </div>
      </div>

      {/* RIGHT COLUMN: Simulator metrics & Heatmap */}
      <div className="lg:col-span-5 space-y-6">
        {/* Real-time stats display */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-card border border-border-line p-4 rounded-xl shadow-sm text-center">
            <div className="flex justify-center mb-1 text-focus">
              <Flame className="w-5 h-5" />
            </div>
            <span className="block text-[10px] uppercase font-semibold text-txt-secondary tracking-wider">Streak</span>
            <span className="text-2xl font-heading font-bold text-txt-primary font-mono">{streak} days</span>
          </div>

          <div className="bg-card border border-border-line p-4 rounded-xl shadow-sm text-center">
            <div className="flex justify-center mb-1 text-focus">
              <Activity className="w-5 h-5" />
            </div>
            <span className="block text-[10px] uppercase font-semibold text-txt-secondary tracking-wider">Consistency</span>
            <span className="text-2xl font-heading font-bold text-txt-primary font-mono">{consistency}%</span>
          </div>

          <div className="bg-card border border-border-line p-4 rounded-xl shadow-sm text-center">
            <div className="flex justify-center mb-1 text-focus">
              <Calendar className="w-5 h-5" />
            </div>
            <span className="block text-[10px] uppercase font-semibold text-txt-secondary tracking-wider">Logs Count</span>
            <span className="text-2xl font-heading font-bold text-txt-primary font-mono">{totalLogged} logs</span>
          </div>
        </div>

        {/* Heatmap interactive preview */}
        <div className="bg-card border border-border-line rounded-xl p-6 shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h4 className="font-heading text-sm font-semibold text-txt-primary">Progress Calendar Simulator</h4>
              <p className="text-[10px] text-txt-secondary mt-0.5">Click cells to simulate daily logs</p>
            </div>
            <span className="text-[10px] text-txt-secondary font-medium">Last 28 Days</span>
          </div>

          {/* Calendar grid */}
          <div className="grid grid-cols-7 gap-2 mb-6">
            {logs.map((log, index) => {
              let bgClass = "bg-bg-base hover:bg-border-line border border-border-line/40";
              if (log.status === "focus") bgClass = "bg-focus border border-focus/20 shadow-sm shadow-focus/20";
              else if (log.status === "distraction") bgClass = "bg-distraction border border-distraction/20 shadow-sm shadow-distraction/20";
              else if (log.status === "missed") bgClass = "bg-missed border border-missed/20 shadow-sm shadow-missed/20";

              return (
                <motion.button
                  key={index}
                  onClick={() => handleDayClick(index)}
                  whileHover={{ scale: 1.15 }}
                  whileTap={{ scale: 0.95 }}
                  className={`aspect-square rounded-md transition-colors cursor-pointer ${bgClass}`}
                  title={`Day -${log.dateOffset}: ${log.status}`}
                />
              );
            })}
          </div>

          {/* Legend */}
          <div className="flex justify-center items-center gap-4 border-t border-border-line/60 pt-4 text-[10px] text-txt-secondary font-medium">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded bg-focus inline-block" />
              <span>Focus</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded bg-distraction inline-block" />
              <span>Distraction</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded bg-missed inline-block" />
              <span>Missed</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded bg-bg-base border border-border-line inline-block" />
              <span>Empty</span>
            </div>
          </div>
        </div>

        {/* Selected Log reflection widget */}
        <div className="bg-card border border-border-line rounded-xl p-5 shadow-sm text-xs space-y-2">
          <span className="block font-semibold text-txt-primary">Logged Activity Details</span>
          <div className="bg-bg-base border border-border-line rounded p-3 text-txt-secondary min-h-[50px] flex items-center">
            {logs.find(l => l.status !== "empty") ? (
              <p>"{logs.find(l => l.status !== "empty")?.actionText}"</p>
            ) : (
              <p className="italic">No activities logged yet. Click calendar cells above to simulate inputs.</p>
            )}
          </div>
        </div>
      </div>

      {/* AUTH DIALOG MODAL DRAWER */}
      <AnimatePresence>
        {showAuthDialog && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAuthDialog(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative w-full max-w-md bg-card border border-border-line rounded-2xl p-6 md:p-8 shadow-xl text-center space-y-6"
            >
              <div className="w-12 h-12 bg-focus/10 rounded-full flex items-center justify-center mx-auto text-focus">
                <Lock className="w-6 h-6" />
              </div>

              <div className="space-y-2">
                <h3 className="font-heading text-xl font-bold text-txt-primary">Commit to Your One Path</h3>
                <p className="text-sm text-txt-secondary">
                  Ready to lock in your goal? Sign up to save your plan, access streaks history, invite accountability partners, and get AI tracking analysis.
                </p>
              </div>

              <div className="space-y-3">
                <button 
                  onClick={() => alert("Redirecting to registration portal...")}
                  className="w-full flex items-center justify-center gap-2 bg-txt-primary text-bg-base font-semibold py-3 px-6 rounded-lg hover:bg-txt-primary/95 transition-all text-sm cursor-pointer"
                >
                  <UserCheck className="w-4 h-4" />
                  Sign Up & Commit
                </button>
                <button
                  onClick={() => setShowAuthDialog(false)}
                  className="w-full bg-bg-base border border-border-line hover:bg-border-line text-txt-primary font-semibold py-3 px-6 rounded-lg transition-all text-sm cursor-pointer"
                >
                  Keep Exploring Sandbox
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

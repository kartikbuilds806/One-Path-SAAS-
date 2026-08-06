"use client";

import React, { useState, useEffect } from "react";
import Sidebar from "@/components/Sidebar";
import { motion, AnimatePresence } from "framer-motion";
import { Flame, Activity, Calendar, Clock, Plus, LogOut, CheckCircle2, ChevronRight, X, HelpCircle, AlertTriangle, Share2 } from "lucide-react";
import canvasConfetti from "canvas-confetti";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { calculateTargetDate, getZonedDateString, addDaysToDateString } from "@/utils/date";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { fadeUpVariant, staggerContainer, stepTransitionVariant } from "@/lib/motion";
import { DonutChart } from "@/components/ui/donut-chart";
import BadgeShowcase from "@/components/BadgeShowcase";
import SocialHeatmapModal from "@/components/SocialHeatmapModal";
import ReferralCard from "@/components/ReferralCard";
import PartnerSummaryCard from "@/components/PartnerSummaryCard";
import { calculateUserBadges } from "@/lib/badges";

interface DayLog {
  dateStr: string;
  status: "focus" | "distraction" | "missed" | "empty";
  actionText: string;
}

interface HeatmapTile {
  dateStr: string;
  status: "focus" | "distraction" | "missed" | "empty" | "not_reached" | "blank";
}

interface Goal {
  id: string;
  user_id: string;
  title: string;
  description: string;
  target_date: string;
  duration_days: number;
  pillars: string[];
  status: "active" | "completed" | "abandoned";
  created_at: string;
  goal_pillars?: Array<{
    id: string;
    goal_id: string;
    title: string;
    position: number;
    created_at: string;
  }>;
}

export default function Dashboard() {
  const { user, profile, loading: authLoading, refreshActiveGoal } = useAuth();

  const [goal, setGoal] = useState<Goal | null>(null);
  const [logs, setLogs] = useState<DayLog[]>([]);
  const [loadingGoal, setLoadingGoal] = useState(true);
  const [showAnnualView, setShowAnnualView] = useState(false);

  // Modal displays
  const [showLogModal, setShowLogModal] = useState(false);
  const [showAbandonModal, setShowAbandonModal] = useState(false);
  const [showCompleteModal, setShowCompleteModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [completingGoal, setCompletingGoal] = useState(false);

  // Log form states
  const [logStatus, setLogStatus] = useState<"focus" | "distraction" | "missed">("focus");
  const [logActionText, setLogActionText] = useState("");

  // Abandon form states
  const [abandonReason, setAbandonReason] = useState("");
  const [abandonLesson, setAbandonLesson] = useState("");

  // Goal Creation form states
  const [newTitle, setNewTitle] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [selectedDurationOption, setSelectedDurationOption] = useState<number | "custom">(365);
  const [customDays, setCustomDays] = useState("");
  const [pillars, setPillars] = useState<string[]>(["", "", ""]);
  const [creatingGoal, setCreatingGoal] = useState(false);
  const [wizardStep, setWizardStep] = useState(1);
  const [wizardDirection, setWizardDirection] = useState(1); // 1 = forward, -1 = backward

  const getDurationError = (): string | null => {
    if (selectedDurationOption !== "custom") return null;
    if (!customDays) return "Custom duration is required.";
    const val = Number(customDays);
    if (isNaN(val) || !Number.isInteger(val)) {
      return "Duration must be a whole number of days.";
    }
    if (val < 1 || val > 365) {
      return "Duration must be between 1 and 365 days.";
    }
    return null;
  };

  // AI Coach states
  const [range, setRange] = useState("Week");
  const [analyzing, setAnalyzing] = useState(false);
  const [aiSummary, setAiSummary] = useState<string | null>(null);

  const fetchActiveGoal = async () => {
    if (!user) return;
    try {
      const { data, error } = await (supabase as any)
        .from("goals")
        .select("*, goal_pillars(*)")
        .eq("user_id", user.id)
        .eq("status", "active")
        .maybeSingle();

      if (error) throw error;
      setGoal(data as any);
      if (data) {
        await fetchLogs((data as any).id);
      }
    } catch (err: any) {
      console.error("Error fetching active goal:", err.message);
    } finally {
      setLoadingGoal(false);
    }
  };

  const fetchLogs = async (goalId: string) => {
    if (!user) return;
    try {
      const { data, error } = await (supabase as any)
        .from("daily_logs")
        .select("*")
        .eq("goal_id", goalId)
        .order("date", { ascending: true });

      if (error) throw error;

      const today = new Date();
      const initialLogs: DayLog[] = [];
      const dbLogsMap = new Map<string, any>();

      if (data) {
        (data as any[]).forEach((log) => {
          dbLogsMap.set(log.date, log);
        });
      }

      // Generate grid of 365 days ending today
      for (let i = 364; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(today.getDate() - i);
        const dateStr = d.toISOString().split("T")[0];

        const dbLog = dbLogsMap.get(dateStr);
        if (dbLog) {
          initialLogs.push({
            dateStr,
            status: dbLog.status,
            actionText: dbLog.action_text || "",
          });
        } else {
          initialLogs.push({
            dateStr,
            status: "empty",
            actionText: "",
          });
        }
      }
      setLogs(initialLogs);
    } catch (err: any) {
      console.error("Error fetching logs:", err.message);
    }
  };

  useEffect(() => {
    if (!authLoading) {
      if (user) {
        fetchActiveGoal();
      } else {
        setLoadingGoal(false);
      }
    }
  }, [user, authLoading]);

  // Compute metrics
  const totalLogged = logs.filter((l) => l.status !== "empty").length;
  const focusDays = logs.filter((l) => l.status === "focus").length;
  const consistency = totalLogged > 0 ? Math.round((focusDays / totalLogged) * 100) : 0;

  // Calculate current streak of consecutive focus days
  const calculateStreak = (logsArray: DayLog[]) => {
    let currentStreak = 0;
    const todayStr = new Date().toISOString().split("T")[0];
    const yesterdayStr = new Date(Date.now() - 86400000).toISOString().split("T")[0];

    const nonEmptyLogs = logsArray.filter(l => l.status !== "empty");
    const sortedLogs = [...nonEmptyLogs].sort((a, b) => b.dateStr.localeCompare(a.dateStr));

    if (sortedLogs.length === 0) return 0;

    const todayLog = sortedLogs.find(l => l.dateStr === todayStr);
    const yesterdayLog = sortedLogs.find(l => l.dateStr === yesterdayStr);

    let startDateIndex = -1;

    if (todayLog) {
      if (todayLog.status !== "focus") {
        return 0; // Today breaks the streak
      }
      startDateIndex = sortedLogs.indexOf(todayLog);
    } else if (yesterdayLog) {
      if (yesterdayLog.status !== "focus") {
        return 0; // Yesterday broke the streak
      }
      startDateIndex = sortedLogs.indexOf(yesterdayLog);
    } else {
      return 0; // No logs today or yesterday
    }

    if (startDateIndex === -1) return 0;

    let expectedDate = new Date(sortedLogs[startDateIndex].dateStr);

    for (let i = startDateIndex; i < sortedLogs.length; i++) {
      const log = sortedLogs[i];
      const logDate = new Date(log.dateStr);

      const diffTime = Math.abs(expectedDate.getTime() - logDate.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays > 1 && i > startDateIndex) {
        break; // Gap in log dates breaks streak
      }

      if (log.status === "focus") {
        currentStreak++;
        expectedDate = logDate;
      } else {
        break; // Missed/Distraction breaks streak
      }
    }

    return currentStreak;
  };

  const streak = calculateStreak(logs);

  const isFlexible = goal && goal.goal_pillars && goal.goal_pillars.length > 0;
  const displayPillars = goal
    ? isFlexible
      ? [...(goal.goal_pillars || [])].sort((a, b) => a.position - b.position).map((gp) => gp.title)
      : goal.pillars
    : [];

  const daysActive = goal ? Math.max(1, Math.ceil((Date.now() - new Date(goal.created_at).getTime()) / (1000 * 60 * 60 * 24))) : 0;
  const daysRemaining = goal ? Math.max(0, Math.ceil((new Date(goal.target_date).getTime() - Date.now()) / (1000 * 60 * 60 * 24))) : 0;

  // Handle today's log submission (INSERT if empty, UPDATE if already exists for date = CURRENT_DATE)
  const handleLogSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!logActionText || !goal || !user) return;

    const todayStr = new Date().toISOString().split("T")[0];

    try {
      // Check if today's log already exists
      const { data: existingLog, error: checkError } = await (supabase as any)
        .from("daily_logs")
        .select("*")
        .eq("goal_id", goal.id)
        .eq("date", todayStr)
        .maybeSingle();

      if (checkError) throw checkError;

      let saveError = null;

      if (existingLog) {
        // UPDATE existing log
        const { error } = await (supabase as any)
          .from("daily_logs")
          .update({
            status: logStatus,
            action_text: logActionText,
          })
          .eq("id", existingLog.id);
        saveError = error;
      } else {
        // INSERT new log
        const { error } = await (supabase as any)
          .from("daily_logs")
          .insert({
            goal_id: goal.id,
            user_id: user.id,
            date: todayStr,
            status: logStatus,
            action_text: logActionText,
          });
        saveError = error;
      }

      if (saveError) throw saveError;

      if (logStatus === "focus") {
        const newStreak = (profile?.current_streak || 0) + 1;
        if (newStreak === 7 || newStreak === 30 || newStreak === 90) {
          canvasConfetti({
            particleCount: 150,
            spread: 90,
            origin: { y: 0.5 },
          });
          toast.success(`🏆 Milestone Unlocked: ${newStreak}-Day Focus Badge!`);
        } else {
          canvasConfetti({
            particleCount: 80,
            spread: 60,
            origin: { y: 0.8 },
          });
        }
      }

      setShowLogModal(false);
      setLogActionText("");
      toast.success("Progress logged successfully!");
      await fetchLogs(goal.id);
    } catch (err: any) {
      console.error("Error saving log:", err.message);
      toast.error("Error saving log: " + err.message);
    }
  };

  // Handle goal abandonment
  const handleAbandonSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!goal || !user) return;

    try {
      const { error } = await (supabase as any)
        .from("goals")
        .update({
          status: "abandoned",
          abandonment_reason: abandonReason,
          lesson_learned: abandonLesson,
        })
        .eq("id", goal.id);

      if (error) throw error;

      setShowAbandonModal(false);
      setGoal(null);
      setLogs([]);
      setAbandonReason("");
      setAbandonLesson("");
      toast.success("Goal abandoned and path cleared.");
      await refreshActiveGoal();
    } catch (err: any) {
      console.error("Error abandoning goal:", err.message);
      toast.error("Error abandoning goal: " + err.message);
    }
  };

  // Create new active goal
  const handleGoalCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const trimmedPillars = pillars.map((p) => p.trim()).filter(Boolean);
    if (trimmedPillars.length < 1 || trimmedPillars.length > 5) {
      toast.error("Please provide between 1 and 5 key action pillars.");
      return;
    }
    const hasEmptyPillar = pillars.some((p) => !p.trim());
    if (hasEmptyPillar) {
      toast.error("Please fill in all defined action pillars or remove empty ones.");
      return;
    }

    const resolvedDuration = selectedDurationOption === "custom" ? Number(customDays) : selectedDurationOption;
    if (isNaN(resolvedDuration) || !Number.isInteger(resolvedDuration) || resolvedDuration < 1 || resolvedDuration > 365) {
      toast.error("Invalid goal duration. Must be between 1 and 365 days.");
      return;
    }

    setCreatingGoal(true);
    try {
      const timezone = profile?.timezone || "UTC";
      const calculatedTarget = calculateTargetDate(resolvedDuration, timezone);

      const { data: goalData, error: goalError } = await (supabase as any)
        .from("goals")
        .insert({
          user_id: user.id,
          title: newTitle,
          description: newDescription,
          target_date: calculatedTarget,
          duration_days: resolvedDuration,
          pillars: [],
          status: "active",
        })
        .select()
        .single();

      if (goalError) throw goalError;

      const pillarRows = trimmedPillars.map((title, idx) => ({
        goal_id: goalData.id,
        title,
        position: idx + 1,
      }));

      const { data: pillarsData, error: pillarsError } = await (supabase as any)
        .from("goal_pillars")
        .insert(pillarRows)
        .select();

      if (pillarsError) {
        // Rollback goal creation to avoid orphaned active goal
        await (supabase as any).from("goals").delete().eq("id", goalData.id);
        throw pillarsError;
      }

      const newGoal = {
        ...goalData,
        goal_pillars: pillarsData,
      };

      setGoal(newGoal);
      setNewTitle("");
      setNewDescription("");
      setSelectedDurationOption(365);
      setCustomDays("");
      setPillars(["", "", ""]);
      setWizardStep(1);
      toast.success("Focus path locked successfully!");
      await fetchLogs(goalData.id);
      await refreshActiveGoal();
    } catch (err: any) {
      console.error("Error creating goal:", err.message);
      toast.error("Error creating goal: " + err.message);
    } finally {
      setCreatingGoal(false);
    }
  };

  // Handle goal completion
  const handleGoalCompleteSubmit = async () => {
    if (!goal || !user) return;

    setCompletingGoal(true);
    try {
      const { error } = await (supabase as any)
        .from("goals")
        .update({
          status: "completed",
        })
        .eq("id", goal.id)
        .eq("status", "active"); // Guard

      if (error) throw error;

      canvasConfetti({
        particleCount: 150,
        spread: 80,
        origin: { y: 0.6 },
      });

      toast.success("Congratulations! Goal marked as completed.");
      setShowCompleteModal(false);
      setGoal(null);
      setLogs([]);
      await refreshActiveGoal();
    } catch (err: any) {
      console.error("Error completing goal:", err.message);
      toast.error("Error completing goal: " + err.message);
    } finally {
      setCompletingGoal(false);
    }
  };

  // Helper to slice logs based on range and filter out empty slots
  const getLogsForRange = (selectedRange: string) => {
    if (selectedRange === "Day") {
      return logs.slice(-1).filter(l => l.status !== "empty");
    }
    if (selectedRange === "Week") {
      return logs.slice(-7).filter(l => l.status !== "empty");
    }
    if (selectedRange === "Month") {
      return logs.slice(-30).filter(l => l.status !== "empty");
    }
    // Year
    return logs.filter(l => l.status !== "empty");
  };

  const handleAnalyzeClick = async () => {
    if (!goal || !user) return;

    const rangeLogs = getLogsForRange(range);
    if (rangeLogs.length === 0) {
      toast.warning(`Not enough data. You have zero log entries for the selected ${range} window.`);
      setAiSummary(`Not enough log data recorded in this period to analyze focus patterns. Try logging a daily entry first!`);
      return;
    }

    setAnalyzing(true);
    setAiSummary(null);

    try {
      const session = await supabase.auth.getSession();
      const token = session.data.session?.access_token;

      if (!token) {
        throw new Error("No active authentication session found.");
      }

      const response = await fetch("/api/ai/summary", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({
          range,
        }),
      });

      const resData = await response.json();

      if (!response.ok) {
        throw new Error(resData.error || "Failed to analyze timeframe.");
      }

      setAiSummary(resData.summary);
      toast.success("Coach summary generated successfully!");
    } catch (err: any) {
      console.error("AI Coach Error:", err.message);
      toast.error(err.message || "Something went wrong.");
      setAiSummary(null);
    } finally {
      setAnalyzing(false);
    }
  };

  // Derived heatmap tiles aligned to goal start date
  const getHeatmapTiles = (): HeatmapTile[] => {
    if (!goal) return [];

    const timezone = profile?.timezone || "UTC";
    const goalStartDate = new Date(goal.created_at);
    const goalStartStr = getZonedDateString(goalStartDate, timezone);
    const todayStr = getZonedDateString(new Date(), timezone);

    const activeDuration = showAnnualView ? 365 : goal.duration_days;
    const totalCells = Math.ceil(activeDuration / 7) * 7;

    const dbLogsMap = new Map<string, DayLog>();
    logs.forEach((l) => {
      if (l.status !== "empty") {
        dbLogsMap.set(l.dateStr, l);
      }
    });

    const tiles: HeatmapTile[] = [];

    for (let i = 0; i < totalCells; i++) {
      if (i < activeDuration) {
        const cellDateStr = addDaysToDateString(goalStartStr, i);
        const isFuture = cellDateStr > todayStr;

        if (isFuture) {
          tiles.push({
            dateStr: cellDateStr,
            status: "not_reached",
          });
        } else {
          const dbLog = dbLogsMap.get(cellDateStr);
          if (dbLog) {
            tiles.push({
              dateStr: cellDateStr,
              status: dbLog.status,
            });
          } else {
            tiles.push({
              dateStr: cellDateStr,
              status: "empty",
            });
          }
        }
      } else {
        tiles.push({
          dateStr: "",
          status: "blank",
        });
      }
    }

    return tiles;
  };

  const heatmapTiles = getHeatmapTiles();

  // Dynamically count explicit outcome logs for the donut chart breakdown
  const focusCount = logs.filter((l) => l.status === "focus").length;
  const distractionCount = logs.filter((l) => l.status === "distraction").length;
  const missedCount = logs.filter((l) => l.status === "missed").length;

  // Validation helpers for Wizard Steps
  const isStep1Valid = newTitle.trim() !== "";
  const isStep2Valid = selectedDurationOption === "custom" ? (customDays.trim() !== "" && !getDurationError()) : true;
  const isStep3Valid = pillars.length >= 1 && pillars.length <= 5 && pillars.every(p => p.trim() !== "");

  if (authLoading || loadingGoal) {
    return (
      <div className="flex bg-bg-base min-h-screen text-txt-primary">
        <Sidebar />
        <main className="flex-1 flex items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-2 border-focus border-t-transparent rounded-full animate-spin" />
            <span className="text-xs font-semibold tracking-wider text-txt-secondary uppercase">Syncing Dashboard Console...</span>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex bg-bg-base min-h-screen text-txt-primary">
      {/* Navigation Sidebar */}
      <Sidebar />

      {/* Main Workspace Frame */}
      <main className="flex-1 overflow-y-auto px-8 py-10 space-y-8">
        {!goal ? (
          /* SETUP ACTIVE GOAL PATH WIZARD */
          <div className="max-w-xl mx-auto space-y-6 pt-6">
            <div className="text-center space-y-2">
              <span className="text-[10px] font-bold text-focus uppercase tracking-widest font-mono">Setup Terminal</span>
              <h1 className="font-heading text-2xl font-extrabold tracking-tight">Lock Your Goal Path</h1>
              <p className="text-xs text-txt-secondary">
                You can only walk one path at a time. Define your active goal and 1–5 daily action pillars to commit.
              </p>
            </div>

            <Card className="p-7 relative overflow-hidden space-y-6">
              {/* Wizard Shell: Progress Indicator */}
              <div className="space-y-3">
                <div className="flex justify-between items-center text-[10px] font-mono text-txt-secondary font-bold uppercase tracking-wider">
                  <span>Step {wizardStep} of 4</span>
                  <span>
                    {wizardStep === 1 && "Path Blueprint"}
                    {wizardStep === 2 && "Duration Commit"}
                    {wizardStep === 3 && "Action Pillars"}
                    {wizardStep === 4 && "Review & Lock"}
                  </span>
                </div>
                <div className="flex gap-2 w-full">
                  {[1, 2, 3, 4].map((step) => {
                    const isActive = step <= wizardStep;
                    return (
                      <div
                        key={step}
                        className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
                          isActive ? "bg-txt-primary" : "bg-border-line/45"
                        }`}
                      />
                    );
                  })}
                </div>
              </div>

              {/* Wizard Step Content with AnimatePresence */}
              <div className="min-h-[220px] flex flex-col justify-between">
                <AnimatePresence mode="wait" custom={wizardDirection}>
                  <motion.div
                    key={wizardStep}
                    custom={wizardDirection}
                    variants={stepTransitionVariant}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    className="space-y-4"
                  >
                    {wizardStep === 1 && (
                      <div className="space-y-4 text-left">
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold text-txt-secondary uppercase tracking-wider">Goal Title</label>
                          <Input
                            type="text"
                            placeholder="e.g. Master Rust Backend Architecture"
                            value={newTitle}
                            onChange={(e) => setNewTitle(e.target.value)}
                            className="text-xs font-semibold"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold text-txt-secondary uppercase tracking-wider">Description</label>
                          <textarea
                            placeholder="What does success look like?"
                            value={newDescription}
                            onChange={(e) => setNewDescription(e.target.value)}
                            rows={3}
                            className="w-full p-3 bg-bg-base border border-border-line rounded-lg text-txt-primary focus:outline-none focus:border-focus text-xs transition-colors duration-200"
                          />
                        </div>
                      </div>
                    )}

                    {wizardStep === 2 && (
                      <div className="space-y-4 text-left">
                        <div className="space-y-2">
                          <label className="text-[10px] font-bold text-txt-secondary uppercase tracking-wider block">Goal Duration</label>
                          <div className="flex bg-bg-base border border-border-line rounded-lg p-0.5 gap-0.5">
                            {([7, 30, 90, 365, "custom"] as const).map((opt) => (
                              <button
                                key={opt}
                                type="button"
                                onClick={() => setSelectedDurationOption(opt)}
                                className={`flex-1 py-1.5 text-[9px] font-bold rounded transition-all cursor-pointer ${
                                  selectedDurationOption === opt
                                    ? "bg-txt-primary text-bg-base shadow-sm animate-none"
                                    : "text-txt-secondary hover:text-txt-primary hover:bg-border-line/45"
                                }`}
                              >
                                {opt === "custom" ? "Custom" : `${opt} Days`}
                              </button>
                            ))}
                          </div>

                          {selectedDurationOption === "custom" && (
                            <div className="space-y-1.5 mt-4">
                              <Input
                                type="number"
                                placeholder="Enter custom duration (1-365 days)"
                                value={customDays}
                                onChange={(e) => setCustomDays(e.target.value)}
                                min={1}
                                max={365}
                                className="text-xs font-mono"
                              />
                              {getDurationError() && (
                                <p className="text-[10px] text-missed font-medium">
                                  {getDurationError()}
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {wizardStep === 3 && (
                      <div className="space-y-4 text-left">
                        <div className="flex justify-between items-center">
                          <label className="text-[10px] font-bold text-txt-secondary uppercase tracking-wider">Daily Action Pillars (1–5)</label>
                          <span className="text-[10px] font-mono text-txt-secondary">{pillars.length} / 5</span>
                        </div>

                        <div className="space-y-2.5">
                          {pillars.map((pillar, idx) => (
                            <div key={idx} className="flex gap-2 items-center">
                              <span className="text-xs font-mono text-txt-secondary shrink-0 w-4">{idx + 1}.</span>
                              <Input
                                type="text"
                                placeholder={`Pillar ${idx + 1}: e.g. Action metric...`}
                                value={pillar}
                                onChange={(e) => {
                                  const updated = [...pillars];
                                  updated[idx] = e.target.value;
                                  setPillars(updated);
                                }}
                                className="flex-1 text-xs font-medium"
                              />
                              {pillars.length > 1 && (
                                <Button
                                  key={`remove-btn-${idx}`}
                                  variant="outline"
                                  size="sm"
                                  type="button"
                                  onClick={() => {
                                    const updated = pillars.filter((_, i) => i !== idx);
                                    setPillars(updated);
                                  }}
                                  className="px-2 h-9 border border-border-line hover:bg-missed/10 text-txt-secondary hover:text-missed rounded-lg transition-all cursor-pointer flex items-center justify-center bg-transparent shrink-0"
                                  title="Remove pillar"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </Button>
                              )}
                            </div>
                          ))}
                        </div>

                        {pillars.length < 5 && (
                          <Button
                            variant="outline"
                            type="button"
                            onClick={() => setPillars([...pillars, ""])}
                            className="w-full border-dashed py-1.5 border-border-line hover:border-focus text-txt-secondary hover:text-focus text-[10px] font-bold uppercase tracking-wider rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1 bg-transparent"
                          >
                            <Plus className="w-3 h-3" />
                            <span>Add Action Pillar</span>
                          </Button>
                        )}
                      </div>
                    )}

                    {wizardStep === 4 && (
                      <div className="space-y-4 text-left">
                        <span className="text-[10px] font-bold text-txt-secondary uppercase tracking-wider block">Confirm Path Details</span>
                        <div className="bg-bg-base border border-border-line rounded-lg p-5 space-y-4 text-left">
                          <div>
                            <span className="block text-[9px] font-bold text-txt-secondary uppercase tracking-wider">Goal Title</span>
                            <span className="text-sm font-semibold text-txt-primary">{newTitle}</span>
                          </div>

                          {newDescription && (
                            <div>
                              <span className="block text-[9px] font-bold text-txt-secondary uppercase tracking-wider">Description</span>
                              <p className="text-xs text-txt-secondary leading-relaxed mt-0.5">{newDescription}</p>
                            </div>
                          )}

                          <div>
                            <span className="block text-[9px] font-bold text-txt-secondary uppercase tracking-wider">Duration Commitment</span>
                            <span className="text-xs font-mono font-semibold text-txt-primary">
                              {selectedDurationOption === "custom" ? `${customDays} Days (Custom)` : `${selectedDurationOption} Days`}
                            </span>
                          </div>

                          <div className="border-t border-border-line/60 pt-3">
                            <span className="block text-[9px] font-bold text-txt-secondary uppercase tracking-wider mb-2">Daily Action Pillars</span>
                            <div className="space-y-1.5">
                              {pillars.map((p, idx) => (
                                <div key={idx} className="flex gap-2 items-start text-xs text-txt-primary">
                                  <span className="font-mono text-txt-secondary shrink-0">{idx + 1}.</span>
                                  <span className="font-medium">{p}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>

                {/* Bottom Navigation Controls */}
                <div className="flex justify-between items-center pt-4 border-t border-border-line/60 mt-6 gap-4">
                  {wizardStep > 1 ? (
                    <Button
                      key="back-btn"
                      variant="outline"
                      type="button"
                      onClick={() => {
                        setWizardDirection(-1);
                        setWizardStep((prev) => prev - 1);
                      }}
                      className="flex-1 text-xs"
                    >
                      Back
                    </Button>
                  ) : (
                    <div key="empty-spacer" className="flex-1" />
                  )}

                  {wizardStep < 4 ? (
                    <Button
                      key="continue-btn"
                      variant="default"
                      type="button"
                      disabled={
                        (wizardStep === 1 && !isStep1Valid) ||
                        (wizardStep === 2 && !isStep2Valid) ||
                        (wizardStep === 3 && !isStep3Valid)
                      }
                      onClick={() => {
                        setWizardDirection(1);
                        setWizardStep((prev) => prev + 1);
                      }}
                      className="flex-1 text-xs"
                    >
                      Continue
                    </Button>
                  ) : (
                    <Button
                      key="submit-btn"
                      variant="default"
                      type="button"
                      disabled={creatingGoal}
                      onClick={handleGoalCreateSubmit}
                      className="flex-1 text-xs"
                    >
                      {creatingGoal ? "Initializing Path..." : "Lock Focus Path"}
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          </div>
        ) : (
          /* ACTIVE FOCUS PANEL BOARD */
          <>
            {/* Console Header Bar */}
            <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-border-line/60 pb-6 gap-4">
              <div>
                <span className="text-[10px] font-bold text-focus uppercase tracking-widest font-mono">Active Path Terminal</span>
                <h1 className="font-heading text-2xl font-extrabold text-txt-primary tracking-tight mt-1">{goal.title}</h1>
                <p className="text-xs text-txt-secondary mt-1">"{goal.description}"</p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => setShowLogModal(true)}
                  className="px-4 py-2 bg-focus text-white font-semibold text-xs rounded-lg hover:bg-focus/90 transition-all shadow-sm shadow-focus/25 cursor-pointer flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Log Today</span>
                </button>
                <button
                  onClick={() => setShowCompleteModal(true)}
                  className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-semibold text-xs rounded-lg transition-all shadow-sm cursor-pointer flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Mark Completed</span>
                </button>
                <button
                  onClick={() => setShowAbandonModal(true)}
                  className="px-4 py-2 border border-border-line hover:bg-missed/10 text-txt-secondary hover:text-missed font-semibold text-xs rounded-lg transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Abandon</span>
                </button>
              </div>
            </section>

            {/* Dashboard grid stats */}
            <motion.section
              variants={staggerContainer}
              initial="hidden"
              animate="visible"
              className="grid grid-cols-1 md:grid-cols-4 gap-5"
            >
              <motion.div variants={fadeUpVariant}>
                <Card variant="hero" className="p-6 relative overflow-hidden">
                  <div className="flex justify-between items-center opacity-85">
                    <Flame className="w-5 h-5" />
                    <span className="text-[9px] font-bold bg-bg-base/15 text-bg-base px-2 py-0.5 rounded-full font-mono">Streak</span>
                  </div>
                  <span className="block text-[10px] font-bold opacity-80 uppercase tracking-wider mt-4">Current Focus Streak</span>
                  <span className="block font-mono text-3xl font-extrabold mt-1">{streak} days</span>
                </Card>
              </motion.div>

              <motion.div variants={fadeUpVariant}>
                <Card className="p-6 relative overflow-hidden">
                  <div className="flex justify-between items-center text-txt-secondary">
                    <Activity className="w-5 h-5" />
                    <span className="text-[9px] font-bold bg-txt-primary/5 text-txt-secondary px-2 py-0.5 rounded-full font-mono">Efficiency</span>
                  </div>
                  <span className="block text-[10px] font-bold text-txt-secondary uppercase tracking-wider mt-4">Focus Consistency</span>
                  <span className="block font-mono text-3xl font-extrabold text-txt-primary mt-1">{consistency}%</span>
                </Card>
              </motion.div>

              <motion.div variants={fadeUpVariant}>
                <Card className="p-6 relative overflow-hidden">
                  <div className="flex justify-between items-center text-txt-secondary">
                    <Calendar className="w-5 h-5" />
                    <span className="text-[9px] font-bold bg-txt-primary/5 text-txt-secondary px-2 py-0.5 rounded-full font-mono">Activity</span>
                  </div>
                  <span className="block text-[10px] font-bold text-txt-secondary uppercase tracking-wider mt-4">Total Actions Logged</span>
                  <span className="block font-mono text-3xl font-extrabold text-txt-primary mt-1">{totalLogged} days</span>
                </Card>
              </motion.div>

              <motion.div variants={fadeUpVariant}>
                <Card className="p-6 relative overflow-hidden">
                  <div className="flex justify-between items-center text-txt-secondary">
                    <Clock className="w-5 h-5" />
                    <span className="text-[9px] font-bold bg-txt-primary/5 text-txt-secondary px-2 py-0.5 rounded-full font-mono">Countdown</span>
                  </div>
                  <span className="block text-[10px] font-bold text-txt-secondary uppercase tracking-wider mt-4">Days Active / Remaining</span>
                  <span className="block font-mono text-3xl font-extrabold text-txt-primary mt-1">{daysActive} / {daysRemaining} d</span>
                </Card>
              </motion.div>
            </motion.section>

            {/* Core Layout split */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">

              {/* Left panel: Heatmap and Pillars */}
              <motion.div
                variants={staggerContainer}
                initial="hidden"
                animate="visible"
                className="lg:col-span-8 space-y-8"
              >

                {/* Heatmap Section */}
                <motion.div variants={fadeUpVariant}>
                  <Card className="p-4 sm:p-7 space-y-4 overflow-hidden">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold text-txt-primary uppercase tracking-wider">
                        {showAnnualView ? "Annual Path Heatmap" : `${goal.duration_days}-Day Path Heatmap`}
                      </span>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setShowShareModal(true)}
                          className="text-[10px] h-7 py-1 px-2.5 font-mono flex items-center gap-1 cursor-pointer"
                        >
                          <Share2 className="w-3 h-3 text-txt-primary" />
                          <span>Share Card</span>
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setShowAnnualView(!showAnnualView)}
                          className="text-[10px] h-7 py-1 px-2.5 font-mono cursor-pointer"
                        >
                          {showAnnualView ? `View ${goal.duration_days}-day path` : "View full year"}
                        </Button>
                      </div>
                    </div>

                    {/* Heatmap grid */}
                    <div className="grid grid-cols-7 gap-1.5 max-h-[320px] overflow-y-auto overflow-x-hidden pr-1">
                      {heatmapTiles.map((log, i) => {
                        if (log.status === "blank") {
                          return (
                            <div
                              key={i}
                              className="aspect-square w-3.5"
                            />
                          );
                        }

                        let bgClass = "bg-bg-base hover:bg-border-line border border-border-line/20";
                        if (log.status === "focus") {
                          bgClass = "bg-focus border border-focus/25 shadow-sm shadow-focus/10";
                        } else if (log.status === "distraction") {
                          bgClass = "bg-distraction border border-distraction/25 shadow-sm shadow-distraction/10";
                        } else if (log.status === "missed") {
                          bgClass = "bg-missed border border-missed/25 shadow-sm shadow-missed/10";
                        } else if (log.status === "not_reached") {
                          bgClass = "border border-dashed border-txt-secondary/35 bg-transparent cursor-not-allowed";
                        }

                        return (
                          <div
                            key={i}
                            className={`aspect-square w-3.5 rounded transition-all cursor-pointer ${bgClass}`}
                            title={log.status === "not_reached" ? `Date: ${log.dateStr} (Not yet reached)` : `Date: ${log.dateStr} | Status: ${log.status}`}
                          />
                        );
                      })}
                    </div>

                    {/* Heatmap legend */}
                    <div className="flex flex-wrap justify-start sm:justify-end items-center gap-2 sm:gap-4 text-[10px] text-txt-secondary pt-2 border-t border-border-line/40 overflow-hidden">
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="w-2.5 h-2.5 rounded bg-focus inline-block" />
                        <span className="whitespace-nowrap">Focus</span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="w-2.5 h-2.5 rounded bg-distraction inline-block" />
                        <span className="whitespace-nowrap">Distraction</span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="w-2.5 h-2.5 rounded bg-missed inline-block" />
                        <span className="whitespace-nowrap">Missed</span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="w-2.5 h-2.5 rounded bg-bg-base border border-border-line/40 inline-block" />
                        <span className="whitespace-nowrap">Empty</span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="w-2.5 h-2.5 rounded border border-dashed border-txt-secondary/35 bg-transparent inline-block" />
                        <span className="whitespace-nowrap">Not Reached</span>
                      </div>
                    </div>
                  </Card>
                </motion.div>

                {/* Milestone Achievement Badges Section */}
                <motion.div variants={fadeUpVariant}>
                  <BadgeShowcase badges={calculateUserBadges(logs, profile?.current_streak || 0, focusCount)} />
                </motion.div>

                {/* Action Pillars cards */}
                <motion.div variants={fadeUpVariant} className="space-y-4">
                  <h3 className="text-xs font-bold text-txt-primary uppercase tracking-wider">
                    {displayPillars.length} Key Action Pillars
                  </h3>
                  <motion.div
                    variants={staggerContainer}
                    className="grid grid-cols-1 gap-5"
                    style={{
                      gridTemplateColumns: displayPillars.length > 1 ? `repeat(auto-fit, minmax(200px, 1fr))` : '1fr'
                    }}
                  >
                    {displayPillars.map((pillar, idx) => (
                      <motion.div key={idx} variants={fadeUpVariant}>
                        <Card className="p-6 space-y-2">
                          <span className="block font-mono text-[10px] text-focus font-bold">PILLAR 0{idx + 1}</span>
                          <p className="text-xs font-semibold text-txt-primary leading-relaxed">{pillar}</p>
                        </Card>
                      </motion.div>
                    ))}
                  </motion.div>
                </motion.div>

              </motion.div>

              {/* Right panel: Activity logs list and AI coach tips */}
              <motion.div
                variants={staggerContainer}
                initial="hidden"
                animate="visible"
                className="lg:col-span-4 space-y-8"
              >

                {/* Donut Chart Log Outcome Breakdown */}
                <motion.div variants={fadeUpVariant}>
                  <Card className="p-6 relative overflow-hidden space-y-4">
                    <div className="flex items-center gap-2 border-b border-border-line/45 pb-2.5">
                      <Activity className="w-4 h-4 text-focus" />
                      <span className="text-xs font-bold text-txt-primary uppercase tracking-wider">Log Breakdown</span>
                    </div>
                    <DonutChart
                      focusCount={focusCount}
                      distractionCount={distractionCount}
                      missedCount={missedCount}
                    />
                  </Card>
                </motion.div>

                {/* Accountability Partner Summary Card */}
                <motion.div variants={fadeUpVariant}>
                  <PartnerSummaryCard />
                </motion.div>

                {/* Viral Referral Program Card */}
                <motion.div variants={fadeUpVariant}>
                  <ReferralCard inviteCode={profile?.invite_code} />
                </motion.div>

                {/* AI Advisor Panel */}
                <motion.div variants={fadeUpVariant}>
                  <Card className="p-6 relative overflow-hidden flex flex-col space-y-4">
                    <div className="absolute top-0 right-0 w-16 h-16 bg-txt-primary/5 rounded-full blur-xl pointer-events-none" />

                    <div className="flex items-center justify-between border-b border-border-line/45 pb-2.5">
                      <div className="flex items-center gap-2">
                        <HelpCircle className="w-4 h-4 text-txt-secondary" />
                        <span className="text-xs font-bold text-txt-primary uppercase tracking-wider">AI Coach Engine</span>
                      </div>
                      <span className="text-[8px] bg-txt-primary/5 text-txt-secondary px-2 py-0.5 rounded font-mono font-bold uppercase">Gemini 2.5</span>
                    </div>

                    {/* Range selector segmented controls */}
                    <div className="flex bg-bg-base border border-border-line rounded-lg p-0.5 gap-0.5">
                      {["Day", "Week", "Month", "Year"].map((r) => (
                        <button
                          key={r}
                          disabled={analyzing}
                          onClick={() => {
                            setRange(r);
                            setAiSummary(null);
                          }}
                          className={`flex-1 py-1 text-[9px] font-bold rounded transition-all cursor-pointer ${range === r
                              ? "bg-txt-primary text-bg-base shadow-sm animate-none"
                              : "text-txt-secondary hover:text-txt-primary hover:bg-border-line/45"
                            }`}
                        >
                          {r}
                        </button>
                      ))}
                    </div>

                    {/* Text area response */}
                    <div className="min-h-[80px] flex items-center justify-center py-2">
                      {analyzing ? (
                        <div className="flex flex-col items-center gap-2">
                          <div className="w-4 h-4 border border-txt-secondary border-t-transparent rounded-full animate-spin" />
                          <span className="text-[9px] font-bold text-txt-secondary uppercase tracking-wider">Analyzing logs...</span>
                        </div>
                      ) : aiSummary ? (
                        <p className="text-[11px] text-txt-secondary leading-relaxed w-full italic">
                          "{aiSummary}"
                        </p>
                      ) : (
                        <div className="text-center p-2 text-[10px] text-txt-secondary leading-relaxed">
                          Select a timeframe and click "Analyze" to generate a personalized focus pattern report.
                        </div>
                      )}
                    </div>

                    {/* Analyze action button */}
                    <Button
                      onClick={handleAnalyzeClick}
                      disabled={analyzing || !goal}
                      className="w-full text-xs font-semibold"
                    >
                      <span>Analyze Timeframe</span>
                    </Button>
                  </Card>
                </motion.div>

                {/* Recent Log activity feed */}
                <motion.div variants={fadeUpVariant}>
                  <Card className="p-6 space-y-4">
                    <span className="block text-xs font-bold text-txt-primary uppercase tracking-wider">Recent Log Entries</span>
                    <div className="space-y-3 max-h-[250px] overflow-y-auto pr-1">
                      {logs
                        .filter((l) => l.status !== "empty")
                        .slice(-5)
                        .reverse()
                        .map((log, i) => {
                          let dotClass = "bg-focus";
                          let badgeLabel = "Focus";
                          let badgeText = "text-focus";

                          if (log.status === "distraction") {
                            dotClass = "bg-distraction";
                            badgeLabel = "Distraction";
                            badgeText = "text-distraction";
                          } else if (log.status === "missed") {
                            dotClass = "bg-missed";
                            badgeLabel = "Missed";
                            badgeText = "text-missed";
                          }

                          return (
                            <div key={i} className="flex items-start gap-3 border-b border-border-line/40 pb-2.5 last:border-b-0 last:pb-0">
                              <span className={`w-2 h-2 rounded-full shrink-0 mt-1.5 ${dotClass}`} />
                              <div className="text-[10px] overflow-hidden">
                                <div className="flex items-center gap-2 font-medium">
                                  <span className="text-txt-primary font-mono">{log.dateStr}</span>
                                  <span className={`font-semibold uppercase tracking-wider text-[8px] ${badgeText}`}>{badgeLabel}</span>
                                </div>
                                <p className="text-txt-secondary truncate mt-0.5">"{log.actionText}"</p>
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  </Card>
                </motion.div>

              </motion.div>
            </section>
          </>
        )}
      </main>

      {/* TODAY'S PROGRESS LOG DRAWER MODAL */}
      <AnimatePresence>
        {showLogModal && goal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowLogModal(false)}
              className="absolute inset-0 bg-black/35 dark:bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative w-full max-w-md bg-card border border-border-line rounded-2xl p-6 md:p-8 shadow-2xl space-y-6"
            >
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-txt-primary uppercase tracking-wider">Log Daily Activity</span>
                <button onClick={() => setShowLogModal(false)} className="text-txt-secondary hover:text-txt-primary cursor-pointer animate-none border-none bg-transparent p-0">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleLogSubmit} className="space-y-4">
                <div className="space-y-1.5 pt-1">
                  <label className="text-[10px] font-bold text-txt-secondary uppercase tracking-wider block">
                    {isFlexible ? "Flexible" : "Legacy"} Action Pillars
                  </label>
                  <div className="bg-bg-base border border-border-line rounded-lg p-3 space-y-2">
                    {displayPillars.map((pillar, idx) => (
                      <div key={idx} className="flex items-start gap-2 text-xs">
                        <span className="w-1.5 h-1.5 rounded-full bg-focus shrink-0 mt-1.5" />
                        <span className="text-txt-primary font-medium">{pillar}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-txt-secondary uppercase tracking-wider">How was your day?</label>
                  <select
                    value={logStatus}
                    onChange={(e) => setLogStatus(e.target.value as any)}
                    className="w-full px-3 py-2 bg-bg-base border border-border-line rounded-lg text-txt-primary focus:outline-none focus:border-focus text-xs font-medium"
                  >
                    <option value="focus">Focus Day (Goal Advanced)</option>
                    <option value="distraction">Distraction Day (Wasted Momentum)</option>
                    <option value="missed">Missed Day (Skipped Completely)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-txt-secondary uppercase tracking-wider">What action did you take?</label>
                  <textarea
                    value={logActionText}
                    onChange={(e) => setLogActionText(e.target.value)}
                    placeholder="Describe your actions towards your goal path today..."
                    required
                    rows={3}
                    className="w-full p-3 bg-bg-base border border-border-line rounded-lg text-txt-primary focus:outline-none focus:border-focus text-xs"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-focus hover:bg-focus/90 text-white font-semibold text-xs rounded-lg transition-all cursor-pointer shadow-sm shadow-focus/25"
                >
                  Submit Daily Entry
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ABANDON CONFIRMATION REFLECTION MODAL */}
      <AnimatePresence>
        {showAbandonModal && goal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAbandonModal(false)}
              className="absolute inset-0 bg-black/35 dark:bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative w-full max-w-md bg-card border border-border-line rounded-2xl p-6 md:p-8 shadow-2xl space-y-6"
            >
              <div className="flex items-center gap-2 text-missed">
                <AlertTriangle className="w-5 h-5" />
                <span className="text-xs font-bold uppercase tracking-wider">Reflective Abandonment</span>
              </div>

              <div className="space-y-2">
                <h3 className="font-heading text-lg font-bold text-txt-primary">Abandoning "{goal.title}"</h3>
                <p className="text-xs text-txt-secondary leading-relaxed">
                  Before you stop your streak, document your experience. Failure is information. Archiving reflection helps identify future focus blocks.
                </p>
              </div>

              <form onSubmit={handleAbandonSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-txt-secondary uppercase tracking-wider">Reason for stopping</label>
                  <textarea
                    value={abandonReason}
                    onChange={(e) => setAbandonReason(e.target.value)}
                    placeholder="Why are you abandoning this path? (Minimum reflection character length recommended)"
                    required
                    rows={2}
                    className="w-full p-3 bg-bg-base border border-border-line rounded-lg text-txt-primary focus:outline-none focus:border-focus text-xs"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-txt-secondary uppercase tracking-wider">Key Lesson Learned</label>
                  <textarea
                    value={abandonLesson}
                    onChange={(e) => setAbandonLesson(e.target.value)}
                    placeholder="What did this project teach you?"
                    required
                    rows={2}
                    className="w-full p-3 bg-bg-base border border-border-line rounded-lg text-txt-primary focus:outline-none focus:border-focus text-xs"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-missed hover:bg-missed/90 text-white font-semibold text-xs rounded-lg transition-all cursor-pointer shadow-sm shadow-missed/25 animate-pulse"
                >
                  Confirm & Archive Reflection
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* COMPLETE CONFIRMATION MODAL */}
      <AnimatePresence>
        {showCompleteModal && goal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowCompleteModal(false)}
              className="absolute inset-0 bg-black/35 dark:bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative w-full max-w-md bg-card border border-border-line rounded-2xl p-6 md:p-8 shadow-2xl space-y-6"
            >
              <div className="flex items-center gap-2 text-focus">
                <CheckCircle2 className="w-5 h-5 text-focus" />
                <span className="text-xs font-bold uppercase tracking-wider text-focus">Goal Completion</span>
              </div>

              <div className="space-y-2">
                <h3 className="font-heading text-lg font-bold text-txt-primary">Complete "{goal.title}"?</h3>
                <p className="text-xs text-txt-secondary leading-relaxed">
                  Are you sure you want to mark this focus path as completed? This will lock your progress history and allow you to start a new path.
                </p>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setShowCompleteModal(false)}
                  className="flex-1 py-2 border border-border-line text-txt-secondary text-xs font-semibold rounded-lg hover:bg-border-line transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handleGoalCompleteSubmit}
                  disabled={completingGoal}
                  className="flex-1 py-2 bg-focus hover:bg-focus/90 text-white text-xs font-semibold rounded-lg transition-all cursor-pointer shadow-sm shadow-focus/25 disabled:opacity-50"
                >
                  {completingGoal ? "Completing..." : "Confirm & Complete"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Social Heatmap Exporter Modal */}
      {goal && (
        <SocialHeatmapModal
          isOpen={showShareModal}
          onClose={() => setShowShareModal(false)}
          goalTitle={goal.title}
          currentStreak={profile?.current_streak || 0}
          focusCount={focusCount}
          totalDays={goal.duration_days}
        />
      )}
    </div>
  );
}

"use client";

import React, { useState, useEffect } from "react";
import Sidebar from "@/components/Sidebar";
import { useRouter } from "next/navigation";
import { History, CheckCircle2, AlertTriangle, Calendar, Flame, Activity } from "lucide-react";
import { motion } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";

interface ArchiveGoal {
  id: string;
  title: string;
  description: string;
  status: "completed" | "abandoned";
  startDate: string;
  endDate: string;
  consistency: number;
  streak: number;
  logsCount: number;
  reason: string;
  lesson: string;
}

export default function GoalHistory() {
  const router = useRouter();
  const { user, loading: authLoading, isDemoMode } = useAuth();
  const [archives, setArchives] = useState<ArchiveGoal[]>([]);
  const [loading, setLoading] = useState(true);

  // Layer 3 Client Security Guard
  useEffect(() => {
    if (!authLoading && !user && !isDemoMode) {
      console.warn("[Client Security Guard] Unauthenticated session on /history. Redirecting to /auth...");
      router.replace("/auth");
    }
  }, [user, authLoading, isDemoMode, router]);

  const fetchHistory = async () => {
    if (!user) return;
    try {
      setLoading(true);
      const { data: goalsData, error: goalsError } = await (supabase as any)
        .from("goals")
        .select("*")
        .eq("user_id", user.id)
        .in("status", ["completed", "abandoned"])
        .order("created_at", { ascending: false });

      if (goalsError) throw goalsError;

      if (!goalsData || goalsData.length === 0) {
        setArchives([]);
        return;
      }

      const typedGoals = goalsData as any[];
      const goalIds = typedGoals.map((g) => g.id);
      const { data: logsData, error: logsError } = await (supabase as any)
        .from("daily_logs")
        .select("*")
        .in("goal_id", goalIds);

      if (logsError) throw logsError;

      const logsByGoal = new Map<string, any[]>();
      if (logsData) {
        (logsData as any[]).forEach((log) => {
          const list = logsByGoal.get(log.goal_id) || [];
          list.push(log);
          logsByGoal.set(log.goal_id, list);
        });
      }

      const formattedArchives = typedGoals.map((g): ArchiveGoal => {
        const goalLogs = logsByGoal.get(g.id) || [];
        const totalLogged = goalLogs.length;
        const focusDays = goalLogs.filter((l) => l.status === "focus").length;
        const consistency = totalLogged > 0 ? Math.round((focusDays / totalLogged) * 100) : 0;

        // Calculate maximum focus streak
        const sortedLogs = [...goalLogs].sort((a, b) => a.date.localeCompare(b.date));
        let maxStreak = 0;
        let currentStreak = 0;
        let lastDate: Date | null = null;

        sortedLogs.forEach((log) => {
          if (log.status === "focus") {
            if (lastDate) {
              const diffTime = Math.abs(new Date(log.date).getTime() - lastDate.getTime());
              const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
              if (diffDays <= 1) {
                currentStreak++;
              } else {
                currentStreak = 1;
              }
            } else {
              currentStreak = 1;
            }
            maxStreak = Math.max(maxStreak, currentStreak);
            lastDate = new Date(log.date);
          } else {
            currentStreak = 0;
            lastDate = null;
          }
        });

        const formatDate = (dateStr: string) => {
          return new Date(dateStr).toLocaleDateString("en-US", {
            month: "short",
            day: "2-digit",
            year: "numeric",
          });
        };

        return {
          id: g.id,
          title: g.title,
          description: g.description || "",
          status: g.status as any,
          startDate: formatDate(g.created_at),
          endDate: formatDate(g.updated_at),
          consistency,
          streak: maxStreak,
          logsCount: totalLogged,
          reason: g.abandonment_reason || "",
          lesson: g.lesson_learned || "",
        };
      });

      setArchives(formattedArchives);
    } catch (err: any) {
      console.error("Error loading goal history:", err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading) {
      if (user) {
        fetchHistory();
      } else {
        setLoading(false);
      }
    }
  }, [user, authLoading]);

  if (authLoading || (!user && !isDemoMode) || loading) {
    return (
      <div className="flex bg-bg-base min-h-screen text-txt-primary">
        <Sidebar />
        <main className="flex-1 flex items-center justify-center">
          <div className="flex flex-col items-center gap-3 font-mono text-xs text-txt-secondary">
            <div className="w-8 h-8 border-2 border-txt-primary border-t-transparent rounded-full animate-spin" />
            <span>Verifying Security Clearance...</span>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex bg-bg-base min-h-screen text-txt-primary">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto px-8 py-10 space-y-8">
        
        {/* Header */}
        <section className="border-b border-border-line/60 pb-6">
          <span className="text-[10px] font-bold text-txt-secondary uppercase tracking-widest font-mono">Goal Archives</span>
          <h1 className="font-heading text-2xl font-extrabold text-txt-primary tracking-tight mt-1">Goal History</h1>
          <p className="text-xs text-txt-secondary mt-1 font-sans">Review past accomplishments and reflect on lessons learned from abandoned goals.</p>
        </section>

        {/* History Grid */}
        <section className="space-y-6 max-w-4xl">
          {archives.length === 0 ? (
            <div className="bg-card border border-border-line rounded-xl p-8 text-center space-y-4 max-w-md mx-auto">
              <div className="w-12 h-12 bg-bg-base border border-border-line text-txt-primary rounded-full flex items-center justify-center mx-auto">
                <History className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="font-heading font-bold text-txt-primary">No goals archived yet</h3>
                <p className="text-xs text-txt-secondary leading-relaxed font-sans">
                  When you successfully complete or reflectively abandon an active goal path, it will be catalogued here for review.
                </p>
              </div>
            </div>
          ) : (
            archives.map((item, idx) => {
              const isCompleted = item.status === "completed";
              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: idx * 0.1 }}
                  className="bg-card border border-border-line rounded-xl p-6 shadow-premium space-y-5"
                >
                  {/* Header title */}
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="font-heading text-base font-bold text-txt-primary leading-snug">{item.title}</h3>
                      <p className="text-[11px] text-txt-secondary mt-1 leading-relaxed font-sans">"{item.description}"</p>
                    </div>
                    <span className={`text-[8px] font-mono font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                      isCompleted 
                        ? "bg-focus/10 text-focus border border-focus/20" 
                        : "bg-missed/10 text-missed border border-missed/20"
                    }`}>
                      {item.status}
                    </span>
                  </div>

                  {/* Sub-stats metrics */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-bg-base border border-border-line rounded-lg p-4 text-[10px]">
                    <div className="space-y-1">
                      <span className="text-txt-secondary uppercase tracking-wider font-mono font-semibold">Active Timeline</span>
                      <span className="block text-txt-primary font-mono font-medium flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-txt-secondary" />
                        {item.startDate} - {item.endDate}
                      </span>
                    </div>
                    <div className="space-y-1">
                      <span className="text-txt-secondary uppercase tracking-wider font-mono font-semibold">Consistency</span>
                      <span className="block text-txt-primary font-mono font-medium flex items-center gap-1">
                        <Activity className="w-3.5 h-3.5 text-txt-secondary" />
                        {item.consistency}%
                      </span>
                    </div>
                    <div className="space-y-1">
                      <span className="text-txt-secondary uppercase tracking-wider font-mono font-semibold">Best Streak</span>
                      <span className="block text-txt-primary font-mono font-medium flex items-center gap-1">
                        <Flame className="w-3.5 h-3.5 text-txt-secondary" />
                        {item.streak} days
                      </span>
                    </div>
                    <div className="space-y-1">
                      <span className="text-txt-secondary uppercase tracking-wider font-mono font-semibold">Total Logs</span>
                      <span className="block text-txt-primary font-mono font-medium">{item.logsCount} entries</span>
                    </div>
                  </div>

                  {/* Reflection details if abandoned */}
                  {!isCompleted && (
                    <div className="border-t border-border-line/60 pt-4 space-y-3">
                      <div className="flex items-center gap-1.5 text-missed font-mono">
                        <AlertTriangle className="w-4 h-4 shrink-0" />
                        <span className="text-[10px] font-bold uppercase tracking-wider">Reflection Log</span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[11px] leading-relaxed font-sans">
                        <div className="bg-bg-base border border-border-line p-3.5 rounded-lg space-y-1">
                          <span className="block font-semibold text-txt-primary font-heading text-xs">Why did it fail?</span>
                          <p className="text-txt-secondary">"{item.reason}"</p>
                        </div>
                        <div className="bg-bg-base border border-border-line p-3.5 rounded-lg space-y-1">
                          <span className="block font-semibold text-txt-primary font-heading text-xs">Lesson learned:</span>
                          <p className="text-txt-secondary">"{item.lesson}"</p>
                        </div>
                      </div>
                    </div>
                  )}
                </motion.div>
              );
            })
          )}
        </section>

      </main>
    </div>
  );
}

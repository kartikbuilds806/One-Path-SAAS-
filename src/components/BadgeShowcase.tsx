"use client";

import React from "react";
import { AchievementBadge } from "@/lib/badges";
import { Zap, Flame, Crown, Target, Award, ShieldCheck, Lock } from "lucide-react";
import { Card } from "@/components/ui/card";

interface BadgeShowcaseProps {
  badges: AchievementBadge[];
  className?: string;
}

const iconMap = {
  Zap,
  Flame,
  Crown,
  Target,
  Award,
  ShieldCheck,
};

export default function BadgeShowcase({ badges, className = "" }: BadgeShowcaseProps) {
  const unlockedCount = badges.filter((b) => b.unlocked).length;

  return (
    <Card className={`p-5 space-y-4 ${className}`}>
      {/* Header */}
      <div className="flex justify-between items-center pb-2 border-b border-border-line/60">
        <div className="flex items-center gap-2">
          <Award className="w-4 h-4 text-txt-primary" />
          <span className="text-xs font-bold text-txt-primary uppercase tracking-wider">
            Milestone Badges
          </span>
        </div>
        <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-bg-base border border-border-line text-txt-secondary">
          {unlockedCount} / {badges.length} Unlocked
        </span>
      </div>

      {/* Badges Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {badges.map((badge) => {
          const IconComponent = iconMap[badge.iconName] || Award;

          return (
            <div
              key={badge.id}
              className={`p-3 rounded-xl border transition-all flex flex-col justify-between space-y-2 relative overflow-hidden ${
                badge.unlocked
                  ? "bg-bg-base border-border-line shadow-subtle hover:border-border-line/90"
                  : "bg-bg-base/40 border-border-line/30 opacity-70"
              }`}
              title={badge.description}
            >
              <div className="flex items-center justify-between">
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                    badge.unlocked
                      ? "bg-card border border-border-line text-txt-primary shadow-sm"
                      : "bg-card/50 text-txt-secondary/40"
                  }`}
                >
                  <IconComponent className="w-4 h-4" />
                </div>
                {!badge.unlocked && <Lock className="w-3 h-3 text-txt-secondary/50" />}
              </div>

              <div className="space-y-1">
                <h4 className="font-heading font-bold text-xs text-txt-primary truncate">
                  {badge.title}
                </h4>
                <p className="text-[9px] text-txt-secondary line-clamp-2 leading-tight">
                  {badge.description}
                </p>
              </div>

              {/* Progress bar for locked badges */}
              {!badge.unlocked ? (
                <div className="space-y-1 pt-1">
                  <div className="h-1.5 w-full bg-border-line/40 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-txt-primary/60 rounded-full transition-all duration-300"
                      style={{ width: `${badge.progress}%` }}
                    />
                  </div>
                  <span className="text-[8px] font-mono text-txt-secondary block text-right">
                    {badge.progress}%
                  </span>
                </div>
              ) : (
                <span className="text-[8px] font-mono font-bold text-focus block text-right uppercase tracking-wider pt-1">
                  ✓ Unlocked
                </span>
              )}
            </div>
          );
        })}
      </div>
    </Card>
  );
}

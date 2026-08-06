export interface AchievementBadge {
  id: string;
  title: string;
  description: string;
  iconName: "Zap" | "Flame" | "Crown" | "Target" | "Award" | "ShieldCheck";
  category: "streak" | "execution" | "milestone";
  requirement: number; // e.g. 7 for 7-day streak
  unlocked: boolean;
  progress: number; // 0 to 100%
  unlockedAt?: string;
}

export function calculateUserBadges(
  logs: { dateStr: string; status: "focus" | "distraction" | "missed" | "empty" }[],
  currentStreak: number,
  totalFocusDays: number
): AchievementBadge[] {
  // Count total focus days logged
  const focusCount = totalFocusDays || logs.filter((l) => l.status === "focus").length;

  const badgeDefinitions: AchievementBadge[] = [
    {
      id: "streak-7d",
      title: "Focus Spark",
      description: "Achieved a 7-day consecutive focus streak.",
      iconName: "Zap",
      category: "streak",
      requirement: 7,
      unlocked: currentStreak >= 7,
      progress: Math.min(100, Math.round((currentStreak / 7) * 100)),
    },
    {
      id: "streak-30d",
      title: "Pillar Master",
      description: "Achieved a 30-day consecutive focus streak.",
      iconName: "Flame",
      category: "streak",
      requirement: 30,
      unlocked: currentStreak >= 30,
      progress: Math.min(100, Math.round((currentStreak / 30) * 100)),
    },
    {
      id: "focus-30d",
      title: "Execution Velocity",
      description: "Logged 30 total focus days on your path.",
      iconName: "Target",
      category: "execution",
      requirement: 30,
      unlocked: focusCount >= 30,
      progress: Math.min(100, Math.round((focusCount / 30) * 100)),
    },
    {
      id: "streak-90d",
      title: "Compounding Legend",
      description: "Completed a full 90-day focus path commitment.",
      iconName: "Crown",
      category: "milestone",
      requirement: 90,
      unlocked: currentStreak >= 90 || focusCount >= 90,
      progress: Math.min(100, Math.round((Math.max(currentStreak, focusCount) / 90) * 100)),
    },
  ];

  return badgeDefinitions;
}

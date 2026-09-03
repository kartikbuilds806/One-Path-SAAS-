"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "@/context/ThemeContext";
import { useAuth } from "@/context/AuthContext";
import { OnePathLogo } from "@/components/ui/OnePathLogo";
import { LayoutDashboard, Users, History, Settings, Sun, Moon, LogOut, Compass, Sparkles, ChevronRight } from "lucide-react";
import { getDaysRemaining } from "@/utils/date";

export default function Sidebar() {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const { user, profile, activeGoal, loadingGoal, signOut } = useAuth();

  const links = [
    { name: "Focus Path", path: "/dashboard", icon: LayoutDashboard },
    { name: "Accountability", path: "/accountability", icon: Users },
    { name: "Goal History", path: "/history", icon: History },
    { name: "Settings", path: "/settings", icon: Settings },
  ];

  return (
    <aside className="hidden md:flex w-64 border-r border-border-line bg-card flex-col h-screen sticky top-0 shrink-0">
      {/* Brand Header */}
      <div className="h-16 flex items-center px-6 border-b border-border-line justify-between">
        <Link href="/">
          <OnePathLogo size={24} textSize="text-sm" />
        </Link>
        <span className="text-[9px] font-semibold bg-bg-base border border-border-line text-txt-secondary px-2 py-0.5 rounded-full uppercase tracking-wider font-mono">Console</span>
      </div>

      {/* Profile Info */}
      <div className="p-5 border-b border-border-line">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-bg-base border border-border-line text-txt-primary flex items-center justify-center font-heading font-bold text-sm uppercase">
            {(profile?.name || user?.email || "ME").substring(0, 2)}
          </div>
          <div className="overflow-hidden">
            <span className="block text-xs font-semibold text-txt-primary truncate">{profile?.name || "User"}</span>
            <span className="block text-[10px] text-txt-secondary truncate">{user?.email || "No Email"}</span>
          </div>
        </div>

        {/* Goal Quick Info */}
        {!loadingGoal && activeGoal ? (
          <div className="mt-4 bg-bg-base border border-border-line rounded-lg p-2.5 flex items-center justify-between text-[10px]">
            <div className="flex items-center gap-1.5 overflow-hidden text-txt-secondary font-medium">
              <Sparkles className="w-3 h-3 text-txt-secondary shrink-0" />
              <span className="truncate" title={activeGoal.title}>{activeGoal.title}</span>
            </div>
            <span className="text-txt-primary font-bold font-mono">
              {getDaysRemaining(activeGoal.target_date, profile?.timezone || "UTC")}d
            </span>
          </div>
        ) : !loadingGoal ? (
          <div className="mt-4 bg-bg-base border border-border-line rounded-lg p-2.5 flex flex-col gap-1 text-[10px]">
            <span className="text-txt-secondary font-medium">No active path</span>
            <Link href="/dashboard" className="text-txt-primary font-bold hover:underline flex items-center gap-0.5">
              Start focus path <ChevronRight className="w-3 h-3" />
            </Link>
          </div>
        ) : (
          <div className="mt-4 bg-bg-base border border-border-line rounded-lg p-2.5 flex justify-center text-[10px] text-txt-secondary">
            Loading path...
          </div>
        )}
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-4 py-6 space-y-1.5">
        {links.map((link) => {
          const isActive = pathname === link.path;
          const Icon = link.icon;
          return (
            <Link
              key={link.path}
              href={link.path}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold transition-all ${
                isActive
                  ? "bg-txt-primary text-bg-base shadow-sm"
                  : "text-txt-secondary hover:text-txt-primary hover:bg-border-line/60"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{link.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* Bottom controls */}
      <div className="p-4 border-t border-border-line space-y-2">
        <div className="flex gap-2">
          {/* Theme switcher inside sidebar */}
          <button
            onClick={toggleTheme}
            className="flex-1 flex items-center justify-center gap-2 py-2 px-3 border border-border-line rounded-lg bg-bg-base hover:bg-border-line text-txt-primary text-xs font-semibold transition-all cursor-pointer"
          >
            {theme === "dark" ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            <span>{theme === "dark" ? "Light Mode" : "Dark Mode"}</span>
          </button>
        </div>

        <button
          onClick={async () => {
            await signOut();
            window.location.href = "/";
          }}
          className="w-full flex items-center justify-center gap-2 py-2 px-3 border border-transparent rounded-lg hover:bg-missed/10 text-txt-secondary hover:text-missed text-xs font-semibold transition-all cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Log Out</span>
        </button>
      </div>
    </aside>
  );
}

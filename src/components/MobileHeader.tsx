"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "@/context/ThemeContext";
import { useAuth } from "@/context/AuthContext";
import { OnePathLogo } from "@/components/ui/OnePathLogo";
import { Sun, Moon, LogOut } from "lucide-react";

export default function MobileHeader() {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const { user, signOut } = useAuth();

  // Hide mobile header on landing page and auth page
  if (pathname === "/" || pathname === "/auth") {
    return null;
  }

  return (
    <header className="md:hidden sticky top-0 z-40 bg-card/95 backdrop-blur-md border-b border-border-line px-4 h-14 flex items-center justify-between shadow-subtle">
      {/* Brand Logo Link */}
      <Link href="/dashboard" className="flex items-center">
        <OnePathLogo size={22} textSize="text-xs" />
      </Link>

      {/* Right Controls: Theme Toggle & Logout */}
      <div className="flex items-center gap-2">
        {/* Theme Toggle Button */}
        <button
          onClick={toggleTheme}
          className="p-2 border border-border-line rounded-lg bg-bg-base text-txt-primary hover:bg-border-line transition-all cursor-pointer"
          title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
          aria-label="Toggle theme"
        >
          {theme === "dark" ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-txt-primary" />}
        </button>

        {/* Log Out Button */}
        {user && (
          <button
            onClick={async () => {
              await signOut();
              window.location.href = "/";
            }}
            className="p-2 border border-border-line rounded-lg bg-bg-base text-txt-secondary hover:text-missed hover:border-missed/40 transition-all cursor-pointer flex items-center gap-1 text-[11px] font-mono"
            title="Log Out"
            aria-label="Log Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        )}
      </div>
    </header>
  );
}

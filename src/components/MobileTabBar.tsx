"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Users, History, Settings } from "lucide-react";

export default function MobileTabBar() {
  const pathname = usePathname();

  // Hide mobile tab bar on landing page and auth page
  if (pathname === "/" || pathname === "/auth") {
    return null;
  }

  const tabs = [
    { name: "Focus Path", path: "/dashboard", icon: LayoutDashboard },
    { name: "Partner", path: "/accountability", icon: Users },
    { name: "History", path: "/history", icon: History },
    { name: "Settings", path: "/settings", icon: Settings },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-lg border-t border-border-line/80 h-16 flex items-center justify-around px-2 shadow-card-hero">
      {tabs.map((tab) => {
        const isActive = pathname === tab.path;
        const IconComponent = tab.icon;

        return (
          <Link
            key={tab.path}
            href={tab.path}
            className={`flex flex-col items-center justify-center w-full h-full py-1 gap-1 transition-all ${
              isActive
                ? "text-txt-primary font-bold"
                : "text-txt-secondary hover:text-txt-primary"
            }`}
          >
            <div className="relative">
              <IconComponent className={`w-5 h-5 ${isActive ? "scale-110" : ""}`} />
              {isActive && (
                <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-txt-primary" />
              )}
            </div>
            <span className="text-[10px] font-mono tracking-tight">{tab.name}</span>
          </Link>
        );
      })}
    </nav>
  );
}

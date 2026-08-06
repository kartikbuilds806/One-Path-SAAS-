"use client";

import React, { useState } from "react";
import { usePWA } from "@/hooks/usePWA";
import { OnePathLogo } from "@/components/ui/OnePathLogo";
import { Download, X } from "lucide-react";

export default function PwaInstallBanner() {
  const { isInstallable, isStandalone, installPWA } = usePWA();
  const [dismissed, setDismissed] = useState(false);

  if (!isInstallable || isStandalone || dismissed) {
    return null;
  }

  return (
    <div className="fixed bottom-20 left-4 right-4 md:left-auto md:right-6 md:bottom-6 z-40 max-w-sm border border-border-line/80 bg-card/95 backdrop-blur-md rounded-2xl p-4 shadow-card-hero flex items-center justify-between gap-4 animate-in slide-in-from-bottom duration-300">
      <div className="flex items-center gap-3">
        <OnePathLogo size={32} showText={false} />
        <div className="space-y-0.5">
          <h4 className="font-heading font-bold text-xs text-txt-primary">Install One Path</h4>
          <p className="text-[11px] text-txt-secondary leading-tight">
            Add to home screen for 1-tap focus tracking & daily reminders.
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          onClick={installPWA}
          className="px-3 py-1.5 bg-txt-primary text-bg-base hover:bg-txt-primary/95 text-[11px] font-semibold rounded-lg shadow-sm flex items-center gap-1 cursor-pointer"
        >
          <Download className="w-3 h-3" />
          <span>Install</span>
        </button>

        <button
          onClick={() => setDismissed(true)}
          className="p-1.5 text-txt-secondary hover:text-txt-primary rounded-lg"
          aria-label="Dismiss banner"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

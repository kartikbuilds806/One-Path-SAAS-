"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Users, Bell, Flame, ChevronRight, CheckCircle2, Clock } from "lucide-react";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";

interface PartnerSummaryCardProps {
  partnerName?: string | null;
  partnerStreak?: number;
  hasLoggedToday?: boolean;
  onSendNudge?: () => void;
  className?: string;
}

export default function PartnerSummaryCard({
  partnerName,
  partnerStreak = 0,
  hasLoggedToday = false,
  onSendNudge,
  className = "",
}: PartnerSummaryCardProps) {
  const [nudged, setNudged] = useState(false);

  const handleNudgeClick = () => {
    if (onSendNudge) {
      onSendNudge();
    }
    setNudged(true);
    toast.success(`⚡ Nudge sent to ${partnerName || "your partner"}!`);
    setTimeout(() => setNudged(false), 4000);
  };

  if (!partnerName) {
    return (
      <Card className={`p-5 space-y-4 border-border-line bg-card ${className}`}>
        <div className="flex items-center justify-between border-b border-border-line/60 pb-3">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-txt-primary" />
            <span className="text-xs font-bold text-txt-primary uppercase tracking-wider">
              Accountability Partner
            </span>
          </div>
          <span className="text-[9px] font-mono font-bold px-2 py-0.5 rounded-full bg-bg-base border border-border-line text-txt-secondary">
            Unpaired
          </span>
        </div>

        <div className="space-y-3 text-center py-2">
          <p className="text-xs text-txt-secondary leading-relaxed">
            Double your goal commitment consistency by pairing with a trusted focus partner.
          </p>
          <Link
            href="/accountability"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-txt-primary text-bg-base font-semibold text-xs rounded-xl hover:bg-txt-primary/95 transition-all shadow-sm"
          >
            <span>Pair Accountability Partner</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </Card>
    );
  }

  return (
    <Card className={`p-5 space-y-4 border-border-line bg-card ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border-line/60 pb-3">
        <div className="flex items-center gap-2">
          <Users className="w-4 h-4 text-txt-primary" />
          <span className="text-xs font-bold text-txt-primary uppercase tracking-wider">
            Accountability Partner
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold">
          {hasLoggedToday ? (
            <span className="flex items-center gap-1 text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
              <CheckCircle2 className="w-3 h-3" /> Logged Today
            </span>
          ) : (
            <span className="flex items-center gap-1 text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
              <Clock className="w-3 h-3" /> Awaiting Log
            </span>
          )}
        </div>
      </div>

      {/* Partner Info */}
      <div className="flex items-center justify-between">
        <div className="space-y-0.5">
          <h4 className="font-heading font-bold text-sm text-txt-primary">{partnerName}</h4>
          <div className="flex items-center gap-1 text-txt-secondary text-xs font-mono">
            <Flame className="w-3.5 h-3.5 text-txt-primary" />
            <span>{partnerStreak}-day streak</span>
          </div>
        </div>

        {/* Nudge button */}
        <button
          onClick={handleNudgeClick}
          disabled={nudged}
          className="px-3 py-1.5 bg-bg-base border border-border-line hover:bg-border-line text-txt-primary font-semibold text-xs rounded-xl transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-60 shadow-sm"
        >
          <Bell className="w-3.5 h-3.5 text-txt-primary" />
          <span>{nudged ? "Nudge Sent!" : "Send Nudge"}</span>
        </button>
      </div>

      {/* Action footer */}
      <div className="pt-2 border-t border-border-line/40 flex justify-end">
        <Link
          href="/accountability"
          className="text-[11px] font-mono font-bold text-txt-secondary hover:text-txt-primary transition-colors flex items-center gap-1"
        >
          <span>Open Partner Chat & Feed</span>
          <ChevronRight className="w-3 h-3" />
        </Link>
      </div>
    </Card>
  );
}

"use client";

import React, { useState } from "react";
import { Users, Copy, Check, Sparkles, Gift } from "lucide-react";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";

interface ReferralCardProps {
  inviteCode?: string | null;
  className?: string;
}

export default function ReferralCard({ inviteCode, className = "" }: ReferralCardProps) {
  const [copied, setCopied] = useState(false);

  const code = inviteCode || "ONEPATH-FOCUS";
  const referralUrl = typeof window !== "undefined"
    ? `${window.location.origin}/auth?ref=${code}`
    : `https://onepath.app/auth?ref=${code}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(referralUrl);
      setCopied(true);
      toast.success("Referral link copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      toast.error("Failed to copy referral link");
    }
  };

  return (
    <Card className={`p-5 space-y-4 border-border-line bg-card ${className}`}>
      <div className="flex items-center justify-between border-b border-border-line/60 pb-3">
        <div className="flex items-center gap-2">
          <Gift className="w-4 h-4 text-txt-primary" />
          <span className="text-xs font-bold text-txt-primary uppercase tracking-wider">
            Invite & Earn Focus Pro
          </span>
        </div>
        <span className="text-[9px] font-mono font-bold px-2 py-0.5 rounded-full bg-bg-base border border-border-line text-txt-secondary">
          Viral Loop
        </span>
      </div>

      <div className="space-y-2">
        <p className="text-xs text-txt-secondary leading-relaxed">
          Share your referral link with a friend or colleague. When they start their first focus goal, both of you unlock extended Pro features.
        </p>

        {/* Input & Copy Button */}
        <div className="flex items-center gap-2 pt-1">
          <input
            type="text"
            readOnly
            value={referralUrl}
            className="flex-1 px-3 py-2 bg-bg-base border border-border-line rounded-xl text-[11px] font-mono text-txt-primary select-all focus:outline-none"
          />

          <button
            onClick={handleCopyLink}
            className="px-3.5 py-2 bg-txt-primary text-bg-base hover:bg-txt-primary/95 text-xs font-semibold rounded-xl transition-all flex items-center gap-1.5 shrink-0 cursor-pointer shadow-sm"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? "Copied" : "Copy Link"}</span>
          </button>
        </div>
      </div>
    </Card>
  );
}

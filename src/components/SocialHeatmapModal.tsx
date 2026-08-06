"use client";

import React, { useState, useRef } from "react";
import { OnePathLogo } from "@/components/ui/OnePathLogo";
import { X, Share2, Copy, Check, Download, Flame, Target } from "lucide-react";
import { toast } from "sonner";

interface SocialHeatmapModalProps {
  isOpen: boolean;
  onClose: () => void;
  goalTitle: string;
  currentStreak: number;
  focusCount: number;
  totalDays: number;
}

export default function SocialHeatmapModal({
  isOpen,
  onClose,
  goalTitle,
  currentStreak,
  focusCount,
  totalDays,
}: SocialHeatmapModalProps) {
  const [copied, setCopied] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  if (!isOpen) return null;

  const shareText = `I am on a ${currentStreak}-day focus streak committed to "${goalTitle}" using @OnePathApp. Single goal, 3 daily pillars, compounding consistency. 🚀`;
  const shareUrl = typeof window !== "undefined" ? window.location.origin : "https://onepath.app";

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(`${shareText}\n${shareUrl}`);
      setCopied(true);
      toast.success("Share text & link copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      toast.error("Failed to copy link");
    }
  };

  const handleTwitterShare = () => {
    const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`;
    window.open(twitterUrl, "_blank", "noopener,noreferrer");
  };

  const handleLinkedinShare = () => {
    const linkedinUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`;
    window.open(linkedinUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-card border border-border-line rounded-2xl max-w-xl w-full p-6 space-y-6 shadow-card-hero relative overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border-line/60 pb-3">
          <div className="flex items-center gap-2">
            <Share2 className="w-4 h-4 text-txt-primary" />
            <h3 className="font-heading font-bold text-sm text-txt-primary">Share Consistency Card</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-txt-secondary hover:text-txt-primary rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Branded Social Card Preview (Dark Mode Cyber Aesthetic) */}
        <div
          ref={cardRef}
          className="border border-border-line/90 bg-bg-base rounded-xl p-6 space-y-5 shadow-card relative overflow-hidden text-txt-primary select-none"
        >
          {/* Subtle Background Radial Glow */}
          <div className="absolute top-0 right-0 w-48 h-48 bg-txt-primary/5 rounded-full blur-2xl pointer-events-none" />

          {/* Top Brand Header */}
          <div className="flex items-center justify-between border-b border-border-line/40 pb-3">
            <OnePathLogo size={22} textSize="text-xs" />
            <span className="text-[9px] font-mono uppercase tracking-widest text-txt-secondary border border-border-line/40 px-2 py-0.5 rounded-full">
              Single-Goal Focus Engine
            </span>
          </div>

          {/* Active Goal Title & Streak Highlights */}
          <div className="space-y-3">
            <span className="text-[10px] font-mono uppercase text-txt-secondary font-bold tracking-wider">
              ACTIVE COMMITMENT
            </span>
            <h4 className="font-heading font-extrabold text-xl text-txt-primary tracking-tight leading-snug">
              {goalTitle || "Mastering Focus"}
            </h4>

            {/* Metrics Row */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="border border-border-line/60 bg-card rounded-lg p-3 space-y-0.5">
                <div className="flex items-center gap-1.5 text-txt-secondary">
                  <Flame className="w-3.5 h-3.5 text-txt-primary" />
                  <span className="text-[10px] font-mono uppercase font-bold">Current Streak</span>
                </div>
                <span className="font-mono text-2xl font-extrabold text-txt-primary">
                  {currentStreak} <span className="text-xs font-normal text-txt-secondary">days</span>
                </span>
              </div>

              <div className="border border-border-line/60 bg-card rounded-lg p-3 space-y-0.5">
                <div className="flex items-center gap-1.5 text-txt-secondary">
                  <Target className="w-3.5 h-3.5 text-txt-primary" />
                  <span className="text-[10px] font-mono uppercase font-bold">Total Execution</span>
                </div>
                <span className="font-mono text-2xl font-extrabold text-txt-primary">
                  {focusCount} <span className="text-xs font-normal text-txt-secondary">days</span>
                </span>
              </div>
            </div>
          </div>

          {/* Footer watermark */}
          <div className="pt-2 border-t border-border-line/40 flex justify-between items-center text-[10px] font-mono text-txt-secondary">
            <span>onepath.app</span>
            <span className="text-txt-primary font-semibold">1 Goal · 3 Pillars · Compounding</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={handleTwitterShare}
              className="py-2.5 px-4 bg-bg-base border border-border-line hover:bg-border-line text-txt-primary font-semibold text-xs rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm"
            >
              <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
              <span>Share to X</span>
            </button>

            <button
              onClick={handleLinkedinShare}
              className="py-2.5 px-4 bg-bg-base border border-border-line hover:bg-border-line text-txt-primary font-semibold text-xs rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm"
            >
              <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9v8.37H9.25V10.9H6.46M7.86 6.7a1.63 1.63 0 1 0 0 3.26 1.63 1.63 0 0 0 0-3.26z" />
              </svg>
              <span>Share to LinkedIn</span>
            </button>
          </div>

          <button
            onClick={handleCopyLink}
            className="w-full py-2.5 bg-txt-primary text-bg-base hover:bg-txt-primary/95 font-semibold text-xs rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? "Copied to Clipboard!" : "Copy Share Link & Stats"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

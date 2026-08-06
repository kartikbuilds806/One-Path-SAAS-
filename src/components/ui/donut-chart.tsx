"use client";

import React from "react";
import { motion } from "framer-motion";

interface DonutChartProps {
  focusCount: number;
  distractionCount: number;
  missedCount: number;
}

export function DonutChart({ focusCount, distractionCount, missedCount }: DonutChartProps) {
  const total = focusCount + distractionCount + missedCount;

  // SVG parameters
  const size = 120;
  const strokeWidth = 10;
  const center = size / 2;
  const radius = center - strokeWidth;
  const circumference = 2 * Math.PI * radius; // ~251.327

  // Percentages
  const focusPct = total > 0 ? Math.round((focusCount / total) * 100) : 0;
  const distractionPct = total > 0 ? Math.round((distractionCount / total) * 100) : 0;
  const missedPct = total > 0 ? Math.round((missedCount / total) * 100) : 0;

  // Segment stroke values
  const focusLen = (focusCount / (total || 1)) * circumference;
  const distractionLen = (distractionCount / (total || 1)) * circumference;
  const missedLen = (missedCount / (total || 1)) * circumference;

  // Clockwise progression: offset shifts start positions
  const focusOffset = 0;
  const distractionOffset = -focusLen;
  const missedOffset = -(focusLen + distractionLen);

  return (
    <div className="flex items-center gap-6 p-1">
      {/* SVG Donut Circle */}
      <div className="relative w-[120px] h-[120px] shrink-0">
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="rotate-[-90deg]">
          {total === 0 ? (
            // Zero-logs empty state ring
            <circle
              cx={center}
              cy={center}
              r={radius}
              fill="transparent"
              stroke="var(--color-muted)"
              strokeWidth={strokeWidth}
            />
          ) : (
            <>
              {/* Focus Segment (Green) */}
              {focusCount > 0 && (
                <motion.circle
                  cx={center}
                  cy={center}
                  r={radius}
                  fill="transparent"
                  stroke="var(--color-focus)"
                  strokeWidth={strokeWidth}
                  strokeDasharray={`${focusLen} ${circumference}`}
                  initial={{ strokeDashoffset: circumference }}
                  animate={{ strokeDashoffset: focusOffset }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                  strokeLinecap="round"
                />
              )}

              {/* Distraction Segment (Amber) */}
              {distractionCount > 0 && (
                <motion.circle
                  cx={center}
                  cy={center}
                  r={radius}
                  fill="transparent"
                  stroke="var(--color-distraction)"
                  strokeWidth={strokeWidth}
                  strokeDasharray={`${distractionLen} ${circumference}`}
                  initial={{ strokeDashoffset: circumference }}
                  animate={{ strokeDashoffset: distractionOffset }}
                  transition={{ duration: 0.8, ease: "easeOut", delay: 0.15 }}
                  strokeLinecap="round"
                />
              )}

              {/* Missed Segment (Red) */}
              {missedCount > 0 && (
                <motion.circle
                  cx={center}
                  cy={center}
                  r={radius}
                  fill="transparent"
                  stroke="var(--color-missed)"
                  strokeWidth={strokeWidth}
                  strokeDasharray={`${missedLen} ${circumference}`}
                  initial={{ strokeDashoffset: circumference }}
                  animate={{ strokeDashoffset: missedOffset }}
                  transition={{ duration: 0.8, ease: "easeOut", delay: 0.3 }}
                  strokeLinecap="round"
                />
              )}
            </>
          )}
        </svg>

        {/* Center Text (Total Logged Counter) */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="font-mono text-2xl font-extrabold text-txt-primary leading-none">
            {total}
          </span>
          <span className="text-[9px] text-txt-secondary uppercase tracking-widest font-semibold mt-0.5">
            {total === 1 ? "day" : "days"}
          </span>
        </div>
      </div>

      {/* Legend & Details */}
      <div className="flex-1 space-y-2.5 font-mono text-[10px] text-txt-secondary">
        {total === 0 ? (
          <div className="flex items-center justify-center h-full italic">
            No action logs recorded yet. Lock paths and click "Log Today" to generate metrics.
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between border-b border-border-line/45 pb-1">
              <span className="font-semibold uppercase text-txt-primary">Outcome</span>
              <span className="font-semibold uppercase text-txt-primary">Breakdown</span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded bg-focus" />
                <span>Focus</span>
              </div>
              <span className="font-semibold text-txt-primary">
                {focusCount}d ({focusPct}%)
              </span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded bg-distraction" />
                <span>Distraction</span>
              </div>
              <span className="font-semibold text-txt-primary">
                {distractionCount}d ({distractionPct}%)
              </span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded bg-missed" />
                <span>Missed</span>
              </div>
              <span className="font-semibold text-txt-primary">
                {missedCount}d ({missedPct}%)
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

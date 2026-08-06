"use client";

import React, { useState } from "react";
import Image from "next/image";
import { motion, useMotionValue, useSpring, useTransform, useReducedMotion } from "framer-motion";
import { Layers } from "lucide-react";

interface ScreenshotFrameProps {
  src?: string;
  alt: string;
  priority?: boolean;
  caption?: string;
  className?: string;
  aspectRatio?: string;
}

export default function ScreenshotFrame({
  src,
  alt,
  priority = false,
  caption,
  className = "",
}: ScreenshotFrameProps) {
  const [imageError, setImageError] = useState(!src);
  const shouldReduceMotion = useReducedMotion();

  // 3D Motion Cursor Tracking Values
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  // Smooth Spring Interpolation for 3D Perspective Tilt
  const rotateXSpring = useSpring(useTransform(mouseY, [-0.5, 0.5], [7, -7]), {
    stiffness: 300,
    damping: 30,
  });
  const rotateYSpring = useSpring(useTransform(mouseX, [-0.5, 0.5], [-7, 7]), {
    stiffness: 300,
    damping: 30,
  });
  const scaleSpring = useSpring(1, { stiffness: 300, damping: 30 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (shouldReduceMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseXPos = (e.clientX - rect.left) / width - 0.5;
    const mouseYPos = (e.clientY - rect.top) / height - 0.5;

    mouseX.set(mouseXPos);
    mouseY.set(mouseYPos);
    scaleSpring.set(1.015);
  };

  const handleMouseLeave = () => {
    if (shouldReduceMotion) return;
    mouseX.set(0);
    mouseY.set(0);
    scaleSpring.set(1);
  };

  return (
    <figure
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`w-full max-w-5xl mx-auto space-y-2 [perspective:1200px] cursor-pointer ${className}`}
    >
      {/* 3D Tilted Browser Frame Window Chrome */}
      <motion.div
        style={
          shouldReduceMotion
            ? {}
            : {
                rotateX: rotateXSpring,
                rotateY: rotateYSpring,
                scale: scaleSpring,
                transformStyle: "preserve-3d",
              }
        }
        className="rounded-xl border border-border-line/80 bg-card shadow-card-hero overflow-hidden transition-all duration-200 hover:border-border-line"
      >
        {/* Header Bar / Traffic Lights & URL Bar */}
        <div className="px-4 py-2.5 bg-bg-base/80 border-b border-border-line/60 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-border-line/80" />
            <div className="w-2.5 h-2.5 rounded-full bg-border-line/80" />
            <div className="w-2.5 h-2.5 rounded-full bg-border-line/80" />
          </div>

          <div className="flex items-center gap-2 px-3 py-1 rounded-md bg-card/90 border border-border-line/40 text-[10px] font-mono text-txt-secondary max-w-xs w-full justify-center shadow-subtle">
            <span className="w-1.5 h-1.5 rounded-full bg-txt-primary/60" />
            <span className="truncate">onepath.app/console</span>
          </div>

          <div className="w-12 text-right">
            <span className="text-[10px] font-mono text-txt-secondary/60">UI</span>
          </div>
        </div>

        {/* Screenshot Viewport Container */}
        <div className="relative w-full aspect-[16/10] bg-bg-base overflow-hidden flex items-center justify-center">
          {!imageError && src ? (
            <Image
              src={src}
              alt={alt}
              fill
              priority={priority}
              sizes="(max-width: 1200px) 100vw, 1200px"
              className="object-cover object-top transition-opacity duration-300"
              onError={() => setImageError(true)}
            />
          ) : (
            /* Graceful Placeholder Background when asset is pending */
            <div className="inset-0 absolute bg-grid-pattern opacity-60 flex flex-col items-center justify-center p-8 text-center space-y-4">
              <div className="w-12 h-12 rounded-xl border border-border-line bg-card flex items-center justify-center text-txt-secondary shadow-sm">
                <Layers className="w-6 h-6 text-txt-primary" />
              </div>
              <div className="space-y-1 max-w-md">
                <p className="font-heading font-semibold text-xs text-txt-primary tracking-tight">
                  {alt}
                </p>
                <p className="text-[11px] font-mono text-txt-secondary">
                  // Screenshot asset path: {src || "public/screenshots/placeholder.png"}
                </p>
              </div>
            </div>
          )}
        </div>
      </motion.div>

      {/* Optional Caption */}
      {caption && (
        <figcaption className="text-center font-mono text-[11px] text-txt-secondary">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

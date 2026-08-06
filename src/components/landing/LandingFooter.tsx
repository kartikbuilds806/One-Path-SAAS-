"use client";

import React from "react";
import Link from "next/link";
import { OnePathLogo } from "@/components/ui/OnePathLogo";

// PLACEHOLDER COPY — review before launch
export default function LandingFooter() {
  return (
    <footer className="border-t border-border-line/60 bg-card/40 backdrop-blur-md py-12 text-xs text-txt-secondary font-medium">
      <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6">
        {/* Brand & Copyright */}
        <div className="flex flex-col sm:flex-row items-center gap-3 text-center sm:text-left">
          <Link href="/">
            <OnePathLogo size={22} textSize="text-xs" />
          </Link>
          <span className="hidden sm:inline text-border-line">|</span>
          <span className="text-[11px] font-mono text-txt-secondary">
            &copy; {new Date().getFullYear()} One Path SaaS. All rights reserved.
          </span>
        </div>

        {/* Footer Navigation Anchor Links */}
        <div className="flex flex-wrap items-center justify-center gap-6 text-[11px]">
          <a href="#philosophy" className="hover:text-txt-primary transition-colors">
            Philosophy
          </a>
          <a href="#how-it-works" className="hover:text-txt-primary transition-colors">
            How It Works
          </a>
          <a href="#benefits" className="hover:text-txt-primary transition-colors">
            Benefits
          </a>
          <a href="#pricing" className="hover:text-txt-primary transition-colors">
            Pricing
          </a>
          <Link href="/auth" className="hover:text-txt-primary transition-colors">
            Console Access
          </Link>
        </div>
      </div>
    </footer>
  );
}

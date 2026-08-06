"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useTheme } from "@/context/ThemeContext";
import { OnePathLogo } from "@/components/ui/OnePathLogo";
import { Sun, Moon, Menu, X, ArrowRight } from "lucide-react";

export default function LandingNav() {
  const { theme, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { label: "Philosophy", href: "#philosophy" },
    { label: "How It Works", href: "#how-it-works" },
    { label: "Benefits", href: "#benefits" },
    { label: "Pricing", href: "#pricing" },
  ];

  return (
    <header className="border-b border-border-line/60 bg-card/70 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <OnePathLogo size={26} />
        </Link>

        {/* Desktop In-page Anchor Navigation */}
        <nav className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-xs font-semibold text-txt-secondary hover:text-txt-primary transition-colors"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Right Actions & Theme Toggle */}
        <div className="hidden md:flex items-center gap-3">
          <button
            onClick={toggleTheme}
            className="p-2 border border-border-line rounded-lg bg-bg-base/80 hover:bg-border-line text-txt-primary transition-all cursor-pointer shadow-sm hover:scale-[1.03]"
            title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
            aria-label="Toggle theme"
          >
            {theme === "dark" ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
          </button>

          <Link
            href="/auth"
            className="text-xs font-semibold px-4 py-2 border border-border-line hover:bg-border-line text-txt-primary rounded-lg transition-all shadow-sm"
          >
            Log In
          </Link>

          <Link
            href="/auth"
            className="text-xs font-semibold px-4 py-2 bg-txt-primary text-bg-base hover:bg-txt-primary/95 rounded-lg transition-all shadow-sm flex items-center gap-1.5 hover:scale-[1.02]"
          >
            <span>Start Free</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        {/* Mobile Hamburger Toggle */}
        <div className="flex md:hidden items-center gap-2">
          <button
            onClick={toggleTheme}
            className="p-2 border border-border-line rounded-lg bg-bg-base/80 text-txt-primary"
            aria-label="Toggle theme"
          >
            {theme === "dark" ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
          </button>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 border border-border-line rounded-lg bg-bg-base/80 text-txt-primary"
            aria-label="Toggle mobile menu"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Slide-Out Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-border-line/60 bg-card px-6 py-6 space-y-4 animate-in slide-in-from-top duration-200">
          <nav className="flex flex-col space-y-3">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="text-xs font-semibold text-txt-secondary hover:text-txt-primary py-1"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <hr className="border-border-line/60" />
          <div className="flex flex-col gap-2 pt-1">
            <Link
              href="/auth"
              onClick={() => setMobileMenuOpen(false)}
              className="text-xs font-semibold text-center py-2.5 border border-border-line text-txt-primary rounded-lg"
            >
              Log In
            </Link>
            <Link
              href="/auth"
              onClick={() => setMobileMenuOpen(false)}
              className="text-xs font-semibold text-center py-2.5 bg-txt-primary text-bg-base rounded-lg flex items-center justify-center gap-2"
            >
              <span>Start Free</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

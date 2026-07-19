"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Flame, ArrowRight, LayoutDashboard, Users, History, Settings, Check, Sparkles } from "lucide-react";

export default function CommandPalette() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  const commands = [
    { name: "Go to Focus Path Dashboard", shortcut: "G D", action: () => router.push("/dashboard"), icon: LayoutDashboard },
    { name: "Go to Accountability Hub", shortcut: "G A", action: () => router.push("/accountability"), icon: Users },
    { name: "View Goal Archives & History", shortcut: "G H", action: () => router.push("/history"), icon: History },
    { name: "Open Settings Preferences", shortcut: "G S", action: () => router.push("/settings"), icon: Settings },
    { name: "Log Progress: Focus Day", shortcut: "L F", action: () => { alert("Progress logged: Focus!"); setIsOpen(false); }, icon: Flame },
    { name: "Log Progress: Distraction Day", shortcut: "L D", action: () => { alert("Progress logged: Distraction!"); setIsOpen(false); }, icon: Sparkles },
  ];

  // Listen to keyboard shortcut Ctrl+K / Cmd+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setIsOpen((prev) => !prev);
        setQuery("");
        setSelectedIndex(0);
      } else if (e.key === "Escape") {
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  const filteredCommands = commands.filter((cmd) =>
    cmd.name.toLowerCase().includes(query.toLowerCase())
  );

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % filteredCommands.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + filteredCommands.length) % filteredCommands.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (filteredCommands[selectedIndex]) {
        filteredCommands[selectedIndex].action();
      }
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-24 px-4">
          {/* Overlay background */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
            className="absolute inset-0 bg-black/30 dark:bg-black/60 backdrop-blur-sm"
          />

          {/* Modal box */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -10 }}
            transition={{ type: "spring", stiffness: 350, damping: 30 }}
            className="relative w-full max-w-lg bg-card border border-border-line rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[350px]"
          >
            {/* Search Input block */}
            <div className="flex items-center px-4 py-3 border-b border-border-line gap-3">
              <Search className="w-4 h-4 text-txt-secondary shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSelectedIndex(0);
                }}
                onKeyDown={handleKeyDown}
                placeholder="Search commands or navigation shortcuts..."
                className="w-full bg-transparent text-txt-primary placeholder-txt-secondary focus:outline-none text-xs font-medium"
              />
              <span className="text-[9px] font-semibold text-txt-secondary border border-border-line px-1.5 py-0.5 rounded bg-bg-base">ESC</span>
            </div>

            {/* List of actions */}
            <div className="flex-1 overflow-y-auto p-2 space-y-0.5">
              {filteredCommands.length === 0 ? (
                <div className="py-8 text-center text-xs text-txt-secondary font-medium">No results found matching your search.</div>
              ) : (
                filteredCommands.map((cmd, idx) => {
                  const isSelected = idx === selectedIndex;
                  const Icon = cmd.icon;
                  return (
                    <button
                      key={cmd.name}
                      onClick={() => cmd.action()}
                      onMouseEnter={() => setSelectedIndex(idx)}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
                        isSelected 
                          ? "bg-border-line text-txt-primary" 
                          : "text-txt-secondary hover:text-txt-primary"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 truncate">
                        <Icon className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{cmd.name}</span>
                      </div>
                      <div className="flex items-center gap-2 font-mono text-[9px] text-txt-secondary">
                        <span className="bg-bg-base border border-border-line/60 px-1 py-0.5 rounded uppercase">{cmd.shortcut}</span>
                        {isSelected && <ArrowRight className="w-3.5 h-3.5 text-focus" />}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
            
            {/* Command palette hint footer */}
            <div className="bg-bg-base/80 border-t border-border-line px-4 py-2 flex justify-between items-center text-[10px] text-txt-secondary font-medium">
              <span>Use Arrow keys to navigate, Enter to select</span>
              <span>Ctrl+K to toggle</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

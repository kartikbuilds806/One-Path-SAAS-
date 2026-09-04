"use client";

import React, { useState, useEffect } from "react";
import Sidebar from "@/components/Sidebar";
import { useRouter } from "next/navigation";
import { User, Globe, CreditCard, Bell, BellOff, Check, RefreshCw, Sun, Moon, LogOut } from "lucide-react";
import { motion } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { supabase } from "@/lib/supabase";

export default function SettingsPage() {
  const router = useRouter();
  const { user, profile, refreshProfile, signOut, loading: authLoading, isDemoMode } = useAuth();
  const { theme, toggleTheme } = useTheme();

  // Layer 3 Client Security Guard
  useEffect(() => {
    if (!authLoading && !user && !isDemoMode) {
      console.warn("[Client Security Guard] Unauthenticated session on /settings. Redirecting to /auth...");
      router.replace("/auth");
    }
  }, [user, authLoading, isDemoMode, router]);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [timezone, setTimezone] = useState("UTC");
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [isSaved, setIsSaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Sync state with profile data
  useEffect(() => {
    if (profile) {
      setName(profile.name || "");
      setTimezone(profile.timezone || "UTC");
      setNotificationsEnabled(profile.notifications_enabled ?? true);
    }
    if (user) {
      setEmail(user.email || "");
    }
  }, [profile, user]);

  // Detect local IANA timezone if not already set in profile
  useEffect(() => {
    if (profile && !profile.timezone) {
      try {
        const localTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
        setTimezone(localTimezone);
      } catch (e) {
        console.warn("Timezone detection failed, defaulting to UTC");
      }
    }
  }, [profile]);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setIsSaving(true);
    try {
      const { error } = await (supabase as any)
        .from("profiles")
        .update({ name, timezone, notifications_enabled: notificationsEnabled })
        .eq("id", user.id);

      if (error) throw error;
      
      await refreshProfile();
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 2500);
    } catch (err: any) {
      console.error("Error saving settings:", err.message);
      alert("Error saving settings: " + err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleUpgradeClick = () => {
    alert("Redirecting to Stripe subscription portal...");
  };

  const isPro = profile?.subscription_tier === "pro" || profile?.subscription_tier === "team";

  if (authLoading || (!user && !isDemoMode)) {
    return (
      <div className="flex bg-bg-base min-h-screen text-txt-primary">
        <Sidebar />
        <main className="flex-1 flex items-center justify-center">
          <div className="flex flex-col items-center gap-3 font-mono text-xs text-txt-secondary">
            <div className="w-8 h-8 border-2 border-txt-primary border-t-transparent rounded-full animate-spin" />
            <span>Verifying Security Clearance...</span>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex bg-bg-base min-h-screen text-txt-primary">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto px-8 py-10 space-y-8">
        
        {/* Header */}
        <section className="border-b border-border-line/60 pb-6">
          <span className="text-[10px] font-bold text-txt-secondary uppercase tracking-widest font-mono">Console Settings</span>
          <h1 className="font-heading text-2xl font-extrabold text-txt-primary tracking-tight mt-1">Settings</h1>
          <p className="text-xs text-txt-secondary mt-1 font-sans">Manage your console parameters, IANA local timezone offset, and Stripe billing subscriptions.</p>
        </section>

        {/* Configuration cards split */}
        <section className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start max-w-4xl">
          
          {/* Main Account details form */}
          <div className="md:col-span-7 space-y-6">
            <form onSubmit={handleSaveSettings} className="bg-card border border-border-line rounded-xl p-6 shadow-premium space-y-6">
              <div className="flex items-center gap-2 pb-3 border-b border-border-line/60">
                <User className="w-4 h-4 text-txt-secondary" />
                <span className="text-xs font-bold text-txt-primary uppercase tracking-wider font-heading">Account Information</span>
              </div>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-txt-secondary uppercase tracking-wider font-mono">Full Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="w-full px-3 py-2 bg-bg-base border border-border-line rounded-lg text-txt-primary focus:outline-none focus:border-txt-primary text-xs font-sans font-semibold"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-txt-secondary uppercase tracking-wider font-mono">Email Address</label>
                  <input
                    type="email"
                    value={email}
                    readOnly
                    disabled
                    required
                    className="w-full px-3 py-2 bg-bg-base/50 border border-border-line rounded-lg text-txt-secondary cursor-not-allowed text-xs font-sans font-semibold"
                  />
                </div>

                {/* Timezone Settings */}
                <div className="space-y-1.5 pt-2">
                  <div className="flex justify-between items-center">
                    <label className="text-[10px] font-bold text-txt-secondary uppercase tracking-wider flex items-center gap-1.5 font-mono">
                      <Globe className="w-3.5 h-3.5 text-txt-secondary" />
                      IANA Target Timezone
                    </label>
                    <span className="text-[8px] bg-bg-base border border-border-line text-txt-secondary px-2 py-0.5 rounded-full font-mono font-bold">Auto Detected</span>
                  </div>
                  <input
                    type="text"
                    value={timezone}
                    onChange={(e) => setTimezone(e.target.value)}
                    required
                    className="w-full px-3 py-2 bg-bg-base border border-border-line rounded-lg text-txt-primary focus:outline-none focus:border-txt-primary text-xs font-mono font-semibold"
                  />
                  <p className="text-[9px] text-txt-secondary leading-relaxed mt-1 font-sans">
                    This timezone controls daily reminder crons. Checks run every 15-30 mins to identify if your local clock hits 9:00 PM.
                  </p>
                </div>

                {/* Notifications Toggle */}
                <div className="pt-2 border-t border-border-line/40">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-start gap-2.5">
                      {notificationsEnabled
                        ? <Bell className="w-4 h-4 text-txt-primary mt-0.5 shrink-0" />
                        : <BellOff className="w-4 h-4 text-txt-secondary mt-0.5 shrink-0" />}
                      <div>
                        <p className="text-[10px] font-bold text-txt-primary uppercase tracking-wider font-mono">Email Notifications</p>
                        <p className="text-[9px] text-txt-secondary leading-relaxed mt-0.5 font-sans">
                          Receive morning intention, midday check-in, and evening reflection emails.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      id="notifications-toggle"
                      role="switch"
                      aria-checked={notificationsEnabled}
                      onClick={() => setNotificationsEnabled((v) => !v)}
                      className={`relative shrink-0 w-9 h-5 rounded-full transition-colors duration-200 focus:outline-none ${
                        notificationsEnabled ? "bg-txt-primary" : "bg-border-line"
                      }`}
                    >
                      <span
                        className={`absolute top-0.5 left-0.5 w-4 h-4 bg-bg-base rounded-full shadow-sm transition-transform duration-200 ${
                          notificationsEnabled ? "translate-x-4" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>
                </div>
              </div>

              {/* Submit panel */}
              <div className="flex items-center justify-between pt-4 border-t border-border-line/60 gap-4">
                <span className="text-[10px] text-txt-secondary font-sans">Pressing save commits changes immediately.</span>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-4 py-2 bg-txt-primary text-bg-base font-semibold text-xs rounded-lg hover:opacity-90 transition-all flex items-center gap-1.5 cursor-pointer shadow-sm disabled:opacity-50"
                >
                  {isSaved ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-bg-base" />
                      <span>Changes Saved</span>
                    </>
                  ) : isSaving ? (
                    <span>Saving...</span>
                  ) : (
                    <span>Save Preferences</span>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Stripe Billing & Subscriptions Card */}
          <div className="md:col-span-5 space-y-6">
            <div className="bg-card border border-border-line rounded-xl p-5 shadow-premium space-y-5">
              <div className="flex items-center gap-2 pb-3 border-b border-border-line/60">
                <CreditCard className="w-4 h-4 text-txt-secondary" />
                <span className="text-xs font-bold text-txt-primary uppercase tracking-wider font-heading">Subscription & Billing</span>
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-txt-secondary font-semibold font-sans">Active Plan:</span>
                  <span className="text-[9px] font-extrabold bg-bg-base border border-border-line text-txt-primary px-2 py-0.5 rounded-full uppercase tracking-wider font-mono">
                    {profile?.subscription_tier === "pro"
                      ? "Focus Pro"
                      : profile?.subscription_tier === "team"
                      ? "Focus Team"
                      : "Explorer (Free)"}
                  </span>
                </div>

                <div className="bg-bg-base border border-border-line rounded-lg p-4 text-[10px] text-txt-secondary leading-relaxed space-y-2 font-sans">
                  <p className="font-semibold text-txt-primary">Explorer Plan Features:</p>
                  <ul className="list-disc pl-4 space-y-1">
                    <li>Set 1 goal at a time</li>
                    <li>Basic streak tracking metrics</li>
                    <li>Standard stats visualization</li>
                  </ul>
                </div>

                {/* Billing upgrade button */}
                <button
                  onClick={handleUpgradeClick}
                  disabled={isPro}
                  className="w-full py-2.5 bg-txt-primary text-bg-base font-semibold text-xs rounded-lg hover:bg-txt-primary/95 transition-all cursor-pointer shadow-sm flex items-center justify-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed border-none"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  {isPro ? "Plan Active" : "Upgrade to Focus Pro ($9/mo)"}
                </button>
              </div>
            </div>

            {/* Appearance & Session Controls Card */}
            <div className="bg-card border border-border-line rounded-xl p-5 shadow-premium space-y-4">
              <span className="text-xs font-bold text-txt-primary uppercase tracking-wider block border-b border-border-line/60 pb-2 font-heading">
                Appearance & Session
              </span>

              <div className="flex flex-col gap-3">
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="w-full py-2.5 px-4 bg-bg-base border border-border-line rounded-lg text-txt-primary hover:bg-border-line transition-all flex items-center justify-between text-xs font-semibold cursor-pointer"
                >
                  <span className="flex items-center gap-2 font-sans">
                    {theme === "dark" ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
                    <span>Theme Appearance</span>
                  </span>
                  <span className="font-mono text-[10px] uppercase text-txt-secondary">{theme} mode</span>
                </button>

                <button
                  type="button"
                  onClick={async () => {
                    await signOut();
                    window.location.href = "/";
                  }}
                  className="w-full py-2.5 px-4 bg-bg-base border border-border-line rounded-lg text-missed hover:bg-missed/10 transition-all flex items-center justify-between text-xs font-semibold cursor-pointer"
                >
                  <span className="flex items-center gap-2 font-sans">
                    <LogOut className="w-4 h-4" />
                    <span>Log Out Session</span>
                  </span>
                  <span className="font-mono text-[10px] text-txt-secondary">Sign Out</span>
                </button>
              </div>
            </div>
          </div>

        </section>

      </main>
    </div>
  );
}

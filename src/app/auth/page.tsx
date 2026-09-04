"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";
import { OnePathLogo } from "@/components/ui/OnePathLogo";
import { Mail, Lock, User, Sparkles, ArrowRight, AlertCircle, Terminal, HelpCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function AuthPage() {
  const router = useRouter();
  const { user, loading, isDemoMode } = useAuth();
  
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [refCode, setRefCode] = useState<string | null>(null);

  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Capture ?ref=INVITE_CODE query parameter
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const ref = params.get("ref");
      if (ref) {
        setRefCode(ref);
        setIsSignUp(true);
      }
    }
  }, []);

  // If user is already authenticated, redirect to console dashboard
  useEffect(() => {
    console.log("AuthPage: useEffect check. loading:", loading, "user:", user ? user.email : "none", "isDemoMode:", isDemoMode);
    if (!loading && user && !isDemoMode) {
      console.log("AuthPage: Authenticated user detected, executing redirect to /dashboard");
      window.location.href = "/dashboard";
    }
  }, [user, loading, isDemoMode, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log("AuthPage: Form submitted. Email:", email, "isSignUp:", isSignUp);
    setAuthError(null);
    setSuccessMsg(null);
    setAuthLoading(true);

    if (isDemoMode) {
      console.log("AuthPage: Demo mode active, simulating login...");
      setTimeout(() => {
        setAuthLoading(false);
        window.location.href = "/dashboard";
      }, 1000);
      return;
    }

    try {
      const trimmedEmail = email.trim();
      const trimmedName = name.trim();

      if (isSignUp) {
        console.log("AuthPage: Initiating supabase.auth.signUp() for email:", trimmedEmail);
        const { data, error } = await supabase.auth.signUp({
          email: trimmedEmail,
          password,
          options: {
            data: {
              name: trimmedName || "New Explorer",
            },
          },
        });

        if (error) {
          console.error("AuthPage: signUp returned error object:");
          console.error("- Message:", error.message);
          console.error("- Status:", error.status);
          console.error("- Code:", error.code);
          console.error("- Name:", error.name);
          console.error("- Full Error Details:", JSON.stringify(error, null, 2));
          throw error;
        }
        console.log("AuthPage: signUp succeeded. data:", data);

        if (data.session) {
          console.log("AuthPage: Session created upon sign up, redirecting to /dashboard");
          window.location.href = "/dashboard";
          return;
        }

        // Check if user already exists (identities array is empty in Supabase when user exists with email enumeration protection)
        if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
          console.log("AuthPage: User identities array is empty. User already exists in Supabase Auth.");
          setAuthError("An account with this email already exists. Please sign in instead.");
          return;
        }

        // Show check email success alert
        setSuccessMsg("Registration successful! Please check your email for a confirmation link or sign in.");
        // Reset inputs
        setEmail("");
        setPassword("");
        setName("");
      } else {
        console.log("AuthPage: Login Submit Triggered");
        console.log("- Raw email:", JSON.stringify(email));
        console.log("- Trimmed email:", JSON.stringify(trimmedEmail));

        const { data, error } = await supabase.auth.signInWithPassword({
          email: trimmedEmail,
          password,
        });

        if (error) {
          console.error("AuthPage: signInWithPassword returned error object:");
          console.error("- Message:", error.message);
          console.error("- Status:", error.status);
          console.error("- Code:", error.code);
          console.error("- Name:", error.name);
          console.error("- Full Error Details:", JSON.stringify(error, null, 2));
          throw error;
        }

        console.log("AuthPage: signInWithPassword succeeded. Session data keys:", JSON.stringify(Object.keys(data)));
        window.location.href = "/dashboard";
      }
    } catch (err: any) {
      console.error("AuthPage: Authentication catch block error:", err);
      let msg = "An authentication error occurred. Please try again.";

      if (typeof err === "string" && err.trim() !== "{}" && err.trim() !== "") {
        msg = err;
      } else if (err && typeof err === "object") {
        if (typeof err.message === "string" && err.message.trim() !== "{}" && err.message.trim() !== "") {
          msg = err.message;
        } else if (typeof err.error_description === "string" && err.error_description.trim() !== "{}" && err.error_description.trim() !== "") {
          msg = err.error_description;
        } else if (typeof err.msg === "string" && err.msg.trim() !== "{}" && err.msg.trim() !== "") {
          msg = err.msg;
        } else if (typeof err.details === "string" && err.details.trim() !== "") {
          msg = err.details;
        }

        if (err.code === "user_already_exists") {
          msg = "An account with this email already exists. Please sign in instead.";
        } else if (err.code === "weak_password") {
          msg = "Password is too weak. Please use at least 6 characters.";
        } else if (err.code === "over_email_send_rate_limit") {
          msg = "Too many sign up attempts. Please wait a few minutes before trying again.";
        }
      }

      setAuthError(msg);
    } finally {
      setAuthLoading(false);
      console.log("AuthPage: Form submission execution completed.");
    }
  };

  const handleDemoAccess = () => {
    // Navigate straight to dashboard using Demo mode hydrated profiles
    router.push("/dashboard");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg-base text-txt-primary">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-txt-primary border-t-transparent rounded-full animate-spin" />
          <span className="text-xs font-semibold tracking-wider text-txt-secondary uppercase">Hydrating Session...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col justify-center items-center relative overflow-hidden bg-bg-base py-12 px-6">
      {/* Visual Background Grids */}
      <div className="absolute inset-0 bg-grid-pattern -z-10 opacity-30 dark:opacity-15 pointer-events-none" />
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[300px] radial-glow-spot -z-10 opacity-40 dark:opacity-20 pointer-events-none" />

      {/* Main card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md bg-card border border-border-line rounded-2xl p-6 md:p-8 shadow-premium space-y-6 relative"
      >
        {/* Brand Header */}
        <div className="text-center space-y-2 flex flex-col items-center">
          <span className="text-[10px] font-bold text-txt-secondary uppercase tracking-widest font-mono">Commitment Portal</span>
          <div className="py-1">
            <OnePathLogo size={32} textSize="text-2xl" />
          </div>
          <p className="text-xs text-txt-secondary">
            {isSignUp ? "Create your profile to start tracking." : "Enter your credentials to access your console."}
          </p>
        </div>

        {/* Demo Mode Alert Banner */}
        {isDemoMode && (
          <div className="bg-bg-base border border-border-line rounded-lg p-4 space-y-2 text-xs">
            <div className="flex items-center gap-2 text-txt-primary font-bold">
              <Terminal className="w-4 h-4" />
              <span>Demo Sandbox Mode Active</span>
            </div>
            <p className="text-txt-secondary leading-relaxed">
              No database configuration keys detected in your environment. You can enter the dashboard instantly as a mock user to preview page layouts.
            </p>
            <button
              onClick={handleDemoAccess}
              className="w-full py-2 bg-txt-primary text-bg-base font-semibold rounded hover:bg-txt-primary/95 transition-all cursor-pointer shadow-sm text-[10px] uppercase tracking-wider"
            >
              Enter Demo Console Sandbox
            </button>
          </div>
        )}

        {/* Form panel */}
        {!isDemoMode && (
          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Success Alerts */}
            {successMsg && (
              <div className="bg-bg-base border border-border-line text-txt-primary rounded-lg p-3 text-xs flex items-start gap-2">
                <Sparkles className="w-4 h-4 shrink-0 mt-0.5" />
                <p className="leading-relaxed">{successMsg}</p>
              </div>
            )}

            {/* Error Alerts */}
            {authError && (
              <div className="bg-missed/10 border border-missed/20 text-missed rounded-lg p-3 text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <p className="leading-relaxed">{authError}</p>
              </div>
            )}

            {/* Name Input (Sign Up Only) */}
            <AnimatePresence initial={false}>
              {isSignUp && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-1.5 overflow-hidden"
                >
                  <label className="text-[10px] font-bold text-txt-secondary uppercase tracking-wider">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 w-4 h-4 text-txt-secondary" />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required={isSignUp}
                      placeholder="Maya Carter"
                      className="w-full pl-9 pr-4 py-2.5 bg-bg-base border border-border-line rounded-lg text-txt-primary focus:outline-none focus:border-txt-primary text-xs font-semibold"
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Email Input */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-txt-secondary uppercase tracking-wider">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 w-4 h-4 text-txt-secondary" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="explorer@onepath.com"
                  className="w-full pl-9 pr-4 py-2.5 bg-bg-base border border-border-line rounded-lg text-txt-primary focus:outline-none focus:border-txt-primary text-xs font-semibold"
                />
              </div>
            </div>

            {/* Password Input */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-txt-secondary uppercase tracking-wider">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 w-4 h-4 text-txt-secondary" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="••••••••"
                  className="w-full pl-9 pr-4 py-2.5 bg-bg-base border border-border-line rounded-lg text-txt-primary focus:outline-none focus:border-txt-primary text-xs font-semibold"
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-3 bg-txt-primary text-bg-base font-semibold text-xs rounded-lg hover:opacity-95 transition-all cursor-pointer shadow-sm flex items-center justify-center gap-1.5 disabled:opacity-50 mt-6"
            >
              {authLoading ? (
                <div className="w-4 h-4 border-2 border-bg-base border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>{isSignUp ? "Sign Up & Start" : "Authenticate Account"}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </form>
        )}

        {/* Toggle link */}
        {!isDemoMode && (
          <div className="text-center pt-4 border-t border-border-line/60">
            <button
              onClick={() => {
                setIsSignUp(!isSignUp);
                setAuthError(null);
                setSuccessMsg(null);
              }}
              className="text-[11px] font-semibold text-txt-secondary hover:text-txt-primary cursor-pointer transition-all"
            >
              {isSignUp ? "Already have an account? Sign In" : "Don't have an account yet? Create one"}
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
}

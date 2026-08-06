"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { User, Session } from "@supabase/supabase-js";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";

interface Profile {
  id: string;
  name: string;
  avatar_url: string | null;
  timezone: string;
  stripe_customer_id: string | null;
  subscription_tier: "free" | "pro" | "team";
  subscription_status: string;
  notifications_enabled: boolean;
  current_streak?: number;
  created_at: string;
  updated_at: string;
  invite_code: string | null;
}

interface AuthContextType {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  loading: boolean;
  isDemoMode: boolean;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  activeGoal: any | null;
  loadingGoal: boolean;
  refreshActiveGoal: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Mock data used when Supabase is not configured (Demo Sandbox mode)
const MOCK_USER: User = {
  id: "00000000-0000-0000-0000-000000000000",
  app_metadata: {},
  user_metadata: { name: "Maya Carter" },
  aud: "authenticated",
  created_at: new Date().toISOString(),
  email: "explorer@onepath.com",
};

const MOCK_PROFILE: Profile = {
  id: "00000000-0000-0000-0000-000000000000",
  name: "Maya Carter",
  avatar_url: null,
  timezone: "UTC",
  stripe_customer_id: null,
  subscription_tier: "free",
  subscription_status: "inactive",
  notifications_enabled: true,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
  invite_code: "OP-0000-MAYA",
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isDemoMode, setIsDemoMode] = useState(!isSupabaseConfigured && process.env.NODE_ENV === "development");
  const [activeGoal, setActiveGoal] = useState<any | null>(null);
  const [loadingGoal, setLoadingGoal] = useState(true);

  // Helper to fetch user profiles from public.profiles table
  const fetchProfile = async (userId: string) => {
    console.log("AuthContext: fetchProfile called for userId:", userId);
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .single();

      if (error) {
        console.error("AuthContext: profiles query returned error:", error.message);
        throw error;
      }
      console.log("AuthContext: Profile fetched successfully:", data);
      setProfile(data as Profile);
    } catch (err: any) {
      console.error("AuthContext: Error fetching user profile:", err.message);
      // Fallback local state if profile fetch failed but user is authenticated
      const fallbackProfile: Profile = {
        id: userId,
        name: user?.user_metadata?.name || "New Explorer",
        avatar_url: user?.user_metadata?.avatar_url || null,
        timezone: "UTC",
        stripe_customer_id: null,
        subscription_tier: "free",
        subscription_status: "inactive",
        notifications_enabled: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        invite_code: null,
      };
      console.log("AuthContext: Setting fallback profile:", fallbackProfile);
      setProfile(fallbackProfile);
    }
  };

  // Helper to fetch user active goal
  const fetchActiveGoal = async (userId: string) => {
    setLoadingGoal(true);
    if (!isSupabaseConfigured && process.env.NODE_ENV === "development") {
      // Demo fallback
      setActiveGoal({
        id: "demo-goal",
        title: "Launch One Path SaaS",
        target_date: new Date(Date.now() + 30 * 86400000).toISOString(),
        duration_days: 30,
        status: "active",
        created_at: new Date().toISOString(),
        pillars: ["Launch marketing site", "Complete billing integration", "Test real-time chat"]
      });
      setLoadingGoal(false);
      return;
    }
    try {
      const { data, error } = await (supabase as any)
        .from("goals")
        .select("*")
        .eq("user_id", userId)
        .eq("status", "active")
        .maybeSingle();

      if (error) throw error;

      let goalWithPillars = data;
      if (data) {
        const { data: pillarsData, error: pillarsError } = await (supabase as any)
          .from("goal_pillars")
          .select("*")
          .eq("goal_id", data.id);

        if (!pillarsError && pillarsData) {
          goalWithPillars = {
            ...data,
            goal_pillars: pillarsData,
          };
        } else {
          console.warn("AuthContext: Could not fetch goal_pillars (migration might not be applied yet):", pillarsError?.message);
          goalWithPillars = {
            ...data,
            goal_pillars: [],
          };
        }
      }

      setActiveGoal(goalWithPillars);
    } catch (err: any) {
      console.error("AuthContext: Error fetching active goal:", err.message);
      setActiveGoal(null);
    } finally {
      setLoadingGoal(false);
    }
  };

  const refreshActiveGoal = async () => {
    if (user) {
      await fetchActiveGoal(user.id);
    } else {
      setActiveGoal(null);
      setLoadingGoal(false);
    }
  };

  const refreshProfile = async () => {
    if (isDemoMode) return;
    if (user) {
      await fetchProfile(user.id);
    }
  };

  useEffect(() => {
    console.log("AuthContext: Initializing useEffect. isSupabaseConfigured:", isSupabaseConfigured);
    if (!isSupabaseConfigured) {
      if (process.env.NODE_ENV === "development") {
        console.log("AuthContext: Supabase not configured in development, activating MOCK demo mode.");
        setUser(MOCK_USER);
        setProfile(MOCK_PROFILE);
        setActiveGoal({
          id: "demo-goal",
          title: "Launch One Path SaaS",
          target_date: new Date(Date.now() + 30 * 86400000).toISOString(),
          duration_days: 30,
          status: "active",
          created_at: new Date().toISOString(),
          pillars: ["Launch marketing site", "Complete billing integration", "Test real-time chat"]
        });
        setLoadingGoal(false);
        setLoading(false);
        setIsDemoMode(true);
      } else {
        console.log("AuthContext: Supabase not configured, disabling auth state.");
        setUser(null);
        setProfile(null);
        setActiveGoal(null);
        setLoadingGoal(false);
        setLoading(false);
        setIsDemoMode(false);
      }
      return;
    }

    setIsDemoMode(false);

    // Get current active session
    console.log("AuthContext: Retrieving active session from supabase.auth.getSession()...");
    supabase.auth.getSession().then(({ data: { session } }) => {
      console.log("AuthContext: getSession completed. Session present:", !!session);
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        console.log("AuthContext: Active session user found:", session.user.email);
        Promise.all([
          fetchProfile(session.user.id),
          fetchActiveGoal(session.user.id)
        ]).then(() => {
          console.log("AuthContext: fetchProfile finished in getSession callback. Setting loading to false.");
          setLoading(false);
        });
      } else {
        console.log("AuthContext: No active user session found in getSession. Setting loading to false.");
        setLoadingGoal(false);
        setLoading(false);
      }
    });

    // Listen to session modifications
    console.log("AuthContext: Subscribing to supabase.auth.onAuthStateChange...");
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, currentSession) => {
        console.log("AuthContext: onAuthStateChange triggered. Event:", event, "Session present:", !!currentSession);
        setSession(currentSession);
        const currentUser = currentSession?.user ?? null;
        setUser(currentUser);

        if (currentUser) {
          console.log("AuthContext: onAuthStateChange active user found:", currentUser.email);
          await Promise.all([
            fetchProfile(currentUser.id),
            fetchActiveGoal(currentUser.id)
          ]);
        } else {
          console.log("AuthContext: onAuthStateChange no user found, clearing profile.");
          setProfile(null);
          setActiveGoal(null);
          setLoadingGoal(false);
        }
        console.log("AuthContext: onAuthStateChange callback finished. Setting loading to false.");
        setLoading(false);
      }
    );

    return () => {
      console.log("AuthContext: Cleaning up AuthContext subscription...");
      subscription.unsubscribe();
    };
  }, []);

  const signOut = async () => {
    setLoading(true);
    if (isDemoMode) {
      // Simple mock signout reset
      setUser(null);
      setProfile(null);
      setActiveGoal(null);
      setSession(null);
      setLoading(false);
      return;
    }

    try {
      await supabase.auth.signOut();
    } catch (err: any) {
      console.error("Logout Error:", err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        profile,
        loading,
        isDemoMode,
        signOut,
        refreshProfile,
        activeGoal,
        loadingGoal,
        refreshActiveGoal,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

"use client";

import React, { useState, useEffect, useRef } from "react";
import Sidebar from "@/components/Sidebar";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Users, Send, Copy, Sparkles, Flame, Check, HelpCircle, Bell, X, UserPlus, RefreshCw } from "lucide-react";
import canvasConfetti from "canvas-confetti";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";

interface ChatMessage {
  id: string;
  sender_id: string;
  sender: "me" | "partner";
  text: string;
  timeStr: string;
  created_at?: string;
}

interface Partnership {
  id: string;
  sender_id: string;
  receiver_id: string;
  status: "pending" | "active" | "rejected";
  created_at: string;
  sender_name?: string;
  receiver_name?: string;
}

interface PartnerProfile {
  id: string;
  name: string;
  avatar_url: string | null;
  invite_code: string;
}

interface PartnerGoal {
  id: string;
  title: string;
  description: string;
  created_at: string;
  target_date: string;
}

export default function Accountability() {
  const router = useRouter();
  const { user, profile, loading: authLoading, isDemoMode } = useAuth();

  // Layer 3 Client Security Guard
  useEffect(() => {
    if (!authLoading && !user && !isDemoMode) {
      console.warn("[Client Security Guard] Unauthenticated session on /accountability. Redirecting to /auth...");
      router.replace("/auth");
    }
  }, [user, authLoading, isDemoMode, router]);

  const [copied, setCopied] = useState(false);
  const [pairCodeInput, setPairCodeInput] = useState("");
  const [loadingPairing, setLoadingPairing] = useState(false);

  // Connection listings
  const [partnerships, setPartnerships] = useState<Partnership[]>([]);
  const [activePartnership, setActivePartnership] = useState<Partnership | null>(null);
  const [partnerProfile, setPartnerProfile] = useState<PartnerProfile | null>(null);
  const [partnerGoal, setPartnerGoal] = useState<PartnerGoal | null>(null);
  const [partnerStreak, setPartnerStreak] = useState(0);
  const [partnerConsistency, setPartnerConsistency] = useState(0);
  const [partnerLoggedToday, setPartnerLoggedToday] = useState(false);

  // Chat board states
  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [sendingMsg, setSendingMsg] = useState(false);
  const channelRef = useRef<any>(null);

  const fetchConnections = async () => {
    if (!user) return;
    try {
      // Fetch all partnerships involving the user
      const { data: partData, error: partError } = await (supabase as any)
        .from("partnerships")
        .select("*")
        .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`);

      if (partError) throw partError;

      const active = (partData as any[])?.find((p: any) => p.status === "active") || null;
      
      // Resolve names for pending connections
      const unresolvedPartnerships: Partnership[] = partData || [];
      const resolvedPartnerships: Partnership[] = [];

      for (const p of unresolvedPartnerships) {
        const otherId = p.sender_id === user.id ? p.receiver_id : p.sender_id;
        const { data: nameData } = await (supabase as any)
          .from("profiles_public")
          .select("name")
          .eq("id", otherId)
          .maybeSingle();

        resolvedPartnerships.push({
          ...p,
          sender_name: p.sender_id === user.id ? profile?.name : nameData?.name || "Explorer",
          receiver_name: p.receiver_id === user.id ? profile?.name : nameData?.name || "Explorer",
        });
      }

      setPartnerships(resolvedPartnerships);
      setActivePartnership(active);

      if (active) {
        const partnerId = active.sender_id === user.id ? active.receiver_id : active.sender_id;
        await fetchPartnerData(partnerId);
        await fetchChatHistory(active.id);
      } else {
        setPartnerProfile(null);
        setPartnerGoal(null);
        setPartnerStreak(0);
        setPartnerConsistency(0);
        setChatMessages([]);
      }
    } catch (err: any) {
      console.error("Error fetching connections:", err.message);
    }
  };

  const fetchChatHistory = async (partnershipId: string) => {
    try {
      const { data, error } = await supabase
        .from("partner_messages")
        .select("*")
        .eq("partnership_id", partnershipId)
        .order("created_at", { ascending: true });

      if (error) throw error;

      if (data) {
        const formatted = data.map((msg: any) => {
          const msgTime = new Date(msg.created_at);
          const timeStr = msgTime.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
          return {
            id: msg.id,
            sender_id: msg.sender_id,
            sender: (msg.sender_id === user?.id ? "me" : "partner") as "me" | "partner",
            text: msg.content,
            timeStr,
            created_at: msg.created_at,
          };
        });
        setChatMessages(formatted);
      }
    } catch (err: any) {
      console.error("Error fetching chat history:", err.message);
      toast.error("Failed to load chat history: " + err.message);
    }
  };

  const fetchPartnerData = async (partnerId: string) => {
    try {
      // 1. Fetch public profile
      const { data: prof, error: profError } = await (supabase as any)
        .from("profiles_public")
        .select("*")
        .eq("id", partnerId)
        .single();
      if (profError) throw profError;
      setPartnerProfile(prof as PartnerProfile);

      // 2. Fetch active goal
      const { data: goalData } = await supabase
        .from("goals")
        .select("*")
        .eq("user_id", partnerId)
        .eq("status", "active")
        .maybeSingle();
      setPartnerGoal(goalData as any);

      // 3. Fetch logs for calculating streak and consistency
      const { data: logsData } = await supabase
        .from("daily_logs")
        .select("*")
        .eq("user_id", partnerId);

      if (logsData && logsData.length > 0) {
        const typedLogs = logsData as any[];
        // Consistency
        const totalLogs = typedLogs.length;
        const focusDays = typedLogs.filter((l) => l.status === "focus").length;
        setPartnerConsistency(Math.round((focusDays / totalLogs) * 100));

        // Streak
        const sortedLogs = [...typedLogs].sort((a, b) => b.date.localeCompare(a.date));
        const todayStr = new Date().toISOString().split("T")[0];
        const yesterdayStr = new Date(Date.now() - 86400000).toISOString().split("T")[0];
        
        const todayLog = sortedLogs.find(l => l.date === todayStr);
        const yesterdayLog = sortedLogs.find(l => l.date === yesterdayStr);

        setPartnerLoggedToday(todayLog?.status === "focus");

        let streak = 0;
        let startIndex = -1;

        if (todayLog) {
          if (todayLog.status === "focus") startIndex = sortedLogs.indexOf(todayLog);
        } else if (yesterdayLog) {
          if (yesterdayLog.status === "focus") startIndex = sortedLogs.indexOf(yesterdayLog);
        }

        if (startIndex !== -1) {
          let expectedDate = new Date(sortedLogs[startIndex].date);
          for (let i = startIndex; i < sortedLogs.length; i++) {
            const log = sortedLogs[i];
            const logDate = new Date(log.date);
            const diffTime = Math.abs(expectedDate.getTime() - logDate.getTime());
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

            if (diffDays > 1 && i > startIndex) break;

            if (log.status === "focus") {
              streak++;
              expectedDate = logDate;
            } else {
              break;
            }
          }
        }
        setPartnerStreak(streak);
      } else {
        setPartnerConsistency(0);
        setPartnerStreak(0);
      }
    } catch (err: any) {
      console.error("Error loading partner stats:", err.message);
    }
  };

  useEffect(() => {
    if (!authLoading && user) {
      fetchConnections();
    }
  }, [user, authLoading]);

  // Set up realtime subscriptions for nudges & chat messages
  useEffect(() => {
    if (!user || !activePartnership) {
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
      }
      return;
    }

    const partnershipId = activePartnership.id;

    // Subscribe to postgres insertions on partner_messages
    const chatSub = supabase
      .channel(`chat-changes-${partnershipId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "partner_messages",
          filter: `partnership_id=eq.${partnershipId}`,
        },
        (payload: any) => {
          const newMsg = payload.new;
          setChatMessages((prev) => {
            // Deduplicate matching on id
            if (prev.some((m) => m.id === newMsg.id)) {
              return prev;
            }
            const msgTime = new Date(newMsg.created_at);
            const timeStr = msgTime.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
            return [
              ...prev,
              {
                id: newMsg.id,
                sender_id: newMsg.sender_id,
                sender: (newMsg.sender_id === user.id ? "me" : "partner") as "me" | "partner",
                text: newMsg.content,
                timeStr,
                created_at: newMsg.created_at,
              },
            ];
          });
        }
      )
      .subscribe();

    // Subscribe to postgres nudge insertions
    const nudgeSub = supabase
      .channel(`nudge-changes-${partnershipId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "partner_nudge_logs",
          filter: `partnership_id=eq.${partnershipId}`,
        },
        (payload: any) => {
          if (payload.new.sender_id !== user.id) {
            // Receive nudge notification
            canvasConfetti({
              particleCount: 50,
              angle: 120,
              spread: 55,
              origin: { x: 1 },
            });
            toast.info(`Your partner ${partnerProfile?.name || "John Coder"} sent you a focus nudge!`);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(chatSub);
      supabase.removeChannel(nudgeSub);
    };
  }, [activePartnership, user]);

  const handleCopyCode = () => {
    if (!profile?.invite_code) return;
    navigator.clipboard.writeText(profile.invite_code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSendInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pairCodeInput || !user) return;

    setLoadingPairing(true);
    try {
      // 1. Search user by invite code
      const { data: targetUser, error: searchError } = await (supabase as any)
        .from("profiles_public")
        .select("*")
        .eq("invite_code", pairCodeInput.trim())
        .maybeSingle();

      if (searchError) throw searchError;
      if (!targetUser) {
        toast.error("Invalid invite code. No matching user profile found.");
        return;
      }

      if (targetUser.id === user.id) {
        toast.error("You cannot pair with yourself.");
        return;
      }

      // 2. Insert partnership invite
      const { error: insertError } = await (supabase as any).from("partnerships").insert({
        sender_id: user.id,
        receiver_id: targetUser.id,
        status: "pending",
      });

      if (insertError) throw insertError;

      toast.success("Invite sent successfully!");
      setPairCodeInput("");
      await fetchConnections();
    } catch (err: any) {
      toast.error("Error sending invite: " + err.message);
    } finally {
      setLoadingPairing(false);
    }
  };

  const handleAcceptInvite = async (partnershipId: string) => {
    try {
      const { data, error } = await (supabase as any)
        .from("partnerships")
        .update({ status: "active" })
        .eq("id", partnershipId)
        .select();

      if (error) throw error;
      if (!data || data.length === 0) {
        throw new Error("Unable to accept invite. Action blocked or record not found.");
      }
      toast.success("Pairing request accepted!");
      await fetchConnections();
    } catch (err: any) {
      toast.error("Error accepting invite: " + err.message);
    }
  };

  const handleRejectInvite = async (partnershipId: string) => {
    try {
      const { data, error } = await (supabase as any)
        .from("partnerships")
        .update({ status: "rejected" })
        .eq("id", partnershipId)
        .select();

      if (error) throw error;
      if (!data || data.length === 0) {
        throw new Error("Unable to reject invite. Action blocked or record not found.");
      }
      toast.success("Pairing request rejected.");
      await fetchConnections();
    } catch (err: any) {
      toast.error("Error rejecting invite: " + err.message);
    }
  };

  const handleDisconnect = async () => {
    if (!activePartnership) return;
    if (!window.confirm("Are you sure you want to disconnect from this partner?")) return;

    try {
      const { data, error } = await (supabase as any)
        .from("partnerships")
        .delete()
        .eq("id", activePartnership.id)
        .select();

      if (error) throw error;
      if (!data || data.length === 0) {
        throw new Error("Unable to disconnect partner. Action blocked by security permissions or record not found.");
      }

      toast.success("Disconnected from partner.");
      await fetchConnections();
    } catch (err: any) {
      toast.error("Error disconnecting partner: " + err.message);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput || !activePartnership || !user) return;

    const messageId = crypto.randomUUID();
    const timeStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const textToSend = chatInput;
    setChatInput("");

    // 1. Optimistic update
    const optimisticMessage: ChatMessage = {
      id: messageId,
      sender_id: user.id,
      sender: "me",
      text: textToSend,
      timeStr,
    };
    setChatMessages((prev) => [...prev, optimisticMessage]);

    try {
      // 2. Insert message in database
      const { error } = await supabase
        .from("partner_messages")
        .insert({
          id: messageId,
          partnership_id: activePartnership.id,
          sender_id: user.id,
          content: textToSend,
        } as any);

      if (error) throw error;
    } catch (err: any) {
      console.error("Error sending message:", err.message);
      // Rollback optimistic update
      setChatMessages((prev) => prev.filter((m) => m.id !== messageId));
      setChatInput(textToSend);
      toast.error("Failed to send message: " + err.message);
    }
  };

  const handleSendNudge = async () => {
    if (!activePartnership || !user) return;

    try {
      const { error } = await (supabase as any).from("partner_nudge_logs").insert({
        partnership_id: activePartnership.id,
        sender_id: user.id,
        nudge_type: "nudge",
      });

      if (error) throw error;

      canvasConfetti({
        particleCount: 50,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
      });
    } catch (err: any) {
      console.error("Nudge failed:", err.message);
    }
  };

  const pendingIncoming = partnerships.filter((p) => p.status === "pending" && p.receiver_id === user?.id);
  const pendingOutgoing = partnerships.filter((p) => p.status === "pending" && p.sender_id === user?.id);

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
          <span className="text-[10px] font-bold text-txt-secondary uppercase tracking-widest font-mono">Social Commitment</span>
          <h1 className="font-heading text-2xl font-extrabold text-txt-primary tracking-tight mt-1">Accountability Hub</h1>
          <p className="text-xs text-txt-secondary mt-1 font-sans">Share progress, exchange daily nudges, and stay committed together.</p>
        </section>

        {/* Accountability Layout */}
        <section className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          
          <div className="md:col-span-4 space-y-6">
            {/* User connection invite code */}
            <div className="bg-card border border-border-line rounded-xl p-5 shadow-premium space-y-3">
              <span className="block text-[10px] font-bold text-txt-secondary uppercase tracking-wider font-mono">My Connection Code</span>
              <div className="flex items-center gap-2 bg-bg-base border border-border-line rounded-lg p-2.5 justify-between">
                <span className="font-mono text-xs font-bold text-txt-primary">
                  {profile?.invite_code || "GEN-UUID"}
                </span>
                <button 
                  onClick={handleCopyCode}
                  className="p-1.5 hover:bg-border-line rounded transition-all text-txt-secondary hover:text-txt-primary cursor-pointer border-none bg-transparent"
                  title="Copy Code"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-txt-primary" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {/* Pair with partner form */}
            {!activePartnership && (
              <div className="bg-card border border-border-line rounded-xl p-5 shadow-premium space-y-4">
                <span className="block text-[10px] font-bold text-txt-secondary uppercase tracking-wider font-mono">Pair Accountability Partner</span>
                <form onSubmit={handleSendInvite} className="space-y-3">
                  <input
                    type="text"
                    value={pairCodeInput}
                    onChange={(e) => setPairCodeInput(e.target.value)}
                    placeholder="Enter partner's code (e.g. d68a307c)"
                    required
                    className="w-full px-3 py-2 bg-bg-base border border-border-line rounded-lg text-txt-primary focus:outline-none focus:border-txt-primary text-xs font-mono"
                  />
                  <button
                    type="submit"
                    disabled={loadingPairing}
                    className="w-full py-2 bg-txt-primary text-bg-base font-semibold text-xs rounded-lg hover:bg-txt-primary/95 transition-all cursor-pointer shadow-sm disabled:opacity-50"
                  >
                    {loadingPairing ? "Searching..." : "Send Pairing Invite"}
                  </button>
                </form>
              </div>
            )}

            {/* Pending connections widget list */}
            {!activePartnership && (pendingIncoming.length > 0 || pendingOutgoing.length > 0) && (
              <div className="bg-card border border-border-line rounded-xl p-5 shadow-premium space-y-4">
                <span className="block text-[10px] font-bold text-txt-secondary uppercase tracking-wider font-mono">Pending Pairing Requests</span>
                
                {/* Incoming list */}
                {pendingIncoming.length > 0 && (
                  <div className="space-y-3">
                    <span className="block text-[8px] font-bold text-txt-secondary uppercase tracking-wider font-mono">Received</span>
                    {pendingIncoming.map((req) => (
                      <div key={req.id} className="flex items-center justify-between bg-bg-base border border-border-line p-2.5 rounded-lg text-xs">
                        <span className="font-semibold truncate pr-2">{req.sender_name || "Explorer"}</span>
                        <div className="flex gap-1.5 shrink-0">
                          <button
                            onClick={() => handleAcceptInvite(req.id)}
                            className="px-2.5 py-1 bg-txt-primary text-bg-base font-bold rounded hover:opacity-90 text-[10px] cursor-pointer border-none"
                          >
                            Accept
                          </button>
                          <button
                            onClick={() => handleRejectInvite(req.id)}
                            className="px-2.5 py-1 bg-missed text-white font-bold rounded hover:opacity-90 text-[10px] cursor-pointer border-none"
                          >
                            Reject
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Outgoing list */}
                {pendingOutgoing.length > 0 && (
                  <div className="space-y-3 pt-2 border-t border-border-line/45">
                    <span className="block text-[8px] font-bold text-txt-secondary uppercase tracking-wider font-mono">Sent Requests</span>
                    {pendingOutgoing.map((req) => (
                      <div key={req.id} className="flex items-center justify-between bg-bg-base border border-border-line p-2.5 rounded-lg text-xs">
                        <span className="text-txt-secondary truncate pr-2">Waiting for {req.receiver_name || "Explorer"}</span>
                        <button
                          onClick={() => handleRejectInvite(req.id)}
                          className="p-1 hover:bg-missed/10 rounded transition-all text-txt-secondary hover:text-missed cursor-pointer border border-border-line hover:border-missed/20 text-[9px] font-semibold"
                        >
                          Cancel
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="md:col-span-8 space-y-6">
            <AnimatePresence mode="wait">
              {activePartnership && partnerProfile ? (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="grid grid-cols-1 md:grid-cols-12 gap-6"
                >
                  {/* Paired Partner Dashboard Card */}
                  <div className="md:col-span-7 bg-card border border-border-line rounded-xl p-6 shadow-premium space-y-5">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-bg-base border border-border-line text-txt-primary flex items-center justify-center font-heading font-bold text-base">
                        {partnerProfile.name.substring(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="block text-sm font-bold text-txt-primary font-heading">{partnerProfile.name}</span>
                          <span className="w-2 h-2 rounded-full bg-focus animate-pulse" title="Online" />
                        </div>
                        <span className="block text-[10px] text-txt-secondary font-mono">Partner Active Goal</span>
                      </div>
                    </div>

                    <div className="bg-bg-base border border-border-line rounded-lg p-4 space-y-3">
                      {partnerGoal ? (
                        <>
                          <div className="flex justify-between items-center text-[10px]">
                            <span className="font-semibold text-txt-secondary font-mono uppercase tracking-wider">Active Goal Path</span>
                            <span className="font-mono text-focus font-bold text-[9px] uppercase px-1.5 py-0.5 rounded bg-focus/10 border border-focus/20">Active</span>
                          </div>
                          <h4 className="font-heading text-xs font-bold text-txt-primary">{partnerGoal.title}</h4>
                          <p className="text-[10px] text-txt-secondary leading-relaxed font-sans">"{partnerGoal.description}"</p>
                        </>
                      ) : (
                        <div className="text-center py-2 text-[10px] text-txt-secondary font-sans">
                          Partner has no active focus path currently.
                        </div>
                      )}
                      
                      {/* Partner Stats */}
                      <div className="grid grid-cols-2 gap-3 pt-3 border-t border-border-line/60">
                        <div>
                          <span className="block text-[8px] text-txt-secondary uppercase tracking-wider font-mono">Streak</span>
                          <span className="text-sm font-mono font-bold text-txt-primary flex items-center gap-1">
                            <Flame className="w-3.5 h-3.5 text-focus" /> {partnerStreak} days
                          </span>
                        </div>
                        <div>
                          <span className="block text-[8px] text-txt-secondary uppercase tracking-wider font-mono">Consistency</span>
                          <span className="text-sm font-mono font-bold text-txt-primary">{partnerConsistency}%</span>
                        </div>
                      </div>
                    </div>

                    {/* Nudge buttons block */}
                    <div className="flex items-center gap-3 pt-2">
                      <button
                        onClick={handleSendNudge}
                        className="flex-1 py-2.5 bg-txt-primary text-bg-base font-semibold text-xs rounded-lg hover:bg-txt-primary/95 transition-all cursor-pointer shadow-sm flex items-center justify-center gap-1.5 border-none"
                      >
                        <Bell className="w-3.5 h-3.5" />
                        Send Realtime Nudge
                      </button>
                      <button
                        onClick={handleDisconnect}
                        className="px-4 py-2.5 border border-border-line hover:bg-missed/10 text-txt-secondary hover:text-missed font-semibold text-xs rounded-lg transition-all cursor-pointer"
                      >
                        Disconnect
                      </button>
                    </div>
                  </div>

                  {/* Partner Chat Feed widget */}
                  <div className="md:col-span-5 bg-card border border-border-line rounded-xl p-5 shadow-premium flex flex-col h-[320px]">
                    <div className="pb-3 border-b border-border-line flex justify-between items-center">
                      <span className="block text-xs font-bold text-txt-primary uppercase tracking-wider font-heading">Partner Board</span>
                      <span className="text-[8px] bg-bg-base border border-border-line text-txt-secondary px-2 py-0.5 rounded font-mono font-bold uppercase">Realtime WS</span>
                    </div>

                    {/* Chat messages */}
                    <div className="flex-1 overflow-y-auto py-4 space-y-3 pr-1 text-[10px]">
                      {chatMessages.length === 0 ? (
                        <div className="h-full flex items-center justify-center text-txt-secondary text-center px-4 font-sans">
                          No messages yet. Send a message to start the conversation!
                        </div>
                      ) : (
                        chatMessages.map((msg, i) => {
                          const isMe = msg.sender === "me";
                          return (
                            <div key={i} className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}>
                              <div className={`max-w-[85%] p-2.5 rounded-lg leading-relaxed ${
                                isMe ? "bg-txt-primary text-bg-base rounded-br-none font-medium" : "bg-bg-base border border-border-line text-txt-primary rounded-bl-none font-medium"
                              }`}>
                                {msg.text}
                              </div>
                              <span className="text-[8px] text-txt-secondary mt-1 px-1 font-mono">{msg.timeStr}</span>
                            </div>
                          );
                        })
                      )}
                    </div>

                    {/* Input message form */}
                    <form onSubmit={handleSendMessage} className="flex gap-2 pt-3 border-t border-border-line">
                      <input
                        type="text"
                        value={chatInput}
                        onChange={(e) => setChatInput(e.target.value)}
                        placeholder="Write a message..."
                        className="flex-1 px-2.5 py-1.5 bg-bg-base border border-border-line rounded-lg text-txt-primary focus:outline-none focus:border-txt-primary text-xs font-sans"
                      />
                      <button 
                        type="submit" 
                        className="p-2 bg-txt-primary text-bg-base hover:opacity-90 rounded-lg cursor-pointer transition-all border-none"
                      >
                        <Send className="w-3.5 h-3.5" />
                      </button>
                    </form>
                  </div>
                </motion.div>
              ) : (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="bg-card border border-border-line rounded-xl p-8 shadow-premium text-center space-y-4 max-w-md mx-auto"
                >
                  <div className="w-12 h-12 bg-bg-base border border-border-line text-txt-primary rounded-full flex items-center justify-center mx-auto">
                    <Users className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-heading font-bold text-txt-primary">No Active Partner Paired</h3>
                    <p className="text-xs text-txt-secondary leading-relaxed font-sans">
                      You are tracking your goal solo. Pair with a partner using their invite code to share daily progress logs and send pings.
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

        </section>

      </main>
    </div>
  );
}

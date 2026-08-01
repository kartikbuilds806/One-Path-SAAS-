export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          name: string
          avatar_url: string | null
          timezone: string
          stripe_customer_id: string | null
          subscription_tier: "free" | "pro" | "team"
          subscription_status: string
          notifications_enabled: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          name: string
          avatar_url?: string | null
          timezone?: string
          stripe_customer_id?: string | null
          subscription_tier?: "free" | "pro" | "team"
          subscription_status?: string
          notifications_enabled?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          avatar_url?: string | null
          timezone?: string
          stripe_customer_id?: string | null
          subscription_tier?: "free" | "pro" | "team"
          subscription_status?: string
          notifications_enabled?: boolean
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      notification_logs: {
        Row: {
          id: string
          user_id: string
          notification_type: "morning" | "midday" | "evening"
          sent_date: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          notification_type: "morning" | "midday" | "evening"
          sent_date?: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          notification_type?: "morning" | "midday" | "evening"
          sent_date?: string
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "notification_logs_user_id_fkey"
            columns: ["user_id"]
            referencedRelation: "profiles"
            referencedSource: "public"
          }
        ]
      }
      goals: {
        Row: {
          id: string
          user_id: string
          title: string
          description: string | null
          target_date: string
          duration_days: number
          pillars: string[]
          status: "active" | "completed" | "abandoned"
          abandonment_reason: string | null
          lesson_learned: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          title: string
          description?: string | null
          target_date: string
          duration_days?: number
          pillars: string[]
          status?: "active" | "completed" | "abandoned"
          abandonment_reason?: string | null
          lesson_learned?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          title?: string
          description?: string | null
          target_date?: string
          duration_days?: number
          pillars?: string[]
          status?: "active" | "completed" | "abandoned"
          abandonment_reason?: string | null
          lesson_learned?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "goals_user_id_fkey"
            columns: ["user_id"]
            referencedRelation: "profiles"
            referencedSource: "public"
          }
        ]
      }
      daily_logs: {
        Row: {
          id: string
          goal_id: string
          user_id: string
          date: string
          status: "focus" | "distraction" | "missed"
          action_text: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          goal_id: string
          user_id: string
          date?: string
          status: "focus" | "distraction" | "missed"
          action_text?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          goal_id?: string
          user_id?: string
          date?: string
          status?: "focus" | "distraction" | "missed"
          action_text?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "daily_logs_goal_id_fkey"
            columns: ["goal_id"]
            referencedRelation: "goals"
            referencedSource: "public"
          },
          {
            foreignKeyName: "daily_logs_user_id_fkey"
            columns: ["user_id"]
            referencedRelation: "profiles"
            referencedSource: "public"
          }
        ]
      }
      partnerships: {
        Row: {
          id: string
          sender_id: string
          receiver_id: string
          status: "pending" | "active" | "rejected"
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          sender_id: string
          receiver_id: string
          status?: "pending" | "active" | "rejected"
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          sender_id?: string
          receiver_id?: string
          status?: "pending" | "active" | "rejected"
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "partnerships_receiver_id_fkey"
            columns: ["receiver_id"]
            referencedRelation: "profiles"
            referencedSource: "public"
          },
          {
            foreignKeyName: "partnerships_sender_id_fkey"
            columns: ["sender_id"]
            referencedRelation: "profiles"
            referencedSource: "public"
          }
        ]
      }
      partner_nudge_logs: {
        Row: {
          id: string
          partnership_id: string
          sender_id: string
          nudge_type: "nudge" | "streak_alert"
          created_at: string
        }
        Insert: {
          id?: string
          partnership_id: string
          sender_id: string
          nudge_type?: "nudge" | "streak_alert"
          created_at?: string
        }
        Update: {
          id?: string
          partnership_id?: string
          sender_id?: string
          nudge_type?: "nudge" | "streak_alert"
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "partner_nudge_logs_partnership_id_fkey"
            columns: ["partnership_id"]
            referencedRelation: "partnerships"
            referencedSource: "public"
          },
          {
            foreignKeyName: "partner_nudge_logs_sender_id_fkey"
            columns: ["sender_id"]
            referencedRelation: "profiles"
            referencedSource: "public"
          }
        ]
      }
      partner_messages: {
        Row: {
          id: string
          partnership_id: string
          sender_id: string
          content: string
          created_at: string
        }
        Insert: {
          id?: string
          partnership_id: string
          sender_id: string
          content: string
          created_at?: string
        }
        Update: {
          id?: string
          partnership_id?: string
          sender_id?: string
          content?: string
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "partner_messages_partnership_id_fkey"
            columns: ["partnership_id"]
            referencedRelation: "partnerships"
            referencedSource: "public"
          },
          {
            foreignKeyName: "partner_messages_sender_id_fkey"
            columns: ["sender_id"]
            referencedRelation: "profiles"
            referencedSource: "public"
          }
        ]
      }
      goal_pillars: {
        Row: {
          id: string
          goal_id: string
          title: string
          position: number
          created_at: string
        }
        Insert: {
          id?: string
          goal_id: string
          title: string
          position: number
          created_at?: string
        }
        Update: {
          id?: string
          goal_id?: string
          title?: string
          position?: number
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "goal_pillars_goal_id_fkey"
            columns: ["goal_id"]
            referencedRelation: "goals"
            referencedSource: "public"
          }
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}

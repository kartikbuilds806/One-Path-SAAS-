/**
 * Offline Sync Processor for One Path SaaS
 * Processes queued IndexedDB operations asynchronously when online.
 */

import { SupabaseClient } from "@supabase/supabase-js";
import { getPendingSyncActions, removeSyncAction } from "./db";
import { toast } from "sonner";

let isSyncing = false;

export async function processSyncQueue(supabase: SupabaseClient): Promise<number> {
  if (typeof window === "undefined" || !navigator.onLine || isSyncing) {
    return 0;
  }

  isSyncing = true;
  let syncedCount = 0;

  try {
    const pendingActions = await getPendingSyncActions();
    if (pendingActions.length === 0) {
      isSyncing = false;
      return 0;
    }

    for (const action of pendingActions) {
      if (!action.id) continue;

      try {
        if (action.type === "UPSERT_DAILY_LOG") {
          const { goal_id, user_id, date, status, action_text } = action.payload;

          // Check if log already exists in Supabase
          const { data: existingLog, error: checkError } = await (supabase as any)
            .from("daily_logs")
            .select("id")
            .eq("goal_id", goal_id)
            .eq("date", date)
            .maybeSingle();

          if (checkError) throw checkError;

          let saveError = null;
          if (existingLog) {
            const { error } = await (supabase as any)
              .from("daily_logs")
              .update({ status, action_text })
              .eq("id", existingLog.id);
            saveError = error;
          } else {
            const { error } = await (supabase as any)
              .from("daily_logs")
              .insert({
                goal_id,
                user_id,
                date,
                status,
                action_text,
              });
            saveError = error;
          }

          if (saveError) throw saveError;

          await removeSyncAction(action.id);
          syncedCount++;
        }
      } catch (actionErr: any) {
        console.error("Failed to sync offline action:", action.id, actionErr.message);
        // Break on network error to preserve order
        break;
      }
    }

    if (syncedCount > 0) {
      toast.success(`⚡ Offline Sync Complete: ${syncedCount} log entry synced to cloud!`);
    }
  } catch (err: any) {
    console.error("Error processing offline sync queue:", err.message);
  } finally {
    isSyncing = false;
  }

  return syncedCount;
}

/**
 * Initializes automatic background sync listener for online status changes.
 */
export function initOfflineSync(supabase: SupabaseClient): () => void {
  if (typeof window === "undefined") return () => {};

  const handleOnline = () => {
    console.log("Device reconnected online. Triggering background sync...");
    processSyncQueue(supabase);
  };

  window.addEventListener("online", handleOnline);

  // Trigger immediate check if online
  if (navigator.onLine) {
    processSyncQueue(supabase);
  }

  return () => {
    window.removeEventListener("online", handleOnline);
  };
}

/**
 * Lightweight IndexedDB Manager for One Path SaaS (Sub-50ms Latency & Offline Engine)
 * Handles client-side caching for goals, daily logs, and offline sync queue.
 */

const DB_NAME = "one_path_offline_db";
const DB_VERSION = 1;

export interface OfflineSyncAction {
  id?: number;
  type: "UPSERT_DAILY_LOG" | "UPDATE_GOAL";
  payload: any;
  createdAt: number;
}

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !window.indexedDB) {
      reject(new Error("IndexedDB is not supported in this environment."));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => {
      console.error("IndexedDB open error:", request.error);
      reject(request.error);
    };

    request.onsuccess = () => {
      resolve(request.result);
    };

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;

      if (!db.objectStoreNames.contains("goals_cache")) {
        db.createObjectStore("goals_cache", { keyPath: "key" });
      }

      if (!db.objectStoreNames.contains("logs_cache")) {
        db.createObjectStore("logs_cache", { keyPath: "dateStr" });
      }

      if (!db.objectStoreNames.contains("sync_queue")) {
        db.createObjectStore("sync_queue", { keyPath: "id", autoIncrement: true });
      }
    };
  });
}

/** Save active goal to IndexedDB cache */
export async function cacheActiveGoal(goal: any): Promise<void> {
  try {
    const db = await openDB();
    const tx = db.transaction("goals_cache", "readwrite");
    const store = tx.objectStore("goals_cache");
    store.put({ key: "active_goal", data: goal, updatedAt: Date.now() });
  } catch (err) {
    console.warn("Failed to cache goal to IndexedDB:", err);
  }
}

/** Retrieve cached active goal */
export async function getCachedActiveGoal(): Promise<any | null> {
  try {
    const db = await openDB();
    return new Promise((resolve) => {
      const tx = db.transaction("goals_cache", "readonly");
      const store = tx.objectStore("goals_cache");
      const req = store.get("active_goal");
      req.onsuccess = () => {
        resolve(req.result ? req.result.data : null);
      };
      req.onerror = () => resolve(null);
    });
  } catch (err) {
    return null;
  }
}

/** Save list of daily logs to IndexedDB cache */
export async function cacheLogsList(logs: any[]): Promise<void> {
  try {
    const db = await openDB();
    const tx = db.transaction("logs_cache", "readwrite");
    const store = tx.objectStore("logs_cache");
    store.clear();
    logs.forEach((log) => {
      store.put(log);
    });
  } catch (err) {
    console.warn("Failed to cache logs to IndexedDB:", err);
  }
}

/** Retrieve cached logs list */
export async function getCachedLogsList(): Promise<any[]> {
  try {
    const db = await openDB();
    return new Promise((resolve) => {
      const tx = db.transaction("logs_cache", "readonly");
      const store = tx.objectStore("logs_cache");
      const req = store.getAll();
      req.onsuccess = () => {
        resolve(req.result || []);
      };
      req.onerror = () => resolve([]);
    });
  } catch (err) {
    return [];
  }
}

/** Enqueue action to offline sync queue */
export async function enqueueSyncAction(type: "UPSERT_DAILY_LOG" | "UPDATE_GOAL", payload: any): Promise<void> {
  try {
    const db = await openDB();
    const tx = db.transaction("sync_queue", "readwrite");
    const store = tx.objectStore("sync_queue");
    store.add({
      type,
      payload,
      createdAt: Date.now(),
    });
  } catch (err) {
    console.warn("Failed to enqueue offline action:", err);
  }
}

/** Get all pending sync actions */
export async function getPendingSyncActions(): Promise<OfflineSyncAction[]> {
  try {
    const db = await openDB();
    return new Promise((resolve) => {
      const tx = db.transaction("sync_queue", "readonly");
      const store = tx.objectStore("sync_queue");
      const req = store.getAll();
      req.onsuccess = () => {
        resolve(req.result || []);
      };
      req.onerror = () => resolve([]);
    });
  } catch (err) {
    return [];
  }
}

/** Dequeue action after successful sync */
export async function removeSyncAction(id: number): Promise<void> {
  try {
    const db = await openDB();
    const tx = db.transaction("sync_queue", "readwrite");
    const store = tx.objectStore("sync_queue");
    store.delete(id);
  } catch (err) {
    console.warn("Failed to remove sync action from IndexedDB:", err);
  }
}

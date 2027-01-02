'use client';

import { useEffect, useRef } from 'react';
import { getSupabase } from '@/lib/supabase';

interface UseRealtimeSyncOptions {
  /** Channel topic for instant cross-tab BroadcastChannel sync */
  topic?: string;
  /** Polling interval in ms while tab is visible (default: 4000ms) */
  intervalMs?: number;
  /** Optional Supabase table names to subscribe via postgres_changes */
  tables?: string[];
  /** Disable syncing when false */
  enabled?: boolean;
}

const BC_NAME = 'isfest-realtime-sync';

/**
 * Broadcast a change event to other open tabs on the same origin
 * so they re-sync immediately without waiting for the next poll tick.
 */
export function broadcastRealtimeUpdate(topic: string) {
  if (typeof window === 'undefined' || typeof BroadcastChannel === 'undefined') return;
  try {
    const ch = new BroadcastChannel(BC_NAME);
    ch.postMessage({ topic, ts: Date.now() });
    ch.close();
  } catch {
    // Ignore environments where BroadcastChannel is restricted
  }
}

/**
 * Keeps client state silently synchronized in real time via:
 * 1. Cross-tab BroadcastChannel events (instant)
 * 2. Supabase Realtime postgres_changes (instant when RLS/publication allows)
 * 3. Tab visibility & window focus revalidation (instant on switch-back)
 * 4. Lightweight background polling while tab is visible (default 4s)
 */
export function useRealtimeSync(
  onSync: () => void | Promise<void>,
  {
    topic = 'global',
    intervalMs = 4000,
    tables = [],
    enabled = true,
  }: UseRealtimeSyncOptions = {}
) {
  const onSyncRef = useRef(onSync);
  onSyncRef.current = onSync;

  const tablesKey = tables.join(',');

  useEffect(() => {
    if (!enabled) return;

    let timer: ReturnType<typeof setInterval> | null = null;
    let debounceTimer: ReturnType<typeof setTimeout> | null = null;
    let syncing = false;

    const triggerSync = () => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      if (syncing) return;
      syncing = true;
      Promise.resolve(onSyncRef.current()).finally(() => {
        syncing = false;
      });
    };

    const triggerDebounced = () => {
      if (debounceTimer) clearTimeout(debounceTimer);
      debounceTimer = setTimeout(triggerSync, 120);
    };

    const startPolling = () => {
      if (timer) clearInterval(timer);
      if (intervalMs > 0) {
        timer = setInterval(triggerSync, intervalMs);
      }
    };

    const stopPolling = () => {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
    };

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        triggerSync();
        startPolling();
      } else {
        stopPolling();
      }
    };

    const handleFocus = () => {
      triggerSync();
    };

    if (typeof document === 'undefined' || document.visibilityState === 'visible') {
      startPolling();
    }

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('focus', handleFocus);

    // 1. Cross-tab BroadcastChannel
    let bc: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== 'undefined') {
      try {
        bc = new BroadcastChannel(BC_NAME);
        bc.onmessage = (event) => {
          const msgTopic = event?.data?.topic;
          if (!msgTopic || msgTopic === topic || msgTopic === 'global') {
            triggerDebounced();
          }
        };
      } catch {
        bc = null;
      }
    }

    // 2. Supabase Realtime (best-effort; works automatically when publication & RLS allow)
    const supabase = getSupabase();
    const tableList = tablesKey ? tablesKey.split(',') : [];
    const sbChannel =
      supabase && tableList.length > 0
        ? tableList
            .reduce(
              (ch, tbl) =>
                ch.on(
                  'postgres_changes',
                  { event: '*', schema: 'public', table: tbl },
                  () => triggerDebounced()
                ),
              supabase.channel(`rt-${topic}-${Math.random().toString(36).slice(2, 8)}`)
            )
            .subscribe()
        : null;

    return () => {
      stopPolling();
      if (debounceTimer) clearTimeout(debounceTimer);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('focus', handleFocus);
      if (bc) {
        try {
          bc.close();
        } catch {}
      }
      if (sbChannel && supabase) {
        supabase.removeChannel(sbChannel).catch(() => {});
      }
    };
  }, [topic, intervalMs, tablesKey, enabled]);
}

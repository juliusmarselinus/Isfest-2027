import type { SupabaseClient } from '@supabase/supabase-js';

export type AkaCompKey = 'uiux' | 'datcom';

export interface AkaResourceConfig {
  unlock_at: string | null;
  guidebook_url: string | null;
  rubrik_pdf_url: string | null;
  soal_pdf_url: string | null;
  dataset_url: string | null;
}

export interface AkaResourcesBundle {
  uiux: AkaResourceConfig;
  datcom: AkaResourceConfig;
}

export const EMPTY_AKA_RESOURCE: AkaResourceConfig = {
  unlock_at: null,
  guidebook_url: null,
  rubrik_pdf_url: null,
  soal_pdf_url: null,
  dataset_url: null,
};

export function normalizeResourceConfig(raw: unknown): AkaResourceConfig {
  const obj = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const strOrNull = (v: unknown) => {
    const s = typeof v === 'string' ? v.trim() : '';
    return s || null;
  };
  return {
    unlock_at: strOrNull(obj.unlock_at),
    guidebook_url: strOrNull(obj.guidebook_url),
    rubrik_pdf_url: strOrNull(obj.rubrik_pdf_url),
    soal_pdf_url: strOrNull(obj.soal_pdf_url),
    dataset_url: strOrNull(obj.dataset_url),
  };
}

export function isResourceUnlocked(unlockAt: string | null, now = new Date()): boolean {
  if (!unlockAt) return false;
  const ts = Date.parse(unlockAt);
  if (Number.isNaN(ts)) return false;
  return now.getTime() >= ts;
}

export async function fetchAkaResources(admin: SupabaseClient): Promise<AkaResourcesBundle> {
  const { data } = await admin
    .from('site_settings')
    .select('key, value')
    .in('key', ['aka_resources_uiux', 'aka_resources_datcom']);

  const map = new Map<string, unknown>();
  (data || []).forEach((row) => map.set(row.key, row.value));

  return {
    uiux: normalizeResourceConfig(map.get('aka_resources_uiux')),
    datcom: normalizeResourceConfig(map.get('aka_resources_datcom')),
  };
}

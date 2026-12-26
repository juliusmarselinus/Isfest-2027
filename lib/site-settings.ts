import { getSupabaseAdmin } from '@/lib/supabase';

export interface OprecStatusResult {
  enabled: boolean;
  tableMissing?: boolean;
}

/**
 * Mengambil status apakah Oprec Panitia sedang dibuka (ON) atau ditutup (OFF).
 * Jika tabel site_settings belum dibuat di Supabase, fallback ke true agar halaman tetap bisa diuji.
 */
export async function getOprecStatus(): Promise<OprecStatusResult> {
  const admin = getSupabaseAdmin();
  if (!admin) {
    return { enabled: true };
  }

  const { data, error } = await admin
    .from('site_settings')
    .select('value')
    .eq('key', 'oprec_open')
    .maybeSingle();

  if (error) {
    // Table might not exist yet before migration 002 is applied
    const isMissingTable =
      error.message.includes('site_settings') || error.code === '42P01' || error.code === 'PGRST205';
    return { enabled: true, tableMissing: isMissingTable };
  }

  if (!data) {
    return { enabled: true };
  }

  const val = data.value as { enabled?: boolean } | null;
  return { enabled: Boolean(val?.enabled) };
}

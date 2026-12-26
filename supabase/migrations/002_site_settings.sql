-- Migration: Tabel site_settings untuk toggle fitur dinamis (termasuk Open Recruitment Panitia)
-- Jalankan SQL ini di Supabase Dashboard -> SQL Editor

CREATE TABLE IF NOT EXISTS public.site_settings (
  key text PRIMARY KEY,
  value jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Default: Oprec Panitia aktif (BPH bisa ubah ON/OFF dari Dashboard Admin)
INSERT INTO public.site_settings (key, value)
VALUES ('oprec_open', '{"enabled": true}'::jsonb)
ON CONFLICT (key) DO NOTHING;

-- Aktifkan RLS & berikan akses ke service_role + public read untuk status oprec
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read site_settings" ON public.site_settings;
CREATE POLICY "Allow public read site_settings"
  ON public.site_settings
  FOR SELECT
  TO anon, authenticated
  USING (key = 'oprec_open');

GRANT ALL ON public.site_settings TO service_role;
GRANT SELECT ON public.site_settings TO anon, authenticated;

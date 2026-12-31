-- Migration: Tambah kolom no_whatsapp pada panitia, link_drive & link_figma pada teams_akademik,
-- serta lo_panitia_id untuk plotting LO pendamping pada teams_akademik dan teams_nonakademik.
-- Jalankan SQL ini di Supabase Dashboard -> SQL Editor

-- 1. Kolom No. WhatsApp pada tabel panitia (wajib terisi sebelum bisa di-plot sebagai LO)
ALTER TABLE public.panitia
  ADD COLUMN IF NOT EXISTS no_whatsapp text;

-- 2. Kolom pengumpulan karya pada teams_akademik
ALTER TABLE public.teams_akademik
  ADD COLUMN IF NOT EXISTS link_drive text,
  ADD COLUMN IF NOT EXISTS link_figma text;

-- 3. Kolom plotting LO pendamping pada kedua tabel tim
ALTER TABLE public.teams_akademik
  ADD COLUMN IF NOT EXISTS lo_panitia_id uuid REFERENCES public.panitia(id) ON DELETE SET NULL;

ALTER TABLE public.teams_nonakademik
  ADD COLUMN IF NOT EXISTS lo_panitia_id uuid REFERENCES public.panitia(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_teams_akademik_lo_panitia_id ON public.teams_akademik(lo_panitia_id);
CREATE INDEX IF NOT EXISTS idx_teams_nonakademik_lo_panitia_id ON public.teams_nonakademik(lo_panitia_id);

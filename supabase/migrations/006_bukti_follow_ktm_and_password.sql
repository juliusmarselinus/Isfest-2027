-- Migration: Tambah kolom bukti_follow_url & team_password_plain pada teams_akademik dan teams_nonakademik,
-- serta kolom ktm_url pada team_members_akademik.
-- Jalankan SQL ini di Supabase Dashboard -> SQL Editor

ALTER TABLE public.teams_akademik
  ADD COLUMN IF NOT EXISTS bukti_follow_url text,
  ADD COLUMN IF NOT EXISTS team_password_plain text;

ALTER TABLE public.teams_nonakademik
  ADD COLUMN IF NOT EXISTS bukti_follow_url text,
  ADD COLUMN IF NOT EXISTS team_password_plain text;

ALTER TABLE public.team_members_akademik
  ADD COLUMN IF NOT EXISTS ktm_url text;

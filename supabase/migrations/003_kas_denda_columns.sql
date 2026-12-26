-- Migration: Tambah kolom nominal_kas & nominal_denda pada kas_payments
-- Agar BPH bisa input nominal transfer aktual & denda (termasuk keringanan denda) saat verifikasi.
-- Jalankan SQL ini di Supabase Dashboard -> SQL Editor

ALTER TABLE public.kas_payments
  ADD COLUMN IF NOT EXISTS nominal_kas integer NOT NULL DEFAULT 25000,
  ADD COLUMN IF NOT EXISTS nominal_denda integer NOT NULL DEFAULT 0;

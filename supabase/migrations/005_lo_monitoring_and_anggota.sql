-- Migration: Tambah role 'lo_anggota', kolom is_data_correct, tabel lo_edit_requests,
-- dan buat akun default 'lo_anggota' dengan password 'loxregis1jan2027'.
-- Jalankan SQL ini di Supabase Dashboard -> SQL Editor

-- 1. Izinkan role 'lo_anggota' pada tabel accounts
ALTER TABLE public.accounts DROP CONSTRAINT IF EXISTS accounts_role_check;
ALTER TABLE public.accounts ADD CONSTRAINT accounts_role_check
  CHECK (role = ANY (ARRAY[
    'peserta', 'bph', 'lo', 'lo_anggota', 'akademik', 'nonakademik', 'sponsorfunding', 'funding_anggota'
  ]));

-- 2. Tambah kolom is_data_correct pada teams_akademik & teams_nonakademik (untuk Pemantauan LO)
ALTER TABLE public.teams_akademik
  ADD COLUMN IF NOT EXISTS is_data_correct boolean NOT NULL DEFAULT false;

ALTER TABLE public.teams_nonakademik
  ADD COLUMN IF NOT EXISTS is_data_correct boolean NOT NULL DEFAULT false;

-- 3. Tabel permintaan edit data tim dari Anggota LO -> disetujui oleh Koor LO / BPH
CREATE TABLE IF NOT EXISTS public.lo_edit_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id uuid NOT NULL,
  category text NOT NULL CHECK (category IN ('akademik', 'nonakademik')),
  team_name text NOT NULL,
  jenis_lomba text NOT NULL,
  requested_by text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  reviewed_by text,
  reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_lo_edit_requests_status ON public.lo_edit_requests(status);
ALTER TABLE public.lo_edit_requests ENABLE ROW LEVEL SECURITY;
GRANT ALL ON public.lo_edit_requests TO service_role;

-- 4. Buat akun lo_anggota (username: lo_anggota, password: loxregis1jan2027)
INSERT INTO public.accounts (username, password_hash, role)
VALUES ('lo_anggota', 'pending', 'lo_anggota')
ON CONFLICT (username) DO UPDATE SET role = 'lo_anggota';

SELECT public.set_account_password('lo_anggota', 'loxregis1jan2027');

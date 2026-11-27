-- Migration: Tambah role 'funding_anggota' dan tabel plotting divisi untuk anggota Sponsor & Funding
-- Jalankan SQL ini di Supabase Dashboard -> SQL Editor

-- 1. Izinkan role 'funding_anggota' pada tabel accounts
ALTER TABLE public.accounts DROP CONSTRAINT IF EXISTS accounts_role_check;
ALTER TABLE public.accounts ADD CONSTRAINT accounts_role_check
  CHECK (role = ANY (ARRAY[
    'peserta', 'bph', 'lo', 'akademik', 'nonakademik', 'sponsorfunding', 'funding_anggota'
  ]));

-- 2. Tabel plotting divisi untuk anggota Fundraisers (PJ Denda)
CREATE TABLE IF NOT EXISTS public.funding_assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id uuid NOT NULL REFERENCES public.accounts(id) ON DELETE CASCADE,
  divisi text NOT NULL REFERENCES public.divisions(name) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (account_id, divisi)
);

CREATE INDEX IF NOT EXISTS idx_funding_assignments_account_id ON public.funding_assignments(account_id);
CREATE INDEX IF NOT EXISTS idx_funding_assignments_divisi ON public.funding_assignments(divisi);

-- 3. Aktifkan RLS & berikan akses penuh ke service_role
ALTER TABLE public.funding_assignments ENABLE ROW LEVEL SECURITY;
GRANT ALL ON public.funding_assignments TO service_role;

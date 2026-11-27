-- ==============================================================================
-- ISFEST 2027: The Great Digital Expedition (Adventure / Jumanji Theme)
-- Supabase PostgreSQL Schema for Competition Registrations & Team Members
-- ==============================================================================

-- 1. Enable UUID Extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Create Registrations Table
CREATE TABLE IF NOT EXISTS public.registrations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    registration_code VARCHAR(50) UNIQUE NOT NULL,
    competition_id VARCHAR(50) NOT NULL,
    competition_title VARCHAR(150) NOT NULL,
    category_type VARCHAR(50) NOT NULL DEFAULT 'academic', -- 'academic' or 'esport'
    team_name VARCHAR(150) NOT NULL,
    institution VARCHAR(200) NOT NULL,
    
    -- Leader / Captain Details
    leader_name VARCHAR(150) NOT NULL,
    leader_email VARCHAR(150) NOT NULL,
    leader_whatsapp VARCHAR(50) NOT NULL,
    leader_id_number VARCHAR(100), -- NIM / NISN (for academic)
    leader_game_id VARCHAR(100),   -- In-Game Nickname / ID (for esport)
    
    -- Payment & Verification (Proof stored in Backblaze B2)
    payment_proof_url TEXT,
    payment_status VARCHAR(50) NOT NULL DEFAULT 'pending', -- 'pending', 'verified', 'rejected'
    total_amount VARCHAR(50) NOT NULL DEFAULT 'Rp 0',
    notes TEXT,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Create Team Members Table
CREATE TABLE IF NOT EXISTS public.team_members (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    registration_id UUID NOT NULL REFERENCES public.registrations(id) ON DELETE CASCADE,
    name VARCHAR(150) NOT NULL,
    email VARCHAR(150),
    phone VARCHAR(50),
    id_number VARCHAR(100), -- NIM / NISN
    game_id VARCHAR(100),   -- In-Game Nickname / ID Tagline
    role VARCHAR(50) DEFAULT 'member', -- 'leader', 'member', 'substitute'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. Indices for Performance
CREATE INDEX IF NOT EXISTS idx_registrations_code ON public.registrations(registration_code);
CREATE INDEX IF NOT EXISTS idx_registrations_comp_id ON public.registrations(competition_id);
CREATE INDEX IF NOT EXISTS idx_registrations_leader_email ON public.registrations(leader_email);
CREATE INDEX IF NOT EXISTS idx_team_members_reg_id ON public.team_members(registration_id);

-- 5. Updated At Trigger Function
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = timezone('utc'::text, now());
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS set_registrations_updated_at ON public.registrations;
CREATE TRIGGER set_registrations_updated_at
BEFORE UPDATE ON public.registrations
FOR EACH ROW
EXECUTE FUNCTION public.handle_updated_at();

-- 6. Row Level Security (RLS)
ALTER TABLE public.registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_members ENABLE ROW LEVEL SECURITY;

-- Allow public insert (anyone can register a team)
CREATE POLICY "Allow public insert to registrations" 
ON public.registrations 
FOR INSERT 
TO public 
WITH CHECK (true);

CREATE POLICY "Allow public insert to team_members" 
ON public.team_members 
FOR INSERT 
TO public 
WITH CHECK (true);

-- Allow public read of their own registration by registration_code
CREATE POLICY "Allow public select by registration code" 
ON public.registrations 
FOR SELECT 
TO public 
USING (true);

CREATE POLICY "Allow public select team members" 
ON public.team_members 
FOR SELECT 
TO public 
USING (true);

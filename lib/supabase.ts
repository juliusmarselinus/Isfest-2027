import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export interface RegistrationRecord {
  id?: string;
  registration_code: string;
  competition_id: string;
  competition_title: string;
  category_type: 'academic' | 'esport';
  team_name: string;
  institution: string;
  leader_name: string;
  leader_email: string;
  leader_whatsapp: string;
  leader_id_number?: string;
  leader_game_id?: string;
  payment_proof_url?: string;
  payment_status?: 'pending' | 'verified' | 'rejected';
  total_amount: string;
  notes?: string;
  created_at?: string;
  updated_at?: string;
}

export interface TeamMemberRecord {
  id?: string;
  registration_id?: string;
  name: string;
  email?: string;
  phone?: string;
  id_number?: string;
  game_id?: string;
  role?: string;
  created_at?: string;
}

// Client-side Supabase instance
export const isSupabaseConfigured = Boolean(
  supabaseUrl && 
  supabaseAnonKey && 
  !supabaseUrl.includes('placeholder')
);

let supabaseInstance: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient | null {
  if (!isSupabaseConfigured) {
    return null;
  }
  if (!supabaseInstance) {
    supabaseInstance = createClient(supabaseUrl, supabaseAnonKey);
  }
  return supabaseInstance;
}

// Server-side / Admin client (uses Service Role Key if available)
export function getSupabaseAdmin(): SupabaseClient | null {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || supabaseAnonKey;
  if (!supabaseUrl || !serviceKey || supabaseUrl.includes('placeholder')) {
    return null;
  }
  return createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false },
  });
}

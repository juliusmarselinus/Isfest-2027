export interface LoTeam {
  id: string;
  category: 'akademik' | 'nonakademik';
  team_name: string;
  jenis_lomba: string;
  jenjang: string | null;
  domisili_tim: string | null;
  bukti_transfer_url: string | null;
  bukti_follow_url?: string | null;
  team_password_plain?: string | null;
  account_id?: string | null;
  payment_status: 'pending' | 'verified' | 'rejected';
  lo_panitia_id: string | null;
  is_data_correct: boolean;
  created_at: string;
}

export interface LoTeamMember {
  id: string;
  team_id: string;
  category: 'akademik' | 'nonakademik';
  nama_lengkap: string;
  no_whatsapp: string | null;
  email: string | null;
  asal_instansi: string | null;
  is_captain: boolean;
  ktm_url?: string | null;
  nickname?: string | null;
  id_game?: string | null;
}

export interface LoMember {
  id: string;
  nim: string;
  nama: string;
  divisi: string;
  jabatan: string;
  no_whatsapp: string | null;
}

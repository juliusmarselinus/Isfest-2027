import type { Metadata } from 'next';
import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import { getSupabaseAdmin } from '@/lib/supabase';
import Navbar from '@/components/layout/Navbar';
import AdminLogoutButton from '@/components/admin/AdminLogoutButton';

export const metadata: Metadata = {
  title: 'Portal Peserta',
};

async function PesertaPortalContent() {
  const session = await getSession();
  if (!session) {
    redirect('/login');
  }

  const admin = getSupabaseAdmin();
  let team: {
    id: string;
    team_name: string;
    jenis_lomba: string;
    jenjang: string | null;
    domisili_tim: string | null;
    payment_status: string;
    link_drive?: string | null;
    link_figma?: string | null;
  } | null = null;

  if (admin) {
    const { data: akTeam } = await admin
      .from('teams_akademik')
      .select('id, team_name, jenis_lomba, jenjang, domisili_tim, payment_status, link_drive, link_figma')
      .eq('account_id', session.id)
      .maybeSingle();

    if (akTeam) {
      team = akTeam;
    } else {
      const { data: nonAkTeam } = await admin
        .from('teams_nonakademik')
        .select('id, team_name, jenis_lomba, jenjang, domisili_tim, payment_status')
        .eq('account_id', session.id)
        .maybeSingle();
      team = nonAkTeam;
    }
  }

  return (
    <main className="flex-1 pt-32 pb-16 px-4 max-w-4xl mx-auto w-full">
      <div className="rounded-3xl border border-[#d49b28]/45 bg-[#0a2317]/80 p-8 shadow-2xl space-y-6">
        <div className="flex items-center justify-between gap-4 border-b border-[#2a6e3f]/50 pb-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#fde047]">
              Portal Peserta ISFEST 2027
            </p>
            <h1 className="text-2xl sm:text-3xl font-black text-[#fff8ea] mt-1" style={{ fontFamily: 'Cinzel, serif' }}>
              Tim {team?.team_name || session.username}
            </h1>
          </div>
          <AdminLogoutButton />
        </div>

        {team ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="rounded-xl bg-[#081c12] border border-[#2a6e3f]/60 p-4 space-y-1">
              <p className="text-[#a0b8a0] uppercase">Cabang Lomba</p>
              <p className="text-sm font-bold text-[#fde047] uppercase">{team.jenis_lomba}</p>
            </div>
            <div className="rounded-xl bg-[#081c12] border border-[#2a6e3f]/60 p-4 space-y-1">
              <p className="text-[#a0b8a0] uppercase">Status Pembayaran</p>
              <p className="text-sm font-bold text-emerald-300 uppercase">{team.payment_status}</p>
            </div>
            <div className="rounded-xl bg-[#081c12] border border-[#2a6e3f]/60 p-4 space-y-1">
              <p className="text-[#a0b8a0] uppercase">Jenjang</p>
              <p className="text-sm font-semibold text-[#f4ede0]">{team.jenjang || '-'}</p>
            </div>
            <div className="rounded-xl bg-[#081c12] border border-[#2a6e3f]/60 p-4 space-y-1">
              <p className="text-[#a0b8a0] uppercase">Domisili</p>
              <p className="text-sm font-semibold text-[#f4ede0]">{team.domisili_tim || '-'}</p>
            </div>
          </div>
        ) : (
          <p className="text-sm text-[#cfdfd2]">
            Data tim kamu sedang disiapkan. Fitur akses soal &amp; pengumpulan karya akan tersedia di portal ini.
          </p>
        )}
      </div>
    </main>
  );
}

export default function PesertaPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#081c12] text-[#f4ede0]">
      <Navbar />
      <Suspense fallback={<div className="flex-1 pt-32 text-center text-sm text-[#a0b8a0]">Memuat portal peserta...</div>}>
        <PesertaPortalContent />
      </Suspense>
    </div>
  );
}

import type { Metadata } from 'next';
import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import { getSupabaseAdmin } from '@/lib/supabase';
import Navbar from '@/app/components/layout/Navbar';
import ExpeditionLoader from '@/app/components/layout/ExpeditionLoader';
import PesertaAkademikView, { type PesertaResourceState } from '@/app/components/peserta/PesertaAkademikView';
import PesertaNonAkademikView from '@/app/components/peserta/PesertaNonAkademikView';
import PesertaRotatingBg from '@/app/components/peserta/PesertaRotatingBg';
import type { PesertaMember, PlottedLo } from '@/app/components/peserta/PesertaCpCard';
import { fetchAkaResources, isResourceUnlocked } from '@/lib/aka-resources';
import { fetchRegistrationSettings, type CpItem } from '@/lib/registration-settings';

export const metadata: Metadata = {
  title: 'Portal Peserta',
};

async function PesertaPortalContent() {
  const session = await getSession();
  if (!session) {
    redirect('/login');
  }

  const admin = getSupabaseAdmin();
  let isAkademik = false;
  let akTeam: {
    id: string;
    team_name: string;
    jenis_lomba: string;
    jenjang: string | null;
    domisili_tim: string | null;
    payment_status: string;
    link_drive: string | null;
    link_figma: string | null;
    lo_panitia_id?: string | null;
  } | null = null;
  let nonAkTeam: {
    id: string;
    team_name: string;
    jenis_lomba: string;
    jenjang: string | null;
    domisili_tim: string | null;
    payment_status: string;
    lo_panitia_id?: string | null;
  } | null = null;
  let members: PesertaMember[] = [];
  let plottedLo: PlottedLo | null = null;
  let fallbackContacts: CpItem[] = [];
  let resourceState: PesertaResourceState | null = null;

  if (admin) {
    const [akRes, regSettings] = await Promise.all([
      admin
        .from('teams_akademik')
        .select('id, team_name, jenis_lomba, jenjang, domisili_tim, payment_status, link_drive, link_figma, lo_panitia_id')
        .eq('account_id', session.id)
        .maybeSingle(),
      fetchRegistrationSettings(admin),
    ]);
    fallbackContacts = regSettings.contacts;
    const akData = akRes.data;

    if (akData) {
      isAkademik = true;
      akTeam = akData;
      const [memRes, loRes, resBundle] = await Promise.all([
        admin
          .from('team_members_akademik')
          .select('id, nama_lengkap, no_whatsapp, email, asal_instansi, is_captain')
          .eq('team_id', akData.id)
          .order('is_captain', { ascending: false }),
        akData.lo_panitia_id
          ? admin
              .from('panitia')
              .select('id, nama, jabatan, no_whatsapp')
              .eq('id', akData.lo_panitia_id)
              .maybeSingle()
          : Promise.resolve({ data: null }),
        fetchAkaResources(admin),
      ]);
      members = (memRes.data || []) as PesertaMember[];
      plottedLo = (loRes.data as PlottedLo | null) ?? null;

      const compKey = akData.jenis_lomba.toLowerCase().includes('ui') ? 'uiux' : 'datcom';
      const cfg = compKey === 'uiux' ? resBundle.uiux : resBundle.datcom;
      const unlocked = isResourceUnlocked(cfg.unlock_at);
      resourceState = {
        compKey,
        unlocked,
        unlockAt: cfg.unlock_at,
        hasGuidebook: Boolean(cfg.guidebook_url),
        hasRubrikPdf: unlocked && Boolean(cfg.rubrik_pdf_url),
        hasSoalPdf: unlocked && Boolean(cfg.soal_pdf_url),
        hasDataset: unlocked && Boolean(cfg.dataset_url),
      };
    } else {
      const { data: nonAkData } = await admin
        .from('teams_nonakademik')
        .select('id, team_name, jenis_lomba, jenjang, domisili_tim, payment_status, lo_panitia_id')
        .eq('account_id', session.id)
        .maybeSingle();

      if (nonAkData) {
        nonAkTeam = nonAkData;
        const [memRes, loRes] = await Promise.all([
          admin
            .from('team_members_nonakademik')
            .select('id, nama_lengkap, no_whatsapp, email, asal_instansi, is_captain, nickname, id_game')
            .eq('team_id', nonAkData.id)
            .order('is_captain', { ascending: false }),
          nonAkData.lo_panitia_id
            ? admin
                .from('panitia')
                .select('id, nama, jabatan, no_whatsapp')
                .eq('id', nonAkData.lo_panitia_id)
                .maybeSingle()
            : Promise.resolve({ data: null }),
        ]);
        members = (memRes.data || []) as PesertaMember[];
        plottedLo = (loRes.data as PlottedLo | null) ?? null;
      }
    }
  }

  const activeTeam = akTeam || nonAkTeam;

  return (
    <>
      <PesertaRotatingBg />

      <main className="relative z-10 flex-1 pt-28 sm:pt-32 pb-16 px-4 sm:px-6 max-w-6xl mx-auto w-full">
      <div className="rounded-3xl border border-[#d49b28]/45 bg-[#0a2317]/80 p-6 sm:p-8 shadow-2xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#2a6e3f]/50 pb-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#fde047]">
              Portal Peserta ISFEST 2027
            </p>
            <h1 className="text-2xl sm:text-3xl font-black text-[#fff8ea] mt-1" style={{ fontFamily: 'Cinzel, serif' }}>
              Tim {activeTeam?.team_name || session.username}
            </h1>
          </div>
          {activeTeam && (
            <span
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold uppercase border ${
                activeTeam.payment_status === 'verified'
                  ? 'bg-emerald-900/50 border-emerald-500/40 text-emerald-300'
                  : activeTeam.payment_status === 'rejected'
                    ? 'bg-red-900/50 border-red-500/40 text-red-300'
                    : 'bg-amber-900/50 border-amber-500/40 text-amber-300'
              }`}
            >
              {activeTeam.jenis_lomba} · {activeTeam.payment_status}
            </span>
          )}
        </div>

        {activeTeam ? (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 text-xs">
              <div className="rounded-xl bg-[#081c12] border border-[#2a6e3f]/60 p-4 space-y-1">
                <p className="text-[#a0b8a0] uppercase">Cabang Lomba</p>
                <p className="text-sm font-bold text-[#fde047] uppercase">{activeTeam.jenis_lomba}</p>
              </div>
              <div className="rounded-xl bg-[#081c12] border border-[#2a6e3f]/60 p-4 space-y-1">
                <p className="text-[#a0b8a0] uppercase">Status Pembayaran</p>
                <p
                  className={`text-sm font-bold uppercase ${
                    activeTeam.payment_status === 'verified'
                      ? 'text-emerald-300'
                      : activeTeam.payment_status === 'rejected'
                        ? 'text-red-300'
                        : 'text-amber-300'
                  }`}
                >
                  {activeTeam.payment_status}
                </p>
              </div>
              <div className="rounded-xl bg-[#081c12] border border-[#2a6e3f]/60 p-4 space-y-1">
                <p className="text-[#a0b8a0] uppercase">Jenjang</p>
                <p className="text-sm font-semibold text-[#f4ede0]">{activeTeam.jenjang || '-'}</p>
              </div>
              <div className="rounded-xl bg-[#081c12] border border-[#2a6e3f]/60 p-4 space-y-1">
                <p className="text-[#a0b8a0] uppercase">Domisili</p>
                <p className="text-sm font-semibold text-[#f4ede0]">{activeTeam.domisili_tim || '-'}</p>
              </div>
            </div>

            {isAkademik && akTeam ? (
              <PesertaAkademikView
                team={akTeam}
                members={members}
                lo={plottedLo}
                fallbackContacts={fallbackContacts}
                resourceState={resourceState}
              />
            ) : (
              nonAkTeam && (
                <PesertaNonAkademikView
                  team={nonAkTeam}
                  members={members}
                  lo={plottedLo}
                  fallbackContacts={fallbackContacts}
                />
              )
            )}
          </>
        ) : (
          <p className="text-sm text-[#cfdfd2]">
            Data tim kamu sedang disiapkan. Fitur akses soal &amp; pengumpulan karya akan tersedia di portal ini.
          </p>
        )}
      </div>
    </main>
    </>
  );
}

export default function PesertaPage() {
  return (
    <div className="relative min-h-screen flex flex-col bg-[#081c12] text-[#f4ede0]">
      <Navbar />
      <Suspense fallback={<ExpeditionLoader />}>
        <PesertaPortalContent />
      </Suspense>
    </div>
  );
}

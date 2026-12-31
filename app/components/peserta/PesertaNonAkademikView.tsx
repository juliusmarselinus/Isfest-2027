'use client';

import React from 'react';
import { Gamepad2, ShieldAlert } from 'lucide-react';
import type { CpItem } from '@/lib/registration-settings';
import { PesertaCpCard, PesertaMembersList, type PesertaMember, type PlottedLo } from './PesertaCpCard';

interface NonAkademikTeam {
  id: string;
  team_name: string;
  jenis_lomba: string;
  jenjang: string | null;
  domisili_tim: string | null;
  payment_status: string;
}

export default function PesertaNonAkademikView({
  team,
  members,
  lo,
  fallbackContacts = [],
}: {
  team: NonAkademikTeam;
  members: PesertaMember[];
  lo: PlottedLo | null;
  fallbackContacts?: CpItem[];
}) {
  const isValo = team.jenis_lomba.toLowerCase().includes('valo');
  const gameTitle = isValo ? 'Valorant Tournament Arena' : 'Mobile Legends Tournament Arena';

  return (
    <div className="space-y-6">
      {/* Arena Info & Rules per Game */}
      <div className="rounded-2xl border border-[#d49b28]/45 bg-[#081c12]/90 p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#f472b6] block">
              Turnamen E-Sports Non-Akademik
            </span>
            <h3 className="text-base sm:text-lg font-bold text-[#fff8ea]" style={{ fontFamily: 'Cinzel, serif' }}>
              {gameTitle}
            </h3>
          </div>
          <Gamepad2 className="w-5 h-5 text-[#f472b6]" />
        </div>

        <div className="rounded-xl bg-[#04120a]/75 border border-amber-500/30 p-4 space-y-2 text-xs text-[#d5e4da]">
          <div className="flex items-center gap-2 text-[#fde047] font-bold uppercase tracking-wider">
            <ShieldAlert className="w-4 h-4" />
            <span>Catatan Pertandingan {isValo ? 'Valorant' : 'Mobile Legends'}</span>
          </div>
          <ul className="list-disc list-inside space-y-1 text-[#c2dec7] leading-relaxed">
            <li>
              Pastikan seluruh roster bertanding sesuai {isValo ? 'Riot ID' : 'Nickname & ID Server'} yang didaftarkan.
            </li>
            <li>Toleransi keterlambatan jadwal tanding maksimal 15 menit sebelum dinyatakan WO.</li>
            <li>
              Dilarang keras melakukan segala bentuk toxic chat, taunting berlebihan, maupun penggunaan cheat/bug.
            </li>
            <li>Koordinasi jadwal bracket, room lobby, dan kendala teknis dilakukan bersama LO pendamping timmu.</li>
          </ul>
        </div>
      </div>

      {/* Roster Anggota Tim */}
      <PesertaMembersList members={members} showGameFields />

      {/* Contact Person (LO plotted atau 3 CP Registrasi) */}
      <PesertaCpCard
        lo={lo}
        fallbackContacts={fallbackContacts}
        categoryLabel={isValo ? 'Valorant' : 'Mobile Legends'}
      />
    </div>
  );
}

'use client';

import React from 'react';
import type { LoTeamMember } from '@/app/admin/(protected)/loxregis/types';

export default function MemberList({
  members,
  category,
}: {
  members: LoTeamMember[];
  category: 'akademik' | 'nonakademik';
}) {
  return (
    <div className="rounded-2xl border border-white/20 bg-[#04120a]/45 backdrop-blur-md p-5 sm:p-6 space-y-4 shadow-xl">
      <div className="flex items-center justify-between">
        <h2 className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#6ee7b7]">Anggota Tim</h2>
        <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-xs font-bold text-[#f4ede0]">
          {members.length}
        </span>
      </div>

      <div className="space-y-3">
        {members.map((m, idx) => (
          <div key={m.id} className="rounded-xl bg-[#05140c]/70 border border-white/15 p-4 space-y-2 text-xs">
            <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[#c2dec7]/70">{String(idx + 1).padStart(2, '0')}</span>
                <span className="text-sm font-bold text-[#fff8ea]">{m.nama_lengkap}</span>
              </div>
              {m.is_captain && (
                <span className="px-2.5 py-0.5 rounded-md bg-[#164e2d] border border-[#34d399]/35 text-[10px] font-bold text-[#86efac]">
                  Ketua
                </span>
              )}
            </div>

            <div className="space-y-1 text-[#c2dec7]">
              <div className="flex justify-between gap-2">
                <span className="uppercase text-[10px] text-[#c2dec7]/70">Email</span>
                <span className="text-[#f4ede0]">{m.email || '-'}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="uppercase text-[10px] text-[#c2dec7]/70">Telpon / WA</span>
                <span className="text-[#f4ede0] font-mono">{m.no_whatsapp || '-'}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="uppercase text-[10px] text-[#c2dec7]/70">Instansi</span>
                <span className="text-[#f4ede0]">{m.asal_instansi || '-'}</span>
              </div>
              {(m.nickname || m.id_game) && (
                <div className="flex justify-between gap-2">
                  <span className="uppercase text-[10px] text-[#c2dec7]/70">Game ID</span>
                  <span className="text-[#fde047] font-mono">
                    {m.nickname || '-'} {m.id_game ? `(${m.id_game})` : ''}
                  </span>
                </div>
              )}
            </div>

            {category === 'akademik' && (
              <div className="pt-2">
                {m.ktm_url ? (
                  <a
                    href={`/api/bph/file?url=${encodeURIComponent(m.ktm_url)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#081c12] border border-[#34d399]/35 hover:border-[#fde047] text-xs font-bold text-[#86efac] hover:text-[#fde047] transition"
                  >
                    Lihat KTM ↗
                  </a>
                ) : (
                  <span className="inline-block px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-[11px] text-[#c2dec7]/60">
                    KTM belum diunggah
                  </span>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

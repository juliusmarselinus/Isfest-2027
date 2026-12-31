'use client';

import React from 'react';
import Link from 'next/link';
import type { LoTeam, LoTeamMember } from '@/app/admin/(protected)/loxregis/types';
import { PaymentStatusBadge } from './SharedUI';

export default function TeamTable({
  teams,
  membersByTeam,
  savingId,
  onVerify,
}: {
  teams: LoTeam[];
  membersByTeam: Map<string, LoTeamMember[]>;
  savingId: string | null;
  onVerify: (team: LoTeam) => void;
}) {
  return (
    <div className="bg-[#04120a]/40 backdrop-blur-md border border-white/20 rounded-2xl overflow-hidden shadow-xl">
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-[#05140c]/70 text-xs uppercase text-[#d49b28]">
            <tr>
              <th className="px-4 py-3">No</th>
              <th className="px-4 py-3">Nama Tim</th>
              <th className="px-4 py-3">Ketua / Instansi</th>
              <th className="px-4 py-3">WhatsApp</th>
              <th className="px-4 py-3">Kategori</th>
              <th className="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {teams.map((t, idx) => {
              const mems = membersByTeam.get(`${t.category}-${t.id}`) || [];
              const cap = mems.find((m) => m.is_captain) || mems[0];
              const isVerified = t.payment_status === 'verified';
              return (
                <tr key={`${t.category}-${t.id}`} className="hover:bg-[#164e2d]/20">
                  <td className="px-4 py-3 text-xs text-[#c2dec7]">{idx + 1}</td>
                  <td className="px-4 py-3 max-w-[200px] sm:max-w-[240px]">
                    <p className="font-bold text-[#fff8ea] truncate" title={t.team_name}>
                      {t.team_name}
                    </p>
                    <div className="mt-1">
                      <PaymentStatusBadge status={t.payment_status} />
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <p className="text-[#f4ede0] font-semibold">{cap?.nama_lengkap || '-'}</p>
                    <p className="text-[#c2dec7]/75">{cap?.asal_instansi || '-'}</p>
                  </td>
                  <td className="px-4 py-3 text-xs font-mono text-[#c2dec7]">{cap?.no_whatsapp || '-'}</td>
                  <td className="px-4 py-3">
                    <span className="px-2.5 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-bold text-[#fde047] whitespace-nowrap">
                      {t.jenis_lomba}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                    {!isVerified && (
                      <button
                        type="button"
                        disabled={savingId === t.id}
                        onClick={() => onVerify(t)}
                        className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold uppercase cursor-pointer"
                      >
                        Verify
                      </button>
                    )}
                    <Link
                      href={`/admin/loxregis/peserta/${t.id}?category=${t.category}`}
                      className="inline-block px-3 py-1.5 rounded-lg bg-[#05140c]/80 border border-[#d49b28]/45 hover:border-[#fde047] text-[#fde047] text-xs font-bold uppercase"
                    >
                      Detail
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

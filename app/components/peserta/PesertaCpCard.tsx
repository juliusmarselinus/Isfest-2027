'use client';

import React from 'react';
import { MessageCircle, Phone, Users } from 'lucide-react';
import type { CpItem } from '@/lib/registration-settings';

export interface PesertaMember {
  id: string;
  nama_lengkap: string;
  no_whatsapp: string | null;
  email: string | null;
  asal_instansi: string | null;
  is_captain: boolean;
  nickname?: string | null;
  id_game?: string | null;
}

export interface PlottedLo {
  id: string;
  nama: string;
  jabatan: string | null;
  no_whatsapp: string | null;
}

function formatWaLink(phone?: string | null) {
  if (!phone) return '#';
  let clean = phone.replace(/[^0-9]/g, '');
  if (clean.startsWith('0')) {
    clean = '62' + clean.slice(1);
  }
  return `https://wa.me/${clean}`;
}

export function PesertaCpCard({
  lo,
  fallbackContacts = [],
  categoryLabel,
}: {
  lo: PlottedLo | null;
  fallbackContacts?: CpItem[];
  categoryLabel: string;
}) {
  const hasLoWa = Boolean(lo?.no_whatsapp && lo.no_whatsapp.trim() !== '');
  const validFallbacks = fallbackContacts.filter((cp) => cp.name?.trim() || cp.no_wa?.trim());

  return (
    <div className="rounded-2xl border border-[#d49b28]/45 bg-[#081c12]/90 p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#fde047] block">
            {hasLoWa ? 'Liaison Officer Pendamping' : 'Contact Person Registrasi'}
          </span>
          <h3 className="text-base sm:text-lg font-bold text-[#fff8ea]" style={{ fontFamily: 'Cinzel, serif' }}>
            Contact Person Tim ({categoryLabel})
          </h3>
        </div>
        <Phone className="w-5 h-5 text-[#fde047]" />
      </div>

      {lo && hasLoWa ? (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl bg-[#04120a]/80 border border-emerald-500/35 p-4">
          <div className="space-y-1">
            <p className="text-xs text-[#a0b8a0] uppercase tracking-wider">LO Pendamping (Divisi Companion)</p>
            <p className="text-base font-bold text-[#fff8ea]">{lo.nama}</p>
            <p className="text-xs font-mono text-[#fde047]">{lo.no_whatsapp}</p>
          </div>
          <a
            href={formatWaLink(lo.no_whatsapp)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#fde047] to-[#f5b324] hover:brightness-105 text-[#081c12] text-xs font-black uppercase tracking-wider shadow-lg transition shrink-0"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Hubungi via WhatsApp</span>
          </a>
        </div>
      ) : validFallbacks.length > 0 ? (
        <div className="space-y-3">
          <p className="text-xs text-[#c2dec7]">
            LO pendamping khusus timmu belum di-plot. Sementara itu, kamu bisa menghubungi Contact Person resmi berikut:
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {validFallbacks.map((cp, idx) => (
              <div
                key={idx}
                className="rounded-xl bg-[#04120a]/80 border border-[#d49b28]/30 p-4 flex flex-col justify-between gap-3"
              >
                <div className="space-y-0.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#a0b8a0]">
                    CP {idx + 1}
                  </span>
                  <p className="text-sm font-bold text-[#fff8ea]">{cp.name || `Panitia ${idx + 1}`}</p>
                  <p className="text-xs font-mono text-[#fde047]">{cp.no_wa || '-'}</p>
                </div>
                {cp.no_wa && (
                  <a
                    href={formatWaLink(cp.no_wa)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#fde047] hover:brightness-105 text-[#081c12] text-[11px] font-black uppercase tracking-wider transition"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="rounded-xl bg-[#04120a]/60 border border-white/15 p-4 text-xs text-[#c2dec7]">
          Contact Person (LO) pendamping timmu sedang di-plot oleh panitia LO x Regis. Cek kembali halaman ini secara berkala.
        </div>
      )}
    </div>
  );
}

export function PesertaMembersList({
  members,
  showGameFields = false,
}: {
  members: PesertaMember[];
  showGameFields?: boolean;
}) {
  return (
    <div className="rounded-2xl border border-[#2a6e3f]/60 bg-[#081c12]/90 p-5 sm:p-6 space-y-4">
      <div className="flex items-center justify-between border-b border-white/10 pb-3">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#6ee7b7] block">
            Roster Terdaftar
          </span>
          <h3 className="text-base sm:text-lg font-bold text-[#fff8ea]" style={{ fontFamily: 'Cinzel, serif' }}>
            Anggota Tim ({members.length})
          </h3>
        </div>
        <Users className="w-5 h-5 text-[#6ee7b7]" />
      </div>

      {members.length === 0 ? (
        <p className="text-xs text-[#c2dec7]">Belum ada data anggota yang tercatat.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {members.map((m) => (
            <div
              key={m.id}
              className="rounded-xl bg-[#04120a]/75 border border-white/15 p-4 space-y-1.5 text-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="font-bold text-[#fff8ea] text-sm">{m.nama_lengkap}</p>
                {m.is_captain && (
                  <span className="px-2 py-0.5 rounded-full bg-[#f5b324]/20 border border-[#f5b324]/45 text-[#fde047] text-[10px] font-bold uppercase">
                    Ketua
                  </span>
                )}
              </div>
              <p className="text-[#a0b8a0]">{m.asal_instansi || '-'}</p>
              {showGameFields && (m.nickname || m.id_game) && (
                <p className="text-[#fde047] font-mono">
                  {m.nickname || '-'} {m.id_game ? `(${m.id_game})` : ''}
                </p>
              )}
              <div className="pt-1 text-[11px] text-[#c2dec7] space-y-0.5">
                {m.no_whatsapp && <p>WA: {m.no_whatsapp}</p>}
                {m.email && <p>Email: {m.email}</p>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

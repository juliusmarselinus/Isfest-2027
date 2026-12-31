'use client';

import React from 'react';
import Image from 'next/image';
import { CheckCheck, Copy, ShieldCheck, Sparkles } from 'lucide-react';

export default function Step5Success({
  teamName,
  competitionTitle,
  registrationCode,
  leaderName,
  leaderWhatsapp,
  institution,
  copiedCode,
  onCopy,
  asPage,
  onClose,
}: {
  teamName: string;
  competitionTitle: string;
  registrationCode: string;
  leaderName: string;
  leaderWhatsapp: string;
  institution: string;
  copiedCode: boolean;
  onCopy: (text: string) => void;
  asPage: boolean;
  onClose: () => void;
}) {
  return (
    <div data-tour="daftar-step-5" className="text-center space-y-5 py-3 animate-in zoom-in-95 duration-200">
      <div className="relative w-28 h-32 mx-auto">
        <Image
          src="/assets/adventure/cat-mascot.webp"
          alt="Maskot ISFEST 2027"
          fill
          className="object-contain drop-shadow-xl"
        />
      </div>

      <div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 text-[11px] font-bold mb-2">
          <Sparkles className="w-3.5 h-3.5" />
          <span>PENDAFTARAN TERKIRIM</span>
        </span>
        <h4 className="font-serif text-xl sm:text-2xl text-[#F2E2BA] font-bold mb-1">Timmu Resmi Terdaftar!</h4>
        <p className="text-xs text-[#C7B8A6] max-w-md mx-auto">
          Tim <strong className="text-[#F2E2BA]">{teamName}</strong> sudah tercatat untuk cabang{' '}
          <strong className="text-[#E5A93C]">{competitionTitle}</strong>.
        </p>
      </div>

      <div className="p-4 rounded-xl border border-[#A67C52]/45 bg-[#140E0A]/90 max-w-md mx-auto text-left shadow-[inset_0_2px_8px_rgba(0,0,0,0.6)]">
        <div className="flex items-center justify-between border-b border-white/10 pb-2.5 mb-3">
          <span className="text-[10px] text-[#E5A93C] uppercase tracking-wider font-bold">
            Kode Registrasi Resmi
          </span>
          <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Tercatat</span>
          </span>
        </div>

        <div className="flex items-center justify-between mb-3 bg-[#1F1711] p-2.5 rounded-lg border border-white/10">
          <span className="font-mono text-base sm:text-lg text-[#F2E2BA] font-bold tracking-wider">
            {registrationCode}
          </span>
          <button
            type="button"
            onClick={() => onCopy(registrationCode)}
            className="px-2.5 py-1 rounded bg-[#E5A93C] text-[10px] text-[#1F1711] flex items-center gap-1 hover:bg-[#F4C45D] cursor-pointer font-bold"
          >
            {copiedCode ? <CheckCheck className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
            <span>{copiedCode ? 'Disalin' : 'Salin'}</span>
          </button>
        </div>

        <div className="space-y-1.5 text-xs text-[#C7B8A6]">
          <div><strong className="text-[#F2E2BA]">Nama Tim:</strong> {teamName}</div>
          <div><strong className="text-[#F2E2BA]">Ketua:</strong> {leaderName} ({leaderWhatsapp})</div>
          <div><strong className="text-[#F2E2BA]">Asal Instansi:</strong> {institution}</div>
          <div><strong className="text-[#F2E2BA]">Cabang Lomba:</strong> {competitionTitle}</div>
          <div><strong className="text-[#F2E2BA]">Status:</strong> Menunggu Verifikasi Panitia</div>
        </div>
      </div>

      <div className="pt-2">
        <button
          type="button"
          onClick={onClose}
          className="w-full max-w-sm py-2.5 px-5 rounded-[10px] text-xs font-bold tracking-wide text-[#1F1711] bg-gradient-to-b from-[#F4C45D] to-[#D4942E] border-t border-[#FFE29A]/60 border-b-[3px] border-b-[#8A5A14] hover:brightness-110 cursor-pointer shadow-md"
        >
          {asPage ? 'KEMBALI KE HALAMAN LOMBA' : 'TUTUP'}
        </button>
      </div>
    </div>
  );
}

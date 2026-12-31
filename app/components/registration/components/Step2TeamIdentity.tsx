'use client';

import React from 'react';
import { Eye, EyeOff, Info } from 'lucide-react';
import { INPUT_CLASS } from '../types';

export default function Step2TeamIdentity({
  competitionTitle,
  onChangeComp,
  teamName,
  setTeamName,
  teamPassword,
  setTeamPassword,
  showTeamPassword,
  setShowTeamPassword,
  institution,
  setInstitution,
  domisiliTim,
  setDomisiliTim,
  jenjang,
  setJenjang,
}: {
  competitionTitle: string;
  onChangeComp: () => void;
  teamName: string;
  setTeamName: (v: string) => void;
  teamPassword: string;
  setTeamPassword: (v: string) => void;
  showTeamPassword: boolean;
  setShowTeamPassword: React.Dispatch<React.SetStateAction<boolean>>;
  institution: string;
  setInstitution: (v: string) => void;
  domisiliTim: string;
  setDomisiliTim: (v: string) => void;
  jenjang: string;
  setJenjang: (v: string) => void;
}) {
  return (
    <div data-tour="daftar-step-2" className="space-y-4 animate-in fade-in duration-150">
      <div>
        <span className="text-[11px] tracking-wider text-[#E5A93C] uppercase block font-bold mb-0.5">
          Langkah 2 dari 4
        </span>
        <h4 className="font-serif text-lg sm:text-xl text-[#F2E2BA] font-bold">
          Identitas Tim &amp; Asal Instansi
        </h4>
        <p className="text-xs text-[#C7B8A6] mt-0.5">
          Informasi umum tentang tim kamu. Nama tim akan menjadi username untuk login portal peserta.
        </p>
      </div>

      <div className="p-3.5 rounded-xl bg-[#140E0A]/85 border border-[#A67C52]/35 flex items-center justify-between gap-3">
        <div>
          <span className="text-[10px] text-[#E5A93C] uppercase tracking-wider block font-bold">
            Cabang Lomba Dipilih
          </span>
          <span className="font-serif text-sm font-bold text-[#F2E2BA]">{competitionTitle}</span>
        </div>
        <button
          type="button"
          onClick={onChangeComp}
          className="text-xs text-[#E5A93C] hover:underline font-semibold cursor-pointer"
        >
          Ganti Lomba
        </button>
      </div>

      <div className="space-y-3.5">
        <div>
          <label className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#E5A93C] mb-1.5">
            <span>Nama Tim <span className="text-rose-400">*</span></span>
            <span title="Nama tim akan digunakan sebagai username login portal peserta" className="text-[#8F7D6B] hover:text-[#E5A93C] cursor-help">
              <Info className="w-3.5 h-3.5" />
            </span>
          </label>
          <input
            type="text"
            minLength={5}
            maxLength={15}
            value={teamName}
            onChange={(e) => setTeamName(e.target.value)}
            placeholder="Nama tim kamu (5–15 karakter)"
            className={INPUT_CLASS}
          />
          <p className="text-[10px] text-[#8F7D6B] mt-1">
            {teamName.trim().length}/15 karakter (minimal 5 karakter)
          </p>
        </div>

        <div>
          <label className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#E5A93C] mb-1.5">
            <span>Kata Sandi Tim <span className="text-rose-400">*</span></span>
            <span title="Minimal 6 karakter, digunakan untuk login ke Portal Peserta" className="text-[#8F7D6B] hover:text-[#E5A93C] cursor-help">
              <Info className="w-3.5 h-3.5" />
            </span>
          </label>
          <div className="relative">
            <input
              type={showTeamPassword ? 'text' : 'password'}
              value={teamPassword}
              onChange={(e) => setTeamPassword(e.target.value)}
              placeholder="Buat kata sandi untuk login nanti"
              className={`${INPUT_CLASS} pr-10`}
            />
            <button
              type="button"
              onClick={() => setShowTeamPassword((s) => !s)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8F7D6B] hover:text-[#E5A93C] cursor-pointer"
              aria-label="Toggle sandi"
            >
              {showTeamPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <div>
          <label className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#E5A93C] mb-1.5">
            <span>Asal Sekolah / Universitas <span className="text-rose-400">*</span></span>
          </label>
          <input
            type="text"
            value={institution}
            onChange={(e) => setInstitution(e.target.value)}
            placeholder="Nama institusi akademik"
            className={INPUT_CLASS}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#E5A93C] mb-1.5">
              <span>Domisili Tim <span className="text-rose-400">*</span></span>
            </label>
            <input
              type="text"
              value={domisiliTim}
              onChange={(e) => setDomisiliTim(e.target.value)}
              placeholder="Kota / Kabupaten"
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#E5A93C] mb-1.5">
              <span>Jenjang <span className="text-rose-400">*</span></span>
            </label>
            <select value={jenjang} onChange={(e) => setJenjang(e.target.value)} className={INPUT_CLASS}>
              <option value="" className="bg-[#140E0A] text-[#8F7D6B]">Pilih Jenjang...</option>
              <option value="SMA/SMK" className="bg-[#140E0A] text-[#F2E2BA]">SMA / SMK / Sederajat</option>
              <option value="Mahasiswa" className="bg-[#140E0A] text-[#F2E2BA]">Mahasiswa / Perguruan Tinggi</option>
              <option value="Umum" className="bg-[#140E0A] text-[#F2E2BA]">Umum</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}

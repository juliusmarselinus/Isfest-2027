'use client';

import React from 'react';
import { User } from 'lucide-react';
import { INPUT_CLASS, type RegistrationMemberInput } from '../types';

export default function Step3Members({
  isEsport,
  maxMembers,
  leaderName,
  setLeaderName,
  leaderWhatsapp,
  setLeaderWhatsapp,
  leaderEmail,
  setLeaderEmail,
  leaderGameId,
  setLeaderGameId,
  leaderIdNumber,
  setLeaderIdNumber,
  setLeaderKtmFile,
  members,
  addMember,
  removeMember,
  updateMember,
}: {
  isEsport: boolean;
  maxMembers: number;
  leaderName: string;
  setLeaderName: (v: string) => void;
  leaderWhatsapp: string;
  setLeaderWhatsapp: (v: string) => void;
  leaderEmail: string;
  setLeaderEmail: (v: string) => void;
  leaderGameId: string;
  setLeaderGameId: (v: string) => void;
  leaderIdNumber: string;
  setLeaderIdNumber: (v: string) => void;
  setLeaderKtmFile: (f: File | null) => void;
  members: RegistrationMemberInput[];
  addMember: () => void;
  removeMember: (idx: number) => void;
  updateMember: (idx: number, field: keyof RegistrationMemberInput, value: string | File | null) => void;
}) {
  return (
    <div data-tour="daftar-step-3" className="space-y-4 animate-in fade-in duration-150">
      <div>
        <span className="text-[11px] tracking-wider text-[#E5A93C] uppercase block font-bold mb-0.5">
          Langkah 3 dari 4
        </span>
        <h4 className="font-serif text-lg sm:text-xl text-[#F2E2BA] font-bold">
          Data Ketua &amp; Anggota Tim
        </h4>
        <p className="text-xs text-[#C7B8A6] mt-0.5">
          Ketua tim akan menjadi kontak utama yang dihubungi panitia ISFEST 2027.
        </p>
      </div>

      {/* Data Ketua Tim */}
      <div className="p-4 rounded-xl border border-white/10 bg-[#140E0A]/75 space-y-3.5">
        <div className="flex items-center gap-2 border-b border-white/10 pb-2.5">
          <User className="w-4 h-4 text-[#E5A93C]" />
          <span className="font-bold text-[#F2E2BA] text-xs uppercase tracking-wider">Ketua Tim</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-semibold text-[#C7B8A6] mb-1">
              Nama Lengkap Ketua <span className="text-rose-400">*</span>
            </label>
            <input
              type="text"
              value={leaderName}
              onChange={(e) => setLeaderName(e.target.value)}
              placeholder="Nama lengkap sesuai KTP/KTM"
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#C7B8A6] mb-1">
              WhatsApp Aktif <span className="text-rose-400">*</span>
            </label>
            <input
              type="text"
              value={leaderWhatsapp}
              onChange={(e) => setLeaderWhatsapp(e.target.value)}
              placeholder="08xxxxxxxxxx"
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#C7B8A6] mb-1">
              Email Aktif <span className="text-rose-400">*</span>
            </label>
            <input
              type="email"
              value={leaderEmail}
              onChange={(e) => setLeaderEmail(e.target.value)}
              placeholder="email@domain.com"
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#C7B8A6] mb-1">
              {isEsport ? 'In-Game Nickname & ID Tag' : 'NIM / NISN'} <span className="text-rose-400">*</span>
            </label>
            <input
              type="text"
              value={isEsport ? leaderGameId : leaderIdNumber}
              onChange={(e) =>
                isEsport ? setLeaderGameId(e.target.value) : setLeaderIdNumber(e.target.value)
              }
              placeholder={isEsport ? 'Nick#1234' : '000000xxxxx'}
              className={INPUT_CLASS}
            />
          </div>
        </div>

        {!isEsport && (
          <div>
            <label className="block text-[11px] font-semibold text-[#C7B8A6] mb-1">
              Upload KTM / Kartu Pelajar Ketua (JPG/PNG/PDF, maks. 5 MB)
            </label>
            <input
              type="file"
              accept="image/*,.pdf"
              onChange={(e) => setLeaderKtmFile(e.target.files?.[0] || null)}
              className="w-full text-xs text-[#C7B8A6] file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border file:border-[#A67C52]/40 file:bg-[#261C15] file:text-[#E5A93C] file:font-semibold file:cursor-pointer"
            />
          </div>
        )}
      </div>

      {/* Data Anggota */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="font-bold text-[#F2E2BA] text-xs">
            Anggota Tambahan ({members.length} dari maks {maxMembers - 1} anggota)
          </span>
          {members.length + 1 < maxMembers && (
            <button
              type="button"
              onClick={addMember}
              className="px-3 py-1.5 rounded-lg bg-[#261C15] hover:bg-[#33251B] border border-[#A67C52]/45 text-[#E5A93C] text-[11px] font-bold cursor-pointer transition-colors"
            >
              + Tambah Anggota
            </button>
          )}
        </div>

        {members.map((mem, idx) => (
          <div key={idx} className="p-3.5 rounded-xl border border-white/10 bg-[#140E0A]/75 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-[#E5A93C] uppercase tracking-wider">
                Anggota #{idx + 1}
              </span>
              {members.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeMember(idx)}
                  className="text-[11px] text-rose-400 font-semibold hover:underline cursor-pointer"
                >
                  Hapus
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                value={mem.name}
                onChange={(e) => updateMember(idx, 'name', e.target.value)}
                placeholder="Nama anggota"
                className={INPUT_CLASS}
              />
              <input
                type="text"
                value={mem.phone}
                onChange={(e) => updateMember(idx, 'phone', e.target.value)}
                placeholder="No WhatsApp"
                className={INPUT_CLASS}
              />
            </div>
            {!isEsport && (
              <div>
                <label className="block text-[10px] font-semibold text-[#C7B8A6] mb-1">
                  Upload KTM / Kartu Pelajar Anggota #{idx + 1}
                </label>
                <input
                  type="file"
                  accept="image/*,.pdf"
                  onChange={(e) => updateMember(idx, 'ktmFile', e.target.files?.[0] || null)}
                  className="w-full text-[11px] text-[#C7B8A6] file:mr-3 file:py-1 file:px-2.5 file:rounded-lg file:border file:border-[#A67C52]/40 file:bg-[#261C15] file:text-[#E5A93C] file:font-semibold file:cursor-pointer"
                />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

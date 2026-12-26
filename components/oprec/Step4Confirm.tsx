'use client';

import React from 'react';
import { ClipboardCheck, ExternalLink, MessageCircle, ShieldCheck, ArrowUpRight } from 'lucide-react';
import { LINE_GROUP_URL } from './types';

export interface CommitmentChecks {
  dataValid: boolean;
  attendInterview: boolean;
  commitDuty: boolean;
  joinedLine: boolean;
}

interface Step4ConfirmProps {
  checks: CommitmentChecks;
  errorField?: string | null;
  onToggleCheck: (key: keyof CommitmentChecks) => void;
  onJumpToStep: (step: number) => void;
}

const COMMITMENT_ITEMS: Array<{ key: keyof CommitmentChecks; text: string }> = [
  {
    key: 'dataValid',
    text: 'Saya menyatakan seluruh data yang saya isi pada Step 1 hingga Step 3 sudah benar, lengkap, dan dapat dipertanggungjawabkan.',
  },
  {
    key: 'attendInterview',
    text: 'Saya bersedia mengikuti seluruh rangkaian seleksi dan wawancara Open Recruitment Panitia ISFEST 2027 sesuai jadwal yang ditentukan.',
  },
  {
    key: 'commitDuty',
    text: 'Saya siap berkomitmen aktif dan bertanggung jawab menjalankan tugas apabila diterima menjadi bagian dari panitia ISFEST 2027.',
  },
];

export default function Step4Confirm({
  checks,
  errorField,
  onToggleCheck,
  onJumpToStep,
}: Step4ConfirmProps) {
  return (
    <section className="space-y-5">
      <div className="flex items-center gap-3 border-b border-[#fde047]/25 pb-3">
        <div className="w-9 h-9 rounded-xl bg-[#164e2d]/60 border border-[#fde047]/45 flex items-center justify-center">
          <ClipboardCheck className="w-4 h-4 text-[#fde047]" />
        </div>
        <div>
          <h2 className="text-base sm:text-lg font-bold text-[#fde047] tracking-wide drop-shadow">
            Step 4 · Komitmen &amp; Finalisasi
          </h2>
          <p className="text-xs text-[#e0eee2]">
            Pastikan data sudah sesuai dan setujui komitmen peserta sebelum mengirim pendaftaran
          </p>
        </div>
      </div>

      {/* Pastikan Data Sesuai + Quick Edit Links */}
      <div className="rounded-xl border border-white/20 bg-black/25 p-4 sm:p-5 space-y-3">
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-[#fde047] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h3 className="text-xs sm:text-sm font-bold text-[#fff8ea]">
              Pastikan Data Kamu Sudah Sesuai
            </h3>
            <p className="text-xs text-[#d7e8da] leading-relaxed">
              Sebelum mengirim formulir, pastikan Email Student UMN, NIM, pilihan divisi, serta link
              portofolio (jika memilih Visual/Dokumentasi) sudah benar. Jika ada yang ingin diubah,
              kamu bisa kembali ke langkah terkait:
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 pl-8">
          {[
            { step: 1, label: 'Cek Step 1 · Data Diri' },
            { step: 2, label: 'Cek Step 2 · Pilihan Divisi' },
            { step: 3, label: 'Cek Step 3 · Profil & Pengalaman' },
          ].map((item) => (
            <button
              key={item.step}
              type="button"
              onClick={() => onJumpToStep(item.step)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#05150c]/70 hover:bg-[#164e2d]/80 border border-[#d49b28]/35 text-[11px] font-semibold text-[#fde047] transition-colors cursor-pointer"
            >
              <span>{item.label}</span>
              <ArrowUpRight className="w-3 h-3" />
            </button>
          ))}
        </div>
      </div>

      {/* Checklist Komitmen Wajib */}
      <div className="rounded-xl border border-white/20 bg-black/25 p-4 sm:p-5 space-y-3">
        <p className="text-xs font-black uppercase tracking-wider text-[#fde047]">
          Pernyataan &amp; Komitmen Wajib <span className="text-red-400">*</span>
        </p>

        <div className="space-y-2.5">
          {COMMITMENT_ITEMS.map((item) => {
            const checked = checks[item.key];
            const isErr = errorField === item.key;
            return (
              <label
                key={item.key}
                data-field={item.key}
                className={`flex items-start gap-3 p-3 rounded-xl border transition-all cursor-pointer ${
                  isErr
                    ? 'bg-red-950/35 border-red-500 ring-2 ring-red-500/35 text-red-100'
                    : checked
                    ? 'bg-emerald-950/55 border-emerald-400/50 text-[#fff8ea]'
                    : 'bg-[#05150c]/60 border-white/15 hover:border-[#fde047]/45 text-[#d7e8da]'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => onToggleCheck(item.key)}
                  className="mt-0.5 h-4 w-4 rounded accent-[#f5b324] cursor-pointer shrink-0"
                />
                <span className="text-xs leading-relaxed">{item.text}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Grup LINE Calon Panitia + Checklist Sudah Masuk LINE */}
      <div className="rounded-xl border border-[#22c55e]/35 bg-[#04180d]/55 p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center shrink-0">
              <MessageCircle className="w-4 h-4 text-emerald-300" />
            </div>
            <div className="space-y-1">
              <h3 className="text-xs sm:text-sm font-bold text-emerald-200">
                Grup LINE Resmi Calon Panitia ISFEST 2027
              </h3>
              <p className="text-xs text-[#cde3d2] leading-relaxed">
                {LINE_GROUP_URL
                  ? 'Setelah mengirim formulir, wajib bergabung ke grup LINE resmi untuk informasi jadwal wawancara.'
                  : 'Semua pendaftar nantinya wajib bergabung ke grup LINE resmi untuk info wawancara. Link grup LINE akan segera tersedia.'}
              </p>
            </div>
          </div>

          {LINE_GROUP_URL ? (
            <a
              href={LINE_GROUP_URL}
              target="_blank"
              rel="noreferrer"
              className="shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#05140c] text-xs font-black uppercase tracking-wider transition-colors"
            >
              <span>Gabung Grup LINE</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          ) : (
            <span className="shrink-0 inline-flex items-center justify-center px-4 py-2 rounded-xl bg-black/35 border border-white/20 text-[11px] font-bold uppercase tracking-wider text-white/65">
              Link LINE Segera Hadir
            </span>
          )}
        </div>

        <label
          data-field="joinedLine"
          className={`flex items-start gap-3 p-3 rounded-xl border transition-all cursor-pointer ${
            errorField === 'joinedLine'
              ? 'bg-red-950/35 border-red-500 ring-2 ring-red-500/35 text-red-100'
              : checks.joinedLine
              ? 'bg-emerald-950/65 border-emerald-400/60 text-[#fff8ea]'
              : 'bg-[#05150c]/65 border-white/15 hover:border-emerald-400/45 text-[#d7e8da]'
          }`}
        >
          <input
            type="checkbox"
            checked={checks.joinedLine}
            onChange={() => onToggleCheck('joinedLine')}
            className="mt-0.5 h-4 w-4 rounded accent-[#f5b324] cursor-pointer shrink-0"
          />
          <span className="text-xs leading-relaxed">
            {LINE_GROUP_URL
              ? 'Saya sudah masuk ke Grup LINE Resmi Calon Panitia ISFEST 2027.'
              : 'Saya sudah / bersedia masuk ke Grup LINE Resmi Calon Panitia ISFEST 2027 (akan segera bergabung saat link tersedia).'}
          </span>
        </label>
      </div>
    </section>
  );
}

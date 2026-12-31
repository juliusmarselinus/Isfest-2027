'use client';

import React from 'react';
import { CheckCheck, Copy, ShieldCheck, Upload } from 'lucide-react';

export default function Step4Payment({
  price,
  copiedCode,
  onCopy,
  paymentProofPreview,
  followProofPreview,
  onProofChange,
  onFollowProofChange,
}: {
  price: string;
  copiedCode: boolean;
  onCopy: (text: string) => void;
  paymentProofPreview: string | null;
  followProofPreview: string | null;
  onProofChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onFollowProofChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}) {
  return (
    <div data-tour="daftar-step-4" className="space-y-4 animate-in fade-in duration-150">
      <div>
        <span className="text-[11px] tracking-wider text-[#E5A93C] uppercase block font-bold mb-0.5">
          Langkah 4 dari 4
        </span>
        <h4 className="font-serif text-lg sm:text-xl text-[#F2E2BA] font-bold">
          Pembayaran &amp; Unggah Bukti Transfer
        </h4>
        <p className="text-xs text-[#C7B8A6] mt-0.5">
          Selesaikan transfer biaya pendaftaran dan unggah bukti untuk verifikasi timmu.
        </p>
      </div>

      {/* Rekening Tujuan */}
      <div className="p-4 rounded-xl border border-[#A67C52]/50 bg-[#140E0A]/90 shadow-[inset_0_2px_8px_rgba(0,0,0,0.6)]">
        <div className="flex items-center justify-between mb-2.5">
          <span className="text-[11px] font-bold text-[#E5A93C] uppercase tracking-wider">
            Rekening Resmi Bendahara ISFEST 2027
          </span>
          <span className="text-[10px] px-2 py-0.5 rounded bg-[#261C15] border border-[#A67C52]/40 text-[#F2E2BA] font-bold">
            BCA
          </span>
        </div>
        <div className="flex items-center justify-between bg-[#1F1711] p-3 rounded-lg border border-white/10 mb-3">
          <div>
            <span className="text-base sm:text-lg font-mono font-bold text-[#F2E2BA]">883-129-4401</span>
            <span className="text-[11px] block text-[#C7B8A6]">a.n. PANITIA ISFEST UMN 2027</span>
          </div>
          <button
            type="button"
            onClick={() => onCopy('8831294401')}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#E5A93C] hover:bg-[#F4C45D] text-[11px] text-[#1F1711] font-bold cursor-pointer transition-colors"
          >
            {copiedCode ? <CheckCheck className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedCode ? 'Disalin' : 'Salin'}</span>
          </button>
        </div>
        <div className="flex items-center justify-between text-xs pt-2.5 border-t border-white/10">
          <span className="text-[#C7B8A6]">Total Biaya Pendaftaran:</span>
          <span className="font-serif text-lg font-bold text-[#E5A93C]">{price}</span>
        </div>
      </div>

      {/* Upload Dropzone: Bukti Transfer + Bukti Follow IG */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div className="p-4 rounded-xl border-2 border-dashed border-[#A67C52]/45 bg-[#140E0A]/65 text-center">
          {paymentProofPreview ? (
            <div className="space-y-2.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={paymentProofPreview}
                alt="Preview Bukti Pembayaran"
                className="max-h-36 mx-auto rounded-lg object-contain border border-white/15 shadow-md"
              />
              <div className="flex items-center justify-center gap-1.5 text-xs text-emerald-400 font-semibold">
                <ShieldCheck className="w-4 h-4" />
                <span>Bukti transfer siap diunggah</span>
              </div>
              <label className="text-xs text-[#E5A93C] hover:underline cursor-pointer font-semibold inline-block">
                Ganti Foto Bukti
                <input type="file" accept="image/*,.pdf" onChange={onProofChange} className="hidden" />
              </label>
            </div>
          ) : (
            <label className="cursor-pointer block py-3">
              <Upload className="w-7 h-7 text-[#E5A93C] mx-auto mb-2" />
              <span className="block font-semibold text-xs text-[#F2E2BA] mb-1">Bukti Transfer Pembayaran</span>
              <span className="block text-[11px] text-[#8F7D6B]">JPG, PNG, WEBP, atau PDF (maks. 5 MB)</span>
              <input type="file" accept="image/*,.pdf" onChange={onProofChange} className="hidden" />
            </label>
          )}
        </div>

        <div className="p-4 rounded-xl border-2 border-dashed border-[#A67C52]/45 bg-[#140E0A]/65 text-center">
          {followProofPreview ? (
            <div className="space-y-2.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={followProofPreview}
                alt="Preview Bukti Follow IG"
                className="max-h-36 mx-auto rounded-lg object-contain border border-white/15 shadow-md"
              />
              <div className="flex items-center justify-center gap-1.5 text-xs text-emerald-400 font-semibold">
                <ShieldCheck className="w-4 h-4" />
                <span>Bukti follow @isfest_umn siap</span>
              </div>
              <label className="text-xs text-[#E5A93C] hover:underline cursor-pointer font-semibold inline-block">
                Ganti Bukti Follow
                <input type="file" accept="image/*" onChange={onFollowProofChange} className="hidden" />
              </label>
            </div>
          ) : (
            <label className="cursor-pointer block py-3">
              <Upload className="w-7 h-7 text-[#E5A93C] mx-auto mb-2" />
              <span className="block font-semibold text-xs text-[#F2E2BA] mb-1">Bukti Follow IG @isfest_umn</span>
              <span className="block text-[11px] text-[#8F7D6B]">Screenshot bukti follow akun Instagram resmi</span>
              <input type="file" accept="image/*" onChange={onFollowProofChange} className="hidden" />
            </label>
          )}
        </div>
      </div>
    </div>
  );
}

'use client';

import React, { useState, useEffect, useCallback, FormEvent } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { KAS_NOMINAL_PER_BULAN, KAS_DURASI_BULAN } from '@/lib/kas-config';

interface PanitiaInfo {
  nim: string;
  nama: string;
  divisi: string;
  jabatan: string;
}

interface KasTarget {
  kategori: string;
  totalBulan: number;
  nominalPerBulan: number;
  totalTarget: number;
}

interface KasMonth {
  bulan: string;
  nominal: number | null;
}

interface KasPayment {
  id: string;
  bulan: string;
  status: 'pending' | 'verified' | 'rejected';
  created_at: string;
}

const formatRp = (n: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);

const formatMonth = (dateStr: string) => {
  const d = new Date(`${dateStr}T00:00:00`);
  return d.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
};

export default function KasPublicPage() {
  const [nim, setNim] = useState('');
  const [checking, setChecking] = useState(false);
  const [lookupError, setLookupError] = useState('');

  const [panitia, setPanitia] = useState<PanitiaInfo | null>(null);
  const [target, setTarget] = useState<KasTarget | null>(null);
  const [months, setMonths] = useState<KasMonth[]>([]);
  const [payments, setPayments] = useState<KasPayment[]>([]);

  const [fromBulan, setFromBulan] = useState('');
  const [toBulan, setToBulan] = useState('');
  const [file, setFile] = useState<File | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [submitMsg, setSubmitMsg] = useState('');
  const [submitErr, setSubmitErr] = useState('');

  const lookupNim = useCallback(async (targetNim: string) => {
    setChecking(true);
    setLookupError('');
    setSubmitErr('');
    try {
      const res = await fetch(`/api/kas/submit?nim=${encodeURIComponent(targetNim.trim())}`);
      const data = await res.json();
      if (!res.ok) {
        setPanitia(null);
        setTarget(null);
        setMonths([]);
        setPayments([]);
        setLookupError(data.error || 'NIM tidak ditemukan');
        return;
      }
      setPanitia(data.panitia);
      setTarget(data.target);
      const allMonths: KasMonth[] = data.months || [];
      const allPayments: KasPayment[] = data.payments || [];
      setMonths(allMonths);
      setPayments(allPayments);

      const locked = new Set(
        allPayments.filter((p) => p.status === 'pending' || p.status === 'verified').map((p) => p.bulan)
      );
      const avail = allMonths.filter((m) => !locked.has(m.bulan));
      if (avail.length > 0) {
        setFromBulan(avail[0].bulan);
        setToBulan(avail[0].bulan);
      } else {
        setFromBulan('');
        setToBulan('');
      }
    } catch {
      setLookupError('Gagal menghubungi server');
    } finally {
      setChecking(false);
    }
  }, []);

  // Auto-lookup ketika NIM sudah tepat 11 digit
  useEffect(() => {
    const clean = nim.trim();
    if (/^\d{11}$/.test(clean)) {
      lookupNim(clean);
    } else {
      setPanitia(null);
      setTarget(null);
      setLookupError('');
    }
  }, [nim, lookupNim]);

  // Hitung bulan yang belum dibayar / ditolak BPH (rejected tetap muncul!)
  const lockedMonths = new Set(
    payments.filter((p) => p.status === 'pending' || p.status === 'verified').map((p) => p.bulan)
  );
  const availableMonths = months.filter((m) => !lockedMonths.has(m.bulan));
  const toOptions = availableMonths.filter((m) => !fromBulan || m.bulan >= fromBulan);
  const selectedMonths = availableMonths.filter(
    (m) => fromBulan && toBulan && m.bulan >= fromBulan && m.bulan <= toBulan
  );
  const totalSelectedNominal = selectedMonths.reduce(
    (s, m) => s + Number(m.nominal || KAS_NOMINAL_PER_BULAN),
    0
  );

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!panitia || !fromBulan || !toBulan || !file || selectedMonths.length === 0) return;

    setSubmitting(true);
    setSubmitErr('');
    setSubmitMsg('');
    try {
      const fd = new FormData();
      fd.append('nim', panitia.nim);
      fd.append('fromBulan', fromBulan);
      fd.append('toBulan', toBulan);
      fd.append('file', file);

      const res = await fetch('/api/kas/submit', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) {
        setSubmitErr(data.error || 'Gagal mengirim bukti kas');
        return;
      }
      setFile(null);
      setSubmitMsg(
        `Berhasil mengirim bukti kas untuk ${data.count} bulan! Menunggu verifikasi BPH.`
      );
      await lookupNim(panitia.nim);
    } catch {
      setSubmitErr('Terjadi kesalahan saat mengunggah bukti');
    } finally {
      setSubmitting(false);
    }
  }

  const verifiedCount = payments.filter((p) => p.status === 'verified').length;

  return (
    <div className="min-h-screen flex flex-col bg-[#081c12] text-[#f4ede0]">
      <Navbar />

      <main className="flex-1 pt-32 pb-20 px-4 max-w-2xl mx-auto w-full space-y-8">
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#164e2d]/60 border border-[#d49b28]/60 text-xs text-[#f5b324] font-semibold">
            <span>💰 PORTAL UANG KAS PANITIA</span>
          </div>
          <h1 className="font-adventure text-3xl sm:text-4xl font-black text-[#fff8ea]">
            FORM <span className="text-[#f5b324]">KAS PANITIA</span>
          </h1>
          <p className="text-sm text-[#cbdad0] max-w-xl mx-auto">
            Ketentuan kas ISFEST 2027: <strong className="text-[#f5b324]">{formatRp(KAS_NOMINAL_PER_BULAN)}/bulan</strong>{' '}
            ({KAS_DURASI_BULAN.koor} bulan untuk Koordinator/Pengurus, {KAS_DURASI_BULAN.anggota} bulan untuk Anggota).
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-[#0a2317]/90 border border-[#d49b28]/50 rounded-2xl p-6 sm:p-8 space-y-5 shadow-2xl"
        >
          {/* 1. Input NIM */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#d49b28] mb-1.5">
              NIM Panitia (11 Digit)
            </label>
            <input
              type="text"
              value={nim}
              onChange={(e) => setNim(e.target.value.replace(/\D/g, '').slice(0, 11))}
              placeholder="Masukkan 11 digit NIM kamu..."
              required
              pattern="\d{11}"
              className="w-full bg-[#081c12] border border-[#2a6e3f] rounded-xl px-4 py-3 text-sm text-[#f4ede0] font-mono focus:outline-none focus:border-[#d49b28]"
            />
            {checking && <p className="text-xs text-[#a0b8a0] mt-1.5 animate-pulse">Mencari data panitia...</p>}
            {lookupError && (
              <p className="text-xs text-red-300 bg-red-900/30 border border-red-500/40 rounded-xl px-3.5 py-2 mt-2">
                ⚠️ {lookupError}
              </p>
            )}
          </div>

          {/* 2. Box Read-Only Nama & Divisi (Terkunci / Tidak Bisa Diedit) */}
          <div className="bg-[#081c12]/90 border border-[#2a6e3f]/70 rounded-xl p-4 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <span className="block text-[11px] uppercase tracking-wider text-[#4a7a5a] font-semibold">Nama Panitia</span>
                <div className="mt-1 px-3 py-2 rounded-lg bg-[#0a2317] border border-[#2a6e3f]/40 text-sm font-semibold text-[#f4ede0] select-none">
                  {panitia ? panitia.nama : '—'}
                </div>
              </div>
              <div>
                <span className="block text-[11px] uppercase tracking-wider text-[#4a7a5a] font-semibold">Divisi &amp; Jabatan</span>
                <div className="mt-1 px-3 py-2 rounded-lg bg-[#0a2317] border border-[#2a6e3f]/40 text-sm font-semibold text-[#d49b28] select-none">
                  {panitia ? `${panitia.divisi} · ${panitia.jabatan}` : '—'}
                </div>
              </div>
            </div>

            {panitia && target && (
              <div className="pt-2 border-t border-[#2a6e3f]/40 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-[#a0b8a0]">Target Kas ({target.kategori})</span>
                <span className="font-bold text-[#f5b324]">
                  {verifiedCount} / {target.totalBulan} Bulan ({formatRp(target.totalTarget)})
                </span>
              </div>
            )}

            {payments.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {payments.map((p) => (
                  <span
                    key={p.id}
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                      p.status === 'verified'
                        ? 'bg-emerald-900/40 border-emerald-500/40 text-emerald-300'
                        : p.status === 'rejected'
                          ? 'bg-red-900/40 border-red-500/40 text-red-300'
                          : 'bg-amber-900/40 border-amber-500/40 text-amber-300'
                    }`}
                  >
                    {formatMonth(p.bulan)} ({p.status})
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* 3. Pilih Rentang Bulan (Dari - Sampai) */}
          {panitia && (
            <>
              {availableMonths.length === 0 ? (
                <div className="p-4 rounded-xl bg-emerald-900/20 border border-emerald-500/40 text-emerald-300 text-xs text-center font-semibold">
                  ✅ Semua bulan kas yang tersedia sudah kamu bayar atau sedang menunggu verifikasi BPH.
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#d49b28] mb-1.5">
                        Dari Bulan
                      </label>
                      <select
                        value={fromBulan}
                        onChange={(e) => {
                          const nextFrom = e.target.value;
                          setFromBulan(nextFrom);
                          if (toBulan < nextFrom) setToBulan(nextFrom);
                        }}
                        required
                        className="w-full bg-[#081c12] border border-[#2a6e3f] rounded-xl px-3.5 py-3 text-sm text-[#f4ede0]"
                      >
                        {availableMonths.map((m) => (
                          <option key={m.bulan} value={m.bulan}>
                            {formatMonth(m.bulan)}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#d49b28] mb-1.5">
                        Sampai Bulan
                      </label>
                      <select
                        value={toBulan}
                        onChange={(e) => setToBulan(e.target.value)}
                        required
                        className="w-full bg-[#081c12] border border-[#2a6e3f] rounded-xl px-3.5 py-3 text-sm text-[#f4ede0]"
                      >
                        {toOptions.map((m) => (
                          <option key={m.bulan} value={m.bulan}>
                            {formatMonth(m.bulan)}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Ringkasan Nominal Rentang */}
                  <div className="px-4 py-3 rounded-xl bg-[#0e3320]/70 border border-[#d49b28]/40 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="text-[#a0b8a0]">
                      Dipilih: <strong className="text-[#f4ede0]">{selectedMonths.length} bulan</strong> (
                      {selectedMonths.map((m) => formatMonth(m.bulan)).join(', ')})
                    </span>
                    <span className="text-sm font-black text-[#f5b324]">
                      Total: {formatRp(totalSelectedNominal)}
                    </span>
                  </div>

                  {/* 4. Upload Bukti Transfer */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#d49b28] mb-1.5">
                      Upload Bukti Transfer (JPG, PNG, WEBP, PDF · Maks 5 MB)
                    </label>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,application/pdf"
                      onChange={(e) => setFile(e.target.files?.[0] || null)}
                      required
                      className="w-full bg-[#081c12] border border-[#2a6e3f] rounded-xl px-4 py-2.5 text-sm text-[#f4ede0] file:mr-4 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-[#164e2d] file:text-[#fde047] file:text-xs file:font-bold"
                    />
                  </div>

                  {submitErr && (
                    <p className="text-xs text-red-300 bg-red-900/30 border border-red-500/40 rounded-xl px-4 py-2.5">
                      ⚠️ {submitErr}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting || selectedMonths.length === 0}
                    className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#d49b28] to-[#f5b324] text-[#081c12] text-sm font-bold uppercase tracking-wider cursor-pointer disabled:opacity-50"
                  >
                    {submitting
                      ? 'Mengunggah Bukti...'
                      : `Kirim Bukti Kas (${selectedMonths.length} Bulan · ${formatRp(totalSelectedNominal)})`}
                  </button>
                </>
              )}
            </>
          )}

          {submitMsg && (
            <p className="text-xs text-emerald-300 bg-emerald-900/30 border border-emerald-500/40 rounded-xl px-4 py-2.5">
              ✅ {submitMsg}
            </p>
          )}
        </form>
      </main>

      <Footer />
    </div>
  );
}

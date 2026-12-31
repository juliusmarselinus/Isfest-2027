'use client';

import React, { useState, FormEvent } from 'react';
import Navbar from '@/app/components/layout/Navbar';
import Footer from '@/app/components/layout/Footer';
import CustomSelect from '@/app/components/oprecpanitia/CustomSelect';
import { KAS_KODE_UNIK, KAS_NOMINAL_PER_BULAN } from '@/lib/kas-config';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Compass,
  Loader2,
  Upload,
  Wallet,
} from 'lucide-react';

interface PanitiaInfo {
  nim: string;
  nama: string;
  divisi: string;
  jabatan: string;
}

interface KasMonth {
  bulan: string;
  nominal: number | null;
  daysLate?: number;
  denda?: number;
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

const formatMonthShort = (dateStr: string) => {
  const d = new Date(`${dateStr}T00:00:00`);
  return d.toLocaleDateString('id-ID', { month: 'long' });
};

export default function KasPublicPage() {
  const [step, setStep] = useState<1 | 2>(1);
  const [query, setQuery] = useState('');
  const [checking, setChecking] = useState(false);
  const [lookupError, setLookupError] = useState('');

  const [panitia, setPanitia] = useState<PanitiaInfo | null>(null);
  const [months, setMonths] = useState<KasMonth[]>([]);
  const [payments, setPayments] = useState<KasPayment[]>([]);

  const [jumlahBulan, setJumlahBulan] = useState<number>(1);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [submitMsg, setSubmitMsg] = useState('');
  const [submitErr, setSubmitErr] = useState('');

  async function fetchPanitiaAndProceed(targetQuery: string, advanceStep: boolean) {
    const clean = targetQuery.replace(/\D/g, '').trim();
    if (!clean || clean.length < 4) {
      setLookupError('Masukkan NIM kamu (minimal 4 digit angka, tanpa 0 di depan juga boleh).');
      return;
    }

    setChecking(true);
    setLookupError('');
    setSubmitErr('');
    if (advanceStep) setSubmitMsg('');

    try {
      const res = await fetch(`/api/bayar-kas?q=${encodeURIComponent(clean)}`);
      const data = await res.json();
      if (!res.ok) {
        setLookupError(data.error || 'Data panitia tidak ditemukan.');
        return;
      }

      setPanitia(data.panitia);
      setMonths(data.months || []);
      setPayments(data.payments || []);
      setJumlahBulan(1);
      setConfirmed(false);
      if (advanceStep) setStep(2);
    } catch {
      setLookupError('Gagal menghubungi server. Coba lagi.');
    } finally {
      setChecking(false);
    }
  }

  function handleStep1Submit(e: FormEvent) {
    e.preventDefault();
    fetchPanitiaAndProceed(query, true);
  }

  // Hanya bulan yang sudah berstatus 'verified' oleh BPH yang hilang/terkunci.
  // Jika masih 'pending' atau 'rejected', bulan tetap muncul.
  const verifiedMonths = new Set(
    payments.filter((p) => p.status === 'verified').map((p) => p.bulan)
  );
  const availableMonths = months.filter((m) => !verifiedMonths.has(m.bulan));

  const clampedCount = Math.min(jumlahBulan, availableMonths.length);
  const selectedMonths = availableMonths.slice(0, clampedCount);
  const fromBulan = selectedMonths[0]?.bulan || '';
  const toBulan = selectedMonths[selectedMonths.length - 1]?.bulan || '';
  const kasSubtotal = selectedMonths.length * KAS_NOMINAL_PER_BULAN;
  const dendaSubtotal = selectedMonths.reduce((sum, m) => sum + Number(m.denda || 0), 0);
  const kodeUnik = selectedMonths.length > 0 ? KAS_KODE_UNIK : 0;
  const totalSelectedNominal = kasSubtotal + dendaSubtotal + kodeUnik;

  // Build rich dropdown options showing exact month ranges & total (kas + denda + kode unik 001 per transaksi)
  const monthCountOptions = availableMonths.map((_, idx) => {
    const count = idx + 1;
    const slice = availableMonths.slice(0, count);
    const first = slice[0].bulan;
    const last = slice[slice.length - 1].bulan;
    const sliceKas = count * KAS_NOMINAL_PER_BULAN;
    const sliceDenda = slice.reduce((sum, m) => sum + Number(m.denda || 0), 0);
    const sliceTotal = sliceKas + sliceDenda + KAS_KODE_UNIK;
    const rangeText =
      count === 1
        ? formatMonth(first)
        : `${formatMonthShort(first)} - ${formatMonth(last)}`;
    return {
      value: String(count),
      label: `${count} Bulan (${formatRp(sliceTotal)})`,
      sublabel:
        sliceDenda > 0
          ? `${rangeText} · denda ${formatRp(sliceDenda)} + kode unik 001`
          : `${rangeText} · kode unik 001`,
    };
  });

  const handleFileChange = (picked: File | null) => {
    setFile(picked);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    if (picked && picked.type.startsWith('image/')) {
      setPreviewUrl(URL.createObjectURL(picked));
    } else {
      setPreviewUrl(null);
    }
  };

  async function handleStep2Submit(e: FormEvent) {
    e.preventDefault();
    if (!panitia || !fromBulan || !toBulan || !file || selectedMonths.length === 0 || !confirmed) return;

    setSubmitting(true);
    setSubmitErr('');
    setSubmitMsg('');
    try {
      const fd = new FormData();
      fd.append('nim', panitia.nim);
      fd.append('fromBulan', fromBulan);
      fd.append('toBulan', toBulan);
      fd.append('file', file);

      const res = await fetch('/api/bayar-kas', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) {
        setSubmitErr(data.error || 'Gagal mengirim bukti kas');
        return;
      }

      handleFileChange(null);
      setConfirmed(false);
      setQuery('');
      setPanitia(null);
      setMonths([]);
      setPayments([]);
      setSubmitMsg(
        `Terima kasih, ${panitia.nama}! Pembayaran kas untuk ${data.count} bulan (${formatRp(
          data.grandTotal ?? data.count * KAS_NOMINAL_PER_BULAN + KAS_KODE_UNIK
        )}) telah diterima dan menunggu verifikasi BPH.`
      );
      setStep(1);
    } catch {
      setSubmitErr('Terjadi kesalahan saat mengunggah bukti');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="relative min-h-screen flex flex-col bg-[#081c12] text-[#f4ede0]">
      {/* Full-Size Bright Scenic Terraced Jungle Background */}
      <div aria-hidden="true" className="fixed inset-0 z-0 pointer-events-none">
        <div
          className="absolute inset-0 bg-cover md:bg-[length:100%_100%] bg-center bg-no-repeat"
          style={{ backgroundImage: 'url(/assets/adventure/kas-bg.webp)' }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(4,12,8,0.28) 0%, rgba(4,12,8,0.12) 50%, rgba(4,12,8,0.38) 100%)',
          }}
        />
      </div>

      <Navbar />

      <main className="relative z-10 flex-1 pt-36 sm:pt-40 pb-20 px-4 max-w-xl mx-auto w-full">
        <div className="w-full rounded-3xl border border-white/30 ring-1 ring-inset ring-white/15 bg-[#04120a]/20 p-6 sm:p-9 shadow-[0_20px_60px_rgba(0,0,0,0.45)] space-y-6">
          {/* Header */}
          <div className="text-center space-y-2 border-b border-white/20 pb-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#05150c]/75 border border-[#d49b28]/55 text-[11px] font-bold uppercase tracking-wider text-[#fde047]">
              <Wallet className="w-3.5 h-3.5" />
              <span>Portal Uang Kas Panitia</span>
            </div>
            <h1
              className="text-2xl sm:text-3xl font-black text-[#fff8ea] tracking-wide drop-shadow-[0_3px_12px_rgba(0,0,0,0.85)]"
              style={{ fontFamily: 'Cinzel, serif' }}
            >
              FORM <span className="text-[#fde047]">KAS PANITIA</span>
            </h1>
          </div>

          {step === 1 ? (
            /* STEP 1: INPUT NIM / NAMA */
            <form onSubmit={handleStep1Submit} className="space-y-5">
              <label className="block space-y-1.5">
                <span className="block text-[11px] font-bold uppercase tracking-[0.12em] text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)]">
                  NIM Panitia <span className="text-[#fde047]">*</span>
                </span>
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value.replace(/\D/g, '').slice(0, 11));
                    if (lookupError) setLookupError('');
                  }}
                  placeholder="Ketik NIM kamu (mis: 111989 atau 00000111989)..."
                  required
                  className="w-full rounded-xl bg-[#05150c]/78 border border-[#d49b28]/40 px-4 py-3 text-sm font-mono text-[#fff8ea] placeholder-[#9dc0a6]/75 focus:outline-none focus:border-[#fde047] focus:bg-[#05150c]/92 transition-colors"
                />
              </label>

              {lookupError && (
                <p className="text-xs text-red-100 bg-red-950/75 border border-red-400/55 rounded-xl px-4 py-2.5">
                  ⚠️ {lookupError}
                </p>
              )}

              {submitMsg && (
                <div className="p-4 rounded-xl bg-emerald-950/75 border border-emerald-400/55 text-emerald-100 text-xs flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{submitMsg}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={checking || !query.trim()}
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-xl bg-gradient-to-r from-[#fde047] via-[#facc15] to-[#f5b324] hover:brightness-105 text-[#06180e] text-xs font-black uppercase tracking-[0.14em] shadow-[0_0_24px_rgba(250,204,21,0.35)] cursor-pointer disabled:opacity-50"
              >
                {checking ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Mencari Data Panitia...</span>
                  </>
                ) : (
                  <>
                    <span>Lanjutkan</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          ) : (
            /* STEP 2: DATA TERKUNCI (DISABLED) + PILIH JUMLAH BULAN + BUKTI + KONFIRMASI */
            <form onSubmit={handleStep2Submit} className="space-y-5">
              {/* Identitas Panitia (Disabled / Tidak Bisa Diedit) */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label className="block space-y-1">
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-white drop-shadow">
                    Nama Panitia
                  </span>
                  <input
                    type="text"
                    value={panitia?.nama || ''}
                    disabled
                    className="w-full rounded-xl bg-[#05150c]/70 border border-white/25 px-3 py-2 text-xs font-semibold text-white/90 cursor-not-allowed"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-white drop-shadow">
                    NIM
                  </span>
                  <input
                    type="text"
                    value={panitia?.nim || ''}
                    disabled
                    className="w-full rounded-xl bg-[#05150c]/70 border border-white/25 px-3 py-2 text-xs font-mono font-semibold text-[#fde047] cursor-not-allowed"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-white drop-shadow">
                    Divisi
                  </span>
                  <input
                    type="text"
                    value={panitia?.divisi || ''}
                    disabled
                    className="w-full rounded-xl bg-[#05150c]/70 border border-white/25 px-3 py-2 text-xs font-semibold text-[#f5b324] cursor-not-allowed"
                  />
                </label>
              </div>

              {/* Riwayat status pembayaran jika ada */}
              {payments.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {payments.map((p) => (
                    <span
                      key={p.id}
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                        p.status === 'verified'
                          ? 'bg-emerald-900/65 border-emerald-400/50 text-emerald-200'
                          : p.status === 'rejected'
                            ? 'bg-red-900/65 border-red-400/50 text-red-200'
                            : 'bg-amber-900/65 border-amber-400/50 text-amber-200'
                      }`}
                    >
                      {formatMonth(p.bulan)} ({p.status})
                    </span>
                  ))}
                </div>
              )}

              {availableMonths.length === 0 ? (
                <div className="p-4 rounded-xl bg-emerald-950/70 border border-emerald-400/50 text-emerald-200 text-xs text-center font-semibold">
                  ✅ Semua bulan kas yang tersedia sudah terverifikasi lunas oleh BPH.
                </div>
              ) : (
                <>
                  {/* Pilih Jumlah Bulan (CustomSelect bertema adventure + daftar bulan) */}
                  <div className="space-y-2.5">
                    <div className="space-y-1.5">
                      <span className="block text-[11px] font-bold uppercase tracking-[0.12em] text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)]">
                        Mau Bayar Berapa Bulan? <span className="text-[#fde047]">*</span>
                      </span>
                      <CustomSelect
                        value={String(clampedCount)}
                        placeholder="Pilih Jumlah Bulan"
                        options={monthCountOptions}
                        onChange={(val) => setJumlahBulan(Number(val))}
                      />
                    </div>

                    <div className="px-4 py-3.5 rounded-xl bg-[#05150c]/80 border border-[#d49b28]/45 space-y-2 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[#e6f2e8]">
                          Bulan:{' '}
                          <strong className="text-[#fff8ea]">
                            {selectedMonths.map((m) => formatMonth(m.bulan)).join(', ')}
                          </strong>
                        </span>
                        <span className="text-[#b7d3bd]">
                          Kas: {selectedMonths.length} × {formatRp(KAS_NOMINAL_PER_BULAN)} ={' '}
                          <strong className="text-[#fff8ea]">{formatRp(kasSubtotal)}</strong>
                        </span>
                      </div>

                      {dendaSubtotal > 0 && (
                        <div className="flex items-center justify-between gap-2 text-amber-300 border-t border-white/10 pt-2">
                          <span>Denda telat (&gt; tgl 25, Rp 2.000/hari, maks Rp 20.000/bln)</span>
                          <strong className="font-mono">+ {formatRp(dendaSubtotal)}</strong>
                        </div>
                      )}

                      <div className="flex items-center justify-between gap-2 text-[#b7d3bd] border-t border-white/10 pt-2">
                        <span>Kode Unik Transaksi (001 · per 1x bayar)</span>
                        <strong className="font-mono text-[#fff8ea]">+ {formatRp(kodeUnik)}</strong>
                      </div>

                      <div className="flex items-center justify-between gap-2 border-t border-white/10 pt-2">
                        <span className="text-[#b7d3bd] font-semibold">Total Pembayaran</span>
                        <span className="text-base font-black text-[#fde047]">
                          {formatRp(totalSelectedNominal)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Upload Bukti Foto */}
                  <div className="space-y-2">
                    <label className="block space-y-1.5">
                      <span className="block text-[11px] font-bold uppercase tracking-[0.12em] text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)]">
                        Upload Bukti Foto Transfer (JPG, JPEG, PNG){' '}
                        <span className="text-[#fde047]">*</span>
                      </span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png"
                        onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
                        required
                        className="w-full rounded-xl bg-[#05150c]/85 border border-[#d49b28]/40 px-4 py-2.5 text-sm text-[#f4ede0] file:mr-4 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-[#164e2d] file:text-[#fde047] file:text-xs file:font-bold cursor-pointer"
                      />
                    </label>

                    {previewUrl && (
                      <div className="rounded-xl border border-white/25 bg-black/45 p-3 flex items-center gap-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={previewUrl}
                          alt="Preview Bukti Transfer"
                          className="w-16 h-16 object-cover rounded-lg border border-[#d49b28]/40"
                        />
                        <div className="text-xs text-[#e6f2e8] min-w-0">
                          <p className="font-bold text-[#fde047] flex items-center gap-1.5">
                            <Upload className="w-3.5 h-3.5" />
                            <span>Bukti siap diunggah</span>
                          </p>
                          <p className="truncate text-[#b7d3bd]">{file?.name}</p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Konfirmasi */}
                  <label
                    className={`flex items-start gap-3 p-3.5 rounded-xl border transition-all cursor-pointer ${
                      confirmed
                        ? 'bg-emerald-950/70 border-emerald-400/60 text-[#fff8ea]'
                        : 'bg-[#05150c]/75 border-white/20 hover:border-[#fde047]/50 text-[#e6f2e8]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={confirmed}
                      onChange={(e) => setConfirmed(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded accent-[#f5b324] cursor-pointer shrink-0"
                    />
                    <span className="text-xs leading-relaxed">
                      Saya konfirmasi pembayaran kas sebesar{' '}
                      <strong className="text-[#fde047]">{formatRp(totalSelectedNominal)}</strong> untuk{' '}
                      <strong>{selectedMonths.length} bulan</strong> atas nama{' '}
                      <strong>{panitia?.nama}</strong> ({panitia?.divisi}) sudah benar dan siap dikirim ke
                      panel Admin BPH.
                    </span>
                  </label>
                </>
              )}

              {submitErr && (
                <p className="text-xs text-red-100 bg-red-950/75 border border-red-400/55 rounded-xl px-4 py-2.5">
                  ⚠️ {submitErr}
                </p>
              )}

              {submitMsg && (
                <div className="p-4 rounded-xl bg-emerald-950/75 border border-emerald-400/55 text-emerald-100 text-xs flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{submitMsg}</span>
                </div>
              )}

              <div className="flex items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setStep(1);
                    setSubmitErr('');
                    setSubmitMsg('');
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-3 rounded-xl bg-[#05150c]/80 hover:bg-[#0e3320] border border-white/25 text-xs font-bold uppercase tracking-wider text-[#e6f2e8] cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Ganti Panitia</span>
                </button>

                {availableMonths.length > 0 && (
                  <button
                    type="submit"
                    disabled={submitting || !file || !confirmed || selectedMonths.length === 0}
                    className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-gradient-to-r from-[#fde047] via-[#facc15] to-[#f5b324] hover:brightness-105 text-[#06180e] text-xs font-black uppercase tracking-[0.12em] shadow-[0_0_24px_rgba(250,204,21,0.35)] cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed transition-all"
                  >
                    <Compass className="w-4 h-4" />
                    <span>
                      {submitting
                        ? 'Mengunggah...'
                        : `Konfirmasi & Kirim (${formatRp(totalSelectedNominal)})`}
                    </span>
                  </button>
                )}
              </div>
            </form>
          )}
        </div>
      </main>

      <div className="relative z-10">
        <Footer />
      </div>
    </div>
  );
}

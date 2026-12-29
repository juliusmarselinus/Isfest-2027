'use client';

import React, { useEffect, useState, FormEvent } from 'react';
import Link from 'next/link';
import confetti from 'canvas-confetti';
import {
  CheckCircle2,
  Compass,
  Lock,
  AlertCircle,
  Loader2,
  ArrowLeft,
  ArrowRight,
  Check,
} from 'lucide-react';
import Step1Identity from './Step1Identity';
import Step2Divisions from './Step2Divisions';
import Step3Motivation from './Step3Motivation';
import Step4Confirm, { CommitmentChecks } from './Step4Confirm';
import {
  Division,
  isPortfolioDivision,
  LINE_GROUP_URL,
  OprecFormValues,
  STEP_BACKGROUNDS,
  SubmittedData,
} from './types';

const STEP_LABELS = [
  { num: 1, title: 'Data Diri' },
  { num: 2, title: 'Divisi' },
  { num: 3, title: 'Profil' },
  { num: 4, title: 'Finalisasi' },
];

const INITIAL_VALUES: OprecFormValues = {
  nama_lengkap: '',
  nim: '',
  email_student: '',
  program_studi: '',
  angkatan: '',
  line_id: '',
  username_instagram: '',
  divisi_1: '',
  alasan_divisi_1: '',
  pengetahuan_divisi_1: '',
  portofolio_1: '',
  divisi_2: '',
  alasan_divisi_2: '',
  pengetahuan_divisi_2: '',
  portofolio_2: '',
  kelebihan: '',
  kekurangan: '',
  pengalaman_organisasi: '',
  tahu_isfest: '',
  alasan_masuk_isfest: '',
};

const INITIAL_CHECKS: CommitmentChecks = {
  dataValid: false,
  attendInterview: false,
  commitDuty: false,
  joinedLine: false,
};

export default function OprecFormClient() {
  const [loading, setLoading] = useState(true);
  const [isOpen, setIsOpen] = useState(false);
  const [divisions, setDivisions] = useState<Division[]>([]);
  const [loadError, setLoadError] = useState('');

  const [step, setStep] = useState<number>(1);
  const [values, setValues] = useState<OprecFormValues>(INITIAL_VALUES);
  const [checks, setChecks] = useState<CommitmentChecks>(INITIAL_CHECKS);

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [errorField, setErrorField] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<SubmittedData | null>(null);

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const res = await fetch('/api/oprec', { cache: 'no-store' });
        const data = await res.json();
        if (!active) return;
        setIsOpen(Boolean(data.open));
        setDivisions(data.divisions || []);
        if (!res.ok && data.error) {
          setLoadError(data.error);
        }
      } catch {
        if (active) setLoadError('Gagal memuat status pendaftaran panitia.');
      } finally {
        if (active) setLoading(false);
      }
    }
    init();
    return () => {
      active = false;
    };
  }, []);

  function updateField<K extends keyof OprecFormValues>(key: K, value: OprecFormValues[K]) {
    setValues((prev) => ({ ...prev, [key]: value }));
    if (formError) setFormError('');
    if (errorField === key) setErrorField(null);
  }

  function toggleCheck(key: keyof CommitmentChecks) {
    setChecks((prev) => ({ ...prev, [key]: !prev[key] }));
    if (formError) setFormError('');
    if (errorField === key) setErrorField(null);
  }

  function focusErrorField(field: string) {
    requestAnimationFrame(() => {
      const container = document.querySelector(`[data-field="${field}"]`);
      if (!container) return;
      container.scrollIntoView({ behavior: 'smooth', block: 'center' });
      const target = container.querySelector<HTMLElement>('input, textarea, button');
      target?.focus({ preventScroll: true });
    });
  }

  function validateStep(targetStep: number): { field: string; message: string } | null {
    const req = (field: string, v: string, label: string) =>
      !v.trim() ? { field, message: `${label} wajib diisi.` } : null;

    if (targetStep === 1) {
      return (
        req('nama_lengkap', values.nama_lengkap, 'Nama Lengkap') ||
        req('nim', values.nim, 'NIM') ||
        (!/^\d+$/.test(values.nim.trim())
          ? { field: 'nim', message: 'NIM harus berupa angka saja.' }
          : null) ||
        req('email_student', values.email_student, 'Email Student UMN') ||
        (!values.email_student.trim().toLowerCase().endsWith('@student.umn.ac.id')
          ? {
              field: 'email_student',
              message: 'Email wajib menggunakan Email Student UMN (@student.umn.ac.id).',
            }
          : null) ||
        req('program_studi', values.program_studi, 'Program Studi') ||
        req('angkatan', values.angkatan, 'Angkatan') ||
        req('line_id', values.line_id, 'ID LINE') ||
        req('username_instagram', values.username_instagram, 'Username Instagram')
      );
    }

    if (targetStep === 2) {
      const needPorto1 = isPortfolioDivision(values.divisi_1);
      const needPorto2 = isPortfolioDivision(values.divisi_2);
      return (
        req('divisi_1', values.divisi_1, 'Pilihan Divisi 1') ||
        req('alasan_divisi_1', values.alasan_divisi_1, 'Alasan Memilih Divisi 1') ||
        req('pengetahuan_divisi_1', values.pengetahuan_divisi_1, 'Pengetahuan tentang Divisi 1') ||
        (needPorto1
          ? req('portofolio_1', values.portofolio_1, `Link Portofolio ${values.divisi_1}`)
          : null) ||
        req('divisi_2', values.divisi_2, 'Pilihan Divisi 2') ||
        (values.divisi_1 === values.divisi_2
          ? { field: 'divisi_2', message: 'Pilihan Divisi 1 dan Divisi 2 harus berbeda.' }
          : null) ||
        req('alasan_divisi_2', values.alasan_divisi_2, 'Alasan Memilih Divisi 2') ||
        req('pengetahuan_divisi_2', values.pengetahuan_divisi_2, 'Pengetahuan tentang Divisi 2') ||
        (needPorto2
          ? req('portofolio_2', values.portofolio_2, `Link Portofolio ${values.divisi_2}`)
          : null)
      );
    }

    if (targetStep === 3) {
      return (
        req('kelebihan', values.kelebihan, 'Kelebihan Diri') ||
        req('kekurangan', values.kekurangan, 'Kekurangan Diri') ||
        req('pengalaman_organisasi', values.pengalaman_organisasi, 'Pengalaman Organisasi / Kepanitiaan') ||
        req('tahu_isfest', values.tahu_isfest, 'Sumber Info ISFEST 2027') ||
        req('alasan_masuk_isfest', values.alasan_masuk_isfest, 'Alasan Ingin Masuk ISFEST 2027')
      );
    }

    if (targetStep === 4) {
      if (!checks.dataValid) {
        return { field: 'dataValid', message: 'Centang pernyataan kebenaran data terlebih dahulu.' };
      }
      if (!checks.attendInterview) {
        return { field: 'attendInterview', message: 'Centang kesediaan mengikuti wawancara terlebih dahulu.' };
      }
      if (!checks.commitDuty) {
        return { field: 'commitDuty', message: 'Centang pernyataan komitmen panitia terlebih dahulu.' };
      }
      if (!checks.joinedLine) {
        return { field: 'joinedLine', message: 'Centang konfirmasi grup LINE calon panitia terlebih dahulu.' };
      }
    }

    return null;
  }

  function handleNext() {
    const err = validateStep(step);
    if (err) {
      setFormError(err.message);
      setErrorField(err.field);
      focusErrorField(err.field);
      return;
    }
    setFormError('');
    setErrorField(null);
    setStep((s) => Math.min(4, s + 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handlePrev() {
    setFormError('');
    setErrorField(null);
    setStep((s) => Math.max(1, s - 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (step < 4) {
      handleNext();
      return;
    }

    const err = validateStep(4);
    if (err) {
      setFormError(err.message);
      setErrorField(err.field);
      focusErrorField(err.field);
      return;
    }

    setFormError('');
    setErrorField(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/oprec', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...values,
          angkatan: Number(values.angkatan),
          portofolio_1: isPortfolioDivision(values.divisi_1)
            ? values.portofolio_1.trim() || null
            : null,
          portofolio_2: isPortfolioDivision(values.divisi_2)
            ? values.portofolio_2.trim() || null
            : null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 403) {
          setIsOpen(false);
        }
        setFormError(data.error || 'Gagal mengirim pendaftaran. Coba lagi.');
        return;
      }

      setSubmitted(data.registration);
      confetti({
        particleCount: 90,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#fde047', '#f5b324', '#22c55e', '#f4ede0'],
      });
    } catch {
      setFormError('Gagal menghubungi server. Periksa koneksi internetmu.');
    } finally {
      setSubmitting(false);
    }
  }

  const activeBgStep = submitted ? 4 : step;
  const progressPercent = ((step - 1) / (STEP_LABELS.length - 1)) * 100;
  const allChecked =
    checks.dataValid && checks.attendInterview && checks.commitDuty && checks.joinedLine;

  if (loading) {
    return (
      <div
        className="rounded-3xl border border-white/15 bg-[#0f2c1f]/75 p-6 sm:p-10 space-y-6 animate-pulse"
        aria-busy="true"
        aria-label="Memuat formulir Open Recruitment"
      >
        <div className="flex flex-col items-center space-y-3 border-b border-white/10 pb-6">
          <div className="w-40 h-6 rounded-full bg-[#164e2d]/80" />
          <div className="w-64 h-8 rounded-xl bg-[#164e2d]/70" />
          <div className="w-80 max-w-full h-4 rounded-lg bg-[#164e2d]/50" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="h-12 rounded-xl bg-[#164e2d]/60" />
          <div className="h-12 rounded-xl bg-[#164e2d]/60" />
          <div className="h-12 rounded-xl bg-[#164e2d]/50" />
          <div className="h-12 rounded-xl bg-[#164e2d]/50" />
        </div>
        <div className="h-28 rounded-2xl bg-[#164e2d]/45" />
        <div className="flex justify-end">
          <div className="w-36 h-11 rounded-xl bg-[#164e2d]/80" />
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Dynamic Background per Step (Pagi -> Siang -> Sore -> Malam) */}
      <div aria-hidden="true" className="fixed inset-0 z-0 pointer-events-none">
        {Object.entries(STEP_BACKGROUNDS).map(([numStr, bg]) => {
          const isCurrent = Number(numStr) === activeBgStep;
          return (
            <div
              key={numStr}
              className={`absolute inset-0 bg-cover md:bg-[length:100%_100%] bg-center bg-no-repeat transition-opacity duration-700 ease-in-out ${
                isCurrent ? 'opacity-100' : 'opacity-0'
              }`}
              style={{ backgroundImage: `url(${bg.src})` }}
            />
          );
        })}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(4,12,8,0.28) 0%, rgba(4,12,8,0.12) 50%, rgba(4,12,8,0.38) 100%)',
          }}
        />
      </div>

      {/* Foreground Content */}
      <div className="relative z-10">
        {loadError ? (
          <div className="rounded-3xl border border-red-500/45 bg-[#140d0c]/55 p-8 text-center shadow-2xl">
            <AlertCircle className="w-10 h-10 text-red-400 mx-auto mb-3" />
            <h2 className="text-lg font-bold text-[#f4ede0] mb-1">Terjadi Kesalahan</h2>
            <p className="text-sm text-red-200/90 mb-5">{loadError}</p>
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#164e2d]/70 border border-[#d49b28]/50 text-xs font-bold uppercase tracking-wider text-[#fde047]"
            >
              <ArrowLeft className="w-4 h-4" />
              Kembali ke Beranda
            </Link>
          </div>
        ) : !isOpen ? (
          <div className="rounded-3xl border border-[#d49b28]/50 bg-[#05140c]/55 p-8 sm:p-12 text-center shadow-[0_20px_60px_rgba(0,0,0,0.55)]">
            <div className="w-16 h-16 rounded-2xl bg-[#164e2d]/65 border border-[#d49b28]/60 flex items-center justify-center mx-auto mb-5">
              <Lock className="w-8 h-8 text-[#f5b324]" />
            </div>
            <h2
              className="text-2xl sm:text-3xl font-black text-[#fde047] tracking-wide mb-3"
              style={{ fontFamily: 'Cinzel, serif' }}
            >
              PENDAFTARAN PANITIA DITUTUP
            </h2>
            <p className="max-w-lg mx-auto text-sm text-[#e6f2e8] leading-relaxed mb-7">
              Open Recruitment Panitia <strong className="text-[#fff8ea]">ISFEST 2027</strong> saat ini sedang
              tidak dibuka. Pantau terus informasi terbaru di media sosial resmi kami atau jelajahi divisi yang ada!
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#d49b28]/50 bg-[#0a2317]/75 hover:bg-[#164e2d] text-xs font-bold uppercase tracking-wider text-[#f4ede0] transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                Kembali ke Home
              </Link>
              <Link
                href="/divisi"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#d49b28] to-[#f5b324] text-[#081c12] text-xs font-black uppercase tracking-wider shadow-lg hover:brightness-110 transition-all"
              >
                <Compass className="w-4 h-4" />
                Lihat Divisi Panitia
              </Link>
            </div>
          </div>
        ) : submitted ? (
          <div className="rounded-3xl border border-emerald-400/50 bg-[#05140c]/55 p-8 sm:p-12 text-center shadow-[0_20px_60px_rgba(0,0,0,0.65)]">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-400/60 flex items-center justify-center mx-auto mb-5">
              <CheckCircle2 className="w-9 h-9 text-emerald-400" />
            </div>
            <h2
              className="text-2xl sm:text-3xl font-black text-[#fde047] tracking-wide mb-2"
              style={{ fontFamily: 'Cinzel, serif' }}
            >
              PENDAFTARAN BERHASIL!
            </h2>
            <p className="text-sm text-[#e6f2e8] max-w-lg mx-auto mb-6">
              Terima kasih, <strong className="text-[#fff8ea]">{submitted.nama_lengkap}</strong>! Berkas
              pendaftaran Open Recruitment Panitia ISFEST 2027 kamu telah kami terima.
            </p>

            <div className="max-w-md mx-auto bg-[#04140b]/65 border border-[#2a6e3f] rounded-xl p-5 text-left text-xs space-y-2 mb-6">
              <div className="flex justify-between">
                <span className="text-[#a0b8a0]">NIM</span>
                <span className="font-mono font-bold text-[#f4ede0]">{submitted.nim}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#a0b8a0]">Pilihan Divisi 1</span>
                <span className="font-bold text-[#fde047]">{submitted.divisi_1}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#a0b8a0]">Pilihan Divisi 2</span>
                <span className="font-bold text-[#f5b324]">{submitted.divisi_2}</span>
              </div>
            </div>

            <p className="text-xs text-[#d7e8da] mb-6 max-w-md mx-auto">
              {LINE_GROUP_URL
                ? 'Jangan lupa bergabung ke grup LINE resmi calon panitia untuk info jadwal wawancara.'
                : 'Tim BPH & HRD akan menghubungi kamu melalui ID LINE atau Email Student untuk informasi grup LINE & jadwal wawancara.'}
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3">
              {LINE_GROUP_URL && (
                <a
                  href={LINE_GROUP_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#05140c] text-xs font-black uppercase tracking-wider shadow-lg transition-colors"
                >
                  Gabung Grup LINE
                </a>
              )}
              <Link
                href="/"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#fde047] to-[#f5b324] text-[#081c12] text-xs font-black uppercase tracking-wider shadow-lg hover:scale-105 transition-transform"
              >
                <Compass className="w-4 h-4" />
                Kembali ke Beranda
              </Link>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="rounded-3xl border border-white/30 ring-1 ring-inset ring-white/15 bg-[#04120a]/15 p-6 sm:p-10 shadow-[0_20px_60px_rgba(0,0,0,0.45)] space-y-7"
          >
            {/* Header & Connected Progress Bar inside Clear Glass Frame */}
            <div className="text-center space-y-5">
              <div className="space-y-1.5">
                <p className="text-[11px] font-bold tracking-[0.25em] uppercase text-[#fde047] drop-shadow">
                  ISFEST 2027
                </p>
                <div className="w-12 h-px bg-[#fde047]/60 mx-auto" />
                <h1
                  className="text-2xl sm:text-4xl font-black text-[#fff8ea] tracking-wider pt-1 drop-shadow-[0_3px_12px_rgba(0,0,0,0.85)]"
                  style={{ fontFamily: 'Cinzel, serif' }}
                >
                  DAFTAR <span className="text-[#fde047]">PANITIA</span>
                </h1>
                <p className="text-[11px] sm:text-xs font-medium tracking-[0.2em] uppercase text-[#e6f2e8] drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
                  OPEN RECRUITMENT · {STEP_BACKGROUNDS[step]?.label}
                </p>
              </div>

              {/* Connected Progress Bar */}
              <div className="max-w-xl mx-auto px-2 pt-1">
                <div className="relative flex items-start justify-between">
                  {/* Base Track */}
                  <div
                    aria-hidden="true"
                    className="absolute top-4 left-6 right-6 h-1 rounded-full bg-white/20 overflow-hidden"
                  >
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-[#f5b324] to-[#fde047] transition-all duration-500 ease-out"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>

                  {STEP_LABELS.map((item) => {
                    const isActive = item.num === step;
                    const isDone = item.num < step;
                    return (
                      <button
                        key={item.num}
                        type="button"
                        onClick={() => {
                          if (item.num < step) {
                            setFormError('');
                            setStep(item.num);
                          }
                        }}
                        disabled={item.num > step}
                        className={`relative z-10 flex flex-col items-center gap-1.5 w-16 sm:w-20 group ${
                          item.num < step ? 'cursor-pointer' : 'cursor-default'
                        }`}
                      >
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-black border-2 transition-all duration-300 ${
                            isActive
                              ? 'bg-gradient-to-br from-[#fde047] to-[#f5b324] border-[#fff8ea] text-[#06180e] scale-110 shadow-[0_0_18px_rgba(253,224,71,0.7)]'
                              : isDone
                              ? 'bg-emerald-500 border-emerald-200 text-[#05140c] shadow-[0_0_12px_rgba(16,185,129,0.5)] group-hover:scale-105'
                              : 'bg-[#06180f]/85 border-white/30 text-white/70'
                          }`}
                        >
                          {isDone ? <Check className="w-4 h-4 stroke-[3]" /> : item.num}
                        </div>
                        <span
                          className={`text-[10px] sm:text-[11px] font-bold uppercase tracking-wider drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)] ${
                            isActive
                              ? 'text-[#fde047]'
                              : isDone
                              ? 'text-emerald-300'
                              : 'text-white/70'
                          }`}
                        >
                          {item.title}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {formError && (
              <div className="p-3.5 rounded-xl bg-red-950/75 border border-red-400/55 text-red-100 text-xs sm:text-sm flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-red-300 shrink-0 mt-0.5" />
                <span>{formError}</span>
              </div>
            )}

            {/* Modular Step Content */}
            {step === 1 && <Step1Identity values={values} errorField={errorField} onChange={updateField} />}
            {step === 2 && (
              <Step2Divisions
                values={values}
                divisions={divisions}
                errorField={errorField}
                onChange={updateField}
              />
            )}
            {step === 3 && <Step3Motivation values={values} errorField={errorField} onChange={updateField} />}
            {step === 4 && (
              <Step4Confirm
                checks={checks}
                errorField={errorField}
                onToggleCheck={toggleCheck}
                onJumpToStep={(target) => {
                  setFormError('');
                  setErrorField(null);
                  setStep(target);
                }}
              />
            )}

            {/* Navigation Buttons */}
            <div className="pt-4 flex items-center justify-between gap-3 border-t border-[#fde047]/20">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={handlePrev}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#04140b]/65 hover:bg-[#0a2317]/85 border border-[#d49b28]/45 text-xs font-bold uppercase tracking-wider text-[#f4ede0] transition-all cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Sebelumnya
                </button>
              ) : (
                <div />
              )}

              {step < 4 ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#fde047] via-[#facc15] to-[#f5b324] hover:brightness-105 text-[#06180e] text-xs font-black uppercase tracking-[0.14em] shadow-[0_0_20px_rgba(250,204,21,0.35)] hover:scale-[1.02] transition-all cursor-pointer"
                >
                  <span>Selanjutnya</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={submitting || !allChecked}
                  className="inline-flex items-center gap-2 px-7 py-3 rounded-xl bg-gradient-to-r from-[#fde047] via-[#facc15] to-[#f5b324] hover:brightness-105 text-[#06180e] text-xs font-black uppercase tracking-[0.14em] shadow-[0_0_24px_rgba(250,204,21,0.45)] hover:scale-[1.02] transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Mengirim...
                    </>
                  ) : (
                    <>
                      <Compass className="w-4 h-4" />
                      Kirim Pendaftaran
                    </>
                  )}
                </button>
              )}
            </div>
          </form>
        )}
      </div>
    </>
  );
}

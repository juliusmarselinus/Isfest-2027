'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { Competition, COMPETITIONS_DATA } from '@/lib/competitions-data';
import {
  DEFAULT_REGISTRATION_SETTINGS,
  type LombaKey,
  type RegistrationSettings,
} from '@/lib/registration-settings';
import CompetitionIcon from '../shared/CompetitionIcon';
import confetti from 'canvas-confetti';
import {
  X,
  Copy,
  CheckCheck,
  Upload,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  AlertCircle,
  Sparkles,
  User,
  Loader2,
  Check,
  Eye,
  EyeOff,
  Info,
} from 'lucide-react';

interface RegistrationModalProps {
  initialCompetition?: Competition | null;
  isOpen?: boolean;
  asPage?: boolean;
  onStepChange?: (step: 1 | 2 | 3 | 4 | 5) => void;
  onClose: () => void;
}

export default function RegistrationModal({
  initialCompetition,
  isOpen = true,
  asPage = false,
  onStepChange,
  onClose,
}: RegistrationModalProps) {
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);

  useEffect(() => {
    onStepChange?.(step);
  }, [step, onStepChange]);

  const [selectedCompId, setSelectedCompId] = useState<string>(
    initialCompetition?.id || COMPETITIONS_DATA[0].id
  );
  const [regSettings, setRegSettings] = useState<RegistrationSettings>(DEFAULT_REGISTRATION_SETTINGS);

  useEffect(() => {
    if (initialCompetition?.id) {
      setSelectedCompId(initialCompetition.id);
    }
  }, [initialCompetition?.id]);

  useEffect(() => {
    fetch('/api/register/status', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data?.settings) return;
        const s = data.settings as RegistrationSettings;
        setRegSettings(s);
        setSelectedCompId((curr) => {
          if (s.lombaOpen[curr as LombaKey]) return curr;
          const firstOpen = COMPETITIONS_DATA.find((c) => s.lombaOpen[c.id as LombaKey]);
          return firstOpen ? firstOpen.id : curr;
        });
      })
      .catch(() => {});
  }, []);

  // Step 2: Identitas Tim
  const [teamName, setTeamName] = useState('');
  const [teamPassword, setTeamPassword] = useState('');
  const [showTeamPassword, setShowTeamPassword] = useState(false);
  const [institution, setInstitution] = useState('');
  const [domisiliTim, setDomisiliTim] = useState('');
  const [jenjang, setJenjang] = useState('');

  // Step 3: Ketua & Anggota
  const [leaderName, setLeaderName] = useState('');
  const [leaderEmail, setLeaderEmail] = useState('');
  const [leaderWhatsapp, setLeaderWhatsapp] = useState('');
  const [leaderIdNumber, setLeaderIdNumber] = useState('');
  const [leaderGameId, setLeaderGameId] = useState('');
  const [leaderKtmFile, setLeaderKtmFile] = useState<File | null>(null);

  const [members, setMembers] = useState<
    Array<{ name: string; email: string; phone: string; idNum: string; gameId: string; ktmFile?: File | null }>
  >([{ name: '', email: '', phone: '', idNum: '', gameId: '', ktmFile: null }]);

  // Step 4: Pembayaran & Bukti
  const [paymentProofFile, setPaymentProofFile] = useState<File | null>(null);
  const [paymentProofPreview, setPaymentProofPreview] = useState<string | null>(null);
  const [followProofFile, setFollowProofFile] = useState<File | null>(null);
  const [followProofPreview, setFollowProofPreview] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formError, setFormError] = useState<string | null>(null);
  const [registrationCode, setRegistrationCode] = useState('');

  if (isOpen === false) return null;

  const currentCompetition =
    COMPETITIONS_DATA.find((c) => c.id === selectedCompId) || COMPETITIONS_DATA[0];

  const activeWave =
    currentCompetition.waves.find((w) => w.status === 'active') || currentCompetition.waves[0];

  const isEsport = currentCompetition.categoryType === 'esport';

  const copyText = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleProofChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setFormError('Ukuran berkas bukti maksimal 5 MB.');
        return;
      }
      setFormError(null);
      setPaymentProofFile(file);
      const url = URL.createObjectURL(file);
      setPaymentProofPreview(url);
    }
  };

  const handleFollowProofChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setFormError('Ukuran berkas bukti follow maksimal 5 MB.');
        return;
      }
      setFormError(null);
      setFollowProofFile(file);
      setFollowProofPreview(URL.createObjectURL(file));
    }
  };

  const addMember = () => {
    if (members.length + 1 < currentCompetition.maxMembers) {
      setMembers([...members, { name: '', email: '', phone: '', idNum: '', gameId: '', ktmFile: null }]);
    }
  };

  const removeMember = (index: number) => {
    setMembers(members.filter((_, idx) => idx !== index));
  };

  const updateMember = (index: number, field: string, value: string) => {
    const updated = [...members];
    updated[index] = { ...updated[index], [field]: value };
    setMembers(updated);
  };

  const validateStep2 = () => {
    if (!teamName.trim()) {
      setFormError('Nama tim wajib diisi.');
      return false;
    }
    if (teamName.trim().length < 5 || teamName.trim().length > 15) {
      setFormError('Nama tim harus 5–15 karakter.');
      return false;
    }
    if (!teamPassword || teamPassword.length < 6) {
      setFormError('Kata sandi tim minimal 6 karakter.');
      return false;
    }
    if (!institution.trim()) {
      setFormError('Asal sekolah / universitas wajib diisi.');
      return false;
    }
    if (!domisiliTim.trim()) {
      setFormError('Domisili tim (Kota / Kabupaten) wajib diisi.');
      return false;
    }
    if (!jenjang.trim()) {
      setFormError('Jenjang wajib dipilih.');
      return false;
    }
    setFormError(null);
    return true;
  };

  const validateStep3 = () => {
    if (!leaderName.trim()) {
      setFormError('Nama lengkap ketua tim wajib diisi.');
      return false;
    }
    if (!leaderWhatsapp.trim()) {
      setFormError('Nomor WhatsApp aktif ketua wajib diisi.');
      return false;
    }
    if (!leaderEmail.trim() || !leaderEmail.includes('@')) {
      setFormError('Email aktif ketua tim wajib diisi dengan benar.');
      return false;
    }
    if (isEsport && !leaderGameId.trim()) {
      setFormError('In-Game Nickname & ID Tag ketua tim wajib diisi.');
      return false;
    }
    if (!isEsport && !leaderIdNumber.trim()) {
      setFormError('NIM atau NISN ketua tim wajib diisi.');
      return false;
    }
    setFormError(null);
    return true;
  };

  const isSelectedCompOpen = regSettings.lombaOpen[selectedCompId as LombaKey] ?? true;
  const anyCompOpen = COMPETITIONS_DATA.some((c) => regSettings.lombaOpen[c.id as LombaKey]);
  const hasClosedComp = COMPETITIONS_DATA.some((c) => !regSettings.lombaOpen[c.id as LombaKey]);
  const filledContacts = regSettings.contacts.filter((cp) => cp.name || cp.no_wa);

  const handleNext = () => {
    setFormError(null);
    if (step === 1) {
      if (!isSelectedCompOpen) {
        setFormError('Pendaftaran untuk cabang lomba ini sedang ditutup.');
        return;
      }
      setStep(2);
    } else if (step === 2) {
      if (validateStep2()) setStep(3);
    } else if (step === 3) {
      if (validateStep3()) setStep(4);
    }
  };

  const handleFinalSubmit = async () => {
    setFormError(null);
    setIsSubmitting(true);

    try {
      const formData = new FormData();
      formData.append('competitionId', currentCompetition.id);
      formData.append('competitionTitle', currentCompetition.title);
      formData.append('categoryType', currentCompetition.categoryType);
      formData.append('teamName', teamName);
      formData.append('teamPassword', teamPassword);
      formData.append('institution', institution);
      formData.append('domisiliTim', domisiliTim);
      formData.append('jenjang', jenjang);
      formData.append('leaderName', leaderName);
      formData.append('leaderEmail', leaderEmail);
      formData.append('leaderPhone', leaderWhatsapp);
      formData.append('leaderIdNumber', leaderIdNumber || '-');
      formData.append('leaderGameId', leaderGameId || '-');
      formData.append('totalAmount', String(activeWave?.price || 0));
      formData.append(
        'members',
        JSON.stringify(members.map(({ name, email, phone, idNum, gameId }) => ({ name, email, phone, idNum, gameId })))
      );
      if (paymentProofFile) {
        formData.append('paymentProof', paymentProofFile);
      }
      if (followProofFile) {
        formData.append('followProof', followProofFile);
      }
      if (!isEsport) {
        if (leaderKtmFile) {
          formData.append('leaderKtm', leaderKtmFile);
        }
        members.forEach((m, idx) => {
          if (m.name.trim() && m.ktmFile) {
            formData.append(`memberKtm_${idx}`, m.ktmFile);
          }
        });
      }

      const res = await fetch('/api/register', {
        method: 'POST',
        body: formData,
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Gagal menyimpan pendaftaran.');
      }

      const code =
        json.data?.registrationCode ||
        `ISFEST27-${currentCompetition.id.toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;
      setRegistrationCode(code);
      setStep(5);

      try {
        confetti({
          particleCount: 140,
          spread: 95,
          origin: { y: 0.55 },
          colors: ['#E5A93C', '#F2E2BA', '#164e2d', '#22c55e', '#ffffff'],
        });
      } catch {
        // fallback
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Terjadi gangguan saat mendaftar. Silakan coba lagi.';
      setFormError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const stepItems = [
    { num: 1, label: 'Pilih Lomba' },
    { num: 2, label: 'Nama Tim' },
    { num: 3, label: 'Anggota Tim' },
    { num: 4, label: 'Pembayaran' },
  ];

  const inputClass =
    'w-full px-3.5 py-2.5 rounded-lg border border-black/40 border-b-white/5 bg-[#140E0A]/90 text-xs sm:text-sm text-[#F2E2BA] placeholder-[#8F7D6B] shadow-[inset_0_2px_6px_rgba(0,0,0,0.55)] focus:border-[#E5A93C] focus:outline-none transition-colors';

  const formCard = (
    <div
      onClick={(e) => e.stopPropagation()}
      className={`relative w-full rounded-2xl border border-[#4A3728] bg-gradient-to-b from-[#261C15] to-[#17110C] shadow-[0_24px_65px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,224,178,0.14)] overflow-hidden flex flex-col text-[#F2E2BA] ${
        asPage ? 'max-w-3xl mx-auto' : 'max-w-2xl max-h-[94vh]'
      }`}
    >
      {/* Header */}
      <div className="p-4 sm:p-6 border-b border-white/10 bg-[#1B140E]/90 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <div className="relative w-11 h-11 rounded-xl bg-[#140E0A] border border-[#A67C52]/45 flex items-center justify-center shadow-[inset_0_2px_6px_rgba(0,0,0,0.6)] shrink-0 overflow-hidden p-1">
            <Image
              src="/logo isfest/logo-isfest.png"
              alt="ISFEST 2027 Logo"
              width={38}
              height={38}
              className="object-contain"
            />
          </div>
          <div>
            <span className="text-[10px] tracking-[0.18em] uppercase text-[#E5A93C] font-bold block mb-0.5">
              PENDAFTARAN RESMI ISFEST 2027
            </span>
            <h3 className="font-serif text-lg sm:text-xl text-[#F2E2BA] font-bold leading-tight">
              {step === 1 && 'Pilih Cabang Lomba'}
              {step === 2 && 'Identitas Tim & Asal Instansi'}
              {step === 3 && 'Data Ketua & Anggota Tim'}
              {step === 4 && 'Pembayaran & Bukti Transfer'}
              {step === 5 && 'Pendaftaran Berhasil!'}
            </h3>
          </div>
        </div>

        {!asPage && (
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-[#C7B8A6] hover:text-[#F2E2BA] border border-white/10 transition-colors cursor-pointer shrink-0"
            aria-label="Tutup formulir pendaftaran"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Stepper Bar */}
      {step < 5 && (
        <div data-tour="daftar-stepper" className="bg-[#140E0A]/80 px-4 sm:px-6 py-3.5 border-b border-white/10">
          <div className="grid grid-cols-4 gap-2">
            {stepItems.map((item) => {
              const isActive = step === item.num;
              const isDone = step > item.num;
              const canClick =
                item.num === 1 ||
                (item.num === 2 && (step > 2 || validateStep2Silent(teamName, teamPassword, institution, domisiliTim, jenjang))) ||
                (item.num === 3 &&
                  (step > 3 || (validateStep2Silent(teamName, teamPassword, institution, domisiliTim, jenjang) && validateStep3Silent(leaderName, leaderWhatsapp, leaderEmail, isEsport, leaderGameId, leaderIdNumber)))) ||
                (item.num === 4 &&
                  validateStep2Silent(teamName, teamPassword, institution, domisiliTim, jenjang) &&
                  validateStep3Silent(leaderName, leaderWhatsapp, leaderEmail, isEsport, leaderGameId, leaderIdNumber));

              return (
                <button
                  key={item.num}
                  type="button"
                  disabled={!canClick && !isActive && !isDone}
                  onClick={() => {
                    if (item.num === 1) setStep(1);
                    else if (item.num === 2 && (step > 2 || validateStep2())) setStep(2);
                    else if (item.num === 3 && (step > 3 || (validateStep2() && validateStep3()))) setStep(3);
                    else if (item.num === 4 && validateStep2() && validateStep3()) setStep(4);
                  }}
                  className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-[11px] font-semibold transition-all border ${
                    isActive
                      ? 'bg-[#E5A93C] text-[#1F1711] border-[#FFE29A]/50 font-bold shadow-sm cursor-pointer'
                      : isDone
                      ? 'bg-[#261C15] text-[#F2E2BA] border-[#A67C52]/40 hover:border-[#E5A93C]/60 cursor-pointer'
                      : 'bg-white/[0.03] text-[#8F7D6B] border-white/5 cursor-not-allowed'
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded-full text-[10px] flex items-center justify-center shrink-0 ${
                      isActive
                        ? 'bg-[#1F1711] text-[#E5A93C]'
                        : isDone
                        ? 'bg-[#4ADE80]/20 text-[#4ADE80]'
                        : 'bg-white/10 text-[#8F7D6B]'
                    }`}
                  >
                    {isDone ? <Check className="w-2.5 h-2.5" /> : item.num}
                  </span>
                  <span className="truncate hidden sm:inline">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Error Alert */}
      {formError && (
        <div className="mx-4 sm:mx-6 mt-4 p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 flex items-center gap-2 text-xs text-rose-200 font-medium animate-in fade-in">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{formError}</span>
        </div>
      )}

      {/* Form Body */}
      <div className="p-5 sm:p-6 overflow-y-auto hide-scrollbar flex-1 space-y-5 text-xs sm:text-sm">
        {/* TAHAP 1: PILIH LOMBA */}
        {step === 1 && (
          <div data-tour="daftar-step-1" className="space-y-4 animate-in fade-in duration-150">
            <div>
              <span className="text-[11px] tracking-wider text-[#E5A93C] uppercase block font-bold mb-0.5">
                Langkah 1 dari 4
              </span>
              <h4 className="font-serif text-lg sm:text-xl text-[#F2E2BA] font-bold">
                Pilih Cabang Lomba yang Ingin Kamu Ikuti
              </h4>
              <p className="text-xs text-[#C7B8A6] mt-0.5">
                Tentukan jalur trail yang akan diikuti oleh timmu.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {COMPETITIONS_DATA.map((comp) => {
                const isCompOpen = regSettings.lombaOpen[comp.id as LombaKey] ?? true;
                const isSelected = comp.id === selectedCompId && isCompOpen;
                const compWave = comp.waves.find((w) => w.status === 'active') || comp.waves[0];
                const compAcademic = comp.categoryType === 'academic';

                if (!isCompOpen) {
                  return (
                    <div
                      key={comp.id}
                      className="text-left p-4 rounded-xl border border-rose-500/25 bg-[#140E0A]/65 flex items-start gap-3.5"
                    >
                      <div className="w-10 h-10 rounded-lg bg-[#261C15]/70 text-[#E5A93C]/50 border border-white/10 flex items-center justify-center shrink-0">
                        <CompetitionIcon name={comp.iconName} className="w-5 h-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded border opacity-75 ${
                              compAcademic
                                ? 'bg-[#12291C] border-[#34D399]/35 text-[#86EFAC]'
                                : 'bg-[#2E1B09] border-[#F59E0B]/40 text-[#FCD34D]'
                            }`}
                          >
                            {comp.category}
                          </span>
                          <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-rose-950/80 border border-rose-500/40 text-rose-300">
                            Ditutup
                          </span>
                        </div>
                        <h5 className="font-serif text-sm font-bold text-[#F2E2BA]/75 leading-tight truncate">
                          {comp.title}
                        </h5>
                        <p className="text-[11px] font-semibold text-[#E5A93C]/80 mt-0.5">
                          {comp.members}
                        </p>
                        <p className="text-[11px] text-[#C7B8A6]/75 mt-1 leading-relaxed">
                          Pendaftaran cabang lomba ini sedang ditutup.
                        </p>

                        {filledContacts.length > 0 && (
                          <div className="mt-2.5 pt-2 border-t border-white/10 space-y-1.5">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-[#E5A93C]">
                              Hubungi CP:
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                              {filledContacts.map((cp, idx) => {
                                const cleanWa = cp.no_wa.replace(/[^0-9]/g, '');
                                const waUrl = cleanWa
                                  ? `https://wa.me/${cleanWa.startsWith('0') ? '62' + cleanWa.slice(1) : cleanWa}`
                                  : '';
                                return waUrl ? (
                                  <a
                                    key={idx}
                                    href={waUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#261C15] hover:bg-[#36271C] border border-[#E5A93C]/35 text-[10px] font-semibold text-[#F2E2BA] transition"
                                  >
                                    <span>{cp.name || `CP ${idx + 1}`}</span>
                                    <span className="text-[#E5A93C] font-mono">({cp.no_wa})</span>
                                  </a>
                                ) : (
                                  <span
                                    key={idx}
                                    className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#261C15] border border-white/10 text-[10px] text-[#C7B8A6]"
                                  >
                                    {cp.name || `CP ${idx + 1}`} {cp.no_wa ? `(${cp.no_wa})` : ''}
                                  </span>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                }

                return (
                  <button
                    key={comp.id}
                    type="button"
                    onClick={() => setSelectedCompId(comp.id)}
                    className={`text-left p-4 rounded-xl border transition-all flex items-start gap-3.5 cursor-pointer ${
                      isSelected
                        ? 'bg-[#2E2218] border-[#E5A93C] ring-1 ring-[#E5A93C]/50 shadow-[0_8px_24px_rgba(229,169,60,0.14)]'
                        : 'bg-[#140E0A]/80 border-white/10 hover:border-[#A67C52]/50'
                    }`}
                  >
                    <div className="w-10 h-10 rounded-lg bg-[#261C15] text-[#E5A93C] border border-[#A67C52]/40 flex items-center justify-center shrink-0">
                      <CompetitionIcon name={comp.iconName} className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                            compAcademic
                              ? 'bg-[#12291C] border-[#34D399]/35 text-[#86EFAC]'
                              : 'bg-[#2E1B09] border-[#F59E0B]/40 text-[#FCD34D]'
                          }`}
                        >
                          {comp.category}
                        </span>
                        <span className="text-xs font-bold text-[#E5A93C]">{compWave.price}</span>
                      </div>
                      <h5 className="font-serif text-sm font-bold text-[#F2E2BA] leading-tight truncate">
                        {comp.title}
                      </h5>
                      <p className="text-[11px] font-semibold text-[#E5A93C] mt-0.5">
                        {comp.members}
                      </p>
                      <p className="text-[11px] text-[#C7B8A6] line-clamp-2 mt-1 leading-relaxed">
                        {comp.tagline}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* TAHAP 2: IDENTITAS TIM */}
        {step === 2 && (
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
                <span className="text-[10px] text-[#8F7D6B] font-bold block uppercase tracking-wider">
                  Cabang Lomba Dipilih
                </span>
                <span className="font-serif font-bold text-[#F2E2BA] text-sm">
                  {currentCompetition.title}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setStep(1)}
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
                  className={inputClass}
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
                    className={`${inputClass} pr-10`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowTeamPassword((s) => !s)}
                    aria-label={showTeamPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8F7D6B] hover:text-[#E5A93C] cursor-pointer"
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
                  className={inputClass}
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
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#E5A93C] mb-1.5">
                    <span>Jenjang <span className="text-rose-400">*</span></span>
                  </label>
                  <select
                    value={jenjang}
                    onChange={(e) => setJenjang(e.target.value)}
                    className={inputClass}
                  >
                    <option value="" className="bg-[#140E0A] text-[#8F7D6B]">
                      Pilih Jenjang...
                    </option>
                    <option value="SMA/SMK" className="bg-[#140E0A] text-[#F2E2BA]">
                      SMA / SMK / Sederajat
                    </option>
                    <option value="Mahasiswa" className="bg-[#140E0A] text-[#F2E2BA]">
                      Mahasiswa / Perguruan Tinggi
                    </option>
                    <option value="Umum" className="bg-[#140E0A] text-[#F2E2BA]">
                      Umum
                    </option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAHAP 3: KETUA & ANGGOTA */}
        {step === 3 && (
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
                <span className="font-bold text-[#F2E2BA] text-xs uppercase tracking-wider">
                  Ketua Tim
                </span>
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
                    className={inputClass}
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
                    className={inputClass}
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
                    className={inputClass}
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
                    className={inputClass}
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
                  Anggota Tambahan ({members.length} dari maks {currentCompetition.maxMembers - 1} anggota)
                </span>
                {members.length + 1 < currentCompetition.maxMembers && (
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
                <div
                  key={idx}
                  className="p-3.5 rounded-xl border border-white/10 bg-[#140E0A]/75 space-y-2.5"
                >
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
                      className={inputClass}
                    />
                    <input
                      type="text"
                      value={mem.phone}
                      onChange={(e) => updateMember(idx, 'phone', e.target.value)}
                      placeholder="No WhatsApp"
                      className={inputClass}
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
                        onChange={(e) => {
                          const file = e.target.files?.[0] || null;
                          setMembers((prev) =>
                            prev.map((row, i) => (i === idx ? { ...row, ktmFile: file } : row))
                          );
                        }}
                        className="w-full text-[11px] text-[#C7B8A6] file:mr-3 file:py-1 file:px-2.5 file:rounded-lg file:border file:border-[#A67C52]/40 file:bg-[#261C15] file:text-[#E5A93C] file:font-semibold file:cursor-pointer"
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAHAP 4: PEMBAYARAN & BUKTI */}
        {step === 4 && (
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
                  <span className="text-base sm:text-lg font-mono font-bold text-[#F2E2BA]">
                    883-129-4401
                  </span>
                  <span className="text-[11px] block text-[#C7B8A6]">
                    a.n. PANITIA ISFEST UMN 2027
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => copyText('8831294401')}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#E5A93C] hover:bg-[#F4C45D] text-[11px] text-[#1F1711] font-bold cursor-pointer transition-colors"
                >
                  {copiedCode ? <CheckCheck className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedCode ? 'Disalin' : 'Salin'}</span>
                </button>
              </div>
              <div className="flex items-center justify-between text-xs pt-2.5 border-t border-white/10">
                <span className="text-[#C7B8A6]">Total Biaya Pendaftaran:</span>
                <span className="font-serif text-lg font-bold text-[#E5A93C]">
                  {activeWave.price}
                </span>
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
                      <input type="file" accept="image/*,.pdf" onChange={handleProofChange} className="hidden" />
                    </label>
                  </div>
                ) : (
                  <label className="cursor-pointer block py-3">
                    <Upload className="w-7 h-7 text-[#E5A93C] mx-auto mb-2" />
                    <span className="block font-semibold text-xs text-[#F2E2BA] mb-1">
                      Bukti Transfer Pembayaran
                    </span>
                    <span className="block text-[11px] text-[#8F7D6B]">
                      JPG, PNG, WEBP, atau PDF (maks. 5 MB)
                    </span>
                    <input type="file" accept="image/*,.pdf" onChange={handleProofChange} className="hidden" />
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
                      <input type="file" accept="image/*" onChange={handleFollowProofChange} className="hidden" />
                    </label>
                  </div>
                ) : (
                  <label className="cursor-pointer block py-3">
                    <Upload className="w-7 h-7 text-[#E5A93C] mx-auto mb-2" />
                    <span className="block font-semibold text-xs text-[#F2E2BA] mb-1">
                      Bukti Follow IG @isfest_umn
                    </span>
                    <span className="block text-[11px] text-[#8F7D6B]">
                      Screenshot bukti follow akun Instagram resmi
                    </span>
                    <input type="file" accept="image/*" onChange={handleFollowProofChange} className="hidden" />
                  </label>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAHAP 5: SUKSES */}
        {step === 5 && (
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
              <h4 className="font-serif text-xl sm:text-2xl text-[#F2E2BA] font-bold mb-1">
                Timmu Resmi Terdaftar!
              </h4>
              <p className="text-xs text-[#C7B8A6] max-w-md mx-auto">
                Tim <strong className="text-[#F2E2BA]">{teamName}</strong> sudah tercatat untuk cabang{' '}
                <strong className="text-[#E5A93C]">{currentCompetition.title}</strong>.
              </p>
            </div>

            {/* Summary Card */}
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
                  onClick={() => copyText(registrationCode)}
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
                <div><strong className="text-[#F2E2BA]">Cabang Lomba:</strong> {currentCompetition.title}</div>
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
        )}
      </div>

      {/* Footer Controls */}
      {step < 5 && (
        <div className="p-4 sm:px-6 border-t border-white/10 bg-[#1B140E]/90 flex items-center justify-between gap-3">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => {
                setFormError(null);
                setStep((step - 1) as 1 | 2 | 3 | 4);
              }}
              disabled={isSubmitting}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-semibold text-[#C7B8A6] hover:text-[#F2E2BA] bg-white/5 hover:bg-white/10 border border-white/10 cursor-pointer disabled:opacity-50 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Kembali</span>
            </button>
          ) : (
            <div />
          )}

          {step < 4 ? (
            <button
              type="button"
              onClick={handleNext}
              disabled={step === 1 && !isSelectedCompOpen}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[10px] text-xs font-bold tracking-wide text-[#1F1711] bg-gradient-to-b from-[#F4C45D] to-[#D4942E] border-t border-[#FFE29A]/60 border-b-[3px] border-b-[#8A5A14] hover:brightness-110 active:border-b-0 active:translate-y-[2px] cursor-pointer shadow-md transition-all disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <span>
                {step === 1 && 'Lanjut ke Nama Tim'}
                {step === 2 && 'Lanjut ke Anggota Tim'}
                {step === 3 && 'Lanjut ke Pembayaran'}
              </span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleFinalSubmit}
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[10px] text-xs font-bold tracking-wide text-[#1F1711] bg-gradient-to-b from-[#F4C45D] to-[#D4942E] border-t border-[#FFE29A]/60 border-b-[3px] border-b-[#8A5A14] hover:brightness-110 active:border-b-0 active:translate-y-[2px] cursor-pointer shadow-md transition-all disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>MENYIMPAN DATA...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  <span>KIRIM PENDAFTARAN</span>
                </>
              )}
            </button>
          )}
        </div>
      )}
    </div>
  );

  if (asPage) {
    return formCard;
  }

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-5 overflow-y-auto hide-scrollbar bg-black/60 animate-in fade-in duration-150"
    >
      {formCard}
    </div>
  );
}

function validateStep2Silent(
  teamName: string,
  teamPassword: string,
  institution: string,
  domisiliTim: string,
  jenjang: string
) {
  return Boolean(
    teamName.trim().length >= 3 &&
      teamPassword.length >= 6 &&
      institution.trim() &&
      domisiliTim.trim() &&
      jenjang.trim()
  );
}

function validateStep3Silent(
  leaderName: string,
  leaderWhatsapp: string,
  leaderEmail: string,
  isEsport: boolean,
  leaderGameId: string,
  leaderIdNumber: string
) {
  if (!leaderName.trim() || !leaderWhatsapp.trim() || !leaderEmail.trim() || !leaderEmail.includes('@')) {
    return false;
  }
  return isEsport ? Boolean(leaderGameId.trim()) : Boolean(leaderIdNumber.trim());
}

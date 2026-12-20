'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { Competition, COMPETITIONS_DATA } from '@/lib/competitions-data';
import CompetitionIcon from './CompetitionIcon';
import { CompassIcon, AdventureBadgeIcon, JungleLeafIcon } from './AdventureSvg';
import confetti from 'canvas-confetti';
import { 
  X, Check, Copy, CheckCheck, Upload, ArrowRight, ArrowLeft, 
  ShieldCheck, AlertCircle, Building2, Sparkles, User, CreditCard, Clock, Loader2
} from 'lucide-react';

interface RegistrationModalProps {
  initialCompetition?: Competition | null;
  isOpen?: boolean;
  asPage?: boolean;
  onClose: () => void;
}

export default function RegistrationModal({
  initialCompetition,
  isOpen = true,
  asPage = false,
  onClose,
}: RegistrationModalProps) {
  // 5 Steps (Adventure Jungle Expedition)
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);

  const [selectedCompId, setSelectedCompId] = useState<string>(
    initialCompetition?.id || COMPETITIONS_DATA[0].id
  );

  useEffect(() => {
    if (initialCompetition?.id) {
      setSelectedCompId(initialCompetition.id);
    }
  }, [initialCompetition?.id]);

  // Form State - Step 2: Identitas Tim
  const [teamName, setTeamName] = useState('');
  const [institution, setInstitution] = useState('');

  // Form State - Step 3: Ketua & Anggota
  const [leaderName, setLeaderName] = useState('');
  const [leaderEmail, setLeaderEmail] = useState('');
  const [leaderWhatsapp, setLeaderWhatsapp] = useState('');
  const [leaderIdNumber, setLeaderIdNumber] = useState('');
  const [leaderGameId, setLeaderGameId] = useState('');

  const [members, setMembers] = useState<Array<{ name: string; email: string; phone: string; idNum: string; gameId: string }>>([
    { name: '', email: '', phone: '', idNum: '', gameId: '' },
  ]);

  // Form State - Step 4: Pembayaran & Bukti
  const [paymentProofFile, setPaymentProofFile] = useState<File | null>(null);
  const [paymentProofPreview, setPaymentProofPreview] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Error Message
  const [formError, setFormError] = useState<string | null>(null);

  // Success State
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
        setFormError('Ukuran berkas bukti maksimal 5 MB!');
        return;
      }
      setFormError(null);
      setPaymentProofFile(file);
      const url = URL.createObjectURL(file);
      setPaymentProofPreview(url);
    }
  };

  const addMember = () => {
    if (members.length + 1 < currentCompetition.maxMembers) {
      setMembers([...members, { name: '', email: '', phone: '', idNum: '', gameId: '' }]);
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
      setFormError('Nama Tim Ekspedisi wajib diisi.');
      return false;
    }
    if (!institution.trim()) {
      setFormError('Asal instansi, universitas, sekolah, atau komunitas wajib diisi.');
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
      setFormError('In-Game Nickname & ID Tagline ketua tim wajib diisi.');
      return false;
    }
    if (!isEsport && !leaderIdNumber.trim()) {
      setFormError('NIM atau NISN ketua tim wajib diisi.');
      return false;
    }
    setFormError(null);
    return true;
  };

  const handleNext = () => {
    setFormError(null);
    if (step === 1) {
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
      formData.append('teamName', teamName);
      formData.append('institution', institution);
      formData.append('leaderName', leaderName);
      formData.append('leaderEmail', leaderEmail);
      formData.append('leaderPhone', leaderWhatsapp);
      formData.append('leaderIdNumber', leaderIdNumber || '-');
      formData.append('leaderGameId', leaderGameId || '-');
      formData.append('waveName', activeWave?.name || 'Early Bird');
      formData.append('totalAmount', String(activeWave?.price || 0));
      formData.append('members', JSON.stringify(members));
      if (paymentProofFile) {
        formData.append('paymentProof', paymentProofFile);
      }

      const res = await fetch('/api/register', {
        method: 'POST',
        body: formData,
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Gagal menyimpan pendaftaran ke database.');
      }

      const code = json.data?.registrationCode || `EXPEDITION-${currentCompetition.id.toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;
      setRegistrationCode(code);
      setStep(5);

      try {
        confetti({
          particleCount: 140,
          spread: 95,
          origin: { y: 0.55 },
          colors: ['#164e2d', '#f5b324', '#d49b28', '#22c55e', '#ffffff'],
        });
      } catch {
        // fallback
      }
    } catch (err: any) {
      setFormError(err.message || 'Terjadi gangguan saat mendaftar. Silakan coba kembali.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const formCard = (
      <div
        onClick={(e) => e.stopPropagation()}
        className={`relative w-full rounded-xl border border-[#d49b28]/60 shadow-[0_24px_60px_rgba(0,0,0,0.75)] overflow-hidden flex flex-col bg-[#fbf8f0] text-[#122416] ${
          asPage ? 'max-w-3xl mx-auto' : 'max-w-2xl max-h-[94vh]'
        }`}
      >
        {!asPage && (
          <>
            <div className="brass-pin pin-tl" />
            <div className="brass-pin pin-tr" />
            <div className="brass-pin pin-bl" />
            <div className="brass-pin pin-br" />
          </>
        )}

        {/* ── HEADER (EMERALD JUNGLE & GOLD) ── */}
        <div className="p-4 sm:p-5 border-b-2 border-[#164e2d] bg-gradient-to-r from-[#0a2618] via-[#164e2d] to-[#0a2618] text-[#fff8ea] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative w-11 h-11 rounded-lg bg-[#081c12] border border-[#f5b324]/70 flex items-center justify-center shadow-md shrink-0 overflow-hidden p-1">
              <Image
                src="/logo isfest/logo-isfest.png"
                alt="ISFEST 2027 Logo"
                width={38}
                height={38}
                className="object-contain"
              />
            </div>
            <div>
              <div className="flex items-center gap-1.5 mb-0.5">
                <span className="text-[10px] font-adventure tracking-widest uppercase text-[#f5b324] flex items-center gap-1 font-bold">
                  <span>PENDAFTARAN RESMI ISFEST 2027</span>
                </span>
              </div>
              <h3 className="font-adventure text-base sm:text-xl text-[#fff8ea] leading-tight font-black">
                {step === 1 && 'Tahap 1: Pilih Cabang Lomba'}
                {step === 2 && 'Tahap 2: Identitas Tim & Instansi'}
                {step === 3 && 'Tahap 3: Data Ketua & Anggota'}
                {step === 4 && 'Tahap 4: Pembayaran & Bukti Transfer'}
                {step === 5 && 'Pendaftaran Berhasil!'}
              </h3>
            </div>
          </div>

          {!asPage && (
            <button
              onClick={onClose}
              className="p-1.5 sm:p-2 rounded-lg bg-[#081c12] hover:bg-[#123824] text-[#fef08a] border border-[#d49b28]/60 transition-all cursor-pointer shrink-0 shadow-md"
              aria-label="Tutup formulir pendaftaran"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* ── STEP TABS ── */}
        {step < 5 && (
          <div className="bg-[#e9e1cd] px-3 sm:px-5 py-2.5 border-b-2 border-[#164e2d]/30">
            <div className="grid grid-cols-4 gap-1.5 text-center text-[10px] font-adventure font-bold">
              <button
                type="button"
                onClick={() => setStep(1)}
                className={`py-1.5 px-1 rounded-lg border-2 transition-all cursor-pointer ${
                  step === 1
                    ? 'bg-[#164e2d] text-[#fff8ea] border-[#d49b28] shadow-sm font-black'
                    : step > 1
                    ? 'text-[#164e2d] border-[#164e2d]/40 bg-[#fbf8f0]'
                    : 'text-[#5a6b5d] border-transparent opacity-60'
                }`}
              >
                1. ARENA LOMBA
              </button>

              <button
                type="button"
                onClick={() => {
                  if (step > 2 || validateStep2()) setStep(2);
                }}
                disabled={step < 2}
                className={`py-1.5 px-1 rounded-lg border-2 transition-all ${
                  step === 2
                    ? 'bg-[#164e2d] text-[#fff8ea] border-[#d49b28] shadow-sm font-black'
                    : step > 2
                    ? 'text-[#164e2d] border-[#164e2d]/40 bg-[#fbf8f0] cursor-pointer'
                    : 'text-[#5a6b5d] border-transparent cursor-not-allowed opacity-50'
                }`}
              >
                2. NAMA TIM
              </button>

              <button
                type="button"
                onClick={() => {
                  if (step > 3 || (validateStep2() && validateStep3())) setStep(3);
                }}
                disabled={step < 3}
                className={`py-1.5 px-1 rounded-lg border-2 transition-all ${
                  step === 3
                    ? 'bg-[#164e2d] text-[#fff8ea] border-[#d49b28] shadow-sm font-black'
                    : step > 3
                    ? 'text-[#164e2d] border-[#164e2d]/40 bg-[#fbf8f0] cursor-pointer'
                    : 'text-[#5a6b5d] border-transparent cursor-not-allowed opacity-50'
                }`}
              >
                3. PENJELAJAH
              </button>

              <button
                type="button"
                onClick={() => {
                  if (validateStep2() && validateStep3()) setStep(4);
                }}
                disabled={step < 4}
                className={`py-1.5 px-1 rounded-lg border-2 transition-all ${
                  step === 4
                    ? 'bg-[#164e2d] text-[#fff8ea] border-[#d49b28] shadow-sm font-black'
                    : 'text-[#5a6b5d] border-transparent cursor-not-allowed opacity-50'
                }`}
              >
                4. BUKTI TRANSFER
              </button>
            </div>

            {/* Progress line */}
            <div className="w-full bg-[#d0c5ad] h-1.5 rounded-full mt-2 overflow-hidden border border-[#164e2d]/20">
              <div
                className="bg-[#164e2d] h-full transition-all duration-300"
                style={{ width: `${(step / 4) * 100}%` }}
              />
            </div>
          </div>
        )}

        {/* ── ERROR ALERT ── */}
        {formError && (
          <div className="mx-4 sm:mx-6 mt-3 p-3 rounded-xl bg-rose-50 border-2 border-rose-600 flex items-center gap-2 text-xs text-rose-900 font-semibold animate-in fade-in">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{formError}</span>
          </div>
        )}

        {/* ── FORM CONTENT AREA ── */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-5 text-xs sm:text-sm bg-[#fbf8f0] text-[#162419]">

          {/* ═══════════════ TAHAP 1: PILIH LOMBA ═══════════════ */}
          {step === 1 && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div>
                <span className="text-[11px] font-adventure tracking-wider text-[#164e2d] uppercase block font-bold">
                  LANGKAH 1 DARI 4
                </span>
                <h4 className="font-adventure text-base sm:text-lg text-[#081c12] font-black">
                  PILIH 1 ARENA KOMPETISI UTAMA
                </h4>
                <p className="text-xs text-[#3a5240]">
                  Tentukan cabang lomba ekspedisi yang akan dihadapi oleh tim Anda.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {COMPETITIONS_DATA.map((comp) => {
                  const isSelected = comp.id === selectedCompId;
                  const compWave = comp.waves.find((w) => w.status === 'active') || comp.waves[0];
                  return (
                    <div
                      key={comp.id}
                      onClick={() => setSelectedCompId(comp.id)}
                      className={`p-3.5 rounded-xl border-2 transition-all cursor-pointer flex items-start gap-3 relative ${
                        isSelected
                          ? 'border-[#164e2d] bg-[#eef7f0] shadow-md ring-2 ring-[#f5b324]'
                          : 'border-[#cfc3ab] bg-white hover:border-[#164e2d]/60'
                      }`}
                    >
                      <div className="p-2 rounded-lg bg-[#081c12] text-[#f5b324] border border-[#d49b28] shrink-0">
                        <CompetitionIcon name={comp.iconName} className="w-5 h-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1 mb-1">
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#164e2d] text-[#fff8ea]">
                            {comp.category}
                          </span>
                          <span className="text-xs font-black text-[#164e2d]">
                            {compWave.price}
                          </span>
                        </div>
                        <h5 className="font-adventure text-sm font-black text-[#081c12] leading-tight truncate">
                          {comp.title}
                        </h5>
                        <p className="text-[11px] text-[#425948] line-clamp-2 mt-0.5">
                          {comp.tagline}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ═══════════════ TAHAP 2: IDENTITAS TIM ═══════════════ */}
          {step === 2 && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div>
                <span className="text-[11px] font-adventure tracking-wider text-[#164e2d] uppercase block font-bold">
                  LANGKAH 2 DARI 4
                </span>
                <h4 className="font-adventure text-base sm:text-lg text-[#081c12] font-black">
                  IDENTITAS TIM & ASAL INSTANSI
                </h4>
                <p className="text-xs text-[#3a5240]">
                  Beri nama regu penjelajah Anda dan cantumkan asal kampus, sekolah, atau komunitas.
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-[#eef7f0] border-2 border-[#164e2d] flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-[#164e2d] font-bold block uppercase">Lomba Dipilih:</span>
                  <span className="font-adventure font-black text-[#081c12] text-sm">{currentCompetition.title}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="text-xs text-[#164e2d] underline font-bold cursor-pointer"
                >
                  Ganti Lomba
                </button>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-[#081c12] mb-1">
                    Nama Tim Ekspedisi <span className="text-rose-600">*</span>
                  </label>
                  <input
                    type="text"
                    value={teamName}
                    onChange={(e) => setTeamName(e.target.value)}
                    placeholder="Contoh: Nusantara Explorer / Alpha Syndicate"
                    className="w-full p-2.5 rounded-lg border-2 border-[#cfc3ab] focus:border-[#164e2d] bg-white outline-none font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#081c12] mb-1">
                    Asal Universitas / Sekolah / Komunitas <span className="text-rose-600">*</span>
                  </label>
                  <input
                    type="text"
                    value={institution}
                    onChange={(e) => setInstitution(e.target.value)}
                    placeholder="Contoh: Universitas Multimedia Nusantara / SMA 1 Tangerang"
                    className="w-full p-2.5 rounded-lg border-2 border-[#cfc3ab] focus:border-[#164e2d] bg-white outline-none font-medium"
                  />
                </div>
              </div>
            </div>
          )}

          {/* ═══════════════ TAHAP 3: KETUA & ANGGOTA ═══════════════ */}
          {step === 3 && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div>
                <span className="text-[11px] font-adventure tracking-wider text-[#164e2d] uppercase block font-bold">
                  LANGKAH 3 DARI 4
                </span>
                <h4 className="font-adventure text-base sm:text-lg text-[#081c12] font-black">
                  DATA KETUA TIM & ANGGOTA PENJELAJAH
                </h4>
                <p className="text-xs text-[#3a5240]">
                  Ketua tim akan menjadi kontak utama panitia ISFEST 2027.
                </p>
              </div>

              {/* Data Ketua Tim */}
              <div className="p-4 rounded-xl border-2 border-[#164e2d] bg-white space-y-3">
                <div className="flex items-center gap-2 border-b border-[#cfc3ab] pb-2">
                  <User className="w-4 h-4 text-[#164e2d]" />
                  <span className="font-adventure font-black text-[#081c12] text-xs uppercase tracking-wide">
                    Ketua Tim Ekspedisi
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-[#081c12] mb-1">
                      Nama Lengkap Ketua <span className="text-rose-600">*</span>
                    </label>
                    <input
                      type="text"
                      value={leaderName}
                      onChange={(e) => setLeaderName(e.target.value)}
                      placeholder="Nama lengkap sesuai KTP/KTM"
                      className="w-full p-2 rounded-lg border border-[#cfc3ab] focus:border-[#164e2d] bg-[#fbf8f0] outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-[#081c12] mb-1">
                      WhatsApp Aktif <span className="text-rose-600">*</span>
                    </label>
                    <input
                      type="text"
                      value={leaderWhatsapp}
                      onChange={(e) => setLeaderWhatsapp(e.target.value)}
                      placeholder="08xxxxxxxxxx"
                      className="w-full p-2 rounded-lg border border-[#cfc3ab] focus:border-[#164e2d] bg-[#fbf8f0] outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-[#081c12] mb-1">
                      Email Aktif <span className="text-rose-600">*</span>
                    </label>
                    <input
                      type="email"
                      value={leaderEmail}
                      onChange={(e) => setLeaderEmail(e.target.value)}
                      placeholder="email@domain.com"
                      className="w-full p-2 rounded-lg border border-[#cfc3ab] focus:border-[#164e2d] bg-[#fbf8f0] outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-[#081c12] mb-1">
                      {isEsport ? 'In-Game Nickname & ID Tag' : 'NIM / NISN'} <span className="text-rose-600">*</span>
                    </label>
                    <input
                      type="text"
                      value={isEsport ? leaderGameId : leaderIdNumber}
                      onChange={(e) => isEsport ? setLeaderGameId(e.target.value) : setLeaderIdNumber(e.target.value)}
                      placeholder={isEsport ? 'Nick#1234' : '000000xxxxx'}
                      className="w-full p-2 rounded-lg border border-[#cfc3ab] focus:border-[#164e2d] bg-[#fbf8f0] outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Data Anggota */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-adventure font-black text-[#081c12] text-xs">
                    Anggota Tambahan ({members.length} dari maks {currentCompetition.maxMembers - 1} anggota)
                  </span>
                  {members.length + 1 < currentCompetition.maxMembers && (
                    <button
                      type="button"
                      onClick={addMember}
                      className="px-2.5 py-1 rounded bg-[#164e2d] text-[#fff8ea] text-[11px] font-bold cursor-pointer hover:bg-[#1f6b3e]"
                    >
                      + Tambah Anggota
                    </button>
                  )}
                </div>

                {members.map((mem, idx) => (
                  <div key={idx} className="p-3 rounded-xl border border-[#cfc3ab] bg-white space-y-2 relative">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-[#164e2d] uppercase">Anggota #{idx + 1}</span>
                      {members.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeMember(idx)}
                          className="text-[10px] text-rose-600 font-bold hover:underline"
                        >
                          Hapus
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={mem.name}
                        onChange={(e) => updateMember(idx, 'name', e.target.value)}
                        placeholder="Nama anggota"
                        className="p-1.5 rounded border border-[#cfc3ab] bg-[#fbf8f0] text-xs outline-none"
                      />
                      <input
                        type="text"
                        value={mem.phone}
                        onChange={(e) => updateMember(idx, 'phone', e.target.value)}
                        placeholder="No WhatsApp"
                        className="p-1.5 rounded border border-[#cfc3ab] bg-[#fbf8f0] text-xs outline-none"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ═══════════════ TAHAP 4: PEMBAYARAN & BUKTI ═══════════════ */}
          {step === 4 && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div>
                <span className="text-[11px] font-adventure tracking-wider text-[#164e2d] uppercase block font-bold">
                  LANGKAH 4 DARI 4
                </span>
                <h4 className="font-adventure text-base sm:text-lg text-[#081c12] font-black">
                  BIAYA REGISTRASI & UNGGAH BUKTI
                </h4>
                <p className="text-xs text-[#3a5240]">
                  Selesaikan transfer pendaftaran dan unggah resi untuk validasi tim Anda.
                </p>
              </div>

              {/* Rekening Tujuan */}
              <div className="p-4 rounded-xl border-2 border-[#d49b28] bg-gradient-to-r from-[#0a2618] to-[#164e2d] text-[#fff8ea]">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-bold text-[#f5b324] uppercase">Rekening Resmi Bendahara ISFEST:</span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-[#081c12] text-[#fef08a] font-bold">BCA</span>
                </div>
                <div className="flex items-center justify-between bg-[#081c12] p-2.5 rounded-lg border border-[#d49b28]/60 mb-2">
                  <div>
                    <span className="text-base sm:text-lg font-mono font-bold text-[#fef08a]">883-129-4401</span>
                    <span className="text-[10px] block text-[#cfdfd2]">a.n. PANITIA ISFEST UMN 2027</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyText('8831294401')}
                    className="px-2.5 py-1 rounded bg-[#f5b324] text-[10px] text-[#081c12] font-bold hover:bg-[#fcd34d]"
                  >
                    {copiedCode ? 'Disalin' : 'Salin'}
                  </button>
                </div>
                <div className="flex items-center justify-between text-xs pt-1 border-t border-[#164e2d]">
                  <span>Total Tagihan:</span>
                  <span className="text-base font-black text-[#fef08a]">
                    {activeWave.price}
                  </span>
                </div>
              </div>

              {/* Upload Dropzone */}
              <div className="p-5 rounded-xl border-2 border-dashed border-[#164e2d] bg-white text-center">
                {paymentProofPreview ? (
                  <div className="space-y-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={paymentProofPreview}
                      alt="Preview Bukti Pembayaran"
                      className="max-h-44 mx-auto rounded-lg object-contain border border-[#cfc3ab] shadow-md"
                    />
                    <div className="flex items-center justify-center gap-1.5 text-xs text-emerald-700 font-bold">
                      <ShieldCheck className="w-4 h-4" />
                      <span>Berkas bukti transfer siap diunggah ke penyimpanan Backblaze B2</span>
                    </div>
                    <label className="text-xs text-[#164e2d] hover:underline cursor-pointer font-bold inline-block">
                      Ganti Foto Resi
                      <input type="file" accept="image/*" onChange={handleProofChange} className="hidden" />
                    </label>
                  </div>
                ) : (
                  <label className="cursor-pointer block py-4">
                    <Upload className="w-8 h-8 text-[#164e2d] mx-auto mb-2 animate-bounce" />
                    <span className="block font-adventure font-black text-xs text-[#081c12] mb-1">
                      KLIK UNTUK UNGGAH BUKTI TRANSFER (OPSIONAL / JIKA SUDAH ADA)
                    </span>
                    <span className="block text-[10px] text-[#425948]">
                      Format JPG, PNG, atau WEBP maks 5 MB. Bisa juga diserahkan menyusul ke panitia.
                    </span>
                    <input type="file" accept="image/*" onChange={handleProofChange} className="hidden" />
                  </label>
                )}
              </div>
            </div>
          )}

          {/* ═══════════════ TAHAP 5: SUKSES (TERDAFTAR DI SUPABASE) ═══════════════ */}
          {step === 5 && (
            <div className="text-center space-y-4 py-3 animate-in zoom-in-95 duration-200">
              <div className="relative w-32 h-36 mx-auto">
                <Image
                  src="/assets/adventure/cat-mascot.webp"
                  alt="Mascot Champion"
                  fill
                  className="object-contain drop-shadow-xl animate-bounce duration-1000"
                />
              </div>

              <div>
                <span className="text-[10px] font-bold px-3 py-1 rounded-full bg-[#164e2d] text-[#fef08a] border border-[#d49b28] uppercase tracking-wider inline-block mb-1">
                  ★ REGISTRASI TERSIMPAN DI SUPABASE ★
                </span>
                <h4 className="font-adventure text-2xl sm:text-3xl text-[#081c12] font-black mb-1">
                  TIKET EKSPEDISI RESMI TERBIT!
                </h4>
                <p className="text-xs text-[#3a5240] max-w-md mx-auto font-medium">
                  Tim <strong className="text-[#164e2d]">{teamName}</strong> resmi terdaftar untuk cabang{' '}
                  <span className="font-bold text-[#081c12]">{currentCompetition.title}</span>.
                </p>
              </div>

              {/* Certificate Card */}
              <div className="p-4 sm:p-5 rounded-2xl border-2 border-[#d49b28] max-w-md mx-auto shadow-xl relative text-left bg-[#eef7f0]">
                <div className="border border-[#164e2d]/30 p-3.5 bg-white rounded-xl shadow-inner">
                  <div className="flex items-center justify-between border-b border-[#cfc3ab] pb-2 mb-2">
                    <span className="font-adventure text-[10px] text-[#164e2d] uppercase tracking-wider font-black">
                      KODE REGISTRASI RESMI
                    </span>
                    <span className="text-[10px] text-emerald-700 font-bold flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>Terdaftar</span>
                    </span>
                  </div>

                  <div className="flex items-center justify-between mb-3 bg-[#081c12] p-2.5 rounded-lg border border-[#d49b28]">
                    <span className="font-mono text-lg text-[#fef08a] font-black tracking-wider">
                      {registrationCode}
                    </span>
                    <button
                      type="button"
                      onClick={() => copyText(registrationCode)}
                      className="px-2.5 py-1 rounded bg-[#f5b324] text-[10px] text-[#081c12] flex items-center gap-1 hover:bg-[#fcd34d] cursor-pointer font-bold"
                    >
                      {copiedCode ? <CheckCheck className="w-3 h-3 text-[#081c12]" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedCode ? 'Disalin' : 'Salin'}</span>
                    </button>
                  </div>

                  <div className="space-y-1.5 text-xs text-[#162419]">
                    <div><strong className="text-[#164e2d]">Nama Tim:</strong> {teamName}</div>
                    <div><strong className="text-[#164e2d]">Ketua:</strong> {leaderName} ({leaderWhatsapp})</div>
                    <div><strong className="text-[#164e2d]">Asal Instansi:</strong> {institution}</div>
                    <div><strong className="text-[#164e2d]">Cabang Lomba:</strong> {currentCompetition.title}</div>
                    <div><strong className="text-[#164e2d]">Status Verifikasi:</strong> Menunggu Verifikasi Panitia</div>
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full max-w-sm py-2.5 rounded-full text-xs font-adventure tracking-wider text-[#fff8ea] bg-[#164e2d] hover:bg-[#1f6b3e] border border-[#d49b28] cursor-pointer shadow-md font-black"
                >
                  TUTUP & KEMBALI KE BERANDA
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ── FOOTER CONTROLS ── */}
        {step < 5 && (
          <div className="p-3.5 sm:p-4 border-t-2 border-[#164e2d]/30 bg-[#e9e1cd] flex items-center justify-between gap-3">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => {
                  setFormError(null);
                  setStep((step - 1) as any);
                }}
                disabled={isSubmitting}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-[#164e2d] hover:bg-white/60 bg-white border border-[#164e2d]/40 cursor-pointer disabled:opacity-50"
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
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full font-adventure text-xs sm:text-sm text-[#081c12] bg-[#f5b324] hover:bg-[#fcd34d] border border-white font-black cursor-pointer shadow-md hover:scale-105 transition-transform"
              >
                <span>
                  {step === 1 && 'Lanjut ke Nama Tim'}
                  {step === 2 && 'Lanjut ke Penjelajah'}
                  {step === 3 && 'Lanjut ke Pembayaran'}
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinalSubmit}
                disabled={isSubmitting}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full font-adventure text-xs sm:text-sm text-[#081c12] bg-[#f5b324] hover:bg-[#fcd34d] border border-white font-black shadow-lg cursor-pointer hover:scale-105 transition-transform disabled:opacity-60"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-[#081c12]" />
                    <span>MENYIMPAN DATA...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4 text-[#081c12]" />
                    <span>KIRIM PENDAFTARAN EKSPEDISI</span>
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
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-5 overflow-y-auto bg-black/75 backdrop-blur-sm animate-in fade-in duration-200"
    >
      {formCard}
    </div>
  );
}

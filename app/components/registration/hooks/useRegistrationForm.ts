import { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { Competition, COMPETITIONS_DATA } from '@/lib/competitions-data';
import {
  DEFAULT_REGISTRATION_SETTINGS,
  type LombaKey,
  type RegistrationSettings,
} from '@/lib/registration-settings';
import type { RegistrationMemberInput, RegistrationStep } from '../types';

export function validateStep2Silent(
  teamName: string,
  teamPassword: string,
  institution: string,
  domisiliTim: string,
  jenjang: string
) {
  const len = teamName.trim().length;
  return Boolean(
    len >= 5 &&
      len <= 15 &&
      teamPassword.length >= 6 &&
      institution.trim() &&
      domisiliTim.trim() &&
      jenjang.trim()
  );
}

export function validateStep3Silent(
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

export function useRegistrationForm({
  initialCompetition,
  onStepChange,
}: {
  initialCompetition?: Competition | null;
  onStepChange?: (step: RegistrationStep) => void;
}) {
  const [step, setStep] = useState<RegistrationStep>(1);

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

  const [members, setMembers] = useState<RegistrationMemberInput[]>([
    { name: '', email: '', phone: '', idNum: '', gameId: '', ktmFile: null },
  ]);

  // Step 4: Pembayaran & Bukti
  const [paymentProofFile, setPaymentProofFile] = useState<File | null>(null);
  const [paymentProofPreview, setPaymentProofPreview] = useState<string | null>(null);
  const [followProofFile, setFollowProofFile] = useState<File | null>(null);
  const [followProofPreview, setFollowProofPreview] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formError, setFormError] = useState<string | null>(null);
  const [registrationCode, setRegistrationCode] = useState('');

  const currentCompetition =
    COMPETITIONS_DATA.find((c) => c.id === selectedCompId) || COMPETITIONS_DATA[0];
  const activeWave =
    currentCompetition.waves.find((w) => w.status === 'active') || currentCompetition.waves[0];
  const isEsport = currentCompetition.categoryType === 'esport';
  const isSelectedCompOpen = regSettings.lombaOpen[selectedCompId as LombaKey] ?? true;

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
      setPaymentProofPreview(URL.createObjectURL(file));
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

  const updateMember = (index: number, field: keyof RegistrationMemberInput, value: string | File | null) => {
    setMembers((prev) => prev.map((row, i) => (i === index ? { ...row, [field]: value } : row)));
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
      if (paymentProofFile) formData.append('paymentProof', paymentProofFile);
      if (followProofFile) formData.append('followProof', followProofFile);
      if (!isEsport) {
        if (leaderKtmFile) formData.append('leaderKtm', leaderKtmFile);
        members.forEach((m, idx) => {
          if (m.name.trim() && m.ktmFile) {
            formData.append(`memberKtm_${idx}`, m.ktmFile);
          }
        });
      }

      const res = await fetch('/api/register', { method: 'POST', body: formData });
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

  return {
    step,
    setStep,
    selectedCompId,
    setSelectedCompId,
    regSettings,
    currentCompetition,
    activeWave,
    isEsport,
    isSelectedCompOpen,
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
    leaderName,
    setLeaderName,
    leaderEmail,
    setLeaderEmail,
    leaderWhatsapp,
    setLeaderWhatsapp,
    leaderIdNumber,
    setLeaderIdNumber,
    leaderGameId,
    setLeaderGameId,
    setLeaderKtmFile,
    members,
    addMember,
    removeMember,
    updateMember,
    paymentProofPreview,
    followProofPreview,
    handleProofChange,
    handleFollowProofChange,
    copiedCode,
    copyText,
    isSubmitting,
    formError,
    setFormError,
    registrationCode,
    validateStep2,
    validateStep3,
    handleNext,
    handleFinalSubmit,
  };
}

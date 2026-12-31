'use client';

import React from 'react';
import Image from 'next/image';
import { AlertCircle, ArrowLeft, ArrowRight, Check, Loader2, ShieldCheck, X } from 'lucide-react';
import { Competition } from '@/lib/competitions-data';
import {
  useRegistrationForm,
  validateStep2Silent,
  validateStep3Silent,
} from './hooks/useRegistrationForm';
import Step1SelectLomba from './components/Step1SelectLomba';
import Step2TeamIdentity from './components/Step2TeamIdentity';
import Step3Members from './components/Step3Members';
import Step4Payment from './components/Step4Payment';
import Step5Success from './components/Step5Success';
import type { RegistrationStep } from './types';

interface RegistrationModalProps {
  initialCompetition?: Competition | null;
  isOpen?: boolean;
  asPage?: boolean;
  onStepChange?: (step: RegistrationStep) => void;
  onClose: () => void;
}

const STEP_ITEMS = [
  { num: 1, label: 'Pilih Lomba' },
  { num: 2, label: 'Nama Tim' },
  { num: 3, label: 'Anggota Tim' },
  { num: 4, label: 'Pembayaran' },
] as const;

export default function RegistrationModal({
  initialCompetition,
  isOpen = true,
  asPage = false,
  onStepChange,
  onClose,
}: RegistrationModalProps) {
  const form = useRegistrationForm({ initialCompetition, onStepChange });
  if (isOpen === false) return null;

  const { step, setStep } = form;
  const s2Ok = validateStep2Silent(
    form.teamName,
    form.teamPassword,
    form.institution,
    form.domisiliTim,
    form.jenjang
  );
  const s3Ok = validateStep3Silent(
    form.leaderName,
    form.leaderWhatsapp,
    form.leaderEmail,
    form.isEsport,
    form.leaderGameId,
    form.leaderIdNumber
  );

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
            {STEP_ITEMS.map((item) => {
              const isActive = step === item.num;
              const isDone = step > item.num;
              const canClick =
                item.num === 1 ||
                (item.num === 2 && (step > 2 || s2Ok)) ||
                (item.num === 3 && (step > 3 || (s2Ok && s3Ok))) ||
                (item.num === 4 && s2Ok && s3Ok);

              return (
                <button
                  key={item.num}
                  type="button"
                  disabled={!canClick && !isActive && !isDone}
                  onClick={() => {
                    if (item.num === 1) setStep(1);
                    else if (item.num === 2 && (step > 2 || form.validateStep2())) setStep(2);
                    else if (item.num === 3 && (step > 3 || (form.validateStep2() && form.validateStep3()))) setStep(3);
                    else if (item.num === 4 && form.validateStep2() && form.validateStep3()) setStep(4);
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
      {form.formError && (
        <div className="mx-4 sm:mx-6 mt-4 p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 flex items-center gap-2 text-xs text-rose-200 font-medium animate-in fade-in">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{form.formError}</span>
        </div>
      )}

      {/* Form Body */}
      <div className="p-5 sm:p-6 overflow-y-auto hide-scrollbar flex-1 space-y-5 text-xs sm:text-sm">
        {step === 1 && (
          <Step1SelectLomba
            selectedCompId={form.selectedCompId}
            regSettings={form.regSettings}
            onSelectComp={form.setSelectedCompId}
          />
        )}
        {step === 2 && (
          <Step2TeamIdentity
            competitionTitle={form.currentCompetition.title}
            onChangeComp={() => setStep(1)}
            teamName={form.teamName}
            setTeamName={form.setTeamName}
            teamPassword={form.teamPassword}
            setTeamPassword={form.setTeamPassword}
            showTeamPassword={form.showTeamPassword}
            setShowTeamPassword={form.setShowTeamPassword}
            institution={form.institution}
            setInstitution={form.setInstitution}
            domisiliTim={form.domisiliTim}
            setDomisiliTim={form.setDomisiliTim}
            jenjang={form.jenjang}
            setJenjang={form.setJenjang}
          />
        )}
        {step === 3 && (
          <Step3Members
            isEsport={form.isEsport}
            maxMembers={form.currentCompetition.maxMembers}
            leaderName={form.leaderName}
            setLeaderName={form.setLeaderName}
            leaderWhatsapp={form.leaderWhatsapp}
            setLeaderWhatsapp={form.setLeaderWhatsapp}
            leaderEmail={form.leaderEmail}
            setLeaderEmail={form.setLeaderEmail}
            leaderGameId={form.leaderGameId}
            setLeaderGameId={form.setLeaderGameId}
            leaderIdNumber={form.leaderIdNumber}
            setLeaderIdNumber={form.setLeaderIdNumber}
            setLeaderKtmFile={form.setLeaderKtmFile}
            members={form.members}
            addMember={form.addMember}
            removeMember={form.removeMember}
            updateMember={form.updateMember}
          />
        )}
        {step === 4 && (
          <Step4Payment
            price={form.activeWave.price}
            copiedCode={form.copiedCode}
            onCopy={form.copyText}
            paymentProofPreview={form.paymentProofPreview}
            followProofPreview={form.followProofPreview}
            onProofChange={form.handleProofChange}
            onFollowProofChange={form.handleFollowProofChange}
          />
        )}
        {step === 5 && (
          <Step5Success
            teamName={form.teamName}
            competitionTitle={form.currentCompetition.title}
            registrationCode={form.registrationCode}
            leaderName={form.leaderName}
            leaderWhatsapp={form.leaderWhatsapp}
            institution={form.institution}
            copiedCode={form.copiedCode}
            onCopy={form.copyText}
            asPage={asPage}
            onClose={onClose}
          />
        )}
      </div>

      {/* Footer Controls */}
      {step < 5 && (
        <div className="p-4 sm:px-6 border-t border-white/10 bg-[#1B140E]/90 flex items-center justify-between gap-3">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => {
                form.setFormError(null);
                setStep((step - 1) as 1 | 2 | 3 | 4);
              }}
              disabled={form.isSubmitting}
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
              onClick={form.handleNext}
              disabled={step === 1 && !form.isSelectedCompOpen}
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
              onClick={form.handleFinalSubmit}
              disabled={form.isSubmitting}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[10px] text-xs font-bold tracking-wide text-[#1F1711] bg-gradient-to-b from-[#F4C45D] to-[#D4942E] border-t border-[#FFE29A]/60 border-b-[3px] border-b-[#8A5A14] hover:brightness-110 active:border-b-0 active:translate-y-[2px] cursor-pointer shadow-md transition-all disabled:opacity-60"
            >
              {form.isSubmitting ? (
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

  if (asPage) return formCard;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-5 overflow-y-auto hide-scrollbar bg-black/60 animate-in fade-in duration-150"
    >
      {formCard}
    </div>
  );
}

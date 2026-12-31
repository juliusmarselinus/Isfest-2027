'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Competition } from '@/lib/competitions-data';
import CompetitionIcon from '../shared/CompetitionIcon';
import {
  X,
  Award,
  Trophy,
  Calendar,
  FileText,
  Download,
  ArrowUpRight,
  Users,
  CheckCircle2,
  Scroll,
  Radio,
} from 'lucide-react';

interface CompetitionDetailModalProps {
  competition: Competition | null;
  onClose: () => void;
}

export default function CompetitionDetailModal({
  competition,
  onClose,
}: CompetitionDetailModalProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'prizes' | 'timeline' | 'rules' | 'contact'>('overview');

  if (!competition) return null;

  const isAcademic = competition.categoryType === 'academic';

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto hide-scrollbar bg-black/60 animate-in fade-in duration-150"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-3xl rounded-2xl border border-[#4A3728] bg-gradient-to-b from-[#261C15] to-[#17110C] shadow-[0_24px_70px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,224,178,0.14)] overflow-hidden flex flex-col max-h-[90vh] text-[#F2E2BA]"
      >
        {/* Modal Header */}
        <div className="p-5 sm:p-6 border-b border-white/10 bg-[#1B140E]/90 flex items-start justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-[#140E0A] border border-[#A67C52]/45 shadow-[inset_0_2px_6px_rgba(0,0,0,0.6)] flex items-center justify-center shrink-0">
              <CompetitionIcon name={competition.iconName} className="w-5 h-5 text-[#E5A93C]" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span
                  className={`text-[10px] font-bold tracking-wider px-2.5 py-0.5 rounded-md border uppercase ${
                    isAcademic
                      ? 'bg-[#12291C] border-[#34D399]/35 text-[#86EFAC]'
                      : 'bg-[#2E1B09] border-[#F59E0B]/40 text-[#FCD34D]'
                  }`}
                >
                  {competition.category}
                </span>
                <span className="text-xs text-[#C7B8A6] font-medium flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-[#A67C52]" />
                  <span>{competition.members}</span>
                </span>
              </div>
              <h3 className="font-serif text-xl sm:text-2xl text-[#F2E2BA] font-bold tracking-wide leading-tight">
                {competition.title}
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail lomba"
            className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-[#C7B8A6] hover:text-[#F2E2BA] border border-white/10 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modern Segmented Tabs */}
        <div className="px-5 py-2.5 border-b border-white/10 bg-[#140E0A]/80 overflow-x-auto overflow-y-hidden hide-scrollbar shrink-0">
          <div className="inline-flex items-center gap-1.5 min-w-full sm:min-w-0">
            {[
              { id: 'overview', label: 'Ringkasan', icon: Scroll },
              { id: 'prizes', label: 'Hadiah Juara', icon: Trophy },
              { id: 'timeline', label: 'Jadwal', icon: Calendar },
              { id: 'rules', label: 'Peraturan', icon: FileText },
              { id: 'contact', label: 'Guidebook & CP', icon: Radio },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id as typeof activeTab)}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold tracking-wide transition-all whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'bg-[#E5A93C] text-[#1F1711] shadow-sm font-bold'
                      : 'text-[#C7B8A6] hover:text-[#F2E2BA] hover:bg-white/5'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-[#1F1711]' : 'text-[#A67C52]'}`} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Modal Body */}
        <div
          className="p-5 sm:p-6 overflow-y-auto hide-scrollbar flex-1 space-y-5 text-xs sm:text-sm"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div>
                <h4 className="text-[11px] text-[#E5A93C] uppercase tracking-wider font-bold mb-1.5">
                  Tentang Lomba
                </h4>
                <p className="text-xs sm:text-sm text-[#C7B8A6] leading-relaxed">
                  {competition.overview}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-[#140E0A]/85 border border-black/40 border-b-white/5 shadow-[inset_0_2px_6px_rgba(0,0,0,0.5)]">
                <h4 className="text-[11px] text-[#F2E2BA] uppercase tracking-wider font-bold mb-1 flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-[#E5A93C]" />
                  <span>Peserta yang Dapat Mendaftar</span>
                </h4>
                <p className="text-xs text-[#C7B8A6]">
                  {competition.eligibility}
                </p>
              </div>

              <div>
                <h4 className="text-[11px] text-[#E5A93C] uppercase tracking-wider font-bold mb-2">
                  Kompetensi yang Diuji
                </h4>
                <div className="space-y-2">
                  {competition.objectives.map((obj, i) => (
                    <div key={i} className="flex items-start gap-2.5 text-xs text-[#C7B8A6]">
                      <CheckCircle2 className="w-4 h-4 text-[#4ADE80] shrink-0 mt-0.5" />
                      <span className="leading-relaxed">{obj}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Waves */}
              <div>
                <h4 className="text-[11px] text-[#E5A93C] uppercase tracking-wider font-bold mb-2">
                  Gelombang Pendaftaran
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {competition.waves.map((w) => (
                    <div
                      key={w.wave}
                      className={`p-3.5 rounded-xl border transition-all ${
                        w.status === 'active'
                          ? 'bg-[#2A1F15] border-[#E5A93C]/70 shadow-[0_4px_16px_rgba(229,169,60,0.12)]'
                          : 'bg-[#140E0A]/75 border-white/10 opacity-75'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1 mb-1">
                        <span className="text-[11px] font-bold text-[#F2E2BA]">{w.name}</span>
                        {w.status === 'active' && (
                          <span className="text-[9px] font-bold text-[#1F1711] px-1.5 py-0.5 rounded bg-[#E5A93C]">
                            Aktif
                          </span>
                        )}
                      </div>
                      <div className="font-serif font-bold text-base text-[#F2E2BA] mb-0.5">
                        {w.price}
                      </div>
                      <div className="text-[11px] text-[#8F7D6B]">
                        {w.startDate} - {w.endDate}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: PRIZES */}
          {activeTab === 'prizes' && (
            <div className="space-y-3.5 animate-in fade-in duration-150">
              <div className="text-center p-4 rounded-xl bg-[#140E0A]/85 border border-[#A67C52]/40 shadow-[inset_0_2px_8px_rgba(0,0,0,0.6)]">
                <span className="text-[11px] font-bold text-[#E5A93C] block mb-1 tracking-wider uppercase">
                  Total Prizepool
                </span>
                <span className="font-serif font-bold text-2xl sm:text-3xl text-[#F2E2BA]">
                  {competition.prizepool}
                </span>
              </div>

              <div className="space-y-2.5">
                {competition.prizes.map((p, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl bg-[#140E0A]/85 border border-black/40 border-b-white/5 shadow-[inset_0_2px_6px_rgba(0,0,0,0.5)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-[#261C15] text-[#E5A93C] border border-[#A67C52]/45 flex items-center justify-center font-serif font-bold text-xs shrink-0">
                        #{idx + 1}
                      </div>
                      <div>
                        <h5 className="font-serif font-bold text-sm text-[#F2E2BA]">{p.rank}</h5>
                        <div className="flex flex-wrap gap-1.5 mt-1">
                          {p.perks.map((perk, pIdx) => (
                            <span
                              key={pIdx}
                              className="text-[10px] bg-white/5 text-[#C7B8A6] px-2 py-0.5 rounded border border-white/10"
                            >
                              {perk}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="font-serif font-bold text-base text-[#E5A93C] sm:text-right">
                      {p.amount}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: TIMELINE */}
          {activeTab === 'timeline' && (
            <div className="space-y-2.5 animate-in fade-in duration-150">
              {competition.timeline.map((step, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl bg-[#140E0A]/85 border border-black/40 border-b-white/5 shadow-[inset_0_2px_6px_rgba(0,0,0,0.5)] flex items-start gap-3"
                >
                  <div className="w-7 h-7 rounded-lg bg-[#261C15] text-[#E5A93C] border border-[#A67C52]/45 flex items-center justify-center font-serif font-bold text-xs shrink-0 mt-0.5">
                    {idx + 1}
                  </div>
                  <div className="flex-1">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-1">
                      <h5 className="font-semibold text-xs sm:text-sm text-[#F2E2BA]">{step.title}</h5>
                      <span className="text-[11px] font-semibold text-[#E5A93C] bg-[#261C15] px-2.5 py-0.5 rounded-md border border-[#A67C52]/35 w-fit">
                        {step.date}
                      </span>
                    </div>
                    <p className="text-xs text-[#C7B8A6] leading-relaxed">{step.description}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TAB 4: RULES */}
          {activeTab === 'rules' && (
            <div className="space-y-3.5 animate-in fade-in duration-150">
              <div className="p-3.5 rounded-xl bg-[#E5A93C]/10 border border-[#E5A93C]/30 text-xs text-[#F2E2BA]">
                Peraturan ini mengikat seluruh tim peserta. Segala bentuk kecurangan atau tindakan tidak sportif akan dikenakan sanksi diskualifikasi langsung.
              </div>

              <div className="space-y-2.5">
                {competition.rules.map((rule, idx) => (
                  <div key={idx} className="flex items-start gap-2.5 text-xs text-[#C7B8A6]">
                    <span className="w-5 h-5 rounded-md bg-[#140E0A] border border-[#A67C52]/40 text-[#E5A93C] text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span className="leading-relaxed">{rule}</span>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-white/10">
                <h5 className="font-bold text-[11px] text-[#E5A93C] uppercase tracking-wider mb-1.5">
                  Berkas Pengumpulan (Submission)
                </h5>
                <ul className="list-disc list-inside text-xs text-[#C7B8A6] space-y-1">
                  {competition.submissionRequirements.map((sub, sIdx) => (
                    <li key={sIdx}>{sub}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* TAB 5: GUIDEBOOK & CP */}
          {activeTab === 'contact' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="p-4 rounded-xl bg-[#140E0A]/85 border border-[#A67C52]/40 flex flex-col sm:flex-row items-center justify-between gap-3">
                <div>
                  <h4 className="font-serif font-bold text-sm text-[#F2E2BA] mb-0.5">
                    Guidebook Resmi {competition.title}
                  </h4>
                  <p className="text-xs text-[#C7B8A6]">
                    Unduh panduan teknis lengkap sebelum timmu mendaftar.
                  </p>
                </div>
                <a
                  href={competition.guidebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-bold text-[#1F1711] bg-gradient-to-b from-[#F4C45D] to-[#D4942E] border-t border-[#FFE29A]/60 border-b-[3px] border-b-[#8A5A14] hover:brightness-110 transition-all shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>BUKA GUIDEBOOK</span>
                </a>
              </div>

              <div>
                <h4 className="text-[11px] font-bold text-[#E5A93C] uppercase tracking-wider mb-2.5">
                  Contact Person ({competition.category})
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {competition.contacts.map((pic, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-xl bg-[#140E0A]/85 border border-white/10 flex items-center justify-between gap-2.5"
                    >
                      <div>
                        <div className="font-semibold text-xs text-[#F2E2BA]">{pic.name}</div>
                        <div className="text-[11px] text-[#8F7D6B]">{pic.role}</div>
                        <div className="text-xs font-mono text-[#E5A93C] mt-0.5">{pic.displayWa}</div>
                      </div>
                      {pic.wa ? (
                        <a
                          href={`https://wa.me/${pic.wa}?text=Halo%20kak%20${encodeURIComponent(pic.name)},%20saya%20ingin%20tanya%20seputar%20lomba%20${encodeURIComponent(competition.title)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-600 transition-colors shrink-0"
                        >
                          Chat WA
                        </a>
                      ) : (
                        <span className="px-2.5 py-1 rounded-md text-[10px] font-bold text-[#E5A93C] bg-[#261C15] border border-[#A67C52]/35 shrink-0">
                          Coming Soon
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-white/10 bg-[#1B140E]/90 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-xs text-[#C7B8A6]">
            <span>Gelombang 1 (Early Bird) sedang dibuka</span>
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto px-4 py-2.5 rounded-lg text-xs font-semibold text-[#C7B8A6] hover:text-[#F2E2BA] bg-white/5 hover:bg-white/10 border border-white/10 transition-colors cursor-pointer"
            >
              Tutup
            </button>
            <Link
              href={`/daftar?lomba=${competition.id}`}
              onClick={onClose}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-[10px] text-xs font-bold tracking-wide text-[#1F1711] bg-gradient-to-b from-[#F4C45D] to-[#D4942E] border-t border-[#FFE29A]/60 border-b-[3px] border-b-[#8A5A14] hover:brightness-110 shadow-md transition-all"
            >
              <span>DAFTAR LOMBA</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#1F1711]" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

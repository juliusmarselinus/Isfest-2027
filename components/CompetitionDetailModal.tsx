'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Competition } from '@/lib/competitions-data';
import CompetitionIcon from './CompetitionIcon';
import { X, Award, Trophy, Calendar, FileText, Download, ArrowUpRight, Users, CheckCircle2, Scroll, Radio } from 'lucide-react';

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
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto bg-black/75 backdrop-blur-sm animate-in fade-in duration-200"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-3xl rounded-xl border border-[#d49b28]/60 shadow-[0_24px_70px_rgba(0,0,0,0.9)] overflow-hidden flex flex-col max-h-[90vh] bg-[#0a130e] text-[#f4ede0]"
      >
        {/* Modal Header */}
        <div className="p-5 sm:p-6 border-b border-white/10 bg-[#07100b] flex items-start justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-lg bg-[#12261b] border border-[#d49b28]/50 flex items-center justify-center shrink-0">
              <CompetitionIcon name={competition.iconName} className="w-5 h-5 text-[#f5b324]" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span
                  className={`text-[10px] font-bold tracking-wider px-2 py-0.5 rounded-md border uppercase ${
                    isAcademic
                      ? 'bg-[#0f291c] border-[#34d399]/35 text-[#86efac]'
                      : 'bg-[#2c1b07] border-[#f59e0b]/40 text-[#fcd34d]'
                  }`}
                >
                  {competition.category}
                </span>
                <span className="text-xs text-[#c8d8ce] font-medium flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-[#f5b324]" />
                  <span>{competition.members}</span>
                </span>
              </div>
              <h3 className="font-adventure text-lg sm:text-xl text-[#fff8ea] font-black leading-tight">
                {competition.title}
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail lomba"
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-[#d5e4da] hover:text-white border border-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Tabs Navigation */}
        <div className="flex items-center gap-1 px-5 pt-2 border-b border-white/10 overflow-x-auto hide-scrollbar bg-[#07100b]">
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            className={`flex items-center gap-1.5 px-3 py-2.5 text-xs font-adventure font-bold border-b-2 transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'overview'
                ? 'text-[#fde047] border-[#fde047]'
                : 'text-[#92ab9b] border-transparent hover:text-[#f4ede0]'
            }`}
          >
            <Scroll className="w-3.5 h-3.5" />
            <span>Ringkasan</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('prizes')}
            className={`flex items-center gap-1.5 px-3 py-2.5 text-xs font-adventure font-bold border-b-2 transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'prizes'
                ? 'text-[#fde047] border-[#fde047]'
                : 'text-[#92ab9b] border-transparent hover:text-[#f4ede0]'
            }`}
          >
            <Trophy className="w-3.5 h-3.5" />
            <span>Hadiah Juara</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('timeline')}
            className={`flex items-center gap-1.5 px-3 py-2.5 text-xs font-adventure font-bold border-b-2 transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'timeline'
                ? 'text-[#fde047] border-[#fde047]'
                : 'text-[#92ab9b] border-transparent hover:text-[#f4ede0]'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Jadwal</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('rules')}
            className={`flex items-center gap-1.5 px-3 py-2.5 text-xs font-adventure font-bold border-b-2 transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'rules'
                ? 'text-[#fde047] border-[#fde047]'
                : 'text-[#92ab9b] border-transparent hover:text-[#f4ede0]'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Peraturan</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('contact')}
            className={`flex items-center gap-1.5 px-3 py-2.5 text-xs font-adventure font-bold border-b-2 transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'contact'
                ? 'text-[#fde047] border-[#fde047]'
                : 'text-[#92ab9b] border-transparent hover:text-[#f4ede0]'
            }`}
          >
            <Radio className="w-3.5 h-3.5" />
            <span>Guidebook &amp; CP</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-5 text-xs sm:text-sm bg-[#0a130e]">
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div>
                <h4 className="font-adventure text-xs text-[#fde047] uppercase tracking-wider font-bold mb-1.5">
                  Deskripsi Perlombaan
                </h4>
                <p className="text-xs sm:text-sm text-[#d5e4da] leading-relaxed">
                  {competition.overview}
                </p>
              </div>

              <div className="p-3.5 rounded-lg bg-white/[0.04] border border-white/10">
                <h4 className="font-adventure text-xs text-[#fef08a] uppercase font-bold mb-1 flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-[#f5b324]" />
                  <span>Kelayakan Peserta</span>
                </h4>
                <p className="text-xs text-[#d5e4da]">
                  {competition.eligibility}
                </p>
              </div>

              <div>
                <h4 className="font-adventure text-xs text-[#fde047] uppercase tracking-wider font-bold mb-2">
                  Kompetensi yang Diuji
                </h4>
                <div className="space-y-2">
                  {competition.objectives.map((obj, i) => (
                    <div key={i} className="flex items-start gap-2 text-xs text-[#d5e4da]">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#4ade80] shrink-0 mt-0.5" />
                      <span>{obj}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Waves */}
              <div>
                <h4 className="font-adventure text-xs text-[#fde047] uppercase tracking-wider font-bold mb-2">
                  Tahapan Pendaftaran
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {competition.waves.map((w) => (
                    <div
                      key={w.wave}
                      className={`p-3 rounded-lg border ${
                        w.status === 'active'
                          ? 'bg-[#12291c] border-[#f5b324]/70'
                          : 'bg-white/[0.03] border-white/10 opacity-75'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-adventure text-[10px] font-bold text-[#fff8ea]">{w.name}</span>
                        {w.status === 'active' && (
                          <span className="text-[9px] font-bold text-[#081c12] px-1.5 py-0.5 rounded bg-[#f5b324]">
                            Aktif
                          </span>
                        )}
                      </div>
                      <div className="font-adventure font-black text-sm text-[#fde047] mb-0.5">
                        {w.price}
                      </div>
                      <div className="text-[10px] text-[#92ab9b]">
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
              <div className="text-center p-4 rounded-lg bg-[#12291c] border border-[#d49b28]/50">
                <span className="text-xs font-adventure font-bold text-[#fde047] block mb-1 tracking-wider">
                  TOTAL HADIAH PEMBINAAN
                </span>
                <span className="font-adventure font-black text-2xl sm:text-3xl text-[#fff8ea]">
                  {competition.prizepool}
                </span>
              </div>

              <div className="space-y-2.5">
                {competition.prizes.map((p, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-lg bg-white/[0.04] border border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-[#12261b] text-[#fde047] border border-[#d49b28]/50 flex items-center justify-center font-adventure font-bold text-xs shrink-0">
                        #{idx + 1}
                      </div>
                      <div>
                        <h5 className="font-adventure font-bold text-xs sm:text-sm text-[#fef08a]">{p.rank}</h5>
                        <div className="flex flex-wrap gap-1.5 mt-1">
                          {p.perks.map((perk, pIdx) => (
                            <span key={pIdx} className="text-[10px] bg-black/40 text-[#d5e4da] px-2 py-0.5 rounded border border-white/10">
                              {perk}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="font-adventure font-black text-base text-[#fde047] sm:text-right">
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
                  className="p-3.5 rounded-lg bg-white/[0.04] border border-white/10 flex items-start gap-3"
                >
                  <div className="w-7 h-7 rounded-md bg-[#12261b] text-[#fde047] border border-[#d49b28]/50 flex items-center justify-center font-adventure font-bold text-[10px] shrink-0 mt-0.5">
                    {idx + 1}
                  </div>
                  <div className="flex-1">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-1">
                      <h5 className="font-adventure font-bold text-xs text-[#fff8ea]">{step.title}</h5>
                      <span className="font-adventure text-[10px] font-bold text-[#fde047] bg-[#12261b] px-2 py-0.5 rounded border border-[#d49b28]/40">
                        {step.date}
                      </span>
                    </div>
                    <p className="text-xs text-[#c8d8ce]">{step.description}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TAB 4: RULES */}
          {activeTab === 'rules' && (
            <div className="space-y-3.5 animate-in fade-in duration-150">
              <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200">
                Peraturan ini mengikat seluruh tim peserta lomba. Segala bentuk kecurangan atau tindakan tidak sportif akan dikenakan sanksi diskualifikasi langsung.
              </div>

              <div className="space-y-2">
                {competition.rules.map((rule, idx) => (
                  <div key={idx} className="flex items-start gap-2.5 text-xs text-[#d5e4da]">
                    <span className="w-5 h-5 rounded bg-[#12261b] border border-[#d49b28]/40 text-[#fde047] text-[10px] font-adventure font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span className="leading-relaxed">{rule}</span>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-white/10">
                <h5 className="font-adventure font-bold text-xs text-[#fde047] uppercase mb-1.5">
                  Berkas Pengumpulan (Submission)
                </h5>
                <ul className="list-disc list-inside text-xs text-[#d5e4da] space-y-1">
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
              <div className="p-4 rounded-lg bg-white/[0.04] border border-[#d49b28]/40 flex flex-col sm:flex-row items-center justify-between gap-3">
                <div>
                  <h4 className="font-adventure font-bold text-xs text-[#fff8ea] mb-0.5">
                    DOWNLOAD OFFICIAL GUIDEBOOK
                  </h4>
                  <p className="text-xs text-[#c8d8ce]">
                    Unduh pedoman teknis lengkap cabang {competition.title}.
                  </p>
                </div>
                <a
                  href={competition.guidebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-adventure font-black text-[#081c12] bg-[#f5b324] hover:bg-[#fcd34d] transition-colors shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>BUKA GUIDEBOOK</span>
                </a>
              </div>

              <div>
                <h4 className="font-adventure font-bold text-xs text-[#fde047] uppercase tracking-wider mb-2.5">
                  Contact Person ({competition.category})
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {competition.contacts.map((pic, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-lg bg-white/[0.04] border border-white/10 flex items-center justify-between gap-2.5"
                    >
                      <div>
                        <div className="font-adventure font-bold text-xs text-[#fff8ea]">{pic.name}</div>
                        <div className="text-[10px] text-[#92ab9b]">{pic.role}</div>
                        <div className="text-xs font-mono text-[#fde047] mt-0.5">{pic.displayWa}</div>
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
                        <span className="px-2.5 py-1 rounded-md text-[10px] font-adventure font-bold text-[#f5b324] bg-[#12261b] border border-[#d49b28]/40 shrink-0">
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
        <div className="p-4 border-t border-white/10 bg-[#07100b] flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-xs text-[#c8d8ce]">
            <span>Gelombang 1 (Early Bird) pendaftaran sedang dibuka</span>
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto px-4 py-2 rounded-lg text-xs font-bold text-[#d5e4da] hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 cursor-pointer"
            >
              Tutup
            </button>
            <Link
              href={`/daftar?lomba=${competition.id}`}
              onClick={onClose}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-5 py-2 rounded-lg text-xs font-adventure text-[#081c12] bg-gradient-to-r from-[#fde047] to-[#f5b324] hover:from-[#fef08a] hover:to-[#fcd34d] shadow-md font-black"
            >
              <span>DAFTAR LOMBA</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#081c12]" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

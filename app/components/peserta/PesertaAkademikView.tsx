'use client';

import React, { useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  FolderKanban,
  Loader2,
  Lock,
  Palette,
  Save,
} from 'lucide-react';
import type { CpItem } from '@/lib/registration-settings';
import { PesertaCpCard, PesertaMembersList, type PesertaMember, type PlottedLo } from './PesertaCpCard';

interface AkademikTeam {
  id: string;
  team_name: string;
  jenis_lomba: string;
  jenjang: string | null;
  domisili_tim: string | null;
  payment_status: string;
  link_drive: string | null;
  link_figma: string | null;
}

export interface PesertaResourceState {
  compKey: 'uiux' | 'datcom';
  unlocked: boolean;
  unlockAt: string | null;
  hasGuidebook: boolean;
  hasRubrikPdf: boolean;
  hasSoalPdf: boolean;
  hasDataset: boolean;
}

function formatReleaseDate(iso: string | null): string {
  if (!iso) return 'Menunggu jadwal rilis dari panitia';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Menunggu jadwal rilis dari panitia';
  return (
    d.toLocaleString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Asia/Jakarta',
    }) + ' WIB'
  );
}

export default function PesertaAkademikView({
  team,
  members,
  lo,
  fallbackContacts = [],
  resourceState,
}: {
  team: AkademikTeam;
  members: PesertaMember[];
  lo: PlottedLo | null;
  fallbackContacts?: CpItem[];
  resourceState: PesertaResourceState | null;
}) {
  const isUiux = team.jenis_lomba.toLowerCase().includes('ui');
  const compKey = resourceState?.compKey ?? (isUiux ? 'uiux' : 'datcom');
  const unlocked = Boolean(resourceState?.unlocked);

  const [driveLink, setDriveLink] = useState(team.link_drive || '');
  const [figmaLink, setFigmaLink] = useState(team.link_figma || '');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const resourceCards = [
    {
      field: 'guidebook_url',
      title: `Guidebook ${isUiux ? 'UI/UX' : 'Data Competition'}`,
      desc: 'Aturan lengkap lomba, format laporan, dan panduan teknis.',
      available: Boolean(resourceState?.hasGuidebook),
      alwaysOpen: true,
    },
    {
      field: 'soal_pdf_url',
      title: isUiux ? 'Studi Kasus (PDF)' : 'Soal & Brief (PDF)',
      desc: isUiux
        ? 'Studi kasus resmi dan problem statement timmu.'
        : 'Rumusan masalah resmi dan instruksi analisis Data Competition.',
      available: Boolean(resourceState?.hasSoalPdf),
      alwaysOpen: false,
    },
    {
      field: 'rubrik_pdf_url',
      title: 'Rubrik Penilaian (PDF)',
      desc: 'Kriteria dan bobot penilaian dewan juri dalam format PDF.',
      available: Boolean(resourceState?.hasRubrikPdf),
      alwaysOpen: false,
    },
    ...(!isUiux
      ? [
          {
            field: 'dataset_url',
            title: 'Dataset Resmi',
            desc: 'Paket dataset resmi Data Competition (train/test).',
            available: Boolean(resourceState?.hasDataset),
            alwaysOpen: false,
          },
        ]
      : []),
  ];

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    try {
      const res = await fetch('/api/peserta/submission', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          link_drive: driveLink,
          ...(isUiux ? { link_figma: figmaLink } : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'error', text: data.error || 'Gagal menyimpan tautan karya.' });
        return;
      }
      setDriveLink(data.team?.link_drive || '');
      if (isUiux) setFigmaLink(data.team?.link_figma || '');
      setFeedback({ type: 'success', text: 'Tautan pengumpulan karya berhasil disimpan!' });
    } catch {
      setFeedback({ type: 'error', text: 'Gagal menghubungi server.' });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Top Row: Left = Handbook/Soal/Rubrik, Right = Pengumpulan Karya */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
        {/* Left: Soal, Guidebook, Dataset & Rubrik PDF */}
        <div className="rounded-2xl border border-[#2a6e3f]/70 bg-[#081c12]/90 p-5 sm:p-6 space-y-4 h-full">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#6ee7b7] block">
                Berkas &amp; Panduan {isUiux ? 'UI/UX' : 'Data Competition'}
              </span>
              <h3 className="text-base sm:text-lg font-bold text-[#fff8ea]" style={{ fontFamily: 'Cinzel, serif' }}>
                Handbook, Soal &amp; Rubrik (PDF)
              </h3>
            </div>
            <BookOpen className="w-5 h-5 text-[#6ee7b7]" />
          </div>

          <div
            className={`rounded-xl px-3.5 py-2.5 text-xs flex items-center gap-2 border ${
              unlocked
                ? 'bg-emerald-950/45 border-emerald-500/35 text-emerald-200'
                : 'bg-amber-950/35 border-amber-500/35 text-amber-200'
            }`}
          >
            {unlocked ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <Clock className="w-4 h-4 shrink-0" />}
            <span>
              {unlocked
                ? 'Berkas soal & rubrik sudah dibuka! Silakan unduh sebelum mengerjakan.'
                : `Soal & rubrik terkunci. Rilis: ${formatReleaseDate(resourceState?.unlockAt ?? null)}`}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {resourceCards.map((item) => {
              const isOpen = (item.alwaysOpen || unlocked) && item.available;
              const isLockedBySchedule = !item.alwaysOpen && !unlocked;

              return (
                <div
                  key={item.field}
                  className={`rounded-xl border p-3.5 flex flex-col justify-between gap-3 text-xs ${
                    isOpen
                      ? 'bg-[#04120a]/85 border-[#d49b28]/40'
                      : 'bg-[#04120a]/55 border-white/10 opacity-85'
                  }`}
                >
                  <div className="space-y-1">
                    <span className="flex items-center gap-1.5 text-[#fde047] font-bold">
                      {isLockedBySchedule ? (
                        <Lock className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                      ) : (
                        <FileText className="w-3.5 h-3.5 shrink-0" />
                      )}
                      <span>{item.title}</span>
                    </span>
                    <p className="text-[#c2dec7] text-[11px] leading-relaxed">{item.desc}</p>
                  </div>

                  {isOpen ? (
                    <a
                      href={`/api/peserta/resource?comp=${compKey}&field=${item.field}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 self-start px-3 py-1.5 rounded-lg bg-[#fde047] hover:brightness-105 text-[#081c12] font-black text-[11px] uppercase tracking-wider transition"
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span>Buka / Unduh</span>
                    </a>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 self-start px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-[10px] font-semibold text-[#c2dec7]/75">
                      <Lock className="w-3 h-3" />
                      <span>{isLockedBySchedule ? 'Terkunci' : 'Belum diunggah'}</span>
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Submission Card */}
        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-[#d49b28]/50 bg-[#081c12]/90 p-5 sm:p-6 space-y-5 shadow-xl h-full"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#fde047] block">
                Pengumpulan Karya {isUiux ? 'UI/UX Competition' : 'Data Competition'}
              </span>
              <h3 className="text-base sm:text-lg font-bold text-[#fff8ea]" style={{ fontFamily: 'Cinzel, serif' }}>
                {isUiux ? 'Google Drive & Link Figma' : 'Google Drive Arsip Karya'}
              </h3>
            </div>
            {isUiux ? (
              <Palette className="w-5 h-5 text-[#c084fc]" />
            ) : (
              <FolderKanban className="w-5 h-5 text-[#38bdf8]" />
            )}
          </div>

          <p className="text-xs text-[#c2dec7] leading-relaxed">
            {isUiux
              ? 'Kumpulkan seluruh berkas (Laporan PDF, PPT Pitching, Mockup/Video) dalam satu folder Google Drive, serta cantumkan link file/prototype Figma timmu. Pastikan akses diatur ke "Anyone with the link can view".'
              : 'Kumpulkan seluruh berkas Data Competition (Notebook .ipynb/.py, Laporan PDF, PPT Presentasi, dan file prediksi) dalam satu folder Google Drive. Pastikan akses folder diatur ke "Anyone with the link can view".'}
          </p>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-[#fde047] block">
                Link Folder Google Drive
              </label>
              <div className="flex gap-2">
                <input
                  type="url"
                  value={driveLink}
                  onChange={(e) => setDriveLink(e.target.value)}
                  placeholder="https://drive.google.com/drive/folders/..."
                  className="flex-1 rounded-xl bg-[#04120a]/80 border border-white/20 px-4 py-2.5 text-sm text-[#f4ede0] placeholder-[#c2dec7]/40 focus:outline-none focus:border-[#fde047]"
                />
                {driveLink && (
                  <a
                    href={driveLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center px-3.5 rounded-xl border border-white/20 bg-[#04120a]/80 text-[#fde047] hover:border-[#fde047] transition"
                    title="Buka Link Drive"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
              </div>
            </div>

            {isUiux && (
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-[#c084fc] block">
                  Link Figma / Prototype (Khusus UI/UX)
                </label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={figmaLink}
                    onChange={(e) => setFigmaLink(e.target.value)}
                    placeholder="https://www.figma.com/file/... atau https://www.figma.com/proto/..."
                    className="flex-1 rounded-xl bg-[#04120a]/80 border border-white/20 px-4 py-2.5 text-sm text-[#f4ede0] placeholder-[#c2dec7]/40 focus:outline-none focus:border-[#c084fc]"
                  />
                  {figmaLink && (
                    <a
                      href={figmaLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center px-3.5 rounded-xl border border-white/20 bg-[#04120a]/80 text-[#c084fc] hover:border-[#c084fc] transition"
                      title="Buka Link Figma"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>

          {feedback && (
            <div
              className={`rounded-xl px-4 py-2.5 text-xs font-semibold flex items-center gap-2 ${
                feedback.type === 'success'
                  ? 'bg-emerald-950/60 border border-emerald-500/40 text-emerald-300'
                  : 'bg-red-950/60 border border-red-500/40 text-red-300'
              }`}
            >
              {feedback.type === 'success' && <CheckCircle2 className="w-4 h-4 shrink-0" />}
              <span>{feedback.text}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#fde047] to-[#f5b324] hover:brightness-105 text-[#081c12] text-xs font-black uppercase tracking-wider shadow-lg disabled:opacity-50 cursor-pointer transition"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>{saving ? 'Menyimpan...' : 'Simpan Tautan Karya'}</span>
          </button>
        </form>
      </div>

      {/* Middle: Data Anggota Tim */}
      <PesertaMembersList members={members} showGameFields={false} />

      {/* Bottom: Contact Person (LO plotted atau 3 CP Registrasi) */}
      <PesertaCpCard
        lo={lo}
        fallbackContacts={fallbackContacts}
        categoryLabel={isUiux ? 'UI/UX' : 'Data Competition'}
      />
    </div>
  );
}

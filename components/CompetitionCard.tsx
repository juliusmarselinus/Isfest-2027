'use client';

import React, { useId } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Competition } from '@/lib/competitions-data';
import { Users, Wallet, FileText, ArrowUpRight, Trophy } from 'lucide-react';

interface CompetitionCardProps {
  competition: Competition;
  tagSide?: 'left' | 'right';
  onViewDetail: (comp: Competition) => void;
}

const MASCOT_BY_ID: Record<string, string> = {
  uiux: '/assets/lomba/uiux.webp',
  data: '/assets/lomba/datcom.webp',
  mlbb: '/assets/lomba/mole.webp',
  valo: '/assets/lomba/valo.webp',
};

export default function CompetitionCard({
  competition,
  tagSide = 'left',
  onViewDetail,
}: CompetitionCardProps) {
  const uid = useId().replace(/:/g, '');
  const activeWave = competition.waves.find((w) => w.status === 'active') || competition.waves[0];
  const regularWave =
    competition.waves.find((w) => w.wave === 2) || competition.waves[competition.waves.length - 1];
  const mascotSrc = MASCOT_BY_ID[competition.id] ?? '/assets/lomba/uiux.webp';
  const isAcademic = competition.categoryType === 'academic';
  const isRightTag = tagSide === 'right';

  return (
    <article className="group relative w-full max-w-[420px] sm:max-w-[560px] mx-auto h-full flex flex-col justify-between p-5 sm:p-7 transition-transform duration-300 hover:-translate-y-1 drop-shadow-[0_20px_38px_rgba(0,0,0,0.72)]">
      {/* Clipped Carved Wood Board Surface (keeps hanging tag unclipped outside) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 border-[1.5px] sm:border-2 border-[#4A3728] bg-gradient-to-b from-[#2D221A] to-[#1F1711] shadow-[inset_0_1px_0_rgba(255,224,178,0.18)]"
        style={{
          clipPath:
            'polygon(12px 0%, 22% 0%, 23.5% 5px, 25% 0%, 74% 0%, 75% 2px, 76.5% 0%, calc(100% - 12px) 0%, 100% 12px, 100% 62%, calc(100% - 3px) 63.5%, 100% 65%, 100% calc(100% - 12px), calc(100% - 12px) 100%, 68% 100%, 66.5% calc(100% - 4px), 65% 100%, 12px 100%, 0% calc(100% - 12px), 0% 78%, 5px 76.5%, 0% 75%, 0% 12px)',
        }}
      >
        {/* Carved Inner Groove Line + Wood Edge Notches & Cracks SVG */}
        <svg
          viewBox="0 0 560 460"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full z-10"
          fill="none"
        >
          {/* Top-edge V-notch bevel & crack */}
          <path d="M123 0 L132 10 L141 0" stroke="#120B07" strokeWidth="2.2" />
          <path d="M132 10 L144 21" stroke="#120B07" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M141 2 L133 11 L145 21" stroke="#FFE0B2" strokeOpacity="0.14" strokeWidth="1" strokeLinecap="round" />

          {/* Left-edge horizontal wood notch & crack */}
          <path d="M0 345 L8 352 L0 359" stroke="#120B07" strokeWidth="2.2" />
          <path d="M8 352 L22 352" stroke="#120B07" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M1 359 L9 353 L22 353" stroke="#FFE0B2" strokeOpacity="0.14" strokeWidth="1" strokeLinecap="round" />

          {/* Inner Carved Border Groove (breaks cleanly around the 4 corner brass rivets) */}
          <g stroke="#120B07" strokeWidth="2" strokeOpacity="0.88" strokeLinecap="round">
            <path d="M28 15 L125 15 M144 15 L532 15" />
            <path d="M28 445 L364 445 M380 445 L532 445" />
            <path d="M15 28 L15 344 M15 360 L15 432" />
            <path d="M545 28 L545 284 M545 300 L545 432" />
          </g>

          {/* Subtle Inner Groove Catchlight */}
          <g stroke="#FFE0B2" strokeWidth="0.9" strokeOpacity="0.12" strokeLinecap="round">
            <path d="M28 16.5 L125 16.5 M144 16.5 L532 16.5" />
            <path d="M28 446.5 L364 446.5 M380 446.5 L532 446.5" />
            <path d="M16.5 28 L16.5 344 M16.5 360 L16.5 432" />
            <path d="M546.5 28 L546.5 284 M546.5 300 L546.5 432" />
          </g>
        </svg>

        {/* Horizontal Wood Grain Pattern + Noise Overlay */}
        <svg
          viewBox="0 0 600 460"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full opacity-[0.22] mix-blend-soft-light"
        >
          <defs>
            <filter id={`${uid}-noise`}>
              <feTurbulence type="fractalNoise" baseFrequency="0.015 0.16" numOctaves="3" seed="9" />
            </filter>
          </defs>
          <rect width="100%" height="100%" filter={`url(#${uid}-noise)`} />
          <g fill="none" strokeLinecap="round">
            <path d="M0 32 C130 26, 260 38, 390 30 T600 34" stroke="#000" strokeWidth="2" strokeOpacity="0.65" />
            <path d="M0 68 C110 74, 240 60, 380 70 T600 66" stroke="#FFE0B2" strokeWidth="1.2" strokeOpacity="0.35" />
            <path d="M0 108 C150 102, 290 116, 440 106 T600 110" stroke="#000" strokeWidth="2.2" strokeOpacity="0.7" />
            <path d="M0 110 C150 104, 290 118, 440 108 T600 112" stroke="#FFE0B2" strokeWidth="1" strokeOpacity="0.28" />
            <path d="M0 165 C120 172, 280 158, 420 168 T600 164" stroke="#000" strokeWidth="1.8" strokeOpacity="0.55" />
            <path d="M0 225 C140 218, 310 232, 460 222 T600 226" stroke="#000" strokeWidth="2.2" strokeOpacity="0.7" />
            <path d="M0 227 C140 220, 310 234, 460 224 T600 228" stroke="#FFE0B2" strokeWidth="1" strokeOpacity="0.28" />
            <path d="M0 340 C160 334, 320 348, 480 338 T600 342" stroke="#000" strokeWidth="2" strokeOpacity="0.65" />
            <path d="M0 405 C120 412, 270 398, 430 408 T600 404" stroke="#FFE0B2" strokeWidth="1.1" strokeOpacity="0.25" />
            <ellipse cx="170" cy="140" rx="28" ry="6" stroke="#000" strokeWidth="1.4" strokeOpacity="0.5" />
            <ellipse cx="445" cy="52" rx="22" ry="5" stroke="#000" strokeWidth="1.4" strokeOpacity="0.45" />
          </g>
        </svg>
      </div>

      {/* 4 Corner Brass Rivets with 3D Radial Gradient */}
      <span className="pointer-events-none absolute top-3 left-3 w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-[radial-gradient(circle_at_30%_30%,#D4A97A,#7A5430)] shadow-[0_1px_2px_rgba(0,0,0,0.8),inset_0_1px_1px_rgba(255,255,255,0.3)] z-20" />
      <span className="pointer-events-none absolute top-3 right-3 w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-[radial-gradient(circle_at_30%_30%,#D4A97A,#7A5430)] shadow-[0_1px_2px_rgba(0,0,0,0.8),inset_0_1px_1px_rgba(255,255,255,0.3)] z-20" />
      <span className="pointer-events-none absolute bottom-3 left-3 w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-[radial-gradient(circle_at_30%_30%,#D4A97A,#7A5430)] shadow-[0_1px_2px_rgba(0,0,0,0.8),inset_0_1px_1px_rgba(255,255,255,0.3)] z-20" />
      <span className="pointer-events-none absolute bottom-3 right-3 w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-[radial-gradient(circle_at_30%_30%,#D4A97A,#7A5430)] shadow-[0_1px_2px_rgba(0,0,0,0.8),inset_0_1px_1px_rgba(255,255,255,0.3)] z-20" />

      {/* Hanging Leather Tag + Rope Knot SVG (Left or Right outer edge) */}
      <div
        className={`pointer-events-none select-none absolute -top-1 z-30 ${
          isRightTag ? '-right-4 sm:-right-6' : '-left-4 sm:-left-6'
        }`}
      >
        {/* Rope Knot + Hanging Cord SVG (~40px x 50px) */}
        <svg
          viewBox="0 0 40 50"
          className={`w-8 h-10 sm:w-10 sm:h-12 drop-shadow-[2px_3px_4px_rgba(0,0,0,0.65)] ${
            isRightTag ? '-scale-x-100' : ''
          }`}
          fill="none"
        >
          {/* Knot wrapping corner */}
          <path
            d="M26 6 C14 6, 11 16, 15 26"
            stroke="#9C7A54"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <path
            d="M26 6 C14 6, 11 16, 15 26"
            stroke="#5e452a"
            strokeWidth="3.5"
            strokeDasharray="2.5 3"
            strokeLinecap="round"
          />
          {/* Knot loop */}
          <ellipse cx="19" cy="14" rx="4.5" ry="5.5" stroke="#9C7A54" strokeWidth="3" fill="none" />
          {/* Hanging cord down to tag eyelet */}
          <path d="M16 24 L17 44" stroke="#9C7A54" strokeWidth="3" strokeLinecap="round" />
        </svg>

        {/* Leather Tag with Swing Micro-Interaction */}
        <div
          className={`-mt-2.5 flex justify-center origin-top transition-transform duration-300 drop-shadow-[4px_6px_8px_rgba(0,0,0,0.65)] ${
            isRightTag
              ? '-rotate-[10deg] sm:-rotate-[14deg] group-hover:-rotate-[18deg]'
              : 'rotate-[10deg] sm:rotate-[14deg] group-hover:rotate-[18deg]'
          }`}
        >
          <div
            className="relative w-[30px] sm:w-[36px] min-h-[92px] sm:min-h-[110px] rounded-[6px] bg-gradient-to-b from-[#8A5A36] to-[#6B4226] border border-[#4A2E1B] flex items-center justify-center pt-3 pb-2"
            style={{ writingMode: 'vertical-rl', textOrientation: 'mixed' }}
          >
            {/* Inner dashed leather stitching */}
            <span className="pointer-events-none absolute inset-[3px] rounded-[4px] border border-dashed border-[#C7A17A]/40" />
            {/* Ring / Hole at top of leather tag */}
            <span className="absolute top-1.5 left-1/2 -translate-x-1/2 w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-[#1F1711] border border-[#A67C52]" />

            <span className="rotate-180 font-bold text-[9px] sm:text-[11px] tracking-[0.15em] uppercase text-[#F2E2BA] pt-1">
              {isAcademic ? 'AKADEMIK' : 'NON-AKADEMIK'}
            </span>
          </div>
        </div>
      </div>

      {/* Compass Silhouette Watermark behind Mascot (160x160, #C5A050, opacity-20) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 160 160"
        className="pointer-events-none hidden sm:block absolute right-4 top-4 w-[160px] h-[160px] text-[#C5A050] opacity-20 z-0"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      >
        <circle cx="80" cy="80" r="56" />
        <circle cx="80" cy="80" r="42" strokeDasharray="4 4" />
        <polygon
          points="80,18 88,72 142,80 88,88 80,142 72,88 18,80 72,72"
          fill="currentColor"
          stroke="none"
        />
      </svg>

      {/* Main Content */}
      <div className="relative z-10 flex-1 flex flex-col justify-between">
        <div>
          {/* Header Area: Mascot sits above title on mobile, right of title on desktop */}
          <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div className="sm:max-w-[65%]">
              <h3 className="font-serif font-bold tracking-wide text-2xl sm:text-[28px] leading-[1.15] text-[#F2E2BA] mb-2 group-hover:text-[#fae6b8] transition-colors">
                {competition.title}
              </h3>
              <p className="text-sm leading-[1.55] text-[#C7B8A6]">
                {competition.tagline}
              </p>
            </div>

            <div className="relative w-[100px] h-[100px] sm:w-[138px] sm:h-[138px] -mt-8 sm:-mt-4 sm:-mr-2 self-center sm:self-auto shrink-0 flex flex-col items-center justify-end">
              <div className="relative w-full h-full z-10">
                <Image
                  src={mascotSrc}
                  alt={`${competition.title} Mascot`}
                  fill
                  unoptimized
                  sizes="(max-width: 640px) 100px, 138px"
                  className="object-contain drop-shadow-[0_8px_12px_rgba(0,0,0,0.6)] group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="bg-black/45 blur-[3px] rounded-full h-2.5 w-16 mx-auto -mt-1.5 shrink-0" />
            </div>
          </div>

          {/* Full-Width Prizepool Bar (Recessed Engraved Style) */}
          <div className="rounded-[10px] bg-[#16100C]/80 border border-black/40 border-b-white/5 shadow-[inset_0_2px_8px_rgba(0,0,0,0.65),0_1px_0_rgba(255,255,255,0.05)] px-[18px] py-[14px] mb-3 flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-lg bg-[#2D221A] border border-[#8C6D46]/45 flex items-center justify-center shrink-0">
              <Trophy className="w-5 h-5 text-[#E5A93C]" />
            </div>
            <div>
              <div className="text-[11px] font-semibold tracking-wider uppercase text-[#C7B8A6]/75 mb-0.5">
                TOTAL PRIZEPOOL
              </div>
              <div className="font-serif text-[24px] sm:text-[26px] font-bold text-[#F2E2BA] leading-tight">
                {competition.prizepool}
              </div>
            </div>
          </div>

          {/* Asymmetric 2-Column Info Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-[1fr_1.2fr] gap-3 mb-5">
            {/* Left Column: Anggota Tim & Biaya Pendaftaran */}
            <div className="rounded-[10px] bg-[#16100C]/80 border border-black/40 border-b-white/5 shadow-[inset_0_2px_8px_rgba(0,0,0,0.65),0_1px_0_rgba(255,255,255,0.05)] p-3.5 space-y-3">
              <div>
                <div className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wider uppercase text-[#C7B8A6]/75 mb-0.5">
                  <Users className="w-3.5 h-3.5 text-[#A67C52]" />
                  <span>ANGGOTA TIM</span>
                </div>
                <div className="text-sm font-semibold text-[#F2E2BA]">
                  {competition.members}
                </div>
              </div>

              <div>
                <div className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wider uppercase text-[#C7B8A6]/75 mb-0.5">
                  <Wallet className="w-3.5 h-3.5 text-[#A67C52]" />
                  <span>BIAYA PENDAFTARAN</span>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-sm sm:text-[15px] font-semibold text-[#F2E2BA]">
                    {activeWave.price}
                  </span>
                  {regularWave && regularWave.priceNumber > activeWave.priceNumber && (
                    <span className="text-xs text-[#8F7D6B] line-through">
                      {regularWave.price}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Right Column: Peserta (more room for longer eligibility text) */}
            <div className="rounded-[10px] bg-[#16100C]/80 border border-black/40 border-b-white/5 shadow-[inset_0_2px_8px_rgba(0,0,0,0.65),0_1px_0_rgba(255,255,255,0.05)] p-3.5">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wider uppercase text-[#C7B8A6]/75 mb-1">
                <Users className="w-3.5 h-3.5 text-[#A67C52]" />
                <span>PESERTA</span>
              </div>
              <p className="text-sm font-normal text-[#C7B8A6] leading-relaxed">
                {competition.eligibility}
              </p>
            </div>
          </div>
        </div>

        {/* Footer Action Bar */}
        <div className="flex items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={() => onViewDetail(competition)}
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#C7B8A6] hover:text-[#F2E2BA] underline underline-offset-4 transition-colors cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5 text-[#A67C52]" />
            <span>Detail &amp; Rules</span>
          </button>

          <Link
            href={`/daftar?lomba=${competition.id}`}
            className="inline-flex items-center justify-center gap-1.5 py-2.5 px-5 rounded-[10px] bg-gradient-to-b from-[#F4C45D] to-[#D4942E] border-t border-[#FFE29A]/60 border-b-[3px] border-b-[#8A5A14] text-[#1F1711] text-[13px] font-bold tracking-wide shadow-[0_4px_12px_rgba(0,0,0,0.45)] hover:brightness-110 hover:-translate-y-0.5 active:border-b-0 active:translate-y-[2px] transition-all"
          >
            <span>DAFTAR LOMBA</span>
            <ArrowUpRight className="w-4 h-4 text-[#1F1711]" />
          </Link>
        </div>
      </div>
    </article>
  );
}

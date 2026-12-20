'use client';

import React from 'react';
import Image from 'next/image';
import { Competition } from '@/lib/competitions-data';
import CompetitionIcon from './CompetitionIcon';
import { Users, Award, FileText, Trophy, Sparkles } from 'lucide-react';

interface CompetitionCardProps {
  competition: Competition;
  onViewDetail: (comp: Competition) => void;
  onRegister: (comp: Competition) => void;
}

const MASCOT_BY_ID: Record<string, string> = {
  uiux: '/assets/lomba/uiux.webp',
  data: '/assets/lomba/datcom.webp',
  mlbb: '/assets/lomba/mole.webp',
  valo: '/assets/lomba/valo.webp',
};

export default function CompetitionCard({ competition, onViewDetail, onRegister }: CompetitionCardProps) {
  const activeWave = competition.waves.find((w) => w.status === 'active') || competition.waves[0];
  const regularWave = competition.waves.find((w) => w.wave === 2) || competition.waves[competition.waves.length - 1];
  const mascotSrc = MASCOT_BY_ID[competition.id] ?? '/assets/lomba/uiux.webp';
  const isAcademic = competition.categoryType === 'academic';

  return (
    <div className="group relative rounded-3xl p-5 sm:p-6 flex flex-col justify-between overflow-hidden backdrop-blur-md border border-[#d49b28]/35 ring-1 ring-inset ring-[#fef3c7]/10 transition-all duration-300 hover:-translate-y-1 hover:border-[#f5b324] hover:shadow-[0_18px_45px_-8px_rgba(245,179,36,0.3)] bg-[#0a120e]/78">
      {/* Top gold accent */}
      <div className="absolute top-0 inset-x-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#f5b324]/60 to-transparent opacity-60 group-hover:opacity-100 transition-opacity" />

      <div className="relative z-10">
        {/* Top Row: Icon + Category Badge */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#12261b] border border-[#f5b324]/45 flex items-center justify-center shadow-md shrink-0">
              <CompetitionIcon name={competition.iconName} className="w-4.5 h-4.5 text-[#f5b324]" />
            </div>
            <span className="font-adventure text-[10px] tracking-[0.16em] text-[#c2d4c8] uppercase font-bold truncate">
              {competition.subtitle}
            </span>
          </div>

          <span
            className={`text-[10px] font-bold tracking-wider px-3 py-1 rounded-full border shrink-0 ${
              isAcademic
                ? 'bg-[#0f291c]/90 border-[#34d399]/40 text-[#86efac]'
                : 'bg-[#2c1b07]/90 border-[#f59e0b]/45 text-[#fcd34d]'
            }`}
          >
            {isAcademic ? 'AKADEMIK' : 'NON-AKADEMIK'}
          </span>
        </div>

        {/* Middle Flex Row: Title & Tagline on left, Mascot on right (never overlaps text) */}
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex-1 min-w-0">
            <h3 className="font-adventure text-lg sm:text-xl text-[#fff8ea] font-black tracking-wide mb-1.5 group-hover:text-[#fde047] transition-colors leading-snug">
              {competition.title}
            </h3>
            <p className="text-xs text-[#c8d8ce] leading-relaxed line-clamp-3">
              {competition.tagline}
            </p>
          </div>

          <div className="relative w-24 h-24 sm:w-28 sm:h-28 shrink-0 group-hover:scale-105 transition-transform duration-300">
            <Image
              src={mascotSrc}
              alt={`${competition.title} Mascot`}
              fill
              unoptimized
              sizes="112px"
              className="object-contain drop-shadow-[0_10px_18px_rgba(0,0,0,0.75)]"
            />
          </div>
        </div>

        {/* Team Info */}
        <div className="space-y-1.5 text-[11px] text-[#d5eadc] border border-[#d49b28]/25 py-2.5 px-3 mb-4 bg-black/30 rounded-xl">
          <div className="flex items-center gap-2">
            <Users className="w-3.5 h-3.5 text-[#f5b324] shrink-0" />
            <span className="font-bold text-[#fef3c7]">Anggota Tim:</span>
            <span className="text-[#c8d8ce] font-semibold">{competition.members}</span>
          </div>
          <div className="flex items-center gap-2">
            <Award className="w-3.5 h-3.5 text-[#f5b324] shrink-0" />
            <span className="font-bold text-[#fef3c7]">Peserta:</span>
            <span className="text-[#c8d8ce] truncate">{competition.eligibility}</span>
          </div>
        </div>
      </div>

      {/* Pricing & Actions */}
      <div className="relative z-10 pt-3 border-t border-[#d49b28]/20">
        {/* Prize & Fee Row */}
        <div className="flex items-center justify-between gap-3 bg-black/35 border border-[#d49b28]/30 rounded-xl px-3.5 py-2.5 mb-3.5">
          <div>
            <span className="text-[9px] font-adventure tracking-widest uppercase text-[#b8cabf] flex items-center gap-1">
              <Trophy className="w-3 h-3 text-[#f5b324]" />
              <span>PRIZEPOOL</span>
            </span>
            <div className="font-adventure text-lg sm:text-xl text-[#fde047] font-black tracking-wide">
              {competition.prizepool}
            </div>
          </div>

          <div className="text-right">
            <span className="text-[9px] font-adventure tracking-widest uppercase text-[#b8cabf] block">
              BIAYA PENDAFTARAN
            </span>
            <div>
              {regularWave && regularWave.priceNumber > activeWave.priceNumber && (
                <span className="text-[10px] text-rose-400 line-through mr-1.5 opacity-80">
                  {regularWave.price}
                </span>
              )}
              <span className="font-adventure text-sm sm:text-base text-[#fff8ea] font-black">
                {activeWave.price}
              </span>
            </div>
          </div>
        </div>

        {/* Buttons */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            onClick={() => onViewDetail(competition)}
            className="py-2.5 px-3 rounded-xl text-xs font-adventure text-[#fef3c7] bg-white/5 hover:bg-white/10 border border-[#d49b28]/45 hover:border-[#f5b324] transition-all cursor-pointer flex items-center justify-center gap-1.5 font-bold"
          >
            <FileText className="w-3.5 h-3.5 text-[#f5b324]" />
            <span>Detail & Rules</span>
          </button>
          <button
            onClick={() => onRegister(competition)}
            className="py-2.5 px-3 rounded-xl text-xs font-adventure tracking-wider text-[#081c12] bg-gradient-to-r from-[#fde047] to-[#f5b324] hover:from-[#fef08a] hover:to-[#fcd34d] transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-[0_0_18px_rgba(245,179,36,0.3)] font-black"
          >
            <Sparkles className="w-4 h-4 text-[#081c12]" />
            <span>Daftar Lomba</span>
          </button>
        </div>
      </div>
    </div>
  );
}

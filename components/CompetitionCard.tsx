'use client';

import React from 'react';
import { Competition } from '@/lib/competitions-data';
import CompetitionIcon from './CompetitionIcon';
import { Users, Award, FileText, Trophy, Sparkles } from 'lucide-react';
import { CompassIcon, AdventureBadgeIcon } from './AdventureSvg';

interface CompetitionCardProps {
  competition: Competition;
  onViewDetail: (comp: Competition) => void;
  onRegister: (comp: Competition) => void;
}

export default function CompetitionCard({ competition, onViewDetail, onRegister }: CompetitionCardProps) {
  const activeWave = competition.waves.find((w) => w.status === 'active') || competition.waves[0];
  const regularWave = competition.waves.find((w) => w.wave === 2) || competition.waves[competition.waves.length - 1];

  return (
    <div className="expedition-card p-5 flex flex-col justify-between group">
      {/* 4 Corner Brass Pins */}
      <div className="brass-pin pin-tl" />
      <div className="brass-pin pin-tr" />
      <div className="brass-pin pin-bl" />
      <div className="brass-pin pin-br" />

      {/* Inner Frame */}
      <div className="p-4 flex flex-col justify-between h-full bg-[#f8f4e8] border-2 border-[#164e2d] rounded-xl relative shadow-inner">
        <div>
          {/* Header Badge */}
          <div className="text-center pb-2.5 border-b-2 border-[#164e2d]/30 mb-3">
            <span className="font-adventure text-xl sm:text-2xl font-black tracking-widest text-[#081c12] block leading-none">
              EKSPEDISI ISFEST
            </span>
            <span className="text-[10px] font-adventure tracking-wider text-[#164e2d] uppercase font-bold mt-1 block">
              ★ {competition.category} ★
            </span>
          </div>

          {/* Emblem Box */}
          <div className="w-full py-4 px-3 mb-3.5 rounded-xl bg-[#eef7f0] border-2 border-[#164e2d]/60 text-center shadow-inner flex flex-col items-center justify-center">
            <div className="w-12 h-12 rounded-xl bg-[#081c12] border border-[#d49b28] flex items-center justify-center mb-1.5 text-[#f5b324] group-hover:scale-105 transition-transform shadow-md">
              <CompetitionIcon name={competition.iconName} className="w-6 h-6 text-[#f5b324]" />
            </div>
            <div className="font-adventure text-xs text-[#081c12] uppercase tracking-wider font-bold">
              {competition.subtitle}
            </div>
          </div>

          {/* Title */}
          <h3 className="font-adventure text-base sm:text-lg text-[#081c12] font-black tracking-wide mb-1.5 group-hover:text-[#164e2d] transition-colors leading-snug">
            {competition.title}
          </h3>
          <p className="text-xs text-[#3a5240] leading-relaxed mb-4 line-clamp-2">
            {competition.tagline}
          </p>

          {/* Team Info */}
          <div className="space-y-1.5 text-[11px] text-[#243d2c] border-t-2 border-[#164e2d]/20 pt-2.5 mb-3 bg-[#e8f2ea] p-2 rounded-lg">
            <div className="flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-[#164e2d]" />
              <span className="font-bold text-[#081c12]">Formasi Tim:</span>
              <span className="text-[#164e2d] font-semibold">{competition.members}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-[#164e2d]" />
              <span className="font-bold text-[#081c12]">Kelayakan:</span>
              <span className="text-[#3a5240] truncate">{competition.eligibility}</span>
            </div>
          </div>
        </div>

        {/* Pricing & Actions */}
        <div className="pt-2 border-t-2 border-[#164e2d]/20">
          {/* Prize Box */}
          <div className="bg-[#164e2d] border-2 border-[#d49b28] rounded-xl p-2.5 mb-3 text-center shadow-sm">
            <span className="text-[9px] font-adventure tracking-widest uppercase text-[#fff8ea] flex items-center justify-center gap-1.5">
              <Trophy className="w-3.5 h-3.5 text-[#f5b324]" />
              <span>TOTAL DANA PEMBINAAN</span>
            </span>
            <div className="font-adventure text-xl sm:text-2xl text-[#fef08a] font-black tracking-wider drop-shadow-sm">
              {competition.prizepool}
            </div>
          </div>

          {/* Registration Price */}
          <div className="flex items-center justify-between mb-3 text-xs px-1">
            <span className="text-[#3a5240] text-[11px] font-bold">Biaya Masuk:</span>
            <div className="text-right">
              {regularWave && regularWave.priceNumber > activeWave.priceNumber && (
                <span className="text-[10px] text-rose-700 line-through mr-1.5 opacity-70">
                  {regularWave.price}
                </span>
              )}
              <span className="font-adventure text-sm sm:text-base text-[#081c12] font-black">
                {activeWave.price}
              </span>
            </div>
          </div>

          {/* Buttons */}
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => onViewDetail(competition)}
              className="py-2.5 px-2 rounded-xl text-xs font-adventure text-[#081c12] bg-[#eef7f0] hover:bg-[#d8edd9] border-2 border-[#164e2d] transition-colors cursor-pointer flex items-center justify-center gap-1.5 shadow-sm font-bold"
            >
              <FileText className="w-3.5 h-3.5 text-[#164e2d]" />
              <span>Detail & Rules</span>
            </button>
            <button
              onClick={() => onRegister(competition)}
              className="py-2.5 px-2 rounded-xl text-xs font-adventure tracking-wider text-[#081c12] bg-[#f5b324] hover:bg-[#fcd34d] border border-[#d49b28] cursor-pointer flex items-center justify-center gap-1.5 shadow-md font-black"
            >
              <Sparkles className="w-4 h-4 text-[#081c12]" />
              <span>Daftar Lomba</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

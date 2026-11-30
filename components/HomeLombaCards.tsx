'use client';

import React from 'react';
import Link from 'next/link';
import { COMPETITIONS_DATA } from '@/lib/competitions-data';
import CompetitionIcon from './CompetitionIcon';
import { ArrowRight, Trophy, Users } from 'lucide-react';

export default function HomeLombaCards() {
  return (
    <section className="relative pt-20 sm:pt-24 pb-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
      {/* Section Header */}
      <div className="text-center mb-5 sm:mb-8">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#081c12]/75 backdrop-blur-md border border-[#d49b28]/45 mb-2.5 shadow-lg">
          <Trophy className="w-3.5 h-3.5 text-[#f5b324]" />
          <span className="font-adventure text-[10px] sm:text-xs text-[#f5b324] tracking-widest">ARENA PETUALANGAN</span>
        </div>
        <h2 className="font-adventure font-black text-2xl sm:text-4xl text-[#fef3c7] mb-1.5"
          style={{ textShadow: '0 2px 20px rgba(0,0,0,0.8)' }}>
          CABANG LOMBA
        </h2>
        <p className="text-[#e2f2e7] text-xs sm:text-sm max-w-xl mx-auto leading-relaxed drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">
          Empat jalur trail yang menguji kemampuan terbaikmu. Pilih pathmu dan ukir namamu dalam The Nine Trails Adventure ISFEST 2027.
        </p>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 mb-5 sm:mb-8">
        {COMPETITIONS_DATA.map((comp, idx) => (
          <div
            key={comp.id}
            className="group relative rounded-2xl border border-[#d49b28]/40 backdrop-blur-md overflow-hidden transition-all duration-300 hover:border-[#f5b324]/75 hover:-translate-y-1 hover:shadow-[0_12px_40px_rgba(212,155,40,0.2)]"
            style={{
              background: 'linear-gradient(145deg, rgba(10,34,22,0.82) 0%, rgba(8,28,18,0.90) 100%)',
            }}
          >
            {/* Top accent line */}
            <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-[#d49b28] to-transparent opacity-60 group-hover:opacity-100 transition-opacity" />

            {/* Card Content */}
            <div className="p-3.5 sm:p-5">
              {/* Icon + Badge */}
              <div className="flex items-start justify-between mb-2.5 sm:mb-4">
                <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-xl bg-[#164e2d] border border-[#d49b28]/40 flex items-center justify-center group-hover:border-[#f5b324]/60 transition-colors">
                  <CompetitionIcon name={comp.iconName} className="w-4 h-4 sm:w-6 sm:h-6 text-[#f5b324]" />
                </div>
                <span className={`text-[8px] sm:text-[9px] font-bold px-1.5 sm:px-2 py-0.5 rounded-full border ${
                  comp.categoryType === 'academic'
                    ? 'bg-[#164e2d]/60 border-[#22c55e]/30 text-[#86efac]'
                    : 'bg-[#2d1b00]/60 border-[#f59e0b]/30 text-[#fcd34d]'
                }`}>
                  {comp.categoryType === 'academic' ? 'AKADEMIK' : 'E-SPORT'}
                </span>
              </div>

              {/* Title */}
              <h3 className="font-adventure font-black text-xs sm:text-sm text-[#fef3c7] leading-tight mb-1 group-hover:text-[#f5b324] transition-colors">
                {comp.title}
              </h3>
              <p className="hidden sm:block text-[10px] text-[#a4c8b2] mb-3 leading-relaxed line-clamp-2">
                {comp.tagline}
              </p>

              {/* Meta info */}
              <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-3 sm:mb-4 text-[9px] sm:text-[10px] text-[#cbdad0]">
                <span className="flex items-center gap-1">
                  <Users className="w-3 h-3 text-[#d49b28]" />
                  {comp.members}
                </span>
                <span className="flex items-center gap-1">
                  <Trophy className="w-3 h-3 text-[#d49b28]" />
                  {comp.prizepool}
                </span>
              </div>

              {/* CTA */}
              <Link
                href="/lomba"
                className="flex items-center justify-between w-full px-3 py-2 rounded-lg bg-[#164e2d]/40 hover:bg-[#f5b324]/15 border border-[#d49b28]/20 hover:border-[#f5b324]/50 transition-all group/btn"
              >
                <span className="font-adventure text-[10px] text-[#a4c8b2] group-hover/btn:text-[#f5b324] transition-colors">
                  LIHAT DETAIL
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-[#d49b28] group-hover/btn:text-[#f5b324] group-hover/btn:translate-x-0.5 transition-all" />
              </Link>
            </div>

            {/* Number watermark */}
            <div className="absolute bottom-3 right-4 font-adventure text-5xl font-black text-[#164e2d]/40 leading-none select-none pointer-events-none">
              {String(idx + 1).padStart(2, '0')}
            </div>
          </div>
        ))}
      </div>

      {/* View All Link */}
      <div className="text-center">
        <Link
          href="/lomba"
          className="inline-flex items-center gap-2.5 px-8 py-3 rounded-full font-adventure font-black text-sm text-[#081c12] bg-[#f5b324] hover:bg-[#fcd34d] transition-all shadow-lg hover:scale-105"
        >
          <Trophy className="w-4 h-4" />
          LIHAT SEMUA LOMBA
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </section>
  );
}

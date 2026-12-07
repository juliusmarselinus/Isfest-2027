'use client';

import React from 'react';
import Link from 'next/link';
import { COMPETITIONS_DATA } from '@/lib/competitions-data';
import CompetitionIcon from './CompetitionIcon';
import { ArrowRight, Compass, Trophy, Users } from 'lucide-react';

export default function HomeLombaCards() {
  return (
    <section className="relative pt-16 sm:pt-20 pb-4 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto w-full">
      {/* Section Header */}
      <div className="text-center mb-4 sm:mb-5">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#081c12]/80 backdrop-blur-md border border-[#d49b28]/45 mb-1.5 shadow-lg">
          <Compass className="w-3.5 h-3.5 text-[#f5b324]" />
          <span className="font-adventure text-[10px] text-[#f5b324] tracking-[0.22em]">
            ARENA PETUALANGAN
          </span>
        </div>
        <h2
          className="font-adventure font-black text-xl sm:text-3xl text-[#fef3c7] mb-1 tracking-wide"
          style={{ textShadow: '0 2px 20px rgba(0,0,0,0.85)' }}
        >
          CABANG LOMBA
        </h2>
        <p className="text-[#e2f2e7]/90 text-[11px] sm:text-xs max-w-lg mx-auto leading-snug drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">
          Empat jalur trail yang menguji kemampuan terbaikmu. Pilih pathmu dan ukir namamu di ISFEST 2027.
        </p>
      </div>

      {/* Cards Grid (2x2) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-4 sm:mb-5">
        {COMPETITIONS_DATA.map((comp, idx) => {
          const isAcademic = comp.categoryType === 'academic';

          return (
            <Link
              key={comp.id}
              href="/lomba"
              className="group relative flex flex-col justify-between rounded-2xl p-4 sm:p-5 backdrop-blur-md overflow-hidden transition-all duration-300 border border-[#d49b28]/35 hover:border-[#f5b324]/80 ring-1 ring-inset ring-[#fef3c7]/10 hover:-translate-y-1 hover:shadow-[0_16px_40px_-8px_rgba(245,179,36,0.28)]"
              style={{
                background:
                  'linear-gradient(145deg, rgba(13, 42, 27, 0.88) 0%, rgba(7, 24, 15, 0.94) 100%)',
              }}
            >
              {/* Subtle top gold shimmer & radial hover glow */}
              <div className="absolute top-0 inset-x-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#f5b324]/60 to-transparent opacity-60 group-hover:opacity-100 transition-opacity" />
              <div
                aria-hidden="true"
                className="absolute -top-12 -right-12 w-32 h-32 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none blur-2xl"
                style={{
                  background: isAcademic
                    ? 'radial-gradient(circle, rgba(52,211,153,0.18), transparent 70%)'
                    : 'radial-gradient(circle, rgba(245,179,36,0.22), transparent 70%)',
                }}
              />

              {/* Top Row: Icon Medallion + Trail Index + Category Badge */}
              <div className="relative z-10 flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#1b5e38] to-[#0c2d1b] border border-[#f5b324]/45 shadow-[0_0_16px_rgba(245,179,36,0.15)] flex items-center justify-center group-hover:scale-105 group-hover:border-[#f5b324] transition-all">
                    <CompetitionIcon name={comp.iconName} className="w-5 h-5 text-[#f5b324]" />
                  </div>
                  <span className="font-adventure text-[10px] tracking-[0.2em] text-[#9ec4ae] font-bold">
                    TRAIL {String(idx + 1).padStart(2, '0')}
                  </span>
                </div>

                <span
                  className={`text-[9px] font-bold tracking-wider px-2.5 py-1 rounded-full border ${
                    isAcademic
                      ? 'bg-[#103b24]/80 border-[#34d399]/35 text-[#86efac]'
                      : 'bg-[#2c1b07]/80 border-[#f59e0b]/40 text-[#fcd34d]'
                  }`}
                >
                  {isAcademic ? 'AKADEMIK' : 'NON-AKADEMIK'}
                </span>
              </div>

              {/* Middle: Clean Title & 1-line Tagline */}
              <div className="relative z-10 mb-3.5">
                <h3 className="font-adventure font-black text-sm sm:text-base text-[#fff8e7] tracking-wide leading-snug mb-1 group-hover:text-[#f5b324] transition-colors">
                  {comp.title}
                </h3>
                <p className="text-[11px] text-[#a7cbb5] leading-snug line-clamp-1">
                  {comp.tagline}
                </p>
              </div>

              {/* Bottom Divider + Meta Pills + Arrow CTA */}
              <div className="relative z-10 pt-2.5 border-t border-[#d49b28]/20 flex items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5 text-[10px] text-[#dcebe2]">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#0a2316]/90 border border-[#2a6e3f]/50">
                    <Users className="w-3 h-3 text-[#f5b324]" />
                    {comp.members}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#0a2316]/90 border border-[#d49b28]/35 font-semibold text-[#fef3c7]">
                    <Trophy className="w-3 h-3 text-[#f5b324]" />
                    {comp.prizepool}
                  </span>
                </div>

                <span className="inline-flex items-center gap-1 font-adventure text-[10px] font-bold text-[#f5b324] shrink-0 group-hover:translate-x-0.5 transition-transform">
                  DETAIL
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          );
        })}
      </div>

      {/* View All Link */}
      <div className="text-center">
        <Link
          href="/lomba"
          className="inline-flex items-center gap-2.5 px-8 py-2.5 rounded-full font-adventure font-black text-xs sm:text-sm text-[#081c12] bg-[#f5b324] hover:bg-[#fcd34d] transition-all shadow-[0_8px_24px_rgba(8,28,18,0.6)] hover:scale-105"
        >
          <Trophy className="w-4 h-4" />
          LIHAT SEMUA LOMBA
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </section>
  );
}

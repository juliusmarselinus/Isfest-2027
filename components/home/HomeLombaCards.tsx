'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { COMPETITIONS_DATA } from '@/lib/competitions-data';
import CompetitionIcon from '../shared/CompetitionIcon';
import { ArrowRight, Compass, Trophy, Users } from 'lucide-react';

const MASCOT_BY_ID: Record<string, { src: string; tags: [string, string] }> = {
  uiux: { src: '/assets/lomba/uiux.webp', tags: ['Figma', 'Prototype'] },
  data: { src: '/assets/lomba/datcom.webp', tags: ['Python', 'ML'] },
  mlbb: { src: '/assets/lomba/mole.webp', tags: ['5v5', 'Draft'] },
  valo: { src: '/assets/lomba/valo.webp', tags: ['5v5', 'Tactical'] },
};

export default function HomeLombaCards() {
  return (
    <section className="relative pt-24 sm:pt-24 pb-4 sm:pb-3 px-3 sm:px-6 lg:px-8 max-w-4xl mx-auto w-full">
      {/* Section Header */}
      <div className="text-center mb-2.5 sm:mb-5">
        <div className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-0.5 sm:py-1 rounded-full bg-[#081c12]/80 backdrop-blur-md border border-[#d49b28]/45 mb-1 sm:mb-1.5 shadow-lg">
          <Compass className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#f5b324]" />
          <span className="font-adventure text-[9px] sm:text-[10px] text-[#f5b324] tracking-[0.22em]">
            ARENA PETUALANGAN
          </span>
        </div>
        <h2
          className="font-adventure font-black text-lg sm:text-3xl text-[#fef3c7] mb-0.5 sm:mb-1 tracking-wide"
          style={{ textShadow: '0 2px 20px rgba(0,0,0,0.85)' }}
        >
          CABANG LOMBA
        </h2>
        <p className="text-[#e2f2e7]/90 text-[10px] sm:text-xs max-w-lg mx-auto leading-snug drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">
          Empat jalur trail yang menguji kemampuan terbaikmu. Pilih pathmu dan ukir namamu di ISFEST 2027.
        </p>
      </div>

      {/* Cards Grid (2x2) with glowing dotted adventure trail looping around edges */}
      <div className="relative mb-3 sm:mb-5">
        <svg
          aria-hidden="true"
          viewBox="-40 0 880 340"
          fill="none"
          className="hidden sm:block absolute -inset-x-6 inset-y-0 w-[calc(100%+3rem)] h-full pointer-events-none z-0 opacity-65"
          preserveAspectRatio="none"
          style={{ filter: 'drop-shadow(0 0 5px rgba(245, 179, 36, 0.55))' }}
        >
          <path
            d="M 40 70 C -34 105, -34 235, 40 270"
            stroke="#f5b324"
            strokeWidth="2.2"
            strokeDasharray="3 8"
            strokeLinecap="round"
          />
          <path
            d="M 760 70 C 834 105, 834 235, 760 270"
            stroke="#f5b324"
            strokeWidth="2.2"
            strokeDasharray="3 8"
            strokeLinecap="round"
          />
          <path
            d="M 380 85 L 420 85 M 380 255 L 420 255"
            stroke="#f5b324"
            strokeWidth="2"
            strokeDasharray="3 7"
            strokeLinecap="round"
          />
        </svg>

        <div className="relative z-10 grid grid-cols-2 gap-2.5 sm:gap-x-5 sm:gap-y-8">
          {COMPETITIONS_DATA.map((comp, idx) => {
            const isAcademic = comp.categoryType === 'academic';
            const meta = MASCOT_BY_ID[comp.id] ?? {
              src: '/assets/lomba/uiux.webp',
              tags: ['Trail', '2027'] as [string, string],
            };

            return (
              <Link
                key={comp.id}
                href="/lomba"
                className="group relative flex flex-col justify-between rounded-xl sm:rounded-2xl p-2.5 sm:p-4.5 transition-all duration-300 ease-out hover:-translate-y-1.5 focus-visible:-translate-y-1.5"
              >
                {/* Card Glass Surface & Borders (clipped to rounded-2xl) */}
                <div
                  className="absolute inset-0 rounded-2xl overflow-hidden backdrop-blur-md border border-[#d49b28]/30 ring-1 ring-inset ring-[#fef3c7]/10 transition-all duration-300 group-hover:border-[#f5b324] group-hover:ring-[#f5b324]/30 group-hover:shadow-[0_14px_38px_-6px_rgba(245,179,36,0.38)]"
                  style={{
                    background:
                      'linear-gradient(145deg, rgba(13, 42, 27, 0.88) 0%, rgba(7, 24, 15, 0.94) 100%)',
                  }}
                >
                  {/* Top gold accent bar */}
                  <div className="absolute top-0 inset-x-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#f5b324]/50 to-transparent opacity-50 group-hover:opacity-100 group-hover:via-[#fde047] transition-all duration-300" />

                  {/* Warm radial aura behind mascot that lights up on hover */}
                  <div
                    aria-hidden="true"
                    className="absolute -right-4 top-1/2 -translate-y-1/2 w-44 h-44 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none blur-2xl"
                    style={{
                      background:
                        'radial-gradient(circle, rgba(245,179,36,0.35) 0%, rgba(251,191,36,0.12) 45%, transparent 72%)',
                    }}
                  />
                </div>

                {/* Interactive Mascot Character on the right — large like reference, peeks over top edge, glows & pops on hover */}
                <div
                  className="pointer-events-none absolute -right-1 sm:right-1 -top-3 sm:-top-9 w-16 h-16 sm:w-48 sm:h-48 z-20 transition-all duration-300 ease-out origin-bottom opacity-75 sm:opacity-65 brightness-75 saturate-75 scale-100 group-hover:opacity-100 group-hover:brightness-110 group-hover:saturate-110 group-hover:scale-[1.08] group-hover:-translate-y-2 group-hover:rotate-[-2deg]"
                >
                  <Image
                    src={meta.src}
                    alt={`${comp.title} Mascot`}
                    fill
                    unoptimized
                    sizes="200px"
                    className="object-contain object-bottom transition-all duration-300 drop-shadow-[0_8px_14px_rgba(0,0,0,0.55)] group-hover:drop-shadow-[0_0_22px_rgba(245,179,36,0.6)]"
                  />
                </div>

                {/* Top Row: no z-index trap on row so badge can sit above mascot at rest (z-30) and step behind on hover (z-10) */}
                <div className="flex items-center justify-between gap-1 sm:gap-2 mb-1.5 sm:mb-2.5">
                  <div className="relative z-30 flex items-center gap-1.5 sm:gap-2.5">
                    <div className="w-6 h-6 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-gradient-to-br from-[#1b5e38] to-[#0c2d1b] border border-[#f5b324]/40 flex items-center justify-center transition-all duration-300 group-hover:border-[#fde047] group-hover:shadow-[0_0_16px_rgba(245,179,36,0.35)]">
                      <CompetitionIcon
                        name={comp.iconName}
                        className="w-3 h-3 sm:w-4 sm:h-4 text-[#d49b28] group-hover:text-[#fde047] transition-colors"
                      />
                    </div>
                    <span className="font-adventure text-[8px] sm:text-[10px] tracking-[0.14em] sm:tracking-[0.2em] text-[#9ec4ae] group-hover:text-[#fef3c7] font-bold transition-colors">
                      TRAIL {String(idx + 1).padStart(2, '0')}
                    </span>
                  </div>

                  <span
                    className={`hidden sm:inline-block relative z-30 group-hover:z-10 text-[9px] font-bold tracking-wider px-2.5 py-0.5 rounded-full border backdrop-blur-sm transition-all duration-300 group-hover:opacity-60 ${
                      isAcademic
                        ? 'bg-[#0c2e1c]/85 border-[#34d399]/35 text-[#86efac]'
                        : 'bg-[#2c1b07]/85 border-[#f59e0b]/40 text-[#fcd34d]'
                    }`}
                  >
                    {isAcademic ? 'AKADEMIK' : 'NON-AKADEMIK'}
                  </span>
                </div>

                {/* Middle: Title, Tagline & 2 Skill Tags (constrained left so large mascot stays unobstructed) */}
                <div className="relative z-10 max-w-[72%] sm:max-w-[58%] mb-2 sm:mb-3">
                  <h3 className="font-adventure font-black text-xs sm:text-base text-[#f4ede0] tracking-wide leading-snug mb-0.5 sm:mb-1 group-hover:text-[#f5b324] transition-colors duration-300">
                    {comp.title}
                  </h3>
                  <p className="text-[9.5px] sm:text-[11px] text-[#9ec4ae] group-hover:text-[#d5eadc] leading-snug line-clamp-2 mb-1.5 sm:mb-2 transition-colors">
                    {comp.tagline}
                  </p>
                  <div className="hidden sm:flex flex-wrap items-center gap-1.5">
                    {meta.tags.map((tag) => (
                      <span
                        key={tag}
                        className="text-[9.5px] font-medium px-2 py-0.5 rounded-md bg-[#123823]/90 border border-[#d49b28]/25 text-[#d4b66a] group-hover:border-[#f5b324]/50 group-hover:text-[#fde047] transition-colors"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Bottom Divider + Meta Chips + DETAIL CTA */}
                <div className="relative z-30 pt-1.5 sm:pt-2 border-t border-[#d49b28]/20 group-hover:border-[#f5b324]/40 flex items-center justify-between gap-1 sm:gap-2 transition-colors">
                  <div className="flex flex-wrap items-center gap-1 sm:gap-1.5 text-[8.5px] sm:text-[10px] text-[#dcebe2]">
                    <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#0a2316]/95 border border-[#2a6e3f]/50">
                      <Users className="w-3 h-3 text-[#d49b28] group-hover:text-[#f5b324] transition-colors" />
                      {comp.members}
                    </span>
                    <span className="inline-flex items-center gap-1 px-1.5 sm:px-2 py-0.5 rounded-md bg-[#0a2316]/95 border border-[#d49b28]/35 font-semibold text-[#fef3c7]">
                      <Trophy className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-[#d49b28] group-hover:text-[#f5b324] transition-colors" />
                      {comp.prizepool}
                    </span>
                  </div>

                  <span className="inline-flex items-center gap-0.5 sm:gap-1 font-adventure text-[8.5px] sm:text-[10px] font-bold text-[#a4c8b2] group-hover:text-[#f5b324] shrink-0 group-hover:translate-x-0.5 transition-all">
                    DETAIL
                    <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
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

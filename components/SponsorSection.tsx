'use client';

import React from 'react';
import { Star } from 'lucide-react';

// Placeholder data — ganti dengan logo sponsor & medpar asli
const SPONSORS = {
  platinum: [
    { name: 'Sponsor Platinum 1', logo: null },
    { name: 'Sponsor Platinum 2', logo: null },
  ],
  gold: [
    { name: 'Sponsor Gold 1', logo: null },
    { name: 'Sponsor Gold 2', logo: null },
    { name: 'Sponsor Gold 3', logo: null },
  ],
  silver: [
    { name: 'Sponsor Silver 1', logo: null },
    { name: 'Sponsor Silver 2', logo: null },
    { name: 'Sponsor Silver 3', logo: null },
    { name: 'Sponsor Silver 4', logo: null },
  ],
};

const MEDPAR = [
  { name: 'Media Partner 1', logo: null },
  { name: 'Media Partner 2', logo: null },
  { name: 'Media Partner 3', logo: null },
  { name: 'Media Partner 4', logo: null },
  { name: 'Media Partner 5', logo: null },
  { name: 'Media Partner 6', logo: null },
];

function LogoPlaceholder({ name, size = 'md' }: { name: string; size?: 'sm' | 'md' | 'lg' }) {
  const sizeClass = {
    lg: 'h-16 w-40',
    md: 'h-12 w-28',
    sm: 'h-10 w-24',
  }[size];

  return (
    <div
      className={`${sizeClass} rounded-xl bg-[#0d2b1d]/80 border border-[#d49b28]/20 flex items-center justify-center px-3 hover:border-[#d49b28]/50 transition-colors backdrop-blur-sm`}
    >
      <span className="font-adventure text-[9px] text-[#4a7a60] text-center leading-tight tracking-wide">
        {name}
      </span>
    </div>
  );
}

export default function SponsorSection() {
  return (
    <section className="relative py-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
      {/* Campsite Valley Background — fixed attachment so it visually continues from the Lomba cards above */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: 'url(/assets/adventure/valley-river-bottom.jpg)',
          backgroundSize: 'cover',
          backgroundPosition: 'top center',
          backgroundAttachment: 'fixed',
        }}
      />

      {/* Dark gradient overlay — top starts from hero fade-in, bottom stays dark */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(180deg, rgba(8,28,18,0.35) 0%, rgba(8,28,18,0.60) 22%, rgba(8,28,18,0.68) 70%, rgba(8,28,18,0.92) 100%)',
        }}
      />

      {/* Top separator border replaced by gradient blend */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#164e2d]/60 to-transparent" />

      {/* Content */}
      <div className="relative z-10 max-w-6xl mx-auto">

        {/* ─── SPONSOR ─── */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#081c12]/70 backdrop-blur-md border border-[#d49b28]/40 mb-4">
            <Star className="w-3.5 h-3.5 text-[#f5b324]" />
            <span className="font-adventure text-xs text-[#f5b324] tracking-widest">PENDUKUNG EKSPEDISI</span>
          </div>
          <h2 className="font-adventure font-black text-2xl sm:text-3xl text-[#fef3c7] mb-2"
            style={{ textShadow: '0 2px 20px rgba(0,0,0,0.9)' }}>
            SPONSOR
          </h2>
          <p className="text-[#b4d4c0] text-xs drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">Terima kasih kepada seluruh sponsor yang telah mendukung ISFEST 2027</p>
        </div>

        {/* Platinum */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-px flex-1 bg-gradient-to-r from-transparent to-[#d49b28]/30" />
            <span className="font-adventure text-[10px] text-[#d49b28] tracking-widest px-3">★ PLATINUM ★</span>
            <div className="h-px flex-1 bg-gradient-to-l from-transparent to-[#d49b28]/30" />
          </div>
          <div className="flex flex-wrap items-center justify-center gap-5">
            {SPONSORS.platinum.map((s) => (
              <LogoPlaceholder key={s.name} name={s.name} size="lg" />
            ))}
          </div>
        </div>

        {/* Gold */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-px flex-1 bg-gradient-to-r from-transparent to-[#b8860b]/30" />
            <span className="font-adventure text-[10px] text-[#b8860b] tracking-widest px-3">◆ GOLD ◆</span>
            <div className="h-px flex-1 bg-gradient-to-l from-transparent to-[#b8860b]/30" />
          </div>
          <div className="flex flex-wrap items-center justify-center gap-4">
            {SPONSORS.gold.map((s) => (
              <LogoPlaceholder key={s.name} name={s.name} size="md" />
            ))}
          </div>
        </div>

        {/* Silver */}
        <div className="mb-16">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-px flex-1 bg-gradient-to-r from-transparent to-[#94a3b8]/20" />
            <span className="font-adventure text-[10px] text-[#94a3b8] tracking-widest px-3">· SILVER ·</span>
            <div className="h-px flex-1 bg-gradient-to-l from-transparent to-[#94a3b8]/20" />
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            {SPONSORS.silver.map((s) => (
              <LogoPlaceholder key={s.name} name={s.name} size="sm" />
            ))}
          </div>
        </div>

        {/* ─── MEDIA PARTNER ─── */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#081c12]/70 backdrop-blur-md border border-[#d49b28]/40 mb-4">
            <Star className="w-3.5 h-3.5 text-[#f5b324]" />
            <span className="font-adventure text-xs text-[#f5b324] tracking-widest">JARINGAN INFORMASI</span>
          </div>
          <h2 className="font-adventure font-black text-2xl sm:text-3xl text-[#fef3c7] mb-2"
            style={{ textShadow: '0 2px 20px rgba(0,0,0,0.9)' }}>
            MEDIA PARTNER
          </h2>
          <p className="text-[#b4d4c0] text-xs drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">Terima kasih kepada seluruh media partner yang telah membantu menyebarkan informasi ISFEST 2027</p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4">
          {MEDPAR.map((m) => (
            <LogoPlaceholder key={m.name} name={m.name} size="md" />
          ))}
        </div>

        {/* Join CTA */}
        <div className="mt-12 text-center">
          <div className="inline-block px-6 py-3 rounded-xl border border-dashed border-[#d49b28]/30 bg-[#081c12]/50 backdrop-blur-sm text-xs text-[#6b9e7e]">
            Tertarik menjadi sponsor atau media partner?{' '}
            <a
              href="mailto:isfest@umn.ac.id"
              className="text-[#f5b324] hover:underline font-semibold"
            >
              Hubungi kami →
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

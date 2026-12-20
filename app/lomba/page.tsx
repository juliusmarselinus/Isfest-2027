'use client';

import React, { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import CompetitionSection from '@/components/CompetitionSection';
import Footer from '@/components/Footer';
import CompetitionDetailModal from '@/components/CompetitionDetailModal';
import RegistrationModal from '@/components/RegistrationModal';
import { Competition, COMPETITIONS_DATA } from '@/lib/competitions-data';
import Link from 'next/link';
import { Trophy, MapPin } from 'lucide-react';
import { AdventureBadgeIcon, JungleLeafIcon } from '@/components/AdventureSvg';

export default function LombaPage() {
  const [selectedCompForDetail, setSelectedCompForDetail] = useState<Competition | null>(null);
  const [selectedCompForRegister, setSelectedCompForRegister] = useState<Competition | null>(null);
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);

  useEffect(() => {
    const hash = window.location.hash.replace('#', '');
    if (hash) {
      const found = COMPETITIONS_DATA.find((c) => c.id === hash || c.slug === hash);
      if (found) {
        setSelectedCompForDetail(found);
      }
    }
  }, []);

  const handleOpenDetail = (comp: Competition) => {
    setSelectedCompForDetail(comp);
    window.location.hash = comp.id;
  };

  const handleOpenRegister = (comp?: Competition) => {
    setSelectedCompForRegister(comp || COMPETITIONS_DATA[0]);
    setIsRegisterOpen(true);
  };

  return (
    <div className="relative min-h-screen text-[#f4ede0] bg-[#081c12] flex flex-col font-sans selection:bg-[#f5b324] selection:text-[#081c12]">
      {/* Floating Navbar */}
      <Navbar onRegisterClick={() => handleOpenRegister()} />

      <main className="relative flex-1">
        {/* ── OPEN SCENIC HERO: FULL JUNGLE LANTERNS ── */}
        <section className="relative min-h-[100svh] flex items-center pt-28 pb-20 sm:pt-32 sm:pb-24 overflow-hidden">
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{ backgroundImage: 'url(/assets/admin/jungle-lanterns.webp)' }}
          />
          {/* Minimal scrim: keeps the entire jungle-lanterns illustration visible top to bottom */}
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(8,14,12,0.28) 0%, rgba(8,14,12,0.12) 55%, rgba(10,16,13,0.45) 84%, #0a100d 100%)',
            }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 60% 70% at 24% 50%, rgba(8,14,12,0.5) 0%, transparent 75%)',
            }}
          />

          <div className="relative z-10 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] font-adventure mb-4 px-3.5 py-1 rounded-full bg-[#0a120e]/75 backdrop-blur-md border border-[#f5b324]/55 text-[#fde047] shadow-lg">
              <AdventureBadgeIcon className="w-3.5 h-3.5 text-[#f5b324]" />
              <span className="font-bold tracking-[0.18em]">4 JALUR TRAIL • ISFEST 2027</span>
            </div>

            <h1
              className="font-adventure text-3xl sm:text-5xl text-[#fff8ea] font-black mb-3 leading-[1.1] tracking-wide max-w-3xl"
              style={{ textShadow: '0 4px 24px rgba(0,0,0,0.85)' }}
            >
              CABANG <span className="text-[#f5b324]">LOMBA</span>
            </h1>

            <p
              className="text-sm sm:text-base text-[#eef5f0] max-w-2xl leading-relaxed font-medium mb-7"
              style={{ textShadow: '0 2px 12px rgba(0,0,0,0.85)' }}
            >
              Empat jalur trail yang menguji kemampuan terbaikmu, terdiri dari <strong className="text-[#fde047]">2 Cabang Akademik</strong> (UI/UX &amp; Data Competition) dan{' '}
              <strong className="text-[#fde047]">2 Cabang Non-Akademik</strong> (Mobile Legends &amp; Valorant). Pilih pathmu, unduh guidebook resmi, dan ukir namamu di ISFEST 2027.
            </p>

            {/* Clean Inline Action & Stat Row */}
            <div className="flex flex-wrap items-center gap-3 sm:gap-4">
              <button
                onClick={() => handleOpenRegister()}
                className="inline-flex items-center gap-2 py-3 px-6 rounded-full font-adventure font-black text-xs sm:text-sm tracking-wider text-[#081c12] bg-gradient-to-r from-[#fde047] to-[#f5b324] hover:from-[#fef08a] hover:to-[#fcd34d] transition-all cursor-pointer shadow-[0_8px_28px_rgba(245,179,36,0.45)] hover:scale-[1.03]"
              >
                <span>DAFTAR SEKARANG</span>
              </button>

              <div className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-[#0a120e]/80 backdrop-blur-md border border-[#d49b28]/45 shadow-lg">
                <Trophy className="w-4 h-4 text-[#f5b324]" />
                <span className="text-xs text-[#d5e4da] font-medium">Total Prizepool</span>
                <span className="font-adventure font-black text-sm text-[#fde047]">RP 21 JUTA+</span>
              </div>

              <Link
                href="/#linimasa"
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-adventure font-bold text-[#e6efe9] hover:text-[#fde047] transition-colors"
                style={{ textShadow: '0 2px 8px rgba(0,0,0,0.85)' }}
              >
                <MapPin className="w-3.5 h-3.5 text-[#f5b324]" />
                <span>Lihat Linimasa</span>
              </Link>
            </div>

            <div className="mt-6 flex items-center gap-2 text-xs text-[#e0ece4] font-medium" style={{ textShadow: '0 2px 8px rgba(0,0,0,0.85)' }}>
              <JungleLeafIcon className="w-3.5 h-3.5 text-[#4ade80] shrink-0" />
              <span>Sertifikat Nasional Resmi dari Universitas Multimedia Nusantara</span>
            </div>
          </div>
        </section>

        {/* ── ARENA SECTION + FOOTER WITH SEAMLESS CABIN NIGHT BACKDROP ── */}
        <div className="relative overflow-hidden bg-[#0a100d]">
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-80 pointer-events-none"
            style={{ backgroundImage: 'url(/assets/admin/cabin-night.webp)' }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(180deg, #0a100d 0%, rgba(10,16,13,0.42) 16%, rgba(10,16,13,0.52) 78%, rgba(8,14,11,0.72) 100%)',
            }}
          />

          <div className="relative z-10 pb-4">
            <CompetitionSection
              onViewDetail={handleOpenDetail}
              onRegister={handleOpenRegister}
            />
          </div>

          <div className="relative z-10">
            <Footer />
          </div>
        </div>
      </main>

      {/* Modal Detail */}
      <CompetitionDetailModal
        competition={selectedCompForDetail}
        onClose={() => {
          setSelectedCompForDetail(null);
          if (window.location.hash) {
            history.pushState('', document.title, window.location.pathname + window.location.search);
          }
        }}
        onRegister={(comp) => {
          setSelectedCompForDetail(null);
          handleOpenRegister(comp);
        }}
      />

      {/* Modal Register */}
      {isRegisterOpen && (
        <RegistrationModal
          initialCompetition={selectedCompForRegister}
          onClose={() => setIsRegisterOpen(false)}
        />
      )}
    </div>
  );
}

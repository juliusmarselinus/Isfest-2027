'use client';

import React, { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import ParallaxHero from '@/components/ParallaxHero';
import HomeLombaCards from '@/components/HomeLombaCards';
import SponsorSection from '@/components/SponsorSection';
import Footer from '@/components/Footer';
import RegistrationModal from '@/components/RegistrationModal';
import ExpeditionLoader from '@/components/ExpeditionLoader';
import { Competition, COMPETITIONS_DATA } from '@/lib/competitions-data';

export default function HomePage() {
  const [selectedCompForRegister, setSelectedCompForRegister] = useState<Competition | null>(null);
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [showLoader, setShowLoader] = useState(true);
  const [fadingLoader, setFadingLoader] = useState(false);

  useEffect(() => {
    const startFade = () => {
      setFadingLoader(true);
      setTimeout(() => setShowLoader(false), 500);
    };
    const timer = setTimeout(startFade, 1150);
    return () => clearTimeout(timer);
  }, []);

  const handleOpenRegister = (comp?: Competition) => {
    setSelectedCompForRegister(comp || COMPETITIONS_DATA[0]);
    setIsRegisterOpen(true);
  };

  return (
    <div className="relative min-h-screen text-[#f4ede0] bg-[#081c12] flex flex-col font-sans selection:bg-[#f5b324] selection:text-[#081c12]">
      {showLoader && <ExpeditionLoader fading={fadingLoader} />}

      {/* Floating Navbar */}
      <Navbar onRegisterClick={() => handleOpenRegister()} />

      {/* Main Content */}
      <main className="flex-1">
        {/* 1. 5-Layer Hero -> (Desktop) 4-Leaf Wipe + Cabang Lomba */}
        <ParallaxHero onRegisterClick={() => handleOpenRegister()} />

        {/* 1b. Mobile Static Cabang Lomba (fixed section, never clipped by sticky 100svh) */}
        <section className="relative block sm:hidden overflow-hidden">
          <div
            className="absolute inset-0"
            style={{
              backgroundImage: 'url(/assets/adventure/valley-camp-top.webp)',
              backgroundSize: 'cover',
              backgroundPosition: 'bottom center',
            }}
          />
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(180deg, rgba(8,28,18,0.68) 0%, rgba(8,28,18,0.22) 38%, rgba(8,28,18,0.32) 72%, rgba(8,28,18,0.45) 100%)',
            }}
          />
          <div className="relative z-10">
            <HomeLombaCards />
          </div>
        </section>

        {/* 2. Sponsor & Media Partner */}
        <SponsorSection />
      </main>

      {/* Footer */}
      <Footer />

      {/* Registration Modal */}
      {isRegisterOpen && (
        <RegistrationModal
          initialCompetition={selectedCompForRegister}
          onClose={() => setIsRegisterOpen(false)}
        />
      )}
    </div>
  );
}

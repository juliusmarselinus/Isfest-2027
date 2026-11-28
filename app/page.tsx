'use client';

import React, { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import ParallaxHero from '@/components/ParallaxHero';
import HomeLombaCards from '@/components/HomeLombaCards';
import JungleTransition from '@/components/JungleTransition';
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
        {/* 1. 5-Layer 3D Scrollytelling Hero */}
        <ParallaxHero onRegisterClick={() => handleOpenRegister()} />

        {/* 2. Jungle floor divider -- organic SVG roots + mist bridge hero to cards */}
        <JungleTransition />

        {/* 3. Lomba Summary Cards */}
        <div className="relative bg-[#081c12]">
          <HomeLombaCards />
        </div>

        {/* 4. Sponsor & Media Partner */}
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

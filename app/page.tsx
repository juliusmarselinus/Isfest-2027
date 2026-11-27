'use client';

import React, { useState } from 'react';
import Navbar from '@/components/Navbar';
import ParallaxHero from '@/components/ParallaxHero';
import HomeLombaCards from '@/components/HomeLombaCards';
import SponsorSection from '@/components/SponsorSection';
import Footer from '@/components/Footer';
import RegistrationModal from '@/components/RegistrationModal';
import { Competition, COMPETITIONS_DATA } from '@/lib/competitions-data';

export default function HomePage() {
  const [selectedCompForRegister, setSelectedCompForRegister] = useState<Competition | null>(null);
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);

  const handleOpenRegister = (comp?: Competition) => {
    setSelectedCompForRegister(comp || COMPETITIONS_DATA[0]);
    setIsRegisterOpen(true);
  };

  return (
    <div className="relative min-h-screen text-[#f4ede0] bg-[#081c12] flex flex-col font-sans selection:bg-[#f5b324] selection:text-[#081c12]">
      {/* Floating Navbar */}
      <Navbar onRegisterClick={() => handleOpenRegister()} />

      {/* Main Content */}
      <main className="flex-1">
        {/* 1. 5-Layer 3D Scrollytelling Hero */}
        <ParallaxHero onRegisterClick={() => handleOpenRegister()} />

        {/* 2. Lomba Summary Cards — seamlessly continues from the dark jungle transition */}
        <div className="relative bg-[#081c12]">
          <HomeLombaCards />
        </div>

        {/* 3. Sponsor & Media Partner */}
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

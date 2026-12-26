'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import ParallaxHero from '@/components/home/ParallaxHero';
import SponsorSection from '@/components/home/SponsorSection';
import Footer from '@/components/layout/Footer';
import ExpeditionLoader from '@/components/layout/ExpeditionLoader';

export default function HomePage() {
  const router = useRouter();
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

  return (
    <div className="relative min-h-screen text-[#f4ede0] bg-[#081c12] flex flex-col font-sans selection:bg-[#f5b324] selection:text-[#081c12]">
      {showLoader && <ExpeditionLoader fading={fadingLoader} />}

      {/* Floating Navbar */}
      <Navbar />

      {/* Main Content */}
      <main className="flex-1">
        {/* 1. 5-Layer Hero -> (Mobile + Desktop) 6-Leaf Wipe + Cabang Lomba */}
        <ParallaxHero onRegisterClick={() => router.push('/daftar')} />

        {/* 2. Sponsor & Media Partner + Seamless Footer */}
        <SponsorSection>
          <Footer />
        </SponsorSection>
      </main>
    </div>
  );
}

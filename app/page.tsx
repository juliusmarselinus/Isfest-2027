'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import ParallaxHero from '@/components/home/ParallaxHero';
import SponsorSection from '@/components/home/SponsorSection';
import Footer from '@/components/layout/Footer';
import PageLoadingSkeleton from '@/components/layout/PageLoadingSkeleton';

export default function HomePage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(false);
  }, []);

  if (isLoading) {
    return <PageLoadingSkeleton />;
  }

  return (
    <div className="relative min-h-screen text-[#f4ede0] bg-[#081c12] flex flex-col font-sans selection:bg-[#f5b324] selection:text-[#081c12]">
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

'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import ParallaxHero from '@/components/home/ParallaxHero';
import SponsorSection from '@/components/home/SponsorSection';
import Footer from '@/components/layout/Footer';
import ExpeditionLoader from '@/components/layout/ExpeditionLoader';

export default function HomePage() {
  const router = useRouter();
  const [loaderState, setLoaderState] = useState<'visible' | 'fading' | 'gone'>('visible');

  useEffect(() => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      setLoaderState('fading');
      setTimeout(() => setLoaderState('gone'), 500);
    };

    if (document.readyState === 'complete') {
      const t = setTimeout(finish, 450);
      return () => clearTimeout(t);
    }

    window.addEventListener('load', finish, { once: true });
    const fallback = setTimeout(finish, 1400);
    return () => {
      window.removeEventListener('load', finish);
      clearTimeout(fallback);
    };
  }, []);

  return (
    <div className="relative min-h-screen text-[#f4ede0] bg-[#081c12] flex flex-col font-sans selection:bg-[#f5b324] selection:text-[#081c12]">
      {loaderState !== 'gone' && <ExpeditionLoader fading={loaderState === 'fading'} />}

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

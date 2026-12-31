'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/app/components/layout/Navbar';
import ParallaxHero from '@/app/components/home/ParallaxHero';
import SponsorSection from '@/app/components/home/SponsorSection';
import Footer from '@/app/components/layout/Footer';
import ExpeditionLoader from '@/app/components/layout/ExpeditionLoader';

const CRITICAL_HOME_ASSETS = [
  '/assets/adventure/layers/layer-1-bg.webp',
  '/assets/adventure/layers/layer-2-waterfall.webp',
  '/assets/adventure/layers/layer-3-water.webp',
  '/assets/adventure/layers/layer-4-foreground.webp',
  '/assets/adventure/layers/layer-5-trees.webp',
  '/assets/adventure/cat-mascot.webp',
  '/assets/adventure/valley-camp-top.webp',
  '/assets/adventure/valley-river-bottom.webp',
];

let homeAssetsReady = false;

function preloadAndDecodeImages(urls: string[]): Promise<void> {
  return Promise.all(
    urls.map(
      (src) =>
        new Promise<void>((resolve) => {
          const img = new window.Image();
          img.src = src;
          const finish = () => {
            if (typeof img.decode === 'function') {
              img.decode().catch(() => {}).finally(resolve);
            } else {
              resolve();
            }
          };
          if (img.complete) {
            finish();
          } else {
            img.onload = finish;
            img.onerror = () => resolve();
          }
        })
    )
  ).then(() => undefined);
}

export default function HomePage() {
  const router = useRouter();
  const [loaderState, setLoaderState] = useState<'visible' | 'fading' | 'gone'>(() =>
    homeAssetsReady ? 'gone' : 'visible'
  );

  useEffect(() => {
    if (homeAssetsReady) return;
    let cancelled = false;

    const finish = () => {
      if (cancelled) return;
      homeAssetsReady = true;
      setLoaderState('fading');
      setTimeout(() => {
        if (!cancelled) setLoaderState('gone');
      }, 400);
    };

    // Wait for all hero & camp images to download and decode before revealing page
    const minDisplay = new Promise<void>((r) => setTimeout(r, 350));
    const maxWait = new Promise<void>((r) => setTimeout(r, 4500));

    Promise.race([
      Promise.all([preloadAndDecodeImages(CRITICAL_HOME_ASSETS), minDisplay]),
      maxWait,
    ]).then(finish);

    return () => {
      cancelled = true;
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

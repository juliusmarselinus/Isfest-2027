'use client';

import React from 'react';
import RiverFlowEffect from './RiverFlowEffect';
import BridgeBirdSvg from './BridgeBirdSvg';

/**
 * Scenic lower river valley section (Sponsor & Media Partner slots currently hidden
 * until official partners are confirmed, keeping the flowing river visual continuity).
 */
export default function SponsorSection() {
  return (
    <section className="relative min-h-[380px] sm:min-h-[460px] overflow-hidden">
      {/* River & Bridge Background — static, anchored to top so it continues from valley-camp-top */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: 'url(/assets/adventure/valley-river-bottom.webp)',
          backgroundSize: 'cover',
          backgroundPosition: 'top center',
        }}
      />

      {/* Animated river flow */}
      <RiverFlowEffect variant="bottom" />

      {/* Animated bird perched inside the background scene (under dark overlay so lighting matches) */}
      <div className="absolute right-[16%] sm:right-[19%] top-[43%] sm:top-[45%]">
        <BridgeBirdSvg />
      </div>

      {/* Dark gradient overlay — seamless top blend from campScene, fading smoothly into Footer */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(180deg, rgba(8,28,18,0.45) 0%, rgba(8,28,18,0.35) 35%, rgba(6,21,14,0.75) 78%, #06150e 100%)',
        }}
      />
    </section>
  );
}

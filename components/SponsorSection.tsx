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
          backgroundImage: 'url(/assets/adventure/valley-river-bottom.jpg)',
          backgroundSize: 'cover',
          backgroundPosition: 'top center',
        }}
      />

      {/* Animated river flow */}
      <RiverFlowEffect variant="bottom" />

      {/* Animated bird perched near the wooden bridge */}
      <div className="absolute right-[18%] sm:right-[22%] top-[36%] sm:top-[38%] z-10">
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

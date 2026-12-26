'use client';

import React from 'react';
import RiverFlowEffect from './RiverFlowEffect';
import BridgeBirdSvg from './BridgeBirdSvg';

/**
 * Scenic lower river valley section (Sponsor & Media Partner slots currently hidden
 * until official partners are confirmed, keeping the flowing river visual continuity).
 */
export default function SponsorSection({ children }: { children?: React.ReactNode }) {
  return (
    <section className="relative min-h-[420px] sm:min-h-[500px] overflow-hidden flex flex-col justify-end">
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
      <div className="absolute right-[16%] sm:right-[19%] top-[36%] sm:top-[38%]">
        <BridgeBirdSvg />
      </div>

      {/* Subtle gradient overlay — keeps river valley visible all the way behind the footer */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(180deg, rgba(8,28,18,0.45) 0%, rgba(8,28,18,0.28) 38%, rgba(6,21,14,0.46) 72%, rgba(6,21,14,0.65) 100%)',
        }}
      />

      {children && <div className="relative z-10">{children}</div>}
    </section>
  );
}

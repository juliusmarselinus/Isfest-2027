import React from 'react';

/**
 * Adventure / Jungle Expedition Vector SVGs
 * Inspired by Jumanji, deep jungle expeditions, ancient exploration, and tropical ruins.
 */

export function CompassIcon({ className = 'w-6 h-6', color = 'currentColor' }: { className?: string; color?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" fill={color} fillOpacity="0.25" />
    </svg>
  );
}

export function AdventureBadgeIcon({ className = 'w-6 h-6', color = 'currentColor' }: { className?: string; color?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" fill={color} fillOpacity="0.2" />
      <circle cx="12" cy="12" r="3" fill={color} />
    </svg>
  );
}

export function JungleLeafIcon({ className = 'w-6 h-6', color = 'currentColor' }: { className?: string; color?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" fill={color} fillOpacity="0.2" />
      <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
    </svg>
  );
}

export function ScrollMapIcon({ className = 'w-6 h-6', color = 'currentColor' }: { className?: string; color?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21" fill={color} fillOpacity="0.15" />
      <line x1="9" y1="3" x2="9" y2="18" />
      <line x1="15" y1="6" x2="15" y2="21" />
    </svg>
  );
}

export function AdventureTorchIcon({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 12h-2V7a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v5H6a2 2 0 0 0-2 2v1a2 2 0 0 0 2 2h1v4a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-4h1a2 2 0 0 0 2-2v-1a2 2 0 0 0-2-2z" fill="#D97706" fillOpacity="0.2" />
      <path d="M12 2c1 2 2 3.5 0 5-2-1.5-1-3 0-5z" fill="#F59E0B" />
    </svg>
  );
}

export function JungleVinesDivider({ className = 'w-full h-8' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 1200 40" fill="none" preserveAspectRatio="none">
      <path
        d="M0 20 Q 150 5, 300 20 T 600 20 T 900 20 T 1200 20"
        stroke="#2d7a4b"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx="150" cy="12" r="4" fill="#d49b28" />
      <circle cx="450" cy="12" r="4" fill="#d49b28" />
      <circle cx="750" cy="12" r="4" fill="#d49b28" />
      <circle cx="1050" cy="12" r="4" fill="#d49b28" />
      {/* Little leaf buds */}
      <path d="M148 10 Q 140 2 135 7 Q 140 12 148 10" fill="#22c55e" />
      <path d="M448 10 Q 440 2 435 7 Q 440 12 448 10" fill="#22c55e" />
      <path d="M748 10 Q 740 2 735 7 Q 740 12 748 10" fill="#22c55e" />
      <path d="M1048 10 Q 1040 2 1035 7 Q 1040 12 1048 10" fill="#22c55e" />
    </svg>
  );
}

// Adventure theme icon aliases
export const ExplorerCompassIcon = CompassIcon;
export const ExpeditionBadgeIcon = AdventureBadgeIcon;
export const JungleFernIcon = JungleLeafIcon;

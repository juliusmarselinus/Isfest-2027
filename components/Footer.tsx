'use client';

import React from 'react';

function InstagramIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function TikTokIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
    </svg>
  );
}

export default function Footer() {
  return (
    <footer className="relative bg-transparent py-12 px-4 text-center text-[#c2dec7] [text-shadow:0_2px_10px_rgba(0,0,0,0.75)]">
      <div className="max-w-4xl mx-auto flex flex-col items-center gap-4">
        {/* Social Handles */}
        <div className="flex flex-wrap items-center justify-center gap-6 text-xs sm:text-sm font-medium text-[#e0efe5]">
          <a
            href="https://instagram.com/isfest_umn"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 hover:text-[#f5b324] transition-colors"
          >
            <InstagramIcon className="w-4 h-4" />
            <span>@isfest_umn</span>
          </a>
          <a
            href="https://www.tiktok.com/@isfest.umn"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 hover:text-[#f5b324] transition-colors"
          >
            <TikTokIcon className="w-4 h-4" />
            <span>@isfest.umn</span>
          </a>
        </div>

        {/* Copyright & University */}
        <div className="space-y-1.5 mt-1">
          <p className="text-xs sm:text-sm text-[#c8dfd0]">
            © 2027 Information Systems Festival
          </p>
          <p className="text-[10px] tracking-[0.26em] uppercase text-[#90b59e]">
            UNIVERSITAS MULTIMEDIA NUSANTARA
          </p>
        </div>
      </div>
    </footer>
  );
}

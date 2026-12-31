'use client';

import React, { useEffect, useState } from 'react';

const PESERTA_BACKGROUNDS = [
  '/assets/adventure/oprec-bg.webp',
  '/assets/adventure/oprec-siang.webp',
  '/assets/adventure/oprec-sore.webp',
  '/assets/adventure/oprec-malam.webp',
];

export default function PesertaRotatingBg() {
  const [bgIndex, setBgIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setBgIndex((prev) => (prev + 1) % PESERTA_BACKGROUNDS.length);
    }, 7000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div aria-hidden="true" className="fixed inset-0 z-0 pointer-events-none">
      {PESERTA_BACKGROUNDS.map((src, idx) => (
        <div
          key={src}
          className={`absolute inset-0 bg-cover md:bg-[length:100%_100%] bg-center bg-no-repeat transition-opacity duration-1000 ease-in-out ${
            bgIndex === idx ? 'opacity-100' : 'opacity-0'
          }`}
          style={{ backgroundImage: `url(${src})` }}
        />
      ))}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(4,12,8,0.48) 0%, rgba(4,12,8,0.32) 45%, rgba(4,12,8,0.68) 100%)',
        }}
      />
    </div>
  );
}

import type { Metadata } from 'next';
import React from 'react';
import Navbar from '@/app/components/layout/Navbar';
import Footer from '@/app/components/layout/Footer';
import DivisionTrailMap from '@/app/components/divisi/DivisionTrailMap';

export const metadata: Metadata = {
  title: 'Divisi',
  description:
    'Jelajahi struktur divisi panitia Information Systems Festival (ISFEST) 2027 Universitas Multimedia Nusantara.',
};

export default function DivisiPage() {
  return (
    <div className="relative min-h-screen flex flex-col bg-[#081c12] text-[#f4ede0]">
      {/* Full-Size Bright Daytime Jungle Background */}
      <div aria-hidden="true" className="fixed inset-0 z-0 pointer-events-none">
        <div
          className="absolute inset-0 bg-cover md:bg-[length:100%_100%] bg-center bg-no-repeat"
          style={{ backgroundImage: 'url(/assets/adventure/oprec-siang.webp)' }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(4,12,8,0.28) 0%, rgba(4,12,8,0.12) 50%, rgba(4,12,8,0.38) 100%)',
          }}
        />
      </div>

      <Navbar />

      <main className="relative z-10 flex-1 w-full">
        <DivisionTrailMap />
      </main>

      <div className="relative z-10">
        <Footer />
      </div>
    </div>
  );
}

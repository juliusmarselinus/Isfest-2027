import React from 'react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import DivisionTrailMap from '@/components/divisi/DivisionTrailMap';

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

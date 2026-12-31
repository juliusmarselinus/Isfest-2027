import type { Metadata } from 'next';
import React from 'react';
import Navbar from '@/app/components/layout/Navbar';
import Footer from '@/app/components/layout/Footer';
import OprecFormClient from '@/app/components/oprecpanitia/OprecFormClient';

export const metadata: Metadata = {
  title: 'Oprec Panitia',
};

export default function OprecPage() {
  return (
    <div className="relative min-h-screen flex flex-col bg-[#081c12] text-[#f4ede0]">
      <Navbar />

      <main className="relative flex-1 pt-28 sm:pt-32 pb-14 px-4 max-w-4xl mx-auto w-full">
        <OprecFormClient />
      </main>

      <div className="relative z-10">
        <Footer />
      </div>
    </div>
  );
}

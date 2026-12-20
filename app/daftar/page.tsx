'use client';

import React, { Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import RegistrationModal from '@/components/RegistrationModal';
import { COMPETITIONS_DATA } from '@/lib/competitions-data';
import { AdventureBadgeIcon } from '@/components/AdventureSvg';

function DaftarFormContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const lombaParam = searchParams.get('lomba');
  const initialCompetition =
    COMPETITIONS_DATA.find((c) => c.id === lombaParam || c.slug === lombaParam) ||
    COMPETITIONS_DATA[0];

  return (
    <RegistrationModal
      asPage
      initialCompetition={initialCompetition}
      onClose={() => router.push('/lomba')}
    />
  );
}

export default function DaftarPage() {
  return (
    <div className="relative min-h-screen flex flex-col bg-[#0a100d] text-[#f4ede0]">
      {/* Scenic Background flowing all the way behind Navbar, Form, and Footer */}
      <div
        aria-hidden="true"
        className="fixed inset-0 bg-cover bg-center bg-no-repeat opacity-55 pointer-events-none"
        style={{ backgroundImage: 'url(/assets/admin/cabin-night.webp)' }}
      />
      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(180deg, rgba(8,14,12,0.72) 0%, rgba(10,16,13,0.58) 45%, rgba(8,14,11,0.82) 100%)',
        }}
      />

      <Navbar />

      <main className="relative z-10 flex-1 pt-28 pb-10 px-4 max-w-4xl mx-auto w-full">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-[#0a120e]/80 border border-[#d49b28]/50 text-[11px] font-adventure font-bold text-[#fde047] mb-3 tracking-wider">
            <AdventureBadgeIcon className="w-3.5 h-3.5 text-[#f5b324]" />
            <span>PORTAL PENDAFTARAN ISFEST 2027</span>
          </div>

          <h1 className="font-adventure text-2xl sm:text-4xl font-black text-[#fff8ea] mb-2">
            DAFTAR <span className="text-[#f5b324]">CABANG LOMBA</span>
          </h1>

          <p className="max-w-xl mx-auto text-xs sm:text-sm text-[#d5e4da] leading-relaxed">
            Lengkapi data tim, formasi anggota, dan bukti pembayaran langsung di halaman ini.
          </p>
        </div>

        <Suspense
          fallback={
            <div className="max-w-3xl mx-auto rounded-xl border border-[#d49b28]/40 bg-[#0a130e]/85 p-12 text-center text-xs font-adventure text-[#fde047]">
              Memuat formulir pendaftaran...
            </div>
          }
        >
          <DaftarFormContent />
        </Suspense>
      </main>

      <div className="relative z-10">
        <Footer />
      </div>
    </div>
  );
}

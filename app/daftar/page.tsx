'use client';

import React, { Suspense, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import RegistrationModal from '@/components/registration/RegistrationModal';
import { COMPETITIONS_DATA } from '@/lib/competitions-data';
import { AdventureBadgeIcon } from '@/components/shared/AdventureSvg';

const DAFTAR_BACKGROUNDS: Record<number, string> = {
  1: '/assets/adventure/oprec-bg.webp',
  2: '/assets/adventure/oprec-siang.webp',
  3: '/assets/adventure/oprec-sore.webp',
  4: '/assets/adventure/oprec-malam.webp',
  5: '/assets/adventure/oprec-malam.webp',
};

function DaftarFormContent({ onStepChange }: { onStepChange: (step: number) => void }) {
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
      onStepChange={onStepChange}
      onClose={() => router.push('/lomba')}
    />
  );
}

export default function DaftarPage() {
  const [step, setStep] = useState<number>(1);

  return (
    <div className="relative min-h-screen flex flex-col bg-[#081c12] text-[#f4ede0]">
      {/* Dynamic Scenic Background per Step (Pagi -> Siang -> Sore -> Malam) */}
      <div aria-hidden="true" className="fixed inset-0 z-0 pointer-events-none">
        {[1, 2, 3, 4].map((num) => {
          const activeNum = step >= 4 ? 4 : step;
          return (
            <div
              key={num}
              className={`absolute inset-0 bg-cover md:bg-[length:100%_100%] bg-center bg-no-repeat transition-opacity duration-700 ease-in-out ${
                num === activeNum ? 'opacity-100' : 'opacity-0'
              }`}
              style={{ backgroundImage: `url(${DAFTAR_BACKGROUNDS[num]})` }}
            />
          );
        })}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(4,12,8,0.32) 0%, rgba(4,12,8,0.14) 50%, rgba(4,12,8,0.42) 100%)',
          }}
        />
      </div>

      <Navbar />

      <main className="relative z-10 flex-1 pt-32 sm:pt-36 pb-12 px-4 max-w-4xl mx-auto w-full">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-md bg-[#05140c]/60 backdrop-blur-sm border border-[#d49b28]/50 text-[11px] font-bold text-[#fde047] mb-3 tracking-wider uppercase shadow-md">
            <AdventureBadgeIcon className="w-3.5 h-3.5 text-[#f5b324]" />
            <span>Portal Pendaftaran ISFEST 2027</span>
          </div>

          <h1
            className="text-3xl sm:text-4xl font-black text-[#fff8ea] mb-2 tracking-wide drop-shadow-[0_4px_16px_rgba(0,0,0,0.85)]"
            style={{ fontFamily: 'Cinzel, serif' }}
          >
            DAFTAR <span className="text-[#fde047]">CABANG LOMBA</span>
          </h1>

          <p className="max-w-xl mx-auto text-xs sm:text-sm text-[#eef7ef] leading-relaxed drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)]">
            Lengkapi data timmu, anggota tim, dan bukti transfer langsung di halaman ini.
          </p>
        </div>

        <Suspense
          fallback={
            <div className="max-w-3xl mx-auto rounded-xl border border-[#d49b28]/40 bg-[#05140c]/45 p-12 text-center text-xs text-[#fde047]">
              Memuat formulir pendaftaran...
            </div>
          }
        >
          <DaftarFormContent onStepChange={setStep} />
        </Suspense>
      </main>

      <div className="relative z-10">
        <Footer />
      </div>
    </div>
  );
}

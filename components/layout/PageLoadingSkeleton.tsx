import React from 'react';

export default function PageLoadingSkeleton() {
  return (
    <div
      className="min-h-screen bg-[#081c12] flex flex-col px-4 sm:px-6 pt-6 pb-16"
      aria-busy="true"
      aria-label="Memuat halaman"
    >
      {/* Navbar skeleton */}
      <div className="w-full max-w-5xl mx-auto h-14 rounded-full bg-[#0f2c1f]/80 border border-white/10 px-5 flex items-center justify-between animate-pulse">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-[#164e2d]/80" />
          <div className="w-24 h-4 rounded-md bg-[#164e2d]/70" />
        </div>
        <div className="hidden md:flex items-center gap-4">
          <div className="w-16 h-3.5 rounded bg-[#164e2d]/60" />
          <div className="w-16 h-3.5 rounded bg-[#164e2d]/60" />
          <div className="w-16 h-3.5 rounded bg-[#164e2d]/60" />
          <div className="w-16 h-3.5 rounded bg-[#164e2d]/60" />
        </div>
        <div className="w-24 h-8 rounded-full bg-[#164e2d]/80" />
      </div>

      {/* Hero / Header skeleton */}
      <div className="w-full max-w-4xl mx-auto mt-16 sm:mt-24 flex flex-col items-center text-center space-y-5 animate-pulse">
        <div className="w-44 h-6 rounded-full bg-[#0f2c1f] border border-white/10" />
        <div className="w-3/4 max-w-xl h-10 sm:h-12 rounded-xl bg-[#0f2c1f]" />
        <div className="w-2/3 max-w-md h-4 rounded-lg bg-[#0f2c1f]/80" />
        <div className="w-1/2 max-w-sm h-4 rounded-lg bg-[#0f2c1f]/60" />
        <div className="flex items-center gap-3 pt-2">
          <div className="w-36 h-11 rounded-xl bg-[#164e2d]/70" />
          <div className="w-32 h-11 rounded-xl bg-[#0f2c1f]" />
        </div>
      </div>

      {/* Content cards skeleton */}
      <div className="w-full max-w-5xl mx-auto mt-16 grid grid-cols-1 md:grid-cols-3 gap-5 animate-pulse">
        {[0, 1, 2].map((idx) => (
          <div
            key={idx}
            className="rounded-2xl bg-[#0f2c1f]/75 border border-white/10 p-6 space-y-4"
          >
            <div className="w-11 h-11 rounded-xl bg-[#164e2d]/80" />
            <div className="w-2/3 h-5 rounded-md bg-[#164e2d]/70" />
            <div className="space-y-2">
              <div className="w-full h-3.5 rounded bg-[#164e2d]/50" />
              <div className="w-5/6 h-3.5 rounded bg-[#164e2d]/40" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

'use client';

import React, { useState } from 'react';
import { ImageOff } from 'lucide-react';

export function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="py-2.5 flex items-center justify-between gap-4">
      <span className="text-[11px] uppercase tracking-wider text-[#c2dec7]/75 font-bold">{label}</span>
      <span className="font-semibold text-[#f4ede0] text-right">{value}</span>
    </div>
  );
}

export function ProofPreviewCard({
  title,
  proxyUrl,
  alt,
  emptyText,
  missingText,
  allowPdf = false,
}: {
  title: string;
  proxyUrl: string | null;
  alt: string;
  emptyText: string;
  missingText: string;
  allowPdf?: boolean;
}) {
  const [imgErr, setImgErr] = useState(false);
  const isPdf = allowPdf && Boolean(proxyUrl && decodeURIComponent(proxyUrl).toLowerCase().includes('.pdf'));

  return (
    <div className="rounded-2xl border border-white/20 bg-[#04120a]/45 backdrop-blur-md p-5 sm:p-6 space-y-4 shadow-xl">
      <h2 className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#6ee7b7]">{title}</h2>

      {proxyUrl && !imgErr ? (
        isPdf ? (
          <iframe
            src={proxyUrl}
            title={title}
            className="w-full h-[460px] rounded-xl border border-white/15 bg-black/40"
          />
        ) : (
          <div className="rounded-xl overflow-hidden border border-white/15 bg-black/40">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={proxyUrl}
              alt={alt}
              onError={() => setImgErr(true)}
              className="w-full max-h-[520px] object-contain"
            />
          </div>
        )
      ) : (
        <div className="rounded-xl border border-dashed border-white/15 bg-[#05140c]/60 py-14 px-4 flex flex-col items-center justify-center text-center gap-2.5">
          <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-[#c2dec7]/60">
            <ImageOff className="w-6 h-6" />
          </div>
          <p className="text-xs font-medium text-[#c2dec7]/75">{imgErr ? missingText : emptyText}</p>
        </div>
      )}
    </div>
  );
}

'use client';

import React from 'react';

const EXPORT_BUTTONS: Array<{ label: string; val: string | null }> = [
  { label: 'Export Semua', val: null },
  { label: 'Export UI/UX', val: 'UI/UX' },
  { label: 'Export Data Competition', val: 'Datcom' },
  { label: 'Export Mobile Legends', val: 'Mobile Legends' },
  { label: 'Export Valorant', val: 'Valorant' },
];

export default function ExportSection({
  onExport,
}: {
  onExport: (lombaFilter: string | null) => void;
}) {
  return (
    <div className="rounded-2xl border border-white/20 bg-[#04120a]/45 backdrop-blur-md p-5 space-y-3">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-[#fde047]">Export Data</p>
        <p className="text-xs text-[#c2dec7]">Download data pendaftar dalam format CSV (Excel-ready)</p>
      </div>
      <div className="flex flex-wrap gap-2">
        {EXPORT_BUTTONS.map((btn) => (
          <button
            key={btn.label}
            type="button"
            onClick={() => onExport(btn.val)}
            className="px-4 py-2 rounded-xl bg-[#05140c]/80 border border-[#d49b28]/40 hover:border-[#fde047] text-xs font-bold text-[#fde047] cursor-pointer transition"
          >
            {btn.label}
          </button>
        ))}
      </div>
    </div>
  );
}

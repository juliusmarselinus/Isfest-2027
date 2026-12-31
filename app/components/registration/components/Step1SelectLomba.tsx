'use client';

import React from 'react';
import { COMPETITIONS_DATA } from '@/lib/competitions-data';
import type { LombaKey, RegistrationSettings } from '@/lib/registration-settings';
import CompetitionIcon from '@/app/components/shared/CompetitionIcon';

export default function Step1SelectLomba({
  selectedCompId,
  regSettings,
  onSelectComp,
}: {
  selectedCompId: string;
  regSettings: RegistrationSettings;
  onSelectComp: (id: string) => void;
}) {
  const filledContacts = regSettings.contacts.filter((cp) => cp.name || cp.no_wa);

  return (
    <div data-tour="daftar-step-1" className="space-y-4 animate-in fade-in duration-150">
      <div>
        <span className="text-[11px] tracking-wider text-[#E5A93C] uppercase block font-bold mb-0.5">
          Langkah 1 dari 4
        </span>
        <h4 className="font-serif text-lg sm:text-xl text-[#F2E2BA] font-bold">
          Pilih Cabang Lomba yang Ingin Kamu Ikuti
        </h4>
        <p className="text-xs text-[#C7B8A6] mt-0.5">
          Tentukan jalur trail yang akan diikuti oleh timmu.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {COMPETITIONS_DATA.map((comp) => {
          const isCompOpen = regSettings.lombaOpen[comp.id as LombaKey] ?? true;
          const isSelected = comp.id === selectedCompId && isCompOpen;
          const compWave = comp.waves.find((w) => w.status === 'active') || comp.waves[0];
          const compAcademic = comp.categoryType === 'academic';

          if (!isCompOpen) {
            return (
              <div
                key={comp.id}
                className="text-left p-4 rounded-xl border border-rose-500/25 bg-[#140E0A]/65 flex items-start gap-3.5"
              >
                <div className="w-10 h-10 rounded-lg bg-[#261C15]/70 text-[#E5A93C]/50 border border-white/10 flex items-center justify-center shrink-0">
                  <CompetitionIcon name={comp.iconName} className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded border opacity-75 ${
                        compAcademic
                          ? 'bg-[#12291C] border-[#34D399]/35 text-[#86EFAC]'
                          : 'bg-[#2E1B09] border-[#F59E0B]/40 text-[#FCD34D]'
                      }`}
                    >
                      {comp.category}
                    </span>
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-rose-950/80 border border-rose-500/40 text-rose-300">
                      Ditutup
                    </span>
                  </div>
                  <h5 className="font-serif text-sm font-bold text-[#F2E2BA]/75 leading-tight truncate">
                    {comp.title}
                  </h5>
                  <p className="text-[11px] font-semibold text-[#E5A93C]/80 mt-0.5">{comp.members}</p>
                  <p className="text-[11px] text-[#C7B8A6]/75 mt-1 leading-relaxed">
                    Pendaftaran cabang lomba ini sedang ditutup.
                  </p>

                  {filledContacts.length > 0 && (
                    <div className="mt-2.5 pt-2 border-t border-white/10 space-y-1.5">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#E5A93C]">Hubungi CP:</p>
                      <div className="flex flex-wrap gap-1.5">
                        {filledContacts.map((cp, idx) => {
                          const cleanWa = cp.no_wa.replace(/[^0-9]/g, '');
                          const waUrl = cleanWa
                            ? `https://wa.me/${cleanWa.startsWith('0') ? '62' + cleanWa.slice(1) : cleanWa}`
                            : '';
                          return waUrl ? (
                            <a
                              key={idx}
                              href={waUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#261C15] hover:bg-[#36271C] border border-[#E5A93C]/35 text-[10px] font-semibold text-[#F2E2BA] transition"
                            >
                              <span>{cp.name || `CP ${idx + 1}`}</span>
                              <span className="text-[#E5A93C] font-mono">({cp.no_wa})</span>
                            </a>
                          ) : (
                            <span
                              key={idx}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#261C15] border border-white/10 text-[10px] text-[#C7B8A6]"
                            >
                              {cp.name || `CP ${idx + 1}`} {cp.no_wa ? `(${cp.no_wa})` : ''}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          }

          return (
            <button
              key={comp.id}
              type="button"
              onClick={() => onSelectComp(comp.id)}
              className={`text-left p-4 rounded-xl border transition-all flex items-start gap-3.5 cursor-pointer ${
                isSelected
                  ? 'bg-[#2E2218] border-[#E5A93C] ring-1 ring-[#E5A93C]/50 shadow-[0_8px_24px_rgba(229,169,60,0.14)]'
                  : 'bg-[#140E0A]/80 border-white/10 hover:border-[#A67C52]/50'
              }`}
            >
              <div className="w-10 h-10 rounded-lg bg-[#261C15] text-[#E5A93C] border border-[#A67C52]/40 flex items-center justify-center shrink-0">
                <CompetitionIcon name={comp.iconName} className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                      compAcademic
                        ? 'bg-[#12291C] border-[#34D399]/35 text-[#86EFAC]'
                        : 'bg-[#2E1B09] border-[#F59E0B]/40 text-[#FCD34D]'
                    }`}
                  >
                    {comp.category}
                  </span>
                  <span className="text-xs font-bold text-[#E5A93C]">{compWave.price}</span>
                </div>
                <h5 className="font-serif text-sm font-bold text-[#F2E2BA] leading-tight truncate">{comp.title}</h5>
                <p className="text-[11px] font-semibold text-[#E5A93C] mt-0.5">{comp.members}</p>
                <p className="text-[11px] text-[#C7B8A6] line-clamp-2 mt-1 leading-relaxed">{comp.tagline}</p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

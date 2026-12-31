'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

export interface SelectOption {
  value: string;
  label: string;
  sublabel?: string;
  disabled?: boolean;
}

interface CustomSelectProps {
  value: string;
  placeholder: string;
  options: SelectOption[];
  hasError?: boolean;
  onChange: (value: string) => void;
}

export default function CustomSelect({
  value,
  placeholder,
  options,
  hasError,
  onChange,
}: CustomSelectProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selected = options.find((opt) => opt.value === value);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`w-full flex items-center justify-between gap-2 rounded-xl border px-4 py-2.5 text-sm text-left transition-all cursor-pointer ${
          hasError
            ? 'bg-red-950/35 border-red-500 ring-2 ring-red-500/35'
            : open
            ? 'bg-[#05150c]/90 border-[#fde047] shadow-[0_0_16px_rgba(253,224,71,0.18)]'
            : 'bg-[#05150c]/72 border-[#d49b28]/35 hover:border-[#d49b28]/70'
        }`}
      >
        <span className={selected ? 'text-[#fff8ea] font-medium truncate' : 'text-[#8fb599]/75 truncate'}>
          {selected
            ? selected.sublabel
              ? `${selected.label} (${selected.sublabel})`
              : selected.label
            : placeholder}
        </span>
        <ChevronDown
          className={`w-4 h-4 text-[#fde047] shrink-0 transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div className="absolute z-40 mt-2 w-full rounded-xl border border-[#d49b28]/55 bg-[#06180f]/95 backdrop-blur-md shadow-[0_18px_45px_rgba(0,0,0,0.85)] py-1.5 max-h-64 overflow-y-auto">
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                disabled={opt.disabled}
                onClick={() => {
                  if (opt.disabled) return;
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-3 px-4 py-2.5 text-left text-xs sm:text-sm transition-colors ${
                  opt.disabled
                    ? 'opacity-40 cursor-not-allowed text-[#8fb599]'
                    : isSelected
                    ? 'bg-[#164e2d]/85 text-[#fde047] font-bold cursor-pointer'
                    : 'text-[#e6f2e8] hover:bg-[#164e2d]/55 hover:text-[#fde047] cursor-pointer'
                }`}
              >
                <div className="flex flex-col min-w-0">
                  <span className="truncate">{opt.label}</span>
                  {opt.sublabel && (
                    <span className="text-[11px] text-[#a6c7ae] truncate">
                      {opt.sublabel}
                      {opt.disabled ? ' (Sudah dipilih di Pilihan 1)' : ''}
                    </span>
                  )}
                </div>
                {isSelected && <Check className="w-4 h-4 text-[#fde047] shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

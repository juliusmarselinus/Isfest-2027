'use client';

import React, { createContext, useContext } from 'react';
import Image from 'next/image';

interface OprecErrorContextValue {
  errorField: string | null;
  formError: string;
}

export const OprecErrorContext = createContext<OprecErrorContextValue>({
  errorField: null,
  formError: '',
});

export function Field({
  label,
  required,
  name,
  error,
  children,
}: {
  label: string;
  required?: boolean;
  name?: string;
  error?: boolean;
  children: React.ReactNode;
}) {
  const { errorField, formError } = useContext(OprecErrorContext);
  const showKikoError = Boolean(error && name && errorField === name && formError);

  return (
    <label data-field={name} className="relative block space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <span
          className={`block text-[11px] font-bold uppercase tracking-[0.12em] drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)] ${
            error ? 'text-red-300' : 'text-[#e6f2e8]'
          }`}
        >
          {label} {required && <span className={error ? 'text-red-400' : 'text-[#fde047]'}>*</span>}
        </span>
      </div>

      {/* Kiko Error Trigger peeking right next to the missing/invalid textbox */}
      {showKikoError && (
        <div className="flex items-end gap-2 pb-1 animate-in fade-in slide-in-from-bottom-1 duration-200">
          <Image
            src="/assets/adventure/cat-mascot.webp"
            alt="Kiko Pengingat"
            width={52}
            height={52}
            unoptimized
            className="w-12 h-12 object-contain shrink-0 animate-kiko-float drop-shadow-[0_6px_14px_rgba(0,0,0,0.8)]"
          />
          <div className="mb-1 relative rounded-xl rounded-bl-sm bg-rose-950/92 border border-rose-400/60 px-3 py-1.5 text-xs font-medium text-rose-100 shadow-lg">
            <span>Meow! {formError}</span>
          </div>
        </div>
      )}

      {children}
    </label>
  );
}

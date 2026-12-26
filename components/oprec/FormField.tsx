import React from 'react';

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
  return (
    <label data-field={name} className="block space-y-1.5">
      <span
        className={`block text-[11px] font-bold uppercase tracking-[0.12em] drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)] ${
          error ? 'text-red-300' : 'text-[#e6f2e8]'
        }`}
      >
        {label} {required && <span className={error ? 'text-red-400' : 'text-[#fde047]'}>*</span>}
      </span>
      {children}
    </label>
  );
}

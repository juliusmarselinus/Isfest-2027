import React from 'react';

export function PaymentStatusBadge({ status }: { status: 'pending' | 'verified' | 'rejected' }) {
  const cls =
    status === 'verified'
      ? 'bg-emerald-900/50 text-emerald-300 border-emerald-500/40'
      : status === 'rejected'
        ? 'bg-red-900/50 text-red-300 border-red-500/40'
        : 'bg-amber-900/50 text-amber-300 border-amber-500/40';

  return (
    <span className={`inline-block px-2 py-0.5 rounded border text-[10px] font-bold uppercase ${cls}`}>
      {status}
    </span>
  );
}

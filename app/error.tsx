'use client';

import { useEffect } from 'react';
import MascotErrorPage from '@/app/components/layout/MascotErrorPage';
import { ERROR_PAGES } from '@/lib/error-pages';

export default function Error({
  error,
  retry,
  reset,
}: {
  error: Error & { digest?: string };
  retry?: () => void;
  reset?: () => void;
}) {
  useEffect(() => {
    console.error('[App Error Boundary]', error);
  }, [error]);

  const meta = ERROR_PAGES['500'];

  return (
    <MascotErrorPage
      code={meta.code}
      title={meta.title}
      reason={meta.reason}
      hint={error?.digest ? `Kode referensi: ${error.digest}` : undefined}
      onRetry={() => (retry ? retry() : reset?.())}
    />
  );
}

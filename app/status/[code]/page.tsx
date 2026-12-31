import { notFound } from 'next/navigation';
import MascotErrorPage from '@/app/components/layout/MascotErrorPage';
import { ERROR_PAGES } from '@/lib/error-pages';

export default async function StatusPreviewPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  if (code !== '404' && code !== '401' && code !== '403' && code !== '500') {
    notFound();
  }
  return <MascotErrorPage {...ERROR_PAGES[code]} />;
}

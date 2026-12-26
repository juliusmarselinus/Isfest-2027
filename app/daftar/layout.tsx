import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Daftar Lomba',
};

export default function DaftarLayout({ children }: { children: React.ReactNode }) {
  return children;
}

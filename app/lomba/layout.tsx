import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Jenis Lomba',
};

export default function LombaLayout({ children }: { children: React.ReactNode }) {
  return children;
}

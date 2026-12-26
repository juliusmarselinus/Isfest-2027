import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Bayar Kas',
};

export default function KasLayout({ children }: { children: React.ReactNode }) {
  return children;
}

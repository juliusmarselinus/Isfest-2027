import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Divisi Panitia',
};

export default function DivisiLayout({ children }: { children: React.ReactNode }) {
  return children;
}

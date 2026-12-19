import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Entrevista de discovery | Veltro Digital',
  robots: { index: false, follow: false },
};

export default function DiscoveryLayout({ children }: { children: React.ReactNode }) {
  return children;
}

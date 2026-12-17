import type { Metadata } from 'next';
import { ShowcasePage } from '@/features/showcase/components/showcase-page';

// *.dev.tsx: compiled only by `next dev` (see pageExtensions in next.config.ts).
export const metadata: Metadata = { title: 'Components', robots: { index: false } };

export default function Page() {
  return <ShowcasePage />;
}

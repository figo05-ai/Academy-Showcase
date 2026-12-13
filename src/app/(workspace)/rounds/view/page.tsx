import { Suspense } from 'react';
import { RoundDetail } from '@/components/features/RoundDetail';

export default function RoundViewPage() {
  return (
    <Suspense fallback={<div className="h-64 animate-soft-pulse rounded-2xl bg-cream-200" aria-hidden="true" />}>
      <RoundDetail />
    </Suspense>
  );
}

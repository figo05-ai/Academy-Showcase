import { Suspense } from 'react';
import { CertificatePreview } from '@/components/features/CertificatePreview';

export default function CertificatePreviewPage() {
  return (
    <Suspense fallback={<div className="h-64 animate-soft-pulse rounded-2xl bg-cream-200" aria-hidden="true" />}>
      <CertificatePreview />
    </Suspense>
  );
}

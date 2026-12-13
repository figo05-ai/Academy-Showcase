import { Suspense } from 'react';
import { CertificateVerify } from '@/components/features/CertificateVerify';

export default function VerifyPage() {
  return (
    <Suspense fallback={<div className="mx-auto h-64 max-w-3xl animate-soft-pulse rounded-2xl bg-cream-200" aria-hidden="true" />}>
      <CertificateVerify />
    </Suspense>
  );
}

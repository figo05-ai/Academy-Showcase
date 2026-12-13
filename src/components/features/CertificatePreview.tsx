'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { useDemo } from '@/context/DemoStore';
import { EmptyState } from '@/components/ui/EmptyState';
import { CertificateDocument } from '@/components/features/CertificateDocument';

export function CertificatePreview() {
  const params = useSearchParams();
  const { state, dict } = useDemo();
  const id = params.get('id') ?? '';
  const exists = state.certificates.some((certificate) => certificate.id === id);

  if (!exists) {
    return (
      <EmptyState
        title={dict.certificates.noCertificates}
        body={dict.certificates.noCertificatesBody}
        action={<Link href="/certificates" className="text-sm font-extrabold text-moss-700 hover:underline">{dict.certificates.studentTitle}</Link>}
      />
    );
  }

  return (
    <div className="animate-rise">
      <Link href="/certificates" className="no-print mb-5 inline-flex items-center gap-1.5 text-xs font-extrabold text-ink-500 transition hover:text-moss-700">
        <ArrowLeft size={14} className="rtl:rotate-180" />
        {dict.nav.certificates}
      </Link>
      <div className="no-print mb-5 flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl font-black text-forest-950">{dict.certificates.preview}</h1>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-gold-500/30 bg-gold-100/50 px-3 py-1 text-[10px] font-extrabold text-gold-600">
          <ShieldCheck size={12} /> {dict.certificates.simulated}
        </span>
      </div>
      <CertificateDocument certificateId={id} />
    </div>
  );
}

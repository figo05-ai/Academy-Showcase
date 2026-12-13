'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { ArrowLeft, BadgeCheck, CircleAlert, Search, ShieldCheck } from 'lucide-react';
import { useDemo } from '@/context/DemoStore';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Field';
import { Badge } from '@/components/ui/Badge';
import { CertificateDocument } from '@/components/features/CertificateDocument';
import { verifiedCertificate } from '@/lib/domain';
import { formatDate } from '@/lib/format';

export function CertificateVerify() {
  const params = useSearchParams();
  const { state, dict, locale } = useDemo();
  const [code, setCode] = useState(params.get('code') ?? '');
  const [submitted, setSubmitted] = useState(params.get('code') ?? '');
  const result = submitted ? verifiedCertificate(state, submitted) : undefined;
  const samples = state.certificates
    .filter((certificate) => ['issued', 'claimed'].includes(certificate.status))
    .slice(0, 3)
    .map((certificate) => certificate.code);

  return (
    <div className="animate-rise">
      <div className="mx-auto max-w-2xl text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-moss-100 bg-moss-100/60 px-3 py-1 text-[10px] font-extrabold text-moss-700">
          <ShieldCheck size={12} /> {dict.verify.eyebrow}
        </span>
        <h1 className="mt-4 text-3xl font-black tracking-tight text-forest-950 sm:text-4xl">{dict.verify.title}</h1>
        <p className="mx-auto mt-2 max-w-lg text-sm leading-7 text-ink-500">{dict.verify.subtitle}</p>
      </div>

      <form
        className="mx-auto mt-7 flex max-w-2xl flex-col gap-2 sm:flex-row"
        onSubmit={(event) => {
          event.preventDefault();
          setSubmitted(code.trim());
        }}
      >
        <div className="relative flex-1">
          <Search size={16} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-ink-500" />
          <Input
            value={code}
            onChange={(event) => setCode(event.target.value)}
            placeholder={dict.verify.placeholder}
            aria-label={dict.certificates.code}
            className="ps-10 font-mono"
            dir="ltr"
            data-testid="verify-input"
          />
        </div>
        <Button type="submit" size="lg" data-testid="verify-button">
          {dict.verify.button}
        </Button>
      </form>

      <div className="mx-auto mt-3 flex max-w-2xl flex-wrap items-center justify-center gap-2 text-[10px] font-bold text-ink-500">
        <span>{dict.verify.sample}</span>
        {samples.map((sample) => (
          <button
            key={sample}
            type="button"
            onClick={() => {
              setCode(sample);
              setSubmitted(sample);
            }}
            className="rounded-full border border-cream-300 bg-cream-50 px-2.5 py-1 font-mono text-[10px] font-bold text-forest-900 transition hover:border-moss-600"
          >
            {sample}
          </button>
        ))}
      </div>

      <div className="mx-auto mt-8 max-w-3xl">
        {!submitted ? (
          <div className="rounded-2xl border border-dashed border-cream-300 bg-cream-50 p-10 text-center">
            <p className="text-sm font-bold text-forest-900">{dict.verify.sampleNote}</p>
            <p className="mt-1 text-[11px] leading-6 text-ink-500">{dict.certificates.publicNote}</p>
          </div>
        ) : result ? (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-moss-100 bg-moss-100/50 p-4">
              <div className="flex items-center gap-2">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-moss-600 text-white">
                  <BadgeCheck size={18} />
                </span>
                <div>
                  <p className="text-sm font-black text-forest-900">{dict.verify.success}</p>
                  <p className="text-[10px] text-ink-500">{dict.certificates.publicNote}</p>
                </div>
              </div>
              <Badge tone="green">{dict.certificates.simulated}</Badge>
            </div>

            <div className="rounded-2xl border border-cream-200 bg-cream-50 p-5">
              <dl className="grid gap-4 text-xs sm:grid-cols-2">
                <div>
                  <dt className="text-[10px] font-bold uppercase tracking-[0.14em] text-ink-500">{dict.certificates.holder}</dt>
                  <dd className="mt-1 font-extrabold text-forest-900">
                    {locale === 'ar' ? result.student.nameAr : result.student.nameEn}
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] font-bold uppercase tracking-[0.14em] text-ink-500">{dict.certificates.course}</dt>
                  <dd className="mt-1 font-extrabold text-forest-900">
                    {locale === 'ar' ? result.course.titleAr : result.course.titleEn}
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] font-bold uppercase tracking-[0.14em] text-ink-500">{dict.certificates.code}</dt>
                  <dd className="mt-1 font-mono font-bold text-forest-900">{result.certificate.code}</dd>
                </div>
                <div>
                  <dt className="text-[10px] font-bold uppercase tracking-[0.14em] text-ink-500">{dict.certificates.issuedOn}</dt>
                  <dd className="mt-1 font-extrabold text-forest-900">{formatDate(result.certificate.issuedAt, locale)}</dd>
                </div>
              </dl>
            </div>

            <CertificateDocument certificateId={result.certificate.id} />
          </div>
        ) : (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-8 text-center">
            <span className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-rose-100 text-rose-700">
              <CircleAlert size={20} />
            </span>
            <p className="mt-3 text-sm font-black text-rose-800">{dict.verify.failed}</p>
            <p className="mt-1 text-[11px] leading-6 text-rose-700">{dict.certificates.verifyFailedBody}</p>
          </div>
        )}
      </div>

      <div className="mx-auto mt-8 max-w-3xl text-center">
        <Link href="/" className="inline-flex items-center gap-1.5 text-xs font-extrabold text-moss-700 hover:underline">
          <ArrowLeft size={13} className="rtl:rotate-180" /> {dict.verify.backHome}
        </Link>
        <p className="mt-2 text-[10px] text-ink-500">{dict.verify.sampleNote}</p>
      </div>
    </div>
  );
}

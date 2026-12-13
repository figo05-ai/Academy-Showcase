'use client';

import Link from 'next/link';
import { Award, BadgeCheck, Download, ExternalLink, ShieldCheck } from 'lucide-react';
import { useDemo } from '@/context/DemoStore';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { EmptyState } from '@/components/ui/EmptyState';
import { StatusBadge } from '@/components/features/StatusBadge';
import { QrGlyph } from '@/components/features/CertificateDocument';
import { courseById, roundById, userById, visibleCourses } from '@/lib/domain';
import { formatDate } from '@/lib/format';

export default function CertificatesPage() {
  const { state, dict, locale, role, currentUser, claimCertificate, issueCertificate, notify } = useDemo();

  if (role === 'student') {
    const certificates = state.certificates.filter((item) => item.userId === currentUser.id);
    const eligible = certificates.filter((item) => item.status === 'eligible');

    return (
      <div className="animate-rise">
        <PageHeader
          eyebrow={dict.certificates.eyebrow}
          title={dict.certificates.studentTitle}
          description={dict.certificates.subtitle}
          actions={
            <Link href="/verify" className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-cream-300 bg-cream-50 px-4 text-sm font-bold text-forest-900 transition hover:border-moss-600">
              <ShieldCheck size={16} /> {dict.certificates.verifyLink}
            </Link>
          }
        />

        <div className="mb-6 rounded-2xl border border-gold-500/30 bg-gold-100/40 p-4">
          <p className="flex items-center gap-1.5 text-[11px] font-extrabold text-gold-600">
            <BadgeCheck size={14} /> {dict.certificates.eligibility}
          </p>
          <p className="mt-1 text-[11px] leading-6 text-ink-500">{dict.certificates.eligibilityBody}</p>
          <p className="mt-1 text-[11px] leading-6 text-ink-500">{dict.certificates.simulatedBody}</p>
        </div>

        {certificates.length === 0 ? (
          <EmptyState
            title={dict.certificates.noCertificates}
            body={dict.certificates.noCertificatesBody}
            action={<Link href="/courses" className="text-sm font-extrabold text-moss-700 hover:underline">{dict.nav.courses}</Link>}
          />
        ) : (
          <div className="grid gap-5 lg:grid-cols-2">
            {certificates.map((certificate) => {
              const course = courseById(state, certificate.courseId);
              const round = roundById(state, certificate.roundId);
              return (
                <Card key={certificate.id} className="overflow-hidden">
                  <div className="flex items-start justify-between gap-3 border-b border-cream-200 bg-cream-100/40 px-5 py-4">
                    <div className="flex items-start gap-3">
                      <span className="grid h-11 w-11 place-items-center rounded-xl bg-forest-900 text-cream-50">
                        <Award size={20} />
                      </span>
                      <div>
                        <p className="text-sm font-black text-forest-950">
                          {course ? (locale === 'ar' ? course.titleAr : course.titleEn) : '—'}
                        </p>
                        <p className="mt-0.5 text-[11px] font-semibold text-ink-500">
                          {round ? (locale === 'ar' ? round.titleAr : round.titleEn) : '—'}
                        </p>
                      </div>
                    </div>
                    <StatusBadge kind="certificate" status={certificate.status} />
                  </div>
                  <div className="flex items-center gap-4 p-5">
                    <div className="grid place-items-center rounded-xl border border-cream-200 bg-white p-1.5">
                      <QrGlyph code={certificate.code} className="h-16 w-16" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-ink-500">{dict.certificates.code}</p>
                      <p className="mt-1 truncate font-mono text-xs font-bold text-forest-900">{certificate.code}</p>
                      {certificate.status === 'eligible' ? null : (
                        <p className="mt-1 text-[10px] text-ink-500">
                          {dict.certificates.issuedOn}: {formatDate(certificate.issuedAt, locale)}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-cream-200 px-5 py-3">
                    <Link href={`/certificates/preview/?id=${certificate.id}`} className="inline-flex items-center gap-1 text-[11px] font-extrabold text-moss-700 hover:underline">
                      <ExternalLink size={12} /> {dict.certificates.preview}
                    </Link>
                    <div className="flex items-center gap-2">
                      {certificate.status === 'eligible' ? (
                        <span className="text-[10px] font-bold text-ink-500">{dict.certificates.awaitingIssue}</span>
                      ) : certificate.status === 'issued' ? (
                        <Button
                          size="sm"
                          onClick={() => {
                            claimCertificate(certificate.id);
                            notify(dict.certificates.claimSuccess);
                          }}
                          data-testid={`claim-${certificate.id}`}
                        >
                          <Download size={13} /> {dict.certificates.claim}
                        </Button>
                      ) : (
                        <Link
                          href={`/certificates/preview/?id=${certificate.id}`}
                          className="inline-flex items-center gap-1 rounded-lg bg-forest-900 px-3 py-1.5 text-[11px] font-extrabold text-cream-50"
                        >
                          <Download size={13} /> {dict.certificates.download}
                        </Link>
                      )}
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}

        {eligible.length > 0 ? (
          <p className="mt-4 text-[11px] font-semibold text-ink-500">
            {eligible.length} {dict.certificates.eligible}
          </p>
        ) : null}
      </div>
    );
  }

  const scopedCourseIds = new Set(visibleCourses(state, currentUser).map((course) => course.id));
  const certificates = state.certificates.filter(
    (item) => role === 'supervisor' || scopedCourseIds.has(item.courseId),
  );
  const eligible = certificates.filter((item) => item.status === 'eligible');
  const issued = certificates.filter((item) => item.status !== 'eligible');

  return (
    <div className="animate-rise">
      <PageHeader
        eyebrow={dict.certificates.eyebrow}
        title={dict.certificates.adminTitle}
        description={dict.certificates.subtitle}
        actions={
          <Link href="/verify" className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-cream-300 bg-cream-50 px-4 text-sm font-bold text-forest-900 transition hover:border-moss-600">
            <ShieldCheck size={16} /> {dict.certificates.verifyLink}
          </Link>
        }
      />

      <div className="grid gap-5 xl:grid-cols-[1fr_1.4fr]">
        <Card>
          <CardHeader title={dict.admin.certificateQueue} subtitle={dict.certificates.eligibilityBody} />
          <div className="divide-y divide-cream-200">
            {eligible.length === 0 ? (
              <p className="p-6 text-sm text-ink-500">{dict.admin.noCertificateQueue}</p>
            ) : (
              eligible.map((certificate) => {
                const student = userById(state, certificate.userId);
                const course = courseById(state, certificate.courseId);
                return (
                  <div key={certificate.id} className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5">
                        <Avatar initials={student?.initials ?? '—'} size="sm" tone="gold" />
                        <div>
                          <p className="text-xs font-extrabold text-forest-900">
                            {student ? (locale === 'ar' ? student.nameAr : student.nameEn) : '—'}
                          </p>
                          <p className="text-[10px] text-ink-500">
                            {course ? (locale === 'ar' ? course.titleAr : course.titleEn) : '—'}
                          </p>
                          <p className="mt-0.5 font-mono text-[10px] text-ink-500">{certificate.code}</p>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        onClick={() => {
                          issueCertificate(certificate.id);
                          notify(dict.certificates.issuedMessage);
                        }}
                      >
                        {dict.certificates.issue}
                      </Button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </Card>

        <Card>
          <CardHeader title={dict.certificates.adminTable} subtitle={`${issued.length}`} />
          <div className="divide-y divide-cream-200">
            {issued.map((certificate) => {
              const student = userById(state, certificate.userId);
              const course = courseById(state, certificate.courseId);
              return (
                <div key={certificate.id} className="flex flex-wrap items-center gap-3 p-4">
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-cream-100 text-forest-900">
                    <Award size={16} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-extrabold text-forest-900">
                      {student ? (locale === 'ar' ? student.nameAr : student.nameEn) : '—'}
                    </p>
                    <p className="truncate text-[10px] text-ink-500">
                      {course ? (locale === 'ar' ? course.titleAr : course.titleEn) : '—'} ·{' '}
                      <span className="font-mono">{certificate.code}</span>
                    </p>
                  </div>
                  <Badge tone={certificate.status === 'claimed' ? 'blue' : 'green'}>
                    {certificate.status === 'claimed' ? dict.certificates.claimed : dict.certificates.issued}
                  </Badge>
                  <Link href={`/certificates/preview/?id=${certificate.id}`} className="text-[10px] font-extrabold text-moss-700 hover:underline">
                    {dict.certificates.preview}
                  </Link>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      <div className="mt-6 rounded-2xl border border-gold-500/30 bg-gold-100/40 p-4">
        <p className="flex items-center gap-1.5 text-[11px] font-extrabold text-gold-600">
          <ShieldCheck size={14} /> {dict.certificates.simulated}
        </p>
        <p className="mt-1 text-[11px] leading-6 text-ink-500">{dict.certificates.simulatedBody}</p>
      </div>
    </div>
  );
}

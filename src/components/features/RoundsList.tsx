'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import {
  CalendarDays,
  Copy,
  MapPin,
  Plus,
  Users,
} from 'lucide-react';
import { useDemo } from '@/context/DemoStore';
import { PageHeader } from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Badge } from '@/components/ui/Badge';
import { StatusBadge } from '@/components/features/StatusBadge';
import { RoundFormModal } from '@/components/features/RoundFormModal';
import { activeEnrollmentsForRound, canEnroll, courseById, enrollmentFor, seatsRemaining } from '@/lib/domain';
import { formatDate } from '@/lib/format';
import type { RoundStatus } from '@/types/domain';

export function RoundsList() {
  const { state, dict, locale, role, currentUser, enroll, notify } = useDemo();
  const [status, setStatus] = useState<'all' | RoundStatus>('all');
  const [creating, setCreating] = useState(false);

  const scoped = state.rounds.filter((round) => {
    if (role === 'supervisor') return true;
    const course = courseById(state, round.courseId);
    if (!course) return false;
    if (role === 'courseAdmin') {
      return (
        course.assignedAdminIds.includes(currentUser.id) ||
        currentUser.assignedCourseIds.includes(course.id)
      );
    }
    return true;
  });

  const visible = useMemo(() => {
    const base = role === 'student' ? scoped.filter((round) => round.status !== 'draft') : scoped;
    const filtered = status === 'all' ? base : base.filter((round) => round.status === status);
    return [...filtered].sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime());
  }, [scoped, status, role]);

  const join = (roundId: string) => {
    const result = enroll(roundId);
    if (result.ok) {
      notify(dict.rounds.enrollmentSuccess);
    } else {
      notify(
        result.reason === 'already-enrolled'
          ? dict.rounds.alreadyEnrolled
          : result.reason === 'full'
            ? dict.rounds.full
            : dict.rounds.roundUnavailable,
        'error',
      );
    }
  };

  const statuses: ('all' | RoundStatus)[] = ['all', 'active', 'draft', 'closed', 'archived'];

  return (
    <div className="animate-rise">
      <PageHeader
        eyebrow={dict.rounds.eyebrow}
        title={dict.rounds.title}
        description={dict.rounds.subtitle}
        actions={
          role !== 'student' ? (
            <Button onClick={() => setCreating(true)}>
              <Plus size={16} /> {dict.rounds.createRound}
            </Button>
          ) : null
        }
      />

      <div className="mb-5 flex flex-wrap gap-2">
        {statuses.map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => setStatus(value)}
            aria-pressed={status === value}
            className={`rounded-full border px-3.5 py-1.5 text-[11px] font-extrabold transition ${
              status === value
                ? 'border-forest-900 bg-forest-900 text-cream-50'
                : 'border-cream-300 bg-cream-50 text-ink-700 hover:border-moss-600'
            }`}
          >
            {value === 'all' ? dict.rounds.allStatuses : dict.common[value]}
            <span className="ms-1.5 text-[10px] opacity-60">
              {value === 'all' ? scoped.length : scoped.filter((round) => round.status === value).length}
            </span>
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <EmptyState
          title={dict.rounds.noRounds}
          body={dict.rounds.noRoundsBody}
          action={role !== 'student' ? <Button onClick={() => setCreating(true)}>{dict.rounds.createRound}</Button> : undefined}
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {visible.map((round) => {
            const course = courseById(state, round.courseId);
            const seats = seatsRemaining(state, round);
            const enrolled = Boolean(enrollmentFor(state, round.id, currentUser.id));
            const check = canEnroll(state, round.id, currentUser.id);
            const activeCount = activeEnrollmentsForRound(state, round.id).length;
            return (
              <Card key={round.id} className="overflow-hidden">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-cream-200 px-5 py-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[10px] font-bold tracking-[0.12em] text-gold-600">{round.code}</span>
                      <StatusBadge kind="round" status={round.status} />
                      <Badge tone="neutral">{round.mode === 'online' ? dict.common.online : dict.common.hybrid}</Badge>
                    </div>
                    <h2 className="mt-2 truncate text-base font-black text-forest-950">
                      {locale === 'ar' ? round.titleAr : round.titleEn}
                    </h2>
                    <p className="mt-0.5 truncate text-[11px] font-semibold text-ink-500">
                      {course ? (locale === 'ar' ? course.titleAr : course.titleEn) : '—'}
                    </p>
                  </div>
                  <div className="text-end">
                    <p className="text-2xl font-black text-forest-900">{seats}</p>
                    <p className="text-[10px] font-bold text-ink-500">{dict.common.seatsLeft}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 px-5 py-4 text-[11px] font-semibold text-ink-500">
                  <p className="flex items-center gap-1.5">
                    <CalendarDays size={13} className="text-moss-700" />
                    {formatDate(round.startDate, locale)}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <CalendarDays size={13} className="text-moss-700" />
                    {formatDate(round.endDate, locale)}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Users size={13} className="text-moss-700" />
                    <span dir="ltr">{activeCount} / {round.capacity}</span>
                  </p>
                  <p className="flex items-center gap-1.5">
                    <MapPin size={13} className="text-moss-700" />
                    {round.mode === 'online' ? dict.common.online : dict.common.hybrid}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-cream-200 bg-cream-100/40 px-5 py-3">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold text-ink-500">
                    <span className="rounded bg-cream-50 px-2 py-1 font-mono">{round.invitationCode}</span>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(round.invitationCode);
                        notify(dict.rounds.inviteCopied);
                      }}
                      className="rounded p-1 text-moss-700 hover:bg-cream-200"
                      aria-label={dict.rounds.copyInvite}
                    >
                      <Copy size={12} />
                    </button>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link href={`/rounds/view/?id=${round.id}`} className="text-[11px] font-extrabold text-moss-700 hover:underline">
                      {dict.rounds.viewRound}
                    </Link>
                    {role === 'student' ? (
                      enrolled ? (
                        <Badge tone="green">{dict.rounds.enrolled}</Badge>
                      ) : (
                        <Button
                          size="sm"
                          onClick={() => join(round.id)}
                          disabled={!check.ok}
                          title={!check.ok ? dict.rounds.roundUnavailable : undefined}
                        >
                          {check.ok ? dict.rounds.enroll : check.reason === 'full' ? dict.rounds.full : dict.rounds.roundUnavailable}
                        </Button>
                      )
                    ) : null}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {creating ? <RoundFormModal open onClose={() => setCreating(false)} /> : null}
    </div>
  );
}

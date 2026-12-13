'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  CalendarDays,
  Copy,
  FolderKanban,
  MapPin,
  Users,
} from 'lucide-react';
import { useDemo } from '@/context/DemoStore';
import { PageHeader } from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { EmptyState } from '@/components/ui/EmptyState';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { StatusBadge } from '@/components/features/StatusBadge';
import {
  activeEnrollmentsForRound,
  canTransitionRound,
  courseById,
  enrollmentFor,
  roundById,
  seatsRemaining,
  userById,
} from '@/lib/domain';
import { formatDate } from '@/lib/format';
import type { RoundStatus } from '@/types/domain';

const nextStates: Record<RoundStatus, { value: RoundStatus; key: 'active' | 'closed' | 'archived' }[]> = {
  draft: [{ value: 'active', key: 'active' }],
  active: [{ value: 'closed', key: 'closed' }],
  closed: [
    { value: 'active', key: 'active' },
    { value: 'archived', key: 'archived' },
  ],
  archived: [],
};

export function RoundDetail() {
  const params = useSearchParams();
  const {
    state,
    dict,
    locale,
    role,
    currentUser,
    transitionRound,
    cancelEnrollment,
    reactivateEnrollment,
    notify,
  } = useDemo();
  const round = roundById(state, params.get('id') ?? '');

  if (!round) {
    return (
      <EmptyState
        title={dict.rounds.noRounds}
        body={dict.rounds.noRoundsBody}
        action={<Link href="/rounds" className="text-sm font-extrabold text-moss-700 hover:underline">{dict.nav.rounds}</Link>}
      />
    );
  }

  const course = courseById(state, round.courseId);
  const roster = activeEnrollmentsForRound(state, round.id);
  const myEnrollment = enrollmentFor(state, round.id, currentUser.id);
  const seats = seatsRemaining(state, round);
  const isAdmin =
    role === 'supervisor' ||
    Boolean(
      role === 'courseAdmin' &&
        course &&
        (course.assignedAdminIds.includes(currentUser.id) ||
          currentUser.assignedCourseIds.includes(course.id)),
    );

  return (
    <div className="animate-rise">
      <Link href="/rounds" className="mb-5 inline-flex items-center gap-1.5 text-xs font-extrabold text-ink-500 transition hover:text-moss-700">
        <ArrowLeft size={14} className="rtl:rotate-180" />
        {dict.nav.rounds}
      </Link>

      <PageHeader
        eyebrow={round.code}
        title={locale === 'ar' ? round.titleAr : round.titleEn}
        description={
          course ? (
            <Link href={`/courses/view/?id=${course.id}`} className="font-bold text-moss-700 hover:underline">
              {locale === 'ar' ? course.titleAr : course.titleEn}
            </Link>
          ) : undefined
        }
        actions={
          <>
            <StatusBadge kind="round" status={round.status} />
            {isAdmin
              ? nextStates[round.status]
                  .filter((item) => canTransitionRound(round.status, item.value))
                  .map((item) => (
                    <Button
                      key={item.value}
                      size="sm"
                      variant={item.value === 'archived' ? 'secondary' : 'primary'}
                      onClick={() => {
                        const changed = transitionRound(round.id, item.value);
                        notify(changed ? dict.rounds.transitionSuccess : dict.common.error, changed ? 'success' : 'error');
                      }}
                    >
                      {dict.rounds.transition}: {dict.common[item.key]}
                    </Button>
                  ))
              : null}
          </>
        }
      />

      <div className={isAdmin ? 'grid gap-5 lg:grid-cols-[1.6fr_1fr]' : 'grid gap-5'}>
        {isAdmin ? (
        <div className="space-y-5">
          {isAdmin ? (
          <Card>
            <CardHeader
              title={dict.rounds.roster}
              subtitle={`${roster.length} ${dict.common.students} · ${dict.common.capacity} ${round.capacity} · ${seats} ${dict.common.seatsLeft}`}
              action={
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-cream-100 px-2.5 py-1.5 font-mono text-[11px] font-bold text-forest-900">
                  {round.invitationCode}
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(round.invitationCode);
                      notify(dict.rounds.inviteCopied);
                    }}
                    className="rounded p-0.5 text-moss-700 hover:bg-cream-200"
                    aria-label={dict.rounds.copyInvite}
                  >
                    <Copy size={12} />
                  </button>
                </span>
              }
            />
            {roster.length === 0 ? (
              <p className="p-6 text-sm text-ink-500">{dict.rounds.noRoster}</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[34rem] text-xs">
                  <thead className="bg-cream-100/70 text-[10px] font-extrabold uppercase tracking-[0.12em] text-ink-500 whitespace-nowrap">
                    <tr>
                      <th className="px-5 py-3 text-start">{dict.admin.student}</th>
                      <th className="px-4 py-3 text-start">{dict.common.progress}</th>
                      <th className="px-4 py-3 text-start">{dict.common.status}</th>
                      <th className="px-4 py-3 text-start">{dict.common.date}</th>
                      {isAdmin ? <th className="px-5 py-3 text-end">{dict.common.actions}</th> : null}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-cream-200">
                    {roster.map((item) => {
                      const student = userById(state, item.userId);
                      return (
                        <tr key={item.id} className="transition hover:bg-cream-100/40">
                          <td className="px-5 py-3">
                            <div className="flex items-center gap-2.5">
                              <Avatar initials={student?.initials ?? '—'} size="sm" />
                              <div className="min-w-0">
                                <p className="truncate font-extrabold text-forest-900">
                                  {student ? (locale === 'ar' ? student.nameAr : student.nameEn) : '—'}
                                </p>
                                <p className="truncate text-[10px] text-ink-500">{student?.email ?? ''}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <ProgressBar value={item.progress} className="w-20" />
                              <span className="font-bold text-forest-900">{item.progress}%</span>
                            </div>
                          </td>
                          <td className="px-4 py-3"><StatusBadge kind="enrollment" status={item.status} /></td>
                          <td className="px-4 py-3 text-[10px] text-ink-500">{formatDate(item.enrolledAt, locale)}</td>
                          {isAdmin ? (
                            <td className="px-5 py-3 text-end">
                              <button
                                type="button"
                                onClick={() => {
                                  cancelEnrollment(item.id);
                                  notify(dict.rounds.enrollmentCancelled);
                                }}
                                className="text-[10px] font-extrabold text-rose-700 hover:underline"
                              >
                                {dict.rounds.cancelEnrollment}
                              </button>
                            </td>
                          ) : null}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
          ) : null}

          {isAdmin ? (
            <Card>
              <CardHeader title={dict.admin.enrollmentsTab} subtitle={dict.rounds.roster} />
              <div className="divide-y divide-cream-200">
                {state.enrollments
                  .filter((item) => item.roundId === round.id && item.status === 'cancelled')
                  .map((item) => {
                    const student = userById(state, item.userId);
                    return (
                      <div key={item.id} className="flex items-center gap-3 px-5 py-3">
                        <Avatar initials={student?.initials ?? '—'} size="sm" tone="cream" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-extrabold text-forest-900">
                            {student ? (locale === 'ar' ? student.nameAr : student.nameEn) : '—'}
                          </p>
                          <p className="text-[10px] text-ink-500">{dict.common.cancelled}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            reactivateEnrollment(item.id);
                            notify(dict.rounds.enrollmentReactivated);
                          }}
                          className="text-[10px] font-extrabold text-moss-700 hover:underline"
                        >
                          {dict.rounds.reactivate}
                        </button>
                      </div>
                    );
                  })}
                {state.enrollments.filter((item) => item.roundId === round.id && item.status === 'cancelled').length === 0 ? (
                  <p className="px-5 py-4 text-xs text-ink-500">{dict.common.empty}</p>
                ) : null}
              </div>
            </Card>
          ) : null}
        </div>
        ) : null}

        <div className="space-y-5">
          <Card>
            <CardHeader title={dict.rounds.viewRound} />
            <dl className="space-y-3 p-5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <dt className="flex items-center gap-1.5 font-semibold text-ink-500"><CalendarDays size={13} /> {dict.rounds.startDate}</dt>
                <dd className="font-extrabold text-forest-900">{formatDate(round.startDate, locale)}</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="flex items-center gap-1.5 font-semibold text-ink-500"><CalendarDays size={13} /> {dict.rounds.endDate}</dt>
                <dd className="font-extrabold text-forest-900">{formatDate(round.endDate, locale)}</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="flex items-center gap-1.5 font-semibold text-ink-500"><Users size={13} /> {dict.rounds.capacity}</dt>
                <dd className="font-extrabold text-forest-900">{round.capacity}</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="flex items-center gap-1.5 font-semibold text-ink-500"><MapPin size={13} /> {dict.rounds.mode}</dt>
                <dd className="font-extrabold text-forest-900">{round.mode === 'online' ? dict.common.online : dict.common.hybrid}</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="font-semibold text-ink-500">{dict.common.projectRequired}</dt>
                <dd><Badge tone={round.projectRequired ? 'green' : 'neutral'}>{round.projectRequired ? dict.common.required : dict.common.optional}</Badge></dd>
              </div>
            </dl>
          </Card>

          {role === 'student' ? (
            <Card>
              <CardHeader title={dict.courseDetail.progress} />
              <div className="p-5">
                {myEnrollment ? (
                  <>
                    <div className="flex items-center justify-between text-[11px] font-extrabold text-ink-500">
                      <StatusBadge kind="enrollment" status={myEnrollment.status} />
                      <span className="text-forest-900">{myEnrollment.progress}%</span>
                    </div>
                    <ProgressBar value={myEnrollment.progress} className="mt-3" />
                    <div className="mt-4 grid gap-2">
                      <Link href="/progress" className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-cream-300 bg-cream-50 px-3 py-2 text-[11px] font-extrabold text-forest-900 transition hover:border-moss-600">
                        <FolderKanban size={13} /> {dict.nav.progress}
                      </Link>
                      <Link href="/certificates" className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-cream-300 bg-cream-50 px-3 py-2 text-[11px] font-extrabold text-forest-900 transition hover:border-moss-600">
                        {dict.nav.certificates}
                      </Link>
                    </div>
                  </>
                ) : (
                  <p className="text-xs leading-6 text-ink-500">{dict.rounds.roundUnavailable}</p>
                )}
              </div>
            </Card>
          ) : null}
        </div>
      </div>
    </div>
  );
}

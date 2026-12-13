'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import {
  ArrowLeft,
  CalendarDays,
  Check,
  Clock,
  GraduationCap,
  Layers,
  Pencil,
  ShieldCheck,
} from 'lucide-react';
import { useDemo } from '@/context/DemoStore';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Avatar } from '@/components/ui/Avatar';
import { StatusBadge } from '@/components/features/StatusBadge';
import { CourseFormModal } from '@/components/features/CourseFormModal';
import { canManageCourse, courseById, courseSessions, enrollmentFor, seatsRemaining } from '@/lib/domain';
import { formatCurrency, formatDate } from '@/lib/format';

const typeLabel = {
  live: 'sessionTypeLive',
  studio: 'sessionTypeStudio',
  workshop: 'sessionTypeWorkshop',
} as const;

export function CourseDetail() {
  const params = useSearchParams();
  const { state, dict, locale, role, currentUser, toggleSession } = useDemo();
  const [editing, setEditing] = useState(false);
  const course = courseById(state, params.get('id') ?? '');

  if (!course) {
    return (
      <EmptyState
        title={dict.courseDetail.courseNotFound}
        body={dict.courseDetail.courseNotFoundBody}
        action={
          <Link href="/courses" className="text-sm font-extrabold text-moss-700 hover:underline">
            {dict.courseDetail.back}
          </Link>
        }
      />
    );
  }

  const sessions = courseSessions(state, course.id);
  const instructor = state.instructors.find((item) => item.id === course.instructorId);
  const rounds = state.rounds.filter((round) => round.courseId === course.id);
  const activeRounds = rounds.filter((round) => round.status === 'active');
  const enrollment = rounds
    .map((round) => enrollmentFor(state, round.id, currentUser.id))
    .find(Boolean);
  const canManage = canManageCourse(currentUser, course);

  return (
    <div className="animate-rise">
      <Link href="/courses" className="mb-5 inline-flex items-center gap-1.5 text-xs font-extrabold text-ink-500 transition hover:text-moss-700">
        <ArrowLeft size={14} className="rtl:rotate-180" />
        {dict.courseDetail.back}
      </Link>

      <div className="overflow-hidden rounded-3xl border border-cream-200 bg-cream-50">
        <div className="course-pattern relative px-6 py-8 sm:px-8" style={{ backgroundColor: course.accent }}>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-lg bg-black/25 px-2 py-1 font-mono text-[10px] font-bold tracking-[0.14em] text-white/90">
                  {course.code}
                </span>
                <Badge tone="gold">{dict.courses[course.category]}</Badge>
                <Badge tone="ink">{dict.courses[course.level]}</Badge>
                {course.featured ? <Badge tone="green">{dict.courses.featured}</Badge> : null}
              </div>
              <h1 className="mt-4 text-3xl font-black leading-tight text-white sm:text-4xl">
                {locale === 'ar' ? course.titleAr : course.titleEn}
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-7 text-white/80">
                {locale === 'ar' ? course.summaryAr : course.summaryEn}
              </p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-black/20 p-4 text-white backdrop-blur-sm">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/60">{dict.common.price}</p>
              <p className="mt-1 text-2xl font-black">{formatCurrency(course.price, locale)}</p>
              <div className="mt-3 space-y-1.5 text-[11px] font-semibold text-white/80">
                <p className="flex items-center gap-1.5"><Clock size={13} /> {course.durationHours} {dict.common.hours}</p>
                <p className="flex items-center gap-1.5"><Layers size={13} /> {sessions.length} {dict.courses.sessionsCount}</p>
                <p className="flex items-center gap-1.5"><CalendarDays size={13} /> {activeRounds.length} {dict.nav.rounds}</p>
              </div>
              {canManage ? (
                <Button variant="gold" size="sm" className="mt-4 w-full" onClick={() => setEditing(true)}>
                  <Pencil size={14} /> {dict.courseDetail.editCourse}
                </Button>
              ) : null}
            </div>
          </div>
        </div>

        <div className="grid gap-6 p-6 sm:p-8 lg:grid-cols-[1.7fr_1fr]">
          <div className="space-y-6">
            <section>
              <h2 className="text-base font-black text-forest-950">{dict.courseDetail.overview}</h2>
              <p className="mt-2 text-sm leading-8 text-ink-700">
                {locale === 'ar' ? course.descriptionAr : course.descriptionEn}
              </p>
            </section>

            <section>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-base font-black text-forest-950">{dict.courseDetail.curriculum}</h2>
                <span className="text-[11px] font-bold text-ink-500">{sessions.length} {dict.courses.sessionsCount}</span>
              </div>
              <ol className="divide-y divide-cream-200 overflow-hidden rounded-2xl border border-cream-200">
                {sessions.map((session) => {
                  const done = enrollment?.completedSessionIds.includes(session.id) ?? false;
                  return (
                    <li key={session.id} className="flex flex-wrap items-center gap-3 bg-cream-50 px-4 py-3">
                      <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg text-xs font-black ${
                        done ? 'bg-moss-600 text-white' : 'bg-cream-200 text-forest-900'
                      }`}>
                        {done ? <Check size={15} /> : session.order}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-forest-900">
                          {locale === 'ar' ? session.titleAr : session.titleEn}
                        </p>
                        <p className="mt-0.5 text-[10px] font-semibold text-ink-500">
                          {dict.courseDetail[typeLabel[session.type]]} · {session.durationMinutes}{' '}
                          {locale === 'ar' ? 'دقيقة' : 'min'}
                        </p>
                      </div>
                      {role === 'student' && enrollment ? (
                        <button
                          type="button"
                          onClick={() => toggleSession(course.id, session.id)}
                          aria-pressed={done}
                          className={`rounded-lg border px-2.5 py-1 text-[10px] font-extrabold transition ${
                            done
                              ? 'border-moss-100 bg-moss-100 text-moss-700'
                              : 'border-cream-300 bg-cream-50 text-ink-500 hover:border-moss-600 hover:text-moss-700'
                          }`}
                        >
                          {done ? dict.courseDetail.completed : dict.courseDetail.completeSession}
                        </button>
                      ) : (
                        <Badge tone="neutral">{dict.courseDetail[typeLabel[session.type]]}</Badge>
                      )}
                    </li>
                  );
                })}
              </ol>
            </section>
          </div>

          <div className="space-y-5">
            <Card>
              <CardHeader title={dict.courseDetail.instructor} />
              <div className="p-5">
                <div className="flex items-center gap-3">
                  <Avatar initials={instructor?.initials ?? '—'} size="lg" tone="gold" />
                  <div>
                    <p className="text-sm font-black text-forest-950">
                      {instructor ? (locale === 'ar' ? instructor.nameAr : instructor.nameEn) : '—'}
                    </p>
                    <p className="mt-0.5 text-[11px] font-semibold text-ink-500">
                      {instructor ? (locale === 'ar' ? instructor.titleAr : instructor.titleEn) : ''}
                    </p>
                  </div>
                </div>
                <p className="mt-3 text-xs leading-6 text-ink-500">
                  {instructor ? (locale === 'ar' ? instructor.bioAr : instructor.bioEn) : ''}
                </p>
              </div>
            </Card>

            <Card>
              <CardHeader title={dict.nav.rounds} subtitle={dict.courseDetail.viewRounds} />
              <div className="divide-y divide-cream-200">
                {rounds.length === 0 ? (
                  <p className="p-5 text-xs text-ink-500">{dict.rounds.noRounds}</p>
                ) : (
                  rounds.map((round) => {
                    return (
                      <div key={round.id} className="p-4">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs font-extrabold text-forest-900">
                            {locale === 'ar' ? round.titleAr : round.titleEn}
                          </p>
                          <StatusBadge kind="round" status={round.status} />
                        </div>
                        <p className="mt-1 text-[10px] font-semibold text-ink-500">
                          {formatDate(round.startDate, locale)} — {formatDate(round.endDate, locale)}
                        </p>
                        <div className="mt-2 flex items-center justify-between">
                          <span className="text-[10px] font-bold text-ink-500">
                            <span dir="ltr">{round.capacity - seatsRemaining(state, round)} / {round.capacity}</span>{' · '}
                            {dict.common.seatsLeft} {seatsRemaining(state, round)}
                          </span>
                          <Link href={`/rounds/view/?id=${round.id}`} className="text-[10px] font-extrabold text-moss-700 hover:underline">
                            {dict.rounds.viewRound}
                          </Link>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </Card>

            {role === 'student' ? (
              <div className="rounded-2xl border border-moss-100 bg-moss-100/40 p-4">
                <p className="flex items-center gap-1.5 text-[11px] font-extrabold text-moss-700">
                  <GraduationCap size={14} /> {dict.courseDetail.projectRequired}
                </p>
                <p className="mt-1 text-[11px] leading-6 text-ink-500">{dict.certificates.eligibilityBody}</p>
                <Link href="/rounds" className="mt-3 inline-flex items-center gap-1 text-[11px] font-extrabold text-moss-700 hover:underline">
                  <CalendarDays size={13} /> {dict.courseDetail.viewRounds}
                </Link>
              </div>
            ) : null}

            {role === 'student' && enrollment ? (
              <div className="rounded-2xl border border-cream-200 bg-cream-50 p-4">
                <div className="flex items-center justify-between text-[11px] font-extrabold text-ink-500">
                  <span>{dict.courseDetail.progress}</span>
                  <span className="text-forest-900">{enrollment.progress}%</span>
                </div>
                <ProgressBar value={enrollment.progress} className="mt-2" />
              </div>
            ) : null}

            <p className="flex items-start gap-1.5 text-[10px] leading-5 text-ink-500">
              <ShieldCheck size={13} className="mt-0.5 shrink-0 text-moss-700" />
              {dict.brand.demoNote}
            </p>
          </div>
        </div>
      </div>

      {editing ? <CourseFormModal open course={course} onClose={() => setEditing(false)} /> : null}
    </div>
  );
}

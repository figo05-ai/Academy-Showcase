'use client';

import Link from 'next/link';
import {
  Activity as ActivityIcon,
  ArrowLeft,
  ArrowUpRight,
  Award,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  FolderKanban,
  GraduationCap,
  Layers,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useDemo } from '@/context/DemoStore';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatCard } from '@/components/ui/StatCard';
import { Card, CardHeader } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { StatusBadge } from '@/components/features/StatusBadge';
import { courseSessions, courseById, roundById, userById, visibleCourses } from '@/lib/domain';
import { formatDate } from '@/lib/format';

export default function DashboardPage() {
  const { state, dict, locale, role, currentUser } = useDemo();

  if (role === 'student') {
    const enrollments = state.enrollments.filter(
      (item) => item.userId === currentUser.id && item.status !== 'cancelled',
    );
    const active = enrollments.filter((item) => item.status === 'active');
    const rounds = enrollments
      .map((enrollment) => roundById(state, enrollment.roundId))
      .filter((round): round is NonNullable<typeof round> => Boolean(round));
    const certificates = state.certificates.filter((item) => item.userId === currentUser.id);
    const average = enrollments.length
      ? Math.round(enrollments.reduce((sum, item) => sum + item.progress, 0) / enrollments.length)
      : 0;
    const notifications = state.notifications.filter((item) => item.userId === currentUser.id && !item.read);
    const primary = enrollments.find((item) => item.status === 'active');
    const primaryRound = primary ? roundById(state, primary.roundId) : undefined;
    const primaryCourse = primaryRound ? courseById(state, primaryRound.courseId) : undefined;
    const nextSession = primary && primaryRound
      ? courseSessions(state, primaryRound.courseId).find(
          (session) => !primary.completedSessionIds.includes(session.id),
        )
      : undefined;
    const upcomingRound = rounds
      .filter((round) => round.status === 'active' && new Date(round.endDate) >= new Date())
      .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime())[0];

    return (
      <div className="animate-rise">
        <PageHeader
          eyebrow={dict.dashboard.eyebrow}
          title={dict.dashboard.title}
          description={dict.dashboard.subtitle}
          actions={
            <Link
              href="/courses"
              className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-forest-900 px-4 text-sm font-bold text-cream-50 transition hover:bg-forest-800"
            >
              <BookOpen size={16} /> {dict.nav.courses}
            </Link>
          }
        />

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label={dict.dashboard.kpiActiveCourses} value={active.length} icon={<BookOpen size={17} />} hint={`${rounds.length} ${dict.dashboard.kpiRounds}`} />
          <StatCard label={dict.dashboard.kpiCompletion} value={`${average}%`} icon={<Layers size={17} />} accent="gold" hint={dict.common.progress} />
          <StatCard label={dict.dashboard.kpiRounds} value={rounds.length} icon={<CalendarDays size={17} />} accent="blue" hint={dict.nav.rounds} />
          <StatCard label={dict.dashboard.kpiCertificates} value={certificates.length} icon={<Award size={17} />} accent="rose" hint={dict.nav.certificates} />
        </div>

        <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
          <div className="space-y-6">
            <Card>
              <CardHeader
                title={dict.dashboard.continueLearning}
                subtitle={dict.dashboard.continueBody}
                action={
                  primaryCourse ? (
                    <Link href={`/courses/view/?id=${primaryCourse.id}`} className="text-xs font-extrabold text-moss-700 hover:underline">
                      {dict.courses.openCourse}
                    </Link>
                  ) : null
                }
              />
              {primary && primaryRound && primaryCourse ? (
                <div className="p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-gold-600">{primaryRound.code}</p>
                      <h3 className="mt-1 text-lg font-black text-forest-950">
                        {locale === 'ar' ? primaryCourse.titleAr : primaryCourse.titleEn}
                      </h3>
                      <p className="mt-1 text-xs text-ink-500">
                        {locale === 'ar' ? primaryRound.titleAr : primaryRound.titleEn}
                      </p>
                    </div>
                    <StatusBadge kind="enrollment" status={primary.status} />
                  </div>
                  <div className="mt-5 rounded-xl border border-cream-200 bg-cream-100/50 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-ink-500">
                        {dict.dashboard.continueLearning}
                      </span>
                      <span className="text-sm font-black text-forest-900">{primary.progress}%</span>
                    </div>
                    <ProgressBar value={primary.progress} className="mt-2" />
                    <p className="mt-3 text-sm font-bold text-forest-900">
                      {nextSession
                        ? `${nextSession.order}. ${locale === 'ar' ? nextSession.titleAr : nextSession.titleEn}`
                        : dict.courseDetail.completed}
                    </p>
                    <p className="mt-1 text-[11px] text-ink-500">
                      {nextSession
                        ? `${nextSession.durationMinutes} ${locale === 'ar' ? 'دقيقة' : 'min'} · ${dict.courseDetail[`sessionType${nextSession.type[0].toUpperCase()}${nextSession.type.slice(1)}` as 'sessionTypeLive' | 'sessionTypeStudio' | 'sessionTypeWorkshop']}`
                        : dict.dashboard.continueBody}
                    </p>
                    <Link
                      href="/progress"
                      className="mt-4 inline-flex items-center gap-1.5 text-xs font-extrabold text-moss-700 transition hover:gap-2.5"
                    >
                      {dict.nav.progress}
                      <ArrowLeft size={14} className="rtl:rotate-180" />
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="p-8 text-center text-sm text-ink-500">{dict.common.empty}</div>
              )}
            </Card>

            <Card>
              <CardHeader title={dict.dashboard.upcoming} subtitle={dict.dashboard.upcomingBody} />
              <div className="divide-y divide-cream-200">
                {rounds.length === 0 ? (
                  <p className="p-6 text-sm text-ink-500">{dict.common.empty}</p>
                ) : (
                  rounds.slice(0, 3).map((round) => {
                    const course = courseById(state, round.courseId);
                    return (
                      <div key={round.id} className="flex flex-wrap items-center gap-3 p-4">
                        <span className="grid h-10 w-10 place-items-center rounded-xl bg-moss-100 text-moss-700">
                          <CalendarDays size={17} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-extrabold text-forest-900">
                            {course ? (locale === 'ar' ? course.titleAr : course.titleEn) : round.code}
                          </p>
                          <p className="mt-0.5 text-[11px] text-ink-500">
                            {formatDate(round.startDate, locale)} — {formatDate(round.endDate, locale)}
                          </p>
                        </div>
                        <StatusBadge kind="round" status={round.status} />
                      </div>
                    );
                  })
                )}
              </div>
              {upcomingRound ? (
                <div className="border-t border-cream-200 bg-cream-100/40 px-5 py-3 text-[11px] font-semibold text-ink-500">
                  {dict.dashboard.upcoming}: {locale === 'ar' ? upcomingRound.titleAr : upcomingRound.titleEn} ·{' '}
                  {formatDate(upcomingRound.startDate, locale)}
                </div>
              ) : null}
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader title={dict.common.notificationsTitle} subtitle={`${notifications.length} ${dict.common.notifications}`} />
              <div className="divide-y divide-cream-200">
                {notifications.length === 0 ? (
                  <p className="p-5 text-xs text-ink-500">{dict.common.noNotifications}</p>
                ) : (
                  notifications.slice(0, 4).map((item) => (
                    <Link key={item.id} href={item.href} className="block p-4 transition hover:bg-cream-100/60">
                      <p className="text-xs font-extrabold text-forest-900">{locale === 'ar' ? item.titleAr : item.titleEn}</p>
                      <p className="mt-1 line-clamp-2 text-[11px] leading-5 text-ink-500">
                        {locale === 'ar' ? item.bodyAr : item.bodyEn}
                      </p>
                    </Link>
                  ))
                )}
              </div>
            </Card>

            <Card>
              <CardHeader title={dict.dashboard.activity} subtitle={dict.dashboard.activityBody} />
              <ol className="space-y-4 p-5">
                {state.activities.slice(0, 5).map((activity) => {
                  const actor = userById(state, activity.actorId);
                  return (
                    <li key={activity.id} className="flex gap-3">
                      <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-cream-200 text-forest-900">
                        <ActivityIcon size={13} />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[11px] leading-5 text-ink-700">
                          <span className="font-extrabold text-forest-900">
                            {actor ? (locale === 'ar' ? actor.nameAr : actor.nameEn) : '—'}
                          </span>{' '}
                          {locale === 'ar' ? activity.actionAr : activity.actionEn}{' '}
                          <span className="font-bold text-moss-700">
                            {locale === 'ar' ? activity.targetAr : activity.targetEn}
                          </span>
                        </p>
                        <p className="mt-0.5 text-[10px] text-ink-500">{formatDate(activity.at, locale)}</p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </Card>

            <div className="rounded-2xl border border-gold-500/30 bg-gold-100/40 p-4">
              <p className="flex items-center gap-2 text-[11px] font-extrabold text-gold-600">
                <ShieldCheck size={14} /> {dict.brand.demo}
              </p>
              <p className="mt-1 text-[11px] leading-6 text-ink-500">{dict.dashboard.studentNote}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const scopedCourses = visibleCourses(state, currentUser);
  const scopedIds = new Set(scopedCourses.map((course) => course.id));
  const scopedRounds = state.rounds.filter((round) => scopedIds.has(round.courseId));
  const activeRounds = scopedRounds.filter((round) => round.status === 'active');
  const scopedStudentIds = new Set(
    state.enrollments
      .filter((enrollment) => scopedRounds.some((round) => round.id === enrollment.roundId))
      .map((enrollment) => enrollment.userId),
  );
  const students = state.users.filter(
    (user) => user.role === 'student' && (role === 'supervisor' || scopedStudentIds.has(user.id)),
  );
  const pendingProjects = state.projects.filter(
    (project) =>
      ['submitted', 'under_review'].includes(project.status) &&
      scopedRounds.some((round) => round.id === project.roundId),
  );
  const certificateQueue = state.certificates.filter(
    (item) => item.status === 'eligible' && scopedIds.has(item.courseId),
  );

  return (
    <div className="animate-rise">
      <PageHeader
        eyebrow={dict.dashboard.adminEyebrow}
        title={role === 'supervisor' ? dict.dashboard.adminTitle : dict.admin.title}
        description={dict.dashboard.adminSubtitle}
        actions={
          <>
            <Link href="/admin" className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-cream-300 bg-cream-50 px-4 text-sm font-bold text-forest-900 transition hover:border-moss-600">
              <ClipboardList size={16} /> {dict.admin.overview}
            </Link>
            <Link href="/progress" className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-forest-900 px-4 text-sm font-bold text-cream-50 transition hover:bg-forest-800">
              <FolderKanban size={16} /> {dict.dashboard.reviewProjects}
            </Link>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label={dict.dashboard.kpiCourses} value={scopedCourses.length} icon={<BookOpen size={17} />} hint={role === 'supervisor' ? dict.common.allCourses : dict.common.assignedCourses} />
        <StatCard label={dict.dashboard.kpiActiveRounds} value={activeRounds.length} icon={<CalendarDays size={17} />} accent="gold" hint={`${scopedRounds.length} ${dict.nav.rounds}`} />
        <StatCard label={dict.dashboard.kpiStudents} value={students.length} icon={<Users size={17} />} accent="blue" hint={dict.admin.userTable} />
        <StatCard label={dict.dashboard.kpiPendingReviews} value={pendingProjects.length} icon={<FolderKanban size={17} />} accent="rose" hint={dict.progress.reviewQueue} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          <Card>
            <CardHeader
              title={dict.admin.courseTable}
              subtitle={role === 'supervisor' ? dict.common.allCourses : dict.admin.scopedNote}
              action={<Link href="/admin" className="text-xs font-extrabold text-moss-700 hover:underline">{dict.common.manage}</Link>}
            />
            <div className="overflow-x-auto">
              <table className="w-full min-w-[36rem] text-start text-xs">
                <thead className="bg-cream-100/70 text-[10px] font-extrabold uppercase tracking-[0.12em] text-ink-500 whitespace-nowrap">
                  <tr>
                    <th className="px-5 py-3 text-start">{dict.common.course}</th>
                    <th className="px-4 py-3 text-start">{dict.common.level}</th>
                    <th className="px-4 py-3 text-start">{dict.common.status}</th>
                    <th className="px-4 py-3 text-start">{dict.common.sessions}</th>
                    <th className="px-5 py-3 text-end">{dict.common.actions}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cream-200">
                  {scopedCourses.slice(0, 5).map((course) => (
                    <tr key={course.id} className="transition hover:bg-cream-100/40">
                      <td className="px-5 py-3">
                        <p className="font-extrabold text-forest-900">{locale === 'ar' ? course.titleAr : course.titleEn}</p>
                        <p className="mt-0.5 font-mono text-[10px] text-ink-500">{course.code}</p>
                      </td>
                      <td className="px-4 py-3 text-ink-700">{dict.courses[course.level]}</td>
                      <td className="px-4 py-3">
                        <Badge tone={course.published ? 'green' : 'neutral'}>
                          {course.published ? dict.courses.published : dict.common.draft}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-ink-700">{courseSessions(state, course.id).length}</td>
                      <td className="px-5 py-3 text-end">
                        <Link href={`/courses/view/?id=${course.id}`} className="font-extrabold text-moss-700 hover:underline">
                          {dict.common.view}
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <Card>
            <CardHeader
              title={dict.dashboard.operations}
              subtitle={dict.dashboard.operationsBody}
              action={<Link href="/progress" className="text-xs font-extrabold text-moss-700 hover:underline">{dict.common.viewAll}</Link>}
            />
            <div className="divide-y divide-cream-200">
              {pendingProjects.length === 0 ? (
                <p className="p-6 text-sm text-ink-500">{dict.progress.noReviewQueue}</p>
              ) : (
                pendingProjects.slice(0, 4).map((project) => {
                  const student = userById(state, project.userId);
                  const round = roundById(state, project.roundId);
                  const course = round ? courseById(state, round.courseId) : undefined;
                  return (
                    <div key={project.id} className="flex flex-wrap items-center gap-3 p-4">
                      <Avatar initials={student?.initials ?? '—'} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-extrabold text-forest-900">{project.title}</p>
                        <p className="mt-0.5 truncate text-[11px] text-ink-500">
                          {student ? (locale === 'ar' ? student.nameAr : student.nameEn) : '—'}
                          {' · '}
                          {course ? (locale === 'ar' ? course.titleAr : course.titleEn) : '—'}
                        </p>
                      </div>
                      <StatusBadge kind="project" status={project.status} />
                      <Link href="/progress" className="inline-flex items-center gap-1 text-xs font-extrabold text-moss-700">
                        {dict.admin.reviewProject} <ArrowUpRight size={13} />
                      </Link>
                    </div>
                  );
                })
              )}
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader title={dict.admin.certificateQueue} subtitle={`${certificateQueue.length} ${dict.certificates.eligible}`} />
            <div className="divide-y divide-cream-200">
              {certificateQueue.length === 0 ? (
                <p className="p-5 text-xs text-ink-500">{dict.admin.noCertificateQueue}</p>
              ) : (
                certificateQueue.slice(0, 4).map((item) => {
                  const student = userById(state, item.userId);
                  const course = courseById(state, item.courseId);
                  return (
                    <div key={item.id} className="flex items-center gap-3 p-4">
                      <Avatar initials={student?.initials ?? '—'} tone="gold" size="sm" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-extrabold text-forest-900">
                          {student ? (locale === 'ar' ? student.nameAr : student.nameEn) : '—'}
                        </p>
                        <p className="truncate text-[10px] text-ink-500">
                          {course ? (locale === 'ar' ? course.titleAr : course.titleEn) : '—'}
                        </p>
                      </div>
                      <Link href="/certificates" className="text-[10px] font-extrabold text-moss-700 hover:underline">
                        {dict.certificates.issue}
                      </Link>
                    </div>
                  );
                })
              )}
            </div>
          </Card>

          <Card>
            <CardHeader title={dict.dashboard.activity} subtitle={dict.dashboard.activityBody} />
            <ol className="space-y-4 p-5">
              {state.activities.slice(0, 6).map((activity) => {
                const actor = userById(state, activity.actorId);
                return (
                  <li key={activity.id} className="flex gap-3">
                    <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-cream-200 text-forest-900">
                      <ActivityIcon size={13} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[11px] leading-5 text-ink-700">
                        <span className="font-extrabold text-forest-900">
                          {actor ? (locale === 'ar' ? actor.nameAr : actor.nameEn) : '—'}
                        </span>{' '}
                        {locale === 'ar' ? activity.actionAr : activity.actionEn}{' '}
                        <span className="font-bold text-moss-700">
                          {locale === 'ar' ? activity.targetAr : activity.targetEn}
                        </span>
                      </p>
                      <p className="mt-0.5 text-[10px] text-ink-500">{formatDate(activity.at, locale)}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </Card>

          <div className="rounded-2xl border border-moss-100 bg-moss-100/40 p-4">
            <p className="flex items-center gap-2 text-[11px] font-extrabold text-moss-700">
              <GraduationCap size={14} /> {dict.brand.demo}
            </p>
            <p className="mt-1 text-[11px] leading-6 text-ink-500">
              {role === 'supervisor' ? dict.dashboard.supervisorNote : dict.admin.scopedNote}
            </p>
            <p className="mt-2 flex items-center gap-1.5 text-[10px] font-bold text-ink-500">
              <CheckCircle2 size={12} className="text-moss-700" /> {dict.common.demoOnly}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

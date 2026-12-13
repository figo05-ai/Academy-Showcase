'use client';

import Link from 'next/link';
import { useState } from 'react';
import {
  Activity as ActivityIcon,
  CalendarDays,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useDemo } from '@/context/DemoStore';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardHeader } from '@/components/ui/Card';
import { Tabs } from '@/components/ui/Tabs';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input, Select } from '@/components/ui/Field';
import { Avatar } from '@/components/ui/Avatar';
import { EmptyState } from '@/components/ui/EmptyState';
import { StatusBadge } from '@/components/features/StatusBadge';
import { CourseFormModal } from '@/components/features/CourseFormModal';
import { RoundFormModal } from '@/components/features/RoundFormModal';
import { courseById, courseSessions, roundById, userById, visibleCourses } from '@/lib/domain';
import { formatDate, formatDateTime } from '@/lib/format';
import type { Course, Role } from '@/types/domain';

type Tab = 'courses' | 'rounds' | 'enrollments' | 'users' | 'activity';

export default function AdminPage() {
  const {
    state,
    dict,
    locale,
    role,
    currentUser,
    cancelEnrollment,
    reactivateEnrollment,
    notify,
  } = useDemo();
  const [tab, setTab] = useState<Tab>('courses');
  const [courseModal, setCourseModal] = useState<{ open: boolean; course?: Course }>({ open: false });
  const [roundModal, setRoundModal] = useState(false);
  const [userQuery, setUserQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | Role>('all');

  if (role === 'student') {
    return (
      <div className="animate-rise">
        <PageHeader eyebrow={dict.admin.eyebrow} title={dict.admin.studentBlocked} description={dict.admin.studentBlockedBody} />
        <EmptyState
          title={dict.common.accessDenied}
          body={dict.common.accessDeniedBody}
          action={<Link href="/" className="text-sm font-extrabold text-moss-700 hover:underline">{dict.nav.dashboard}</Link>}
        />
      </div>
    );
  }

  const courses = visibleCourses(state, currentUser);
  const courseIds = new Set(courses.map((course) => course.id));
  const rounds = state.rounds.filter((round) => courseIds.has(round.courseId));
  const roundIds = new Set(rounds.map((round) => round.id));
  const enrollments = state.enrollments.filter((enrollment) => roundIds.has(enrollment.roundId));
  const enrolledUserIds = new Set(enrollments.map((enrollment) => enrollment.userId));
  const users =
    role === 'supervisor'
      ? state.users
      : state.users.filter((user) => enrolledUserIds.has(user.id) || user.id === currentUser.id);

  const term = userQuery.trim().toLowerCase();
  const filteredUsers = users.filter((user) => {
    const matchesTerm =
      !term ||
      user.nameAr.toLowerCase().includes(term) ||
      user.nameEn.toLowerCase().includes(term) ||
      user.email.toLowerCase().includes(term);
    const matchesRole = roleFilter === 'all' || user.role === roleFilter;
    return matchesTerm && matchesRole;
  });

  const tabs: { value: Tab; label: string }[] = [
    { value: 'courses', label: dict.admin.coursesTab },
    { value: 'rounds', label: dict.admin.roundsTab },
    { value: 'enrollments', label: dict.admin.enrollmentsTab },
    { value: 'users', label: dict.admin.usersTab },
    { value: 'activity', label: dict.admin.activityTab },
  ];

  return (
    <div className="animate-rise">
      <PageHeader
        eyebrow={dict.admin.eyebrow}
        title={dict.admin.title}
        description={dict.admin.subtitle}
        actions={
          <>
            {tab === 'courses' ? (
              <Button onClick={() => setCourseModal({ open: true })}>
                <Plus size={16} /> {dict.admin.createCourse}
              </Button>
            ) : null}
            {tab === 'rounds' ? (
              <Button onClick={() => setRoundModal(true)}>
                <Plus size={16} /> {dict.admin.createRound}
              </Button>
            ) : null}
          </>
        }
      />

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Tabs items={tabs} value={tab} onChange={setTab} label={dict.admin.tabs} />
        <span className="inline-flex items-center gap-1.5 rounded-full border border-moss-100 bg-moss-100/50 px-3 py-1 text-[10px] font-extrabold text-moss-700">
          <ShieldCheck size={12} />
          {role === 'supervisor' ? dict.roles.supervisor : dict.roles.courseAdmin}
        </span>
      </div>

      {tab === 'courses' ? (
        <Card>
          <CardHeader
            title={dict.admin.courseTable}
            subtitle={role === 'supervisor' ? dict.common.allCourses : dict.admin.scopedNote}
            action={<span className="whitespace-nowrap text-[10px] font-bold text-ink-500">{courses.length} {dict.admin.courseCount}</span>}
          />
          <div className="overflow-x-auto">
            <table className="w-full min-w-[46rem] text-xs">
              <thead className="bg-cream-100/70 text-[10px] font-extrabold uppercase tracking-[0.12em] text-ink-500 whitespace-nowrap">
                <tr>
                  <th className="px-5 py-3 text-start">{dict.common.course}</th>
                  <th className="px-4 py-3 text-start">{dict.common.category}</th>
                  <th className="px-4 py-3 text-start">{dict.common.level}</th>
                  <th className="px-4 py-3 text-start">{dict.common.sessions}</th>
                  <th className="px-4 py-3 text-start">{dict.common.status}</th>
                  <th className="px-5 py-3 text-end">{dict.common.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-200">
                {courses.map((course) => (
                  <tr key={course.id} className="transition hover:bg-cream-100/40">
                    <td className="px-5 py-3">
                      <p className="font-extrabold text-forest-900">{locale === 'ar' ? course.titleAr : course.titleEn}</p>
                      <p className="mt-0.5 font-mono text-[10px] text-ink-500">{course.code}</p>
                    </td>
                    <td className="px-4 py-3 text-ink-700">{dict.courses[course.category]}</td>
                    <td className="px-4 py-3 text-ink-700">{dict.courses[course.level]}</td>
                    <td className="px-4 py-3 text-ink-700">{courseSessions(state, course.id).length}</td>
                    <td className="px-4 py-3">
                      <Badge tone={course.published ? 'green' : 'neutral'}>
                        {course.published ? dict.courses.published : dict.common.draft}
                      </Badge>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end gap-3">
                        <Link href={`/courses/view/?id=${course.id}`} className="font-extrabold text-moss-700 hover:underline">
                          {dict.common.view}
                        </Link>
                        <button
                          type="button"
                          onClick={() => setCourseModal({ open: true, course })}
                          className="inline-flex items-center gap-1 font-extrabold text-ink-700 hover:text-moss-700"
                        >
                          <Pencil size={12} /> {dict.admin.editCourse}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {courses.length === 0 ? <p className="p-6 text-sm text-ink-500">{dict.admin.noCourses}</p> : null}
        </Card>
      ) : null}

      {tab === 'rounds' ? (
        <Card>
          <CardHeader title={dict.admin.roundTable} subtitle={dict.rounds.subtitle} />
          <div className="overflow-x-auto">
            <table className="w-full min-w-[48rem] text-xs">
              <thead className="bg-cream-100/70 text-[10px] font-extrabold uppercase tracking-[0.12em] text-ink-500 whitespace-nowrap">
                <tr>
                  <th className="px-5 py-3 text-start">{dict.common.round}</th>
                  <th className="px-4 py-3 text-start">{dict.common.course}</th>
                  <th className="px-4 py-3 text-start">{dict.common.start}</th>
                  <th className="px-4 py-3 text-start">{dict.common.capacity}</th>
                  <th className="px-4 py-3 text-start">{dict.common.status}</th>
                  <th className="px-5 py-3 text-end">{dict.common.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-200">
                {rounds.map((round) => {
                  const course = courseById(state, round.courseId);
                  return (
                    <tr key={round.id} className="transition hover:bg-cream-100/40">
                      <td className="px-5 py-3">
                        <p className="font-extrabold text-forest-900">{locale === 'ar' ? round.titleAr : round.titleEn}</p>
                        <p className="mt-0.5 font-mono text-[10px] text-ink-500">{round.code}</p>
                      </td>
                      <td className="px-4 py-3 text-ink-700">
                        {course ? (locale === 'ar' ? course.titleAr : course.titleEn) : '—'}
                      </td>
                      <td className="px-4 py-3 text-ink-700">{formatDate(round.startDate, locale)}</td>
                      <td className="px-4 py-3 text-ink-700">{round.capacity}</td>
                      <td className="px-4 py-3"><StatusBadge kind="round" status={round.status} /></td>
                      <td className="px-5 py-3 text-end">
                        <Link href={`/rounds/view/?id=${round.id}`} className="inline-flex items-center gap-1 font-extrabold text-moss-700 hover:underline">
                          <CalendarDays size={12} /> {dict.admin.manageRound}
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {rounds.length === 0 ? <p className="p-6 text-sm text-ink-500">{dict.admin.noRounds}</p> : null}
        </Card>
      ) : null}

      {tab === 'enrollments' ? (
        <Card>
          <CardHeader title={dict.admin.enrollmentsTab} subtitle={dict.admin.enrollmentStatus} />
          <div className="overflow-x-auto">
            <table className="w-full min-w-[46rem] text-xs">
              <thead className="bg-cream-100/70 text-[10px] font-extrabold uppercase tracking-[0.12em] text-ink-500 whitespace-nowrap">
                <tr>
                  <th className="px-5 py-3 text-start">{dict.admin.student}</th>
                  <th className="px-4 py-3 text-start">{dict.common.course}</th>
                  <th className="px-4 py-3 text-start">{dict.common.round}</th>
                  <th className="px-4 py-3 text-start">{dict.common.progress}</th>
                  <th className="px-4 py-3 text-start">{dict.common.status}</th>
                  <th className="px-5 py-3 text-end">{dict.common.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-200">
                {enrollments.map((enrollment) => {
                  const student = userById(state, enrollment.userId);
                  const round = roundById(state, enrollment.roundId);
                  const course = round ? courseById(state, round.courseId) : undefined;
                  return (
                    <tr key={enrollment.id} className="transition hover:bg-cream-100/40">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2">
                          <Avatar initials={student?.initials ?? '—'} size="sm" />
                          <div className="min-w-0">
                            <p className="truncate font-extrabold text-forest-900">
                              {student ? (locale === 'ar' ? student.nameAr : student.nameEn) : '—'}
                            </p>
                            <p className="truncate text-[10px] text-ink-500">{student?.email ?? ''}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-ink-700">{course ? (locale === 'ar' ? course.titleAr : course.titleEn) : '—'}</td>
                      <td className="px-4 py-3 text-ink-700">{round ? (locale === 'ar' ? round.titleAr : round.titleEn) : '—'}</td>
                      <td className="px-4 py-3 font-bold text-forest-900">{enrollment.progress}%</td>
                      <td className="px-4 py-3"><StatusBadge kind="enrollment" status={enrollment.status} /></td>
                      <td className="px-5 py-3 text-end">
                        {enrollment.status === 'cancelled' ? (
                          <button
                            type="button"
                            onClick={() => {
                              reactivateEnrollment(enrollment.id);
                              notify(dict.rounds.enrollmentReactivated);
                            }}
                            className="text-[10px] font-extrabold text-moss-700 hover:underline"
                          >
                            {dict.rounds.reactivate}
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              cancelEnrollment(enrollment.id);
                              notify(dict.rounds.enrollmentCancelled);
                            }}
                            className="text-[10px] font-extrabold text-rose-700 hover:underline"
                          >
                            {dict.rounds.cancelEnrollment}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {enrollments.length === 0 ? <p className="p-6 text-sm text-ink-500">{dict.common.empty}</p> : null}
        </Card>
      ) : null}

      {tab === 'users' ? (
        <Card>
          <CardHeader
            title={dict.admin.userTable}
            subtitle={role === 'supervisor' ? dict.common.all : dict.admin.scopedNote}
            action={
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search size={14} className="pointer-events-none absolute start-2.5 top-1/2 -translate-y-1/2 text-ink-500" />
                  <Input
                    value={userQuery}
                    onChange={(event) => setUserQuery(event.target.value)}
                    placeholder={dict.admin.searchUsers}
                    className="h-9 w-48 py-0 ps-8 text-[11px]"
                  />
                </div>
                {role === 'supervisor' ? (
                  <Select
                    value={roleFilter}
                    onChange={(event) => setRoleFilter(event.target.value as 'all' | Role)}
                    aria-label={dict.common.role}
                    className="h-9 w-auto py-0 text-[11px] font-bold"
                  >
                    <option value="all">{dict.admin.allRoles}</option>
                    <option value="student">{dict.roles.student}</option>
                    <option value="courseAdmin">{dict.roles.courseAdmin}</option>
                    <option value="supervisor">{dict.roles.supervisor}</option>
                  </Select>
                ) : null}
              </div>
            }
          />
          <div className="overflow-x-auto">
            <table className="w-full min-w-[42rem] text-xs">
              <thead className="bg-cream-100/70 text-[10px] font-extrabold uppercase tracking-[0.12em] text-ink-500 whitespace-nowrap">
                <tr>
                  <th className="px-5 py-3 text-start">{dict.common.name}</th>
                  <th className="px-4 py-3 text-start">{dict.admin.role}</th>
                  <th className="px-4 py-3 text-start">{dict.admin.email}</th>
                  <th className="px-4 py-3 text-start">{dict.admin.assigned}</th>
                  <th className="px-5 py-3 text-end">{dict.common.status}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-200">
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="transition hover:bg-cream-100/40">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2">
                        <Avatar initials={user.initials} size="sm" tone={user.role === 'supervisor' ? 'gold' : 'green'} />
                        <div>
                          <p className="font-extrabold text-forest-900">{locale === 'ar' ? user.nameAr : user.nameEn}</p>
                          <p className="text-[10px] text-ink-500">{locale === 'ar' ? user.titleAr : user.titleEn}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge tone={user.role === 'supervisor' ? 'gold' : user.role === 'courseAdmin' ? 'blue' : 'neutral'}>
                        {dict.roles[user.role]}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 font-mono text-[10px] text-ink-700" dir="ltr">{user.email}</td>
                    <td className="px-4 py-3 text-ink-700">{user.assignedCourseIds.length || '—'}</td>
                    <td className="px-5 py-3 text-end">
                      <Badge tone={user.active ? 'green' : 'rose'}>
                        {user.active ? dict.admin.activeUsers : dict.admin.inactiveUsers}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {filteredUsers.length === 0 ? <p className="p-6 text-sm text-ink-500">{dict.admin.noUsers}</p> : null}
        </Card>
      ) : null}

      {tab === 'activity' ? (
        <Card>
          <CardHeader title={dict.admin.activityTable} subtitle={dict.dashboard.activityBody} />
          <ol className="divide-y divide-cream-200">
            {state.activities.map((activity) => {
              const actor = userById(state, activity.actorId);
              const toneClass = {
                green: 'bg-moss-100 text-moss-700',
                gold: 'bg-gold-100 text-gold-600',
                blue: 'bg-blue-50 text-blue-700',
                rose: 'bg-rose-50 text-rose-700',
              }[activity.tone];
              return (
                <li key={activity.id} className="flex items-start gap-3 px-5 py-4">
                  <span className={`mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-xl ${toneClass}`}>
                    <ActivityIcon size={14} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs leading-6 text-ink-700">
                      <span className="font-extrabold text-forest-900">
                        {actor ? (locale === 'ar' ? actor.nameAr : actor.nameEn) : '—'}
                      </span>{' '}
                      {locale === 'ar' ? activity.actionAr : activity.actionEn}{' '}
                      <span className="font-bold text-moss-700">{locale === 'ar' ? activity.targetAr : activity.targetEn}</span>
                    </p>
                    <p className="mt-0.5 text-[10px] text-ink-500">{formatDateTime(activity.at, locale)}</p>
                  </div>
                </li>
              );
            })}
          </ol>
          {state.activities.length === 0 ? <p className="p-6 text-sm text-ink-500">{dict.admin.noActivity}</p> : null}
        </Card>
      ) : null}

      <div className="mt-6 rounded-2xl border border-gold-500/30 bg-gold-100/40 p-4">
        <p className="flex items-center gap-1.5 text-[11px] font-extrabold text-gold-600">
          <Users size={14} /> {dict.brand.demo}
        </p>
        <p className="mt-1 text-[11px] leading-6 text-ink-500">
          {role === 'supervisor' ? dict.dashboard.supervisorNote : dict.admin.scopedNote}
        </p>
      </div>

      {courseModal.open ? (
        <CourseFormModal
          open
          course={courseModal.course}
          onClose={() => setCourseModal({ open: false })}
        />
      ) : null}
      {roundModal ? <RoundFormModal open onClose={() => setRoundModal(false)} /> : null}
    </div>
  );
}

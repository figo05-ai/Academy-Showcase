'use client';

import Link from 'next/link';
import { useState } from 'react';
import {
  BadgeCheck,
  CalendarDays,
  Check,
  ClipboardList,
  FileText,
  Send,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { useDemo } from '@/context/DemoStore';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Field, Input, Textarea } from '@/components/ui/Field';
import { EmptyState } from '@/components/ui/EmptyState';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Avatar } from '@/components/ui/Avatar';
import { StatusBadge } from '@/components/features/StatusBadge';
import {
  courseById,
  courseSessions,
  roundById,
  userById,
} from '@/lib/domain';
import { formatDate, formatDateTime } from '@/lib/format';
import type { Project, Round } from '@/types/domain';

export default function ProgressPage() {
  const { state, dict, locale, role, currentUser } = useDemo();

  if (role !== 'student') {
    return <AdminReview />;
  }

  const enrollments = state.enrollments.filter(
    (item) => item.userId === currentUser.id && item.status !== 'cancelled',
  );
  const rounds = enrollments
    .map((enrollment) => roundById(state, enrollment.roundId))
    .filter((round): round is Round => Boolean(round));

  return (
    <div className="animate-rise">
      <PageHeader
        eyebrow={dict.progress.eyebrow}
        title={dict.progress.title}
        description={dict.progress.subtitle}
        actions={
          <Link href="/rounds" className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-cream-300 bg-cream-50 px-4 text-sm font-bold text-forest-900 transition hover:border-moss-600">
            <CalendarDays size={16} /> {dict.nav.rounds}
          </Link>
        }
      />

      {rounds.length === 0 ? (
        <EmptyState
          title={dict.common.empty}
          body={dict.progress.enrolledRounds}
          action={<Link href="/rounds" className="text-sm font-extrabold text-moss-700 hover:underline">{dict.nav.rounds}</Link>}
        />
      ) : (
        <div className="grid gap-6 xl:grid-cols-[1fr_1.25fr]">
          <div className="space-y-5">
            <Card>
              <CardHeader title={dict.progress.enrolledRounds} subtitle={dict.progress.timeline} />
              <div className="divide-y divide-cream-200">
                {enrollments.map((enrollment) => {
                  const round = roundById(state, enrollment.roundId);
                  const course = round ? courseById(state, round.courseId) : undefined;
                  const sessions = round ? courseSessions(state, round.courseId) : [];
                  return (
                    <div key={enrollment.id} className="p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-extrabold text-forest-900">
                            {course ? (locale === 'ar' ? course.titleAr : course.titleEn) : '—'}
                          </p>
                          <p className="mt-0.5 truncate text-[11px] text-ink-500">
                            {round ? (locale === 'ar' ? round.titleAr : round.titleEn) : '—'}
                          </p>
                        </div>
                        <StatusBadge kind="enrollment" status={enrollment.status} />
                      </div>
                      <div className="mt-3 flex items-center gap-2">
                        <ProgressBar value={enrollment.progress} className="flex-1" />
                        <span className="text-[11px] font-black text-forest-900">{enrollment.progress}%</span>
                      </div>
                      <p className="mt-2 text-[10px] font-semibold text-ink-500">
                        {enrollment.completedSessionIds.length} / {sessions.length} · {dict.progress.completedSessions}
                      </p>
                    </div>
                  );
                })}
              </div>
            </Card>

            <Card>
              <CardHeader title={dict.progress.timeline} subtitle={dict.progress.subtitle} />
              <div className="space-y-5 p-5">
                {enrollments.map((enrollment) => {
                  const round = roundById(state, enrollment.roundId);
                  if (!round) return null;
                  const sessions = courseSessions(state, round.courseId);
                  return (
                    <div key={enrollment.id}>
                      <p className="mb-3 text-[11px] font-extrabold uppercase tracking-[0.14em] text-gold-600">
                        {round.code}
                      </p>
                      <ol className="relative ms-3 space-y-3 border-s border-cream-300 ps-4">
                        {sessions.map((session) => {
                          const done = enrollment.completedSessionIds.includes(session.id);
                          return (
                            <li key={session.id} className="relative">
                              <span className={`absolute -start-[1.42rem] top-1 grid h-3 w-3 place-items-center rounded-full border-2 ${
                                done ? 'border-moss-600 bg-moss-600' : 'border-cream-300 bg-cream-50'
                              }`} aria-hidden="true" />
                              <p className={`text-xs font-bold ${done ? 'text-forest-900' : 'text-ink-500'}`}>
                                {session.order}. {locale === 'ar' ? session.titleAr : session.titleEn}
                              </p>
                              <p className="mt-0.5 text-[10px] text-ink-500">
                                {done ? dict.progress.completedSessions : dict.progress.remaining} · {session.durationMinutes}{' '}
                                {locale === 'ar' ? 'دقيقة' : 'min'}
                              </p>
                            </li>
                          );
                        })}
                      </ol>
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>

          <div className="space-y-5">
            {enrollments.map((enrollment) => {
              const round = roundById(state, enrollment.roundId);
              if (!round) return null;
              return (
                <ProjectEditor
                  key={`${enrollment.id}-${round.projectRequired}`}
                  round={round}
                />
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function ProjectEditor({ round }: { round: Round }) {
  const { state, dict, locale, currentUser, saveProjectDraft, submitProject, notify } = useDemo();
  const project = state.projects.find(
    (item) => item.roundId === round.id && item.userId === currentUser.id,
  );
  const [form, setForm] = useState({
    title: project?.title ?? '',
    description: project?.description ?? '',
    links: project?.links ?? '',
  });
  const [error, setError] = useState('');
  const course = courseById(state, round.courseId);
  const projectLocked = Boolean(project && (project.status === 'approved' || project.status === 'published'));

  const validate = () => {
    if (!form.title.trim() || !form.description.trim()) {
      setError(dict.common.required);
      return false;
    }
    setError('');
    return true;
  };

  return (
    <Card>
      <CardHeader
        title={dict.progress.project}
        subtitle={course ? (locale === 'ar' ? course.titleAr : course.titleEn) : round.code}
        action={project ? <StatusBadge kind="project" status={project.status} /> : <Badge tone="neutral">{dict.progress.projectDraft}</Badge>}
      />
      <div className="space-y-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-cream-100/60 px-3 py-2 text-[10px] font-bold text-ink-500">
          <span>{round.projectRequired ? dict.common.required : dict.common.optional}</span>
          <span>
            {dict.progress.revision}: {project?.revision ?? 0} ·{' '}
            {project?.submittedAt ? formatDateTime(project.submittedAt, locale) : dict.progress.projectDraft}
          </span>
        </div>

        <Field label={dict.progress.projectTitle}>
          <Input
            value={form.title}
            onChange={(event) => setForm({ ...form, title: event.target.value })}
            placeholder={dict.progress.projectTitle}
            disabled={projectLocked}
            data-testid="project-title"
          />
        </Field>
        <Field label={dict.progress.projectDescription}>
          <Textarea
            value={form.description}
            onChange={(event) => setForm({ ...form, description: event.target.value })}
            placeholder={dict.progress.projectDescription}
            disabled={projectLocked}
            data-testid="project-description"
          />
        </Field>
        <Field label={dict.progress.projectLinks} hint={dict.common.optional}>
          <Input
            value={form.links}
            onChange={(event) => setForm({ ...form, links: event.target.value })}
            placeholder="https://"
            dir="ltr"
            disabled={projectLocked}
          />
        </Field>

        {project?.feedback ? (
          <div className="rounded-xl border border-gold-500/30 bg-gold-100/40 p-3">
            <p className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-gold-600">
              <Star size={12} /> {dict.progress.feedback}
            </p>
            <p className="mt-1 text-xs leading-6 text-ink-700">{project.feedback}</p>
          </div>
        ) : null}

        {error ? <p role="alert" className="text-xs font-bold text-rose-700">{error}</p> : null}

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-cream-200 pt-4">
          <span className="flex items-center gap-1.5 text-[10px] font-bold text-ink-500">
            <ShieldCheck size={12} className="text-moss-700" /> {dict.brand.demo}
          </span>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="secondary"
              disabled={projectLocked}
              onClick={() => {
                if (!validate()) return;
                saveProjectDraft(round.id, form);
                notify(dict.progress.projectSaved);
              }}
            >
              {dict.common.save}
            </Button>
            <Button
              onClick={() => {
                if (!validate()) return;
                submitProject(round.id, form);
                notify(dict.progress.projectSubmittedMessage);
              }}
              disabled={projectLocked}
              data-testid="submit-project"
            >
              <Send size={14} />
              {project?.revision ? dict.progress.resubmit : dict.progress.submitProject}
            </Button>
          </div>
        </div>

        {projectLocked ? (
          <p className="flex items-center gap-1.5 rounded-lg bg-moss-100/50 px-3 py-2 text-[11px] font-bold text-moss-700">
            <BadgeCheck size={14} /> {project?.published ? dict.progress.projectPublished : dict.progress.projectApproved}
          </p>
        ) : null}

        <p className="text-[10px] leading-5 text-ink-500">
          {project?.feedback ? dict.progress.noFeedback : dict.progress.reviewNote}
        </p>
      </div>
    </Card>
  );
}

function AdminReview() {
  const { state, dict, locale, role, currentUser, publishProject, notify } = useDemo();
  const scopedRounds = state.rounds.filter((round) => {
    if (role === 'supervisor') return true;
    const course = courseById(state, round.courseId);
    return Boolean(
      course &&
        (course.assignedAdminIds.includes(currentUser.id) ||
          currentUser.assignedCourseIds.includes(course.id)),
    );
  });
  const scopedRoundIds = new Set(scopedRounds.map((round) => round.id));
  const projects = state.projects.filter((project) => scopedRoundIds.has(project.roundId));
  const queue = projects.filter((project) => ['submitted', 'under_review'].includes(project.status));
  const decided = projects.filter((project) => ['approved', 'rejected', 'published'].includes(project.status));

  return (
    <div className="animate-rise">
      <PageHeader
        eyebrow={dict.progress.adminReviewTitle}
        title={dict.progress.adminReviewTitle}
        description={dict.progress.adminReviewBody}
        actions={
          <Link href="/admin" className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-cream-300 bg-cream-50 px-4 text-sm font-bold text-forest-900 transition hover:border-moss-600">
            <ClipboardList size={16} /> {dict.admin.overview}
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-cream-200 bg-cream-50 p-5">
          <p className="text-xs font-bold text-ink-500">{dict.progress.reviewQueue}</p>
          <p className="mt-2 text-3xl font-black text-forest-950">{queue.length}</p>
        </div>
        <div className="rounded-2xl border border-cream-200 bg-cream-50 p-5">
          <p className="text-xs font-bold text-ink-500">{dict.progress.projectApproved}</p>
          <p className="mt-2 text-3xl font-black text-forest-950">
            {projects.filter((project) => ['approved', 'published'].includes(project.status)).length}
          </p>
        </div>
        <div className="rounded-2xl border border-cream-200 bg-cream-50 p-5">
          <p className="text-xs font-bold text-ink-500">{dict.progress.projectPublished}</p>
          <p className="mt-2 text-3xl font-black text-forest-950">
            {projects.filter((project) => project.published).length}
          </p>
        </div>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.3fr_1fr]">
        <Card>
          <CardHeader title={dict.progress.reviewQueue} subtitle={dict.progress.adminReviewBody} />
          <div className="divide-y divide-cream-200">
            {queue.length === 0 ? (
              <p className="p-6 text-sm text-ink-500">{dict.progress.noReviewQueue}</p>
            ) : (
              queue.map((project) => <ReviewCard key={project.id} project={project} />)
            )}
          </div>
        </Card>

        <Card>
          <CardHeader title={dict.progress.project} subtitle={dict.admin.courseTable} />
          <div className="divide-y divide-cream-200">
            {decided.length === 0 ? (
              <p className="p-6 text-sm text-ink-500">{dict.common.empty}</p>
            ) : (
              decided.map((project) => {
                const student = userById(state, project.userId);
                const round = roundById(state, project.roundId);
                const course = round ? courseById(state, round.courseId) : undefined;
                return (
                  <div key={project.id} className="p-4">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-extrabold text-forest-900">{project.title}</p>
                        <p className="mt-0.5 truncate text-[10px] text-ink-500">
                          {student ? (locale === 'ar' ? student.nameAr : student.nameEn) : '—'} ·{' '}
                          {course ? (locale === 'ar' ? course.titleAr : course.titleEn) : '—'}
                        </p>
                      </div>
                      <StatusBadge kind="project" status={project.status} />
                    </div>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <span className="text-[10px] font-semibold text-ink-500">
                        {formatDate(project.submittedAt, locale)}
                      </span>
                      {['approved', 'published'].includes(project.status) ? (
                        <button
                          type="button"
                          onClick={() => {
                            publishProject(project.id, !project.published);
                            notify(project.published ? dict.admin.projectUnpublished : dict.admin.projectPublished);
                          }}
                          className="text-[10px] font-extrabold text-moss-700 hover:underline"
                        >
                          {project.published ? dict.admin.unpublishProject : dict.admin.publishProject}
                        </button>
                      ) : null}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </Card>
      </div>

      <div className="mt-6 rounded-2xl border border-gold-500/30 bg-gold-100/40 p-4">
        <p className="flex items-center gap-1.5 text-[11px] font-extrabold text-gold-600">
          <ShieldCheck size={14} /> {dict.brand.demo}
        </p>
        <p className="mt-1 text-[11px] leading-6 text-ink-500">{dict.brand.demoNote}</p>
      </div>
    </div>
  );
}

function ReviewCard({ project }: { project: Project }) {
  const { state, dict, locale, reviewProject, notify } = useDemo();
  const [feedback, setFeedback] = useState(project.feedback);
  const [error, setError] = useState('');
  const student = userById(state, project.userId);
  const round = roundById(state, project.roundId);
  const course = round ? courseById(state, round.courseId) : undefined;

  const decide = (status: 'approved' | 'rejected') => {
    if (!feedback.trim()) {
      setError(dict.progress.feedbackRequired);
      return;
    }
    setError('');
    reviewProject(project.id, status, feedback.trim());
    notify(dict.progress.reviewSaved);
  };

  return (
    <div className="p-5" data-testid="review-card" data-project-title={project.title}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <Avatar initials={student?.initials ?? '—'} />
          <div>
            <p className="text-sm font-black text-forest-950">{project.title}</p>
            <p className="mt-0.5 text-[11px] font-semibold text-ink-500">
              {student ? (locale === 'ar' ? student.nameAr : student.nameEn) : '—'}
              {' · '}
              {course ? (locale === 'ar' ? course.titleAr : course.titleEn) : '—'}
            </p>
            <p className="mt-1 flex items-center gap-1 text-[10px] text-ink-500">
              <FileText size={12} /> {dict.progress.revision} {project.revision} · {formatDateTime(project.submittedAt, locale)}
            </p>
          </div>
        </div>
        <StatusBadge kind="project" status={project.status} />
      </div>

      <p className="mt-3 rounded-xl bg-cream-100/60 p-3 text-xs leading-6 text-ink-700">{project.description}</p>
      {project.links ? (
        <a href={project.links} target="_blank" rel="noreferrer" className="mt-2 inline-block truncate text-[10px] font-bold text-moss-700 hover:underline" dir="ltr">
          {project.links}
        </a>
      ) : null}

      <div className="mt-3">
        <Field label={dict.progress.feedback}>
          <Textarea
            value={feedback}
            onChange={(event) => setFeedback(event.target.value)}
            placeholder={dict.progress.feedback}
            className="min-h-20"
          />
        </Field>
        {error ? <p role="alert" className="mt-1 text-[11px] font-bold text-rose-700">{error}</p> : null}
      </div>

      <div className="mt-3 flex justify-end gap-2">
        <Button variant="secondary" size="sm" onClick={() => decide('rejected')}>
          {dict.progress.reject}
        </Button>
        <Button size="sm" onClick={() => decide('approved')}>
          <Check size={14} /> {dict.progress.approve}
        </Button>
      </div>
    </div>
  );
}

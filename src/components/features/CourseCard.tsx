'use client';

import Link from 'next/link';
import { ArrowUpRight, Clock, GraduationCap, Layers } from 'lucide-react';
import { useDemo } from '@/context/DemoStore';
import { Badge } from '@/components/ui/Badge';
import { formatCurrency } from '@/lib/format';
import { courseSessions } from '@/lib/domain';
import type { Course } from '@/types/domain';

export function CourseCard({ course }: { course: Course }) {
  const { state, dict, locale } = useDemo();
  const sessions = courseSessions(state, course.id);
  const instructor = state.instructors.find((item) => item.id === course.instructorId);
  const title = locale === 'ar' ? course.titleAr : course.titleEn;
  const summary = locale === 'ar' ? course.summaryAr : course.summaryEn;

  return (
    <article data-testid="course-card" data-course-id={course.id} className="group flex flex-col overflow-hidden rounded-2xl border border-cream-200 bg-cream-50 transition hover:-translate-y-0.5 hover:border-moss-600/40 hover:shadow-[0_18px_40px_-24px_rgba(16,43,33,0.45)]">
      <div
        className="course-pattern relative flex h-28 items-end justify-between px-5 pb-4"
        style={{ backgroundColor: course.accent }}
      >
        <span className="rounded-lg bg-black/20 px-2 py-1 text-[10px] font-black tracking-[0.14em] text-white/90">
          {course.code}
        </span>
        <span className="rounded-full bg-cream-50/95 px-2.5 py-1 text-[10px] font-extrabold text-forest-950">
          {dict.courses[course.category]}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge tone="green">{dict.courses[course.level]}</Badge>
          {course.featured ? <Badge tone="gold">{dict.courses.featured}</Badge> : null}
          {!course.published ? <Badge tone="neutral">{dict.common.draft}</Badge> : null}
        </div>

        <h3 className="mt-3 text-lg font-black leading-snug text-forest-950">
          <Link href={`/courses/view/?id=${course.id}`} className="transition hover:text-moss-700">
            {title}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-2 text-xs leading-6 text-ink-500">{summary}</p>

        <dl className="mt-4 grid grid-cols-2 gap-2 border-t border-cream-200 pt-3 text-[11px] font-semibold text-ink-500">
          <div className="flex items-center gap-1.5">
            <Clock size={13} className="text-moss-700" />
            <span>{course.durationHours} {dict.common.hours}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Layers size={13} className="text-moss-700" />
            <span>{sessions.length} {dict.courses.sessionsCount}</span>
          </div>
          <div className="col-span-2 flex items-center gap-1.5">
            <GraduationCap size={13} className="text-moss-700" />
            <span className="truncate">
              {instructor ? (locale === 'ar' ? instructor.nameAr : instructor.nameEn) : '—'}
            </span>
          </div>
        </dl>

        <div className="mt-4 flex items-center justify-between border-t border-cream-200 pt-3">
          <span className="text-sm font-black text-forest-900">{formatCurrency(course.price, locale)}</span>
          <Link
            href={`/courses/view/?id=${course.id}`}
            className="inline-flex items-center gap-1 text-xs font-extrabold text-moss-700 transition hover:gap-2"
          >
            {dict.courses.openCourse}
            <ArrowUpRight size={14} className="rtl:-scale-x-100" />
          </Link>
        </div>
      </div>
    </article>
  );
}

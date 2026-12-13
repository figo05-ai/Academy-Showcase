'use client';

import { useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Plus, Search, SlidersHorizontal } from 'lucide-react';
import { useDemo } from '@/context/DemoStore';
import { PageHeader } from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Field';
import { EmptyState } from '@/components/ui/EmptyState';
import { CourseCard } from '@/components/features/CourseCard';
import { CourseFormModal } from '@/components/features/CourseFormModal';
import { visibleCourses } from '@/lib/domain';
import type { Course } from '@/types/domain';

export function CoursesCatalog({ initialQuery = '' }: { initialQuery?: string }) {
  const router = useRouter();
  const { state, dict, role, currentUser } = useDemo();
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState<'all' | Course['category']>('all');
  const [level, setLevel] = useState<'all' | Course['level']>('all');
  const [creating, setCreating] = useState(false);

  const courses = visibleCourses(state, currentUser);
  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return courses.filter((course) => {
      const matchesTerm =
        !term ||
        course.titleAr.toLowerCase().includes(term) ||
        course.titleEn.toLowerCase().includes(term) ||
        course.summaryAr.toLowerCase().includes(term) ||
        course.summaryEn.toLowerCase().includes(term) ||
        course.code.toLowerCase().includes(term);
      const matchesCategory = category === 'all' || course.category === category;
      const matchesLevel = level === 'all' || course.level === level;
      return matchesTerm && matchesCategory && matchesLevel;
    });
  }, [courses, query, category, level]);

  const clear = () => {
    setQuery('');
    setCategory('all');
    setLevel('all');
    router.replace('/courses');
  };

  return (
    <div className="animate-rise">
      <PageHeader
        eyebrow={dict.courses.eyebrow}
        title={dict.courses.title}
        description={dict.courses.subtitle}
        actions={
          role !== 'student' ? (
            <Button onClick={() => setCreating(true)}>
              <Plus size={16} /> {dict.courses.newCourse}
            </Button>
          ) : null
        }
      />

      <div className="mb-6 rounded-2xl border border-cream-200 bg-cream-50 p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search size={16} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-ink-500" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={dict.courses.searchPlaceholder}
              aria-label={dict.common.search}
              className="ps-10"
              data-testid="course-search"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-ink-500">
              <SlidersHorizontal size={13} /> {dict.courses.categories}
            </span>
            {(['all', 'design', 'technical', 'software', 'workshop'] as const).map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setCategory(value)}
                aria-pressed={category === value}
                className={`rounded-full border px-3 py-1.5 text-[11px] font-extrabold transition ${
                  category === value
                    ? 'border-forest-900 bg-forest-900 text-cream-50'
                    : 'border-cream-300 bg-cream-50 text-ink-700 hover:border-moss-600'
                }`}
              >
                {value === 'all' ? dict.common.all : dict.courses[value]}
              </button>
            ))}
            <Select
              value={level}
              onChange={(event) => setLevel(event.target.value as 'all' | Course['level'])}
              aria-label={dict.courses.level}
              className="h-9 w-auto py-0 text-[11px] font-bold"
            >
              <option value="all">{dict.courses.level}: {dict.common.all}</option>
              <option value="foundation">{dict.courses.foundation}</option>
              <option value="intermediate">{dict.courses.intermediate}</option>
              <option value="advanced">{dict.courses.advanced}</option>
            </Select>
          </div>
        </div>
        <p className="mt-3 text-[11px] font-semibold text-ink-500" data-testid="course-count">
          <span dir="ltr">{filtered.length} / {courses.length}</span>
        </p>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title={dict.courses.noResults}
          body={dict.courses.noResultsBody}
          action={<Button variant="secondary" onClick={clear}>{dict.courses.clearFilters}</Button>}
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4" data-testid="course-grid">
          {filtered.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      )}

      {creating ? <CourseFormModal open onClose={() => setCreating(false)} /> : null}
    </div>
  );
}

export function CoursesCatalogRoute() {
  const params = useSearchParams();
  const query = params.get('q') ?? '';
  return <CoursesCatalog key={query} initialQuery={query} />;
}

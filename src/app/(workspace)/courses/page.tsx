import { Suspense } from 'react';
import { CoursesCatalog } from '@/components/features/CoursesCatalog';

export default function CoursesPage() {
  return (
    <Suspense fallback={<div className="h-64 animate-soft-pulse rounded-2xl bg-cream-200" aria-hidden="true" />}>
      <CoursesCatalog />
    </Suspense>
  );
}

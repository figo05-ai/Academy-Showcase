import { Suspense } from 'react';
import { CoursesCatalogRoute } from '@/components/features/CoursesCatalog';

export default function CoursesPage() {
  return (
    <Suspense fallback={<div className="h-64 animate-soft-pulse rounded-2xl bg-cream-200" aria-hidden="true" />}>
      <CoursesCatalogRoute />
    </Suspense>
  );
}

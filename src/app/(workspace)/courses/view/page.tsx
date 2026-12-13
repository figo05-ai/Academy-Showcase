import { Suspense } from 'react';
import { CourseDetail } from '@/components/features/CourseDetail';

export default function CourseViewPage() {
  return (
    <Suspense fallback={<div className="h-64 animate-soft-pulse rounded-2xl bg-cream-200" aria-hidden="true" />}>
      <CourseDetail />
    </Suspense>
  );
}

import React from 'react';
import { cn } from '@/lib/cn';

export function Card({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <section className={cn('rounded-2xl border border-cream-200 bg-cream-50 shadow-[0_1px_0_rgba(16,43,33,0.03)]', className)}>
      {children}
    </section>
  );
}

export function CardHeader({
  title,
  subtitle,
  action,
  className,
}: {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('flex flex-wrap items-start justify-between gap-3 border-b border-cream-200 px-5 py-4', className)}>
      <div>
        <h2 className="text-base font-extrabold text-forest-900">{title}</h2>
        {subtitle ? <p className="mt-1 text-xs leading-6 text-ink-500">{subtitle}</p> : null}
      </div>
      {action}
    </div>
  );
}

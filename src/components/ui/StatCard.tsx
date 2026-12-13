import React from 'react';
import { cn } from '@/lib/cn';

export function StatCard({
  label,
  value,
  hint,
  icon,
  accent = 'green',
}: {
  label: string;
  value: React.ReactNode;
  hint?: React.ReactNode;
  icon: React.ReactNode;
  accent?: 'green' | 'gold' | 'blue' | 'rose';
}) {
  const accents = {
    green: 'bg-moss-100 text-moss-700',
    gold: 'bg-gold-100 text-gold-600',
    blue: 'bg-blue-50 text-blue-700',
    rose: 'bg-rose-50 text-rose-700',
  };
  return (
    <div className="rounded-2xl border border-cream-200 bg-cream-50 p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-bold text-ink-500">{label}</p>
        <span className={cn('grid h-9 w-9 place-items-center rounded-xl', accents[accent])}>{icon}</span>
      </div>
      <div className="mt-4 text-3xl font-black tracking-tight text-forest-950">{value}</div>
      {hint ? <div className="mt-2 text-[11px] font-medium text-ink-500">{hint}</div> : null}
    </div>
  );
}

import React from 'react';
import { cn } from '@/lib/cn';

export type BadgeTone = 'green' | 'gold' | 'blue' | 'rose' | 'neutral' | 'ink';

const tones: Record<BadgeTone, string> = {
  green: 'border-moss-100 bg-moss-100/70 text-moss-700',
  gold: 'border-gold-100 bg-gold-100/80 text-gold-600',
  blue: 'border-blue-200 bg-blue-50 text-blue-700',
  rose: 'border-rose-200 bg-rose-50 text-rose-700',
  neutral: 'border-cream-300 bg-cream-100 text-ink-700',
  ink: 'border-forest-700 bg-forest-900 text-cream-50',
};

export function Badge({
  children,
  tone = 'neutral',
  className,
}: {
  children: React.ReactNode;
  tone?: BadgeTone;
  className?: string;
}) {
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold leading-none', tones[tone], className)}>
      {children}
    </span>
  );
}

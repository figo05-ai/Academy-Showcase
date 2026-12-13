import React, { useId } from 'react';
import { cn } from '@/lib/cn';

const base =
  'w-full rounded-xl border border-cream-300 bg-white px-3.5 py-2.5 text-sm text-forest-950 outline-none transition placeholder:text-ink-500/60 focus:border-moss-600 focus:ring-2 focus:ring-moss-100';

export function Field({
  label,
  hint,
  error,
  children,
  className,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={cn('block space-y-1.5', className)}>
      <span className="block text-xs font-extrabold text-ink-700">{label}</span>
      {children}
      {hint && !error ? <span className="block text-[11px] text-ink-500">{hint}</span> : null}
      {error ? <span role="alert" className="block text-[11px] font-semibold text-rose-700">{error}</span> : null}
    </label>
  );
}

export function Input({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(base, className)} {...props} />;
}

export function Select({ className, children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className={cn(base, 'cursor-pointer', className)} {...props}>{children}</select>;
}

export function Textarea({ className, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn(base, 'min-h-24 resize-y', className)} {...props} />;
}

export function useFieldId(prefix: string) {
  const id = useId();
  return `${prefix}-${id}`;
}

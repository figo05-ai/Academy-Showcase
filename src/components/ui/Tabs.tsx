import React from 'react';
import { cn } from '@/lib/cn';

export function Tabs<T extends string>({
  items,
  value,
  onChange,
  label,
}: {
  items: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  label: string;
}) {
  return (
    <div role="tablist" aria-label={label} className="flex gap-1 overflow-x-auto rounded-xl border border-cream-200 bg-cream-50 p-1">
      {items.map((item) => (
        <button
          key={item.value}
          role="tab"
          type="button"
          aria-selected={value === item.value}
          onClick={() => onChange(item.value)}
          className={cn(
            'shrink-0 rounded-lg px-3 py-2 text-xs font-extrabold transition',
            value === item.value ? 'bg-forest-900 text-cream-50' : 'text-ink-500 hover:bg-cream-200 hover:text-forest-900',
          )}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}

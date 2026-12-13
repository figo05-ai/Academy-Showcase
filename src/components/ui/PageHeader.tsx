import React from 'react';

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <header className="mb-7 flex flex-col gap-5 border-b border-cream-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-3xl">
        {eyebrow ? <p className="mb-2 text-[11px] font-extrabold uppercase tracking-[0.22em] text-gold-600">{eyebrow}</p> : null}
        <h1 className="text-balance text-3xl font-black leading-tight tracking-tight text-forest-950 sm:text-[2.1rem]">{title}</h1>
        {description ? <p className="mt-2 max-w-2xl text-sm leading-7 text-ink-500">{description}</p> : null}
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  );
}

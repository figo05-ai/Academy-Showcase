'use client';

import Link from 'next/link';
import { ArrowLeft, Globe2, ShieldCheck } from 'lucide-react';
import { useDemo } from '@/context/DemoStore';

export function PublicShell({ children }: { children: React.ReactNode }) {
  const { dict, locale, setLocale } = useDemo();

  return (
    <div className="min-h-screen">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-forest-900 focus:px-4 focus:py-2 focus:text-cream-50"
      >
        {dict.common.skipToContent}
      </a>
      <header className="border-b border-cream-200 bg-cream-50/90 backdrop-blur">
        <div className="mx-auto flex min-h-16 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-forest-900 text-sm font-black text-cream-50">م</span>
            <span>
              <span className="block text-sm font-black text-forest-950">{dict.brand.name}</span>
              <span className="block text-[10px] text-ink-500">{dict.brand.academy}</span>
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-1.5 rounded-full border border-moss-100 bg-moss-100/60 px-2.5 py-1 text-[10px] font-bold text-moss-700 sm:inline-flex">
              <ShieldCheck size={12} />
              {dict.verify.eyebrow}
            </span>
            <button
              type="button"
              onClick={() => setLocale(locale === 'ar' ? 'en' : 'ar')}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-cream-300 bg-cream-50 px-2.5 text-[11px] font-extrabold text-forest-900"
              aria-label={dict.common.language}
              data-testid="locale-toggle"
            >
              <Globe2 size={14} />
              {locale === 'ar' ? 'EN' : 'ع'}
            </button>
            <Link href="/" className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-forest-900 px-3 text-[11px] font-bold text-cream-50">
              <ArrowLeft size={13} className="rtl:rotate-180" />
              {dict.verify.backHome}
            </Link>
          </div>
        </div>
      </header>
      <main id="main" className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
        {children}
      </main>
      <footer className="border-t border-cream-200 px-4 py-5 text-center text-[10px] font-medium text-ink-500">
        {dict.brand.academy} · {dict.brand.demo} · {dict.brand.demoNote}
      </footer>
    </div>
  );
}

'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useDemo } from '@/context/DemoStore';
import { Sidebar } from './Sidebar';
import { Header } from './Header';

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { dict } = useDemo();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);

  useEffect(() => {
    if (!sidebarOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSidebarOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [sidebarOpen]);

  return (
    <div className="min-h-screen">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-forest-900 focus:px-4 focus:py-2 focus:text-cream-50"
      >
        {dict.common.skipToContent}
      </a>
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} triggerRef={menuButtonRef} />
      <div className="app-main flex min-h-screen flex-col">
        <Header onMenu={() => setSidebarOpen(true)} menuOpen={sidebarOpen} menuButtonRef={menuButtonRef} />
        <main id="main" className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
        <footer className="border-t border-cream-200 px-4 py-5 text-center text-[10px] font-medium text-ink-500 sm:px-6 lg:px-8">
          {dict.brand.academy} · {dict.brand.demo} · {dict.brand.demoNote}
        </footer>
      </div>
    </div>
  );
}

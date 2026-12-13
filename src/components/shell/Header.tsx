'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Bell, ChevronDown, Globe2, Menu, Search } from 'lucide-react';
import { useDemo } from '@/context/DemoStore';
import { cn } from '@/lib/cn';

export function Header({
  onMenu,
  menuOpen,
  menuButtonRef,
}: {
  onMenu: () => void;
  menuOpen?: boolean;
  menuButtonRef?: React.Ref<HTMLButtonElement>;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { dict, locale, setLocale, role, currentUser, state, markAllNotificationsRead, markNotificationRead } = useDemo();
  const [query, setQuery] = useState('');
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const notificationRef = useRef<HTMLDivElement>(null);
  const notifications = state.notifications.filter((item) => item.userId === currentUser.id);
  const unread = notifications.filter((item) => !item.read).length;

  useEffect(() => {
    if (!notificationsOpen) return;
    const onPointerDown = (event: MouseEvent) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setNotificationsOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setNotificationsOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [notificationsOpen]);

  const section = pathname.startsWith('/admin')
    ? dict.nav.admin
    : pathname.startsWith('/courses')
      ? dict.nav.courses
      : pathname.startsWith('/rounds')
        ? dict.nav.rounds
        : pathname.startsWith('/progress')
          ? dict.nav.progress
          : pathname.startsWith('/certificates')
            ? dict.nav.certificates
            : pathname.startsWith('/verify')
              ? dict.nav.verify
              : dict.nav.dashboard;

  return (
    <header className="sticky top-0 z-30 border-b border-cream-200 bg-cream-100/90 backdrop-blur-md">
      <div className="flex min-h-16 flex-wrap items-center gap-3 px-4 py-2 sm:px-6 lg:px-8">
        <button
          ref={menuButtonRef}
          type="button"
          onClick={onMenu}
          className="rounded-xl border border-cream-300 bg-cream-50 p-2 text-forest-900 lg:hidden"
          aria-label={dict.common.menu}
          aria-expanded={menuOpen}
          aria-controls="app-sidebar"
          aria-haspopup="dialog"
          data-testid="mobile-menu"
        >
          <Menu size={18} />
        </button>

        <div className="hidden min-w-0 items-center gap-2 text-xs font-semibold text-ink-500 sm:flex">
          <Link href="/" className="text-forest-900 hover:text-moss-700">{dict.brand.name}</Link>
          <ChevronDown size={12} className="-rotate-90 rtl:rotate-90" />
          <span className="truncate">{section}</span>
        </div>

        <div className="ms-auto flex items-center gap-2">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              const next = query.trim();
              router.push(next ? `/courses?q=${encodeURIComponent(next)}` : '/courses');
            }}
            className="relative hidden md:block"
            role="search"
          >
            <Search size={15} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-ink-500" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={dict.common.searchShort}
              aria-label={dict.common.search}
              className="h-9 w-52 rounded-xl border border-cream-300 bg-cream-50 ps-9 pe-3 text-xs text-forest-950 outline-none transition focus:w-64 focus:border-moss-600 focus:ring-2 focus:ring-moss-100"
            />
          </form>

          <button
            type="button"
            onClick={() => setLocale(locale === 'ar' ? 'en' : 'ar')}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-cream-300 bg-cream-50 px-2.5 text-[11px] font-extrabold text-forest-900 transition hover:border-moss-600"
            aria-label={dict.common.language}
            data-testid="locale-toggle"
          >
            <Globe2 size={14} />
            {locale === 'ar' ? 'EN' : 'ع'}
          </button>

          <span className="hidden rounded-full border border-cream-300 bg-cream-50 px-2.5 py-1 text-[10px] font-extrabold text-ink-500 sm:inline-flex">
            {role === 'student' ? dict.roles.student : role === 'courseAdmin' ? dict.roles.courseAdmin : dict.roles.supervisor}
          </span>

          <div className="relative" ref={notificationRef}>
            <button
              type="button"
              onClick={() => setNotificationsOpen((open) => !open)}
              className="relative grid h-9 w-9 place-items-center rounded-xl border border-cream-300 bg-cream-50 text-forest-900 transition hover:border-moss-600"
              aria-label={dict.common.notifications}
              aria-expanded={notificationsOpen}
              aria-haspopup="dialog"
              data-testid="notifications-button"
            >
              <Bell size={16} />
              {unread > 0 ? (
                <span className="absolute -end-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-gold-500 px-1 text-[9px] font-black text-forest-950">
                  {unread}
                </span>
              ) : null}
            </button>

            {notificationsOpen ? (
              <div
                role="dialog"
                aria-label={dict.common.notificationsTitle}
                className="absolute end-0 top-11 z-50 w-[min(22rem,calc(100vw-2rem))] rounded-2xl border border-cream-200 bg-cream-50 p-3 shadow-2xl"
              >
                <div className="flex items-center justify-between border-b border-cream-200 pb-2">
                  <span className="text-xs font-extrabold text-forest-900">{dict.common.notificationsTitle}</span>
                  {unread > 0 ? (
                    <button type="button" onClick={markAllNotificationsRead} className="text-[10px] font-bold text-moss-700 hover:underline">
                      {dict.common.markAllRead}
                    </button>
                  ) : null}
                </div>
                <div className="mt-2 max-h-72 space-y-1 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <p className="p-3 text-xs text-ink-500">{dict.common.noNotifications}</p>
                  ) : notifications.map((item) => (
                    <Link
                      key={item.id}
                      href={item.href}
                      onClick={() => {
                        markNotificationRead(item.id);
                        setNotificationsOpen(false);
                      }}
                      className={cn(
                        'block rounded-xl border p-2.5 transition',
                        item.read ? 'border-transparent text-ink-500' : 'border-cream-200 bg-cream-100/60 text-forest-900',
                      )}
                    >
                      <p className="text-[11px] font-extrabold">{locale === 'ar' ? item.titleAr : item.titleEn}</p>
                      <p className="mt-0.5 line-clamp-2 text-[10px] leading-5 text-ink-500">{locale === 'ar' ? item.bodyAr : item.bodyEn}</p>
                    </Link>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          <span className="grid h-9 w-9 place-items-center rounded-full bg-forest-900 text-[10px] font-black text-cream-50">
            {currentUser.initials}
          </span>
        </div>
      </div>
    </header>
  );
}

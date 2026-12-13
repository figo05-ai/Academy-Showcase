'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useSyncExternalStore } from 'react';
import {
  Award,
  BookOpen,
  CalendarDays,
  FolderKanban,
  Globe2,
  LayoutDashboard,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { useDemo } from '@/context/DemoStore';
import { cn } from '@/lib/cn';
import type { Role } from '@/types/domain';

const DESKTOP_QUERY = '(min-width: 1024px)';

const subscribeDesktop = (callback: () => void) => {
  const query = window.matchMedia(DESKTOP_QUERY);
  query.addEventListener('change', callback);
  return () => query.removeEventListener('change', callback);
};

const getDesktopSnapshot = () => window.matchMedia(DESKTOP_QUERY).matches;
const getDesktopServerSnapshot = () => false;

const useIsDesktop = () => useSyncExternalStore(subscribeDesktop, getDesktopSnapshot, getDesktopServerSnapshot);

const items = [
  { href: '/', key: 'dashboard', icon: LayoutDashboard, student: true, admin: true },
  { href: '/courses', key: 'courses', icon: BookOpen, student: true, admin: true },
  { href: '/rounds', key: 'rounds', icon: CalendarDays, student: true, admin: true },
  { href: '/progress', key: 'progress', icon: FolderKanban, student: true, admin: false },
  { href: '/certificates', key: 'certificates', icon: Award, student: true, admin: true },
  { href: '/admin', key: 'admin', icon: ShieldCheck, student: false, admin: true },
  { href: '/verify', key: 'verify', icon: Globe2, student: true, admin: true },
] as const;

export function Sidebar({
  open,
  onClose,
  triggerRef,
}: {
  open: boolean;
  onClose: () => void;
  triggerRef?: React.RefObject<HTMLButtonElement | null>;
}) {
  const pathname = usePathname();
  const { dict, role, currentUser, setRole, resetDemo, notify, locale } = useDemo();
  const isAdmin = role !== 'student';
  const isDesktop = useIsDesktop();
  const isDrawer = !isDesktop;
  const drawerOpen = isDrawer && open;
  const asideRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const previouslyFocused = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isDrawer) return;
    if (open) {
      previouslyFocused.current = document.activeElement as HTMLElement | null;
      closeRef.current?.focus();
      return;
    }
    const target = triggerRef?.current ?? previouslyFocused.current;
    target?.focus();
    previouslyFocused.current = null;
  }, [open, isDrawer, triggerRef]);

  useEffect(() => {
    if (!drawerOpen) return;
    const node = asideRef.current;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Tab' || !node) return;
      const focusable = Array.from(
        node.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), select:not([disabled])'),
      ).filter((element) => element.offsetParent !== null);
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = overflow;
    };
  }, [drawerOpen]);

  return (
    <>
      {open ? (
        <button
          type="button"
          aria-label={dict.common.close}
          className="fixed inset-0 z-30 bg-forest-950/55 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      ) : null}
      <aside
        id="app-sidebar"
        ref={asideRef}
        role={isDrawer ? 'dialog' : undefined}
        aria-modal={isDrawer ? true : undefined}
        aria-label={isDrawer ? dict.nav.workspace : dict.brand.academy}
        inert={isDrawer && !open ? true : undefined}
        className={cn(
          'app-sidebar flex flex-col bg-forest-950 text-cream-50 shadow-2xl transition-transform duration-200 lg:translate-x-0 lg:rtl:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full rtl:translate-x-full',
        )}
      >
        <div className="flex items-start justify-between border-b border-white/10 px-5 py-5">
          <Link href="/" className="group flex items-center gap-3" onClick={onClose}>
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-gold-500 text-lg font-black text-forest-950 shadow-lg shadow-black/20">
              م
            </span>
            <span>
              <span className="block text-lg font-black tracking-tight">{dict.brand.name}</span>
              <span className="block text-[10px] font-semibold uppercase tracking-[0.22em] text-cream-300/70">
                {dict.brand.academy}
              </span>
            </span>
          </Link>
          <button ref={closeRef} type="button" onClick={onClose} className="rounded-lg p-1.5 text-cream-300 hover:bg-white/10 lg:hidden" aria-label={dict.common.close}>
            <X size={18} />
          </button>
        </div>

        <div className="sidebar-scroll min-h-0 flex-1 overflow-y-auto px-3 py-5">
          <p className="px-2 text-[10px] font-extrabold uppercase tracking-[0.22em] text-cream-300/45">{dict.nav.workspace}</p>
          <nav className="mt-2 space-y-1" aria-label={dict.nav.workspace}>
            {items
              .filter((item) => (isAdmin ? item.admin : item.student))
              .map((item) => {
                const Icon = item.icon;
                const active = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onClose}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold transition',
                      active ? 'bg-cream-50 text-forest-950 shadow-sm' : 'text-cream-200/75 hover:bg-white/10 hover:text-cream-50',
                    )}
                  >
                    <Icon size={17} className={active ? 'text-moss-700' : 'text-cream-300/55 group-hover:text-cream-50'} />
                    <span>{dict.nav[item.key]}</span>
                  </Link>
                );
              })}
          </nav>

          <div className="mt-7 rounded-2xl border border-white/10 bg-white/[0.045] p-4">
            <div className="flex items-center gap-2 text-[11px] font-extrabold text-gold-500">
              <Sparkles size={14} />
              {dict.brand.demo}
            </div>
            <p className="mt-2 text-[11px] leading-6 text-cream-200/65">{dict.brand.demoNote}</p>
          </div>
        </div>

        <div className="border-t border-white/10 p-3">
          <div className="rounded-2xl bg-white/[0.045] p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-cream-300/50">{dict.common.role}</span>
              <span className="text-[10px] font-bold text-gold-500">{dict.common.demoOnly}</span>
            </div>
            <label className="mt-2 block">
              <span className="sr-only">{dict.common.switchRole}</span>
              <select
                data-testid="role-switcher"
                value={role}
                onChange={(event) => {
                  setRole(event.target.value as Role);
                  onClose();
                }}
                className="w-full rounded-xl border border-white/15 bg-forest-900 px-3 py-2 text-xs font-bold text-cream-50 outline-none focus:ring-2 focus:ring-gold-500"
              >
                <option value="student">{dict.roles.student}</option>
                <option value="courseAdmin">{dict.roles.courseAdmin}</option>
                <option value="supervisor">{dict.roles.supervisor}</option>
              </select>
            </label>
            <div className="mt-3 flex items-center gap-2 border-t border-white/10 pt-3">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-gold-500 text-[10px] font-black text-forest-950">{currentUser.initials}</span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-bold text-cream-50">{locale === 'ar' ? currentUser.nameAr : currentUser.nameEn}</p>
                <p className="truncate text-[10px] text-cream-300/55">{currentUser.email}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                if (window.confirm(dict.common.resetConfirm)) {
                  resetDemo();
                  onClose();
                  notify(dict.common.demoReset);
                }
              }}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 px-3 py-2 text-[11px] font-bold text-cream-300/70 transition hover:border-rose-300/30 hover:bg-rose-950/30 hover:text-rose-200"
            >
              <RotateCcw size={13} />
              {dict.common.reset}
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}


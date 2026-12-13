'use client';

import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { useDemo } from '@/context/DemoStore';

export default function NotFound() {
  const { dict } = useDemo();
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center py-16 text-center">
      <p className="text-6xl font-black text-gold-500">404</p>
      <h1 className="mt-3 text-xl font-black text-forest-950">{dict.notFound.title}</h1>
      <p className="mt-2 text-sm leading-7 text-ink-500">{dict.notFound.body}</p>
      <Link href="/" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-forest-900 px-4 py-2.5 text-sm font-bold text-cream-50">
        <ArrowLeft size={15} className="rtl:rotate-180" /> {dict.notFound.back}
      </Link>
    </div>
  );
}

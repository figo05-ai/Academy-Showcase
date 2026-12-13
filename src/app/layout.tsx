import type { Metadata } from 'next';
import '@fontsource-variable/cairo';
import '@fontsource-variable/manrope';
import './globals.css';
import { DemoProvider } from '@/context/DemoStore';

export const metadata: Metadata = {
  title: 'MADAR Academy — Interactive LMS Showcase',
  description:
    'Independent, Arabic-first LMS frontend showcase with synthetic courses, cohorts, projects, and certificates.',
  icons: [{ url: '/favicon.svg', type: 'image/svg+xml' }],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ar" dir="rtl">
      <body>
        <DemoProvider>{children}</DemoProvider>
      </body>
    </html>
  );
}

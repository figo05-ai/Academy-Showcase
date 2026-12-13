'use client';

import { useMemo } from 'react';
import { BadgeCheck, Download, Printer, ShieldCheck } from 'lucide-react';
import { useDemo } from '@/context/DemoStore';
import { Button } from '@/components/ui/Button';
import { formatDate } from '@/lib/format';
import { courseById, roundById, userById } from '@/lib/domain';

/** Deterministic decorative matrix. This is a visual simulation, not a scannable QR code. */
function matrixFor(code: string, size = 25): boolean[][] {
  let seed = 2166136261;
  for (let i = 0; i < code.length; i += 1) {
    seed ^= code.charCodeAt(i);
    seed = Math.imul(seed, 16777619);
  }
  const random = () => {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    return (seed >>> 0) / 4294967296;
  };
  const grid = Array.from({ length: size }, () => Array<boolean>(size).fill(false));
  const finder = (row: number, col: number) => {
    for (let r = 0; r < 7; r += 1) {
      for (let c = 0; c < 7; c += 1) {
        const edge = r === 0 || r === 6 || c === 0 || c === 6;
        const core = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        if (row + r < size && col + c < size) grid[row + r][col + c] = edge || core;
      }
    }
  };
  finder(0, 0);
  finder(0, size - 7);
  finder(size - 7, 0);
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      const inFinder =
        (r < 8 && c < 8) || (r < 8 && c > size - 9) || (r > size - 9 && c < 8);
      if (!inFinder) grid[r][c] = random() > 0.52;
    }
  }
  return grid;
}

export function QrGlyph({ code, size = 25, className }: { code: string; size?: number; className?: string }) {
  const grid = useMemo(() => matrixFor(code, size), [code, size]);
  return (
    <svg viewBox={`0 0 ${size} ${size}`} className={className} role="img" aria-label={`Simulated QR for ${code}`}>
      <rect width={size} height={size} fill="#fffdf7" />
      {grid.map((row, r) =>
        row.map((filled, c) =>
          filled ? <rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill="#102b21" /> : null,
        ),
      )}
    </svg>
  );
}

export function CertificateDocument({ certificateId }: { certificateId: string }) {
  const { state, dict, locale } = useDemo();
  const certificate = state.certificates.find((item) => item.id === certificateId);
  const course = certificate ? courseById(state, certificate.courseId) : undefined;
  const round = certificate ? roundById(state, certificate.roundId) : undefined;
  const student = certificate ? userById(state, certificate.userId) : undefined;

  if (!certificate || !course || !student) {
    return <p className="text-sm text-ink-500">{dict.common.empty}</p>;
  }

  const studentName = locale === 'ar' ? student.nameAr : student.nameEn;
  const courseTitle = locale === 'ar' ? course.titleAr : course.titleEn;
  const roundTitle = round ? (locale === 'ar' ? round.titleAr : round.titleEn) : '—';

  const download = () => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="820" viewBox="0 0 1200 820">
  <rect width="1200" height="820" fill="#fffdf7"/>
  <rect x="24" y="24" width="1152" height="772" fill="none" stroke="#b08a4f" stroke-width="3"/>
  <rect x="40" y="40" width="1120" height="740" fill="none" stroke="#102b21" stroke-width="1.5"/>
  <text x="600" y="120" text-anchor="middle" font-family="Cairo, sans-serif" font-size="20" fill="#9b7740" letter-spacing="6">MADAR ACADEMY</text>
  <text x="600" y="230" text-anchor="middle" font-family="Cairo, sans-serif" font-size="46" font-weight="700" fill="#102b21">${escapeXml(dict.certificates.certificateFor)}</text>
  <text x="600" y="300" text-anchor="middle" font-family="Cairo, sans-serif" font-size="22" fill="#66776e">${escapeXml(dict.certificates.holder)}</text>
  <text x="600" y="380" text-anchor="middle" font-family="Cairo, sans-serif" font-size="48" font-weight="700" fill="#1f4c39">${escapeXml(studentName)}</text>
  <text x="600" y="460" text-anchor="middle" font-family="Cairo, sans-serif" font-size="20" fill="#66776e">${escapeXml(dict.certificates.course)}</text>
  <text x="600" y="510" text-anchor="middle" font-family="Cairo, sans-serif" font-size="32" font-weight="600" fill="#102b21">${escapeXml(courseTitle)}</text>
  <text x="600" y="560" text-anchor="middle" font-family="Cairo, sans-serif" font-size="18" fill="#66776e">${escapeXml(roundTitle)} · ${escapeXml(formatDate(certificate.issuedAt, locale))}</text>
  <text x="600" y="660" text-anchor="middle" font-family="monospace" font-size="20" fill="#1f4c39">${escapeXml(certificate.code)}</text>
  <text x="600" y="700" text-anchor="middle" font-family="Cairo, sans-serif" font-size="14" fill="#9b7740">${escapeXml(dict.certificates.simulated)} — ${escapeXml(dict.certificates.simulatedBody)}</text>
  <rect x="960" y="600" width="140" height="140" fill="none" stroke="#102b21" stroke-width="2"/>
  <text x="1030" y="675" text-anchor="middle" font-family="monospace" font-size="12" fill="#102b21">SIMULATED QR</text>
</svg>`;
    const blob = new Blob([svg], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${certificate.code}.svg`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="certificate-paper relative mx-auto w-full max-w-4xl overflow-hidden rounded-sm border border-gold-500/40 p-6 sm:p-10">
        <div className="pointer-events-none absolute inset-3 border border-forest-900/20" aria-hidden="true" />
        <div className="relative flex flex-col items-center text-center">
          <span className="text-[11px] font-black uppercase tracking-[0.42em] text-gold-600">
            {dict.brand.academy}
          </span>
          <h2 className="mt-5 text-2xl font-black text-forest-950 sm:text-4xl">
            {dict.certificates.certificateFor}
          </h2>
          <p className="mt-2 text-[11px] font-bold uppercase tracking-[0.22em] text-ink-500">
            {dict.certificates.holder}
          </p>
          <p className="mt-2 text-3xl font-black text-moss-700 sm:text-4xl">{studentName}</p>
          <div className="certificate-rule my-5 h-px w-24" aria-hidden="true" />
          <p className="text-xs font-bold text-ink-500">{dict.certificates.course}</p>
          <p className="mt-1 text-xl font-black text-forest-900 sm:text-2xl">{courseTitle}</p>
          <p className="mt-2 text-[11px] font-semibold text-ink-500">
            {roundTitle} · {formatDate(certificate.issuedAt, locale)}
          </p>

          <div className="mt-8 flex w-full flex-col items-center justify-between gap-6 border-t border-gold-500/30 pt-5 sm:flex-row">
            <div className="text-start">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-ink-500">
                {dict.certificates.code}
              </p>
              <p className="mt-1 font-mono text-sm font-bold text-forest-900">{certificate.code}</p>
              <p className="mt-2 inline-flex items-center gap-1 text-[10px] font-bold text-moss-700">
                <BadgeCheck size={13} /> {dict.certificates.simulated}
              </p>
            </div>
            <div className="grid place-items-center rounded-xl border border-forest-900/15 bg-white p-2">
              <QrGlyph code={certificate.code} className="h-24 w-24" />
              <span className="mt-1 text-[8px] font-black uppercase tracking-[0.16em] text-ink-500">
                Simulated
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <Button onClick={download}>
          <Download size={15} /> {dict.certificates.download}
        </Button>
        <Button variant="secondary" onClick={() => window.print()}>
          <Printer size={15} /> {dict.common.print}
        </Button>
      </div>
      <p className="mx-auto max-w-xl text-center text-[10px] leading-5 text-ink-500">
        <ShieldCheck size={12} className="me-1 inline text-moss-700" />
        {dict.certificates.simulatedBody} {dict.certificates.downloadNote}
      </p>
    </div>
  );
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

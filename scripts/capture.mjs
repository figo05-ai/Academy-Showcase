import { spawn } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from '@playwright/test';

const PORT = 3098;
const BASE = `http://127.0.0.1:${PORT}`;
const OUT_DIR = path.resolve('docs/screenshots');

async function waitForServer() {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    try {
      const response = await fetch(BASE, { redirect: 'follow' });
      if (response.ok) return;
    } catch {
      // server not ready yet
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error('Static server did not start');
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true });
  const server = spawn(process.execPath, ['node_modules/serve/build/main.js', 'out', '-l', String(PORT)], {
    stdio: 'ignore',
    detached: false,
  });

  try {
    await waitForServer();
    const browser = await chromium.launch();

    const desktop = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      deviceScaleFactor: 1,
    });
    const page = await desktop.newPage();

    const shot = async (name, url, options = {}) => {
      await page.goto(`${BASE}${url}`, { waitUntil: 'networkidle' });
      await page.screenshot({ path: path.join(OUT_DIR, name), fullPage: true, ...options });
      console.log(`captured ${name}`);
    };

    await shot('01-student-dashboard.png', '/');
    await shot('02-course-catalog.png', '/courses');
    await shot('03-course-detail.png', '/courses/view/?id=c1');
    await shot('04-cohorts.png', '/rounds');
    await shot('17-student-cohort-detail.png', '/rounds/view/?id=r1');
    await shot('05-student-progress.png', '/progress');
    await shot('06-certificates.png', '/certificates');
    await shot('07-public-verification.png', '/verify?code=MADAR-CERT-2026-014');

    await page.goto(`${BASE}/`);
    await page.getByTestId('role-switcher').selectOption('supervisor');
    await shot('08-supervisor-dashboard.png', '/');
    await shot('09-admin-operations.png', '/admin');
    await shot('10-admin-progress-review.png', '/progress');
    await shot('16-cohort-detail.png', '/rounds/view/?id=r1');

    await page.getByTestId('locale-toggle').click();
    await shot('11-dashboard-english-ltr.png', '/');

    const mobile = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 1,
      isMobile: true,
      hasTouch: true,
    });
    const mobilePage = await mobile.newPage();
    const mobileShot = async (name, url) => {
      await mobilePage.goto(`${BASE}${url}`, { waitUntil: 'networkidle' });
      await mobilePage.screenshot({ path: path.join(OUT_DIR, name), fullPage: true });
      console.log(`captured ${name}`);
    };

    await mobileShot('12-mobile-dashboard.png', '/');
    await mobileShot('13-mobile-courses.png', '/courses');
    await mobileShot('14-mobile-cohorts.png', '/rounds');

    await mobilePage.goto(`${BASE}/`);
    await mobilePage.getByTestId('mobile-menu').dispatchEvent('click');
    await mobilePage.getByTestId('role-switcher').selectOption('supervisor');
    await mobileShot('15-mobile-admin.png', '/admin');

    await mobile.close();
    await desktop.close();
    await browser.close();
  } finally {
    server.kill('SIGTERM');
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

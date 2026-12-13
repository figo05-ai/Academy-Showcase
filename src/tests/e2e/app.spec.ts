import { expect, test, type Page } from '@playwright/test';

const AR = {
  studentTitle: 'أهلاً، نور',
  adminTitle: 'مركز إدارة العمليات',
  supervisorTitle: 'لوحة إدارة الأكاديمية',
  roleCourseAdmin: 'مدير كورس',
  roleSupervisor: 'مشرف عام',
  resetButton: 'إعادة ضبط البيانات',
  resetToast: 'تمت إعادة ضبط بيانات العرض.',
  searchPlaceholder: 'ابحث باسم البرنامج أو الوصف...',
  newCourse: 'برنامج جديد',
  titleAr: 'العنوان بالعربية',
  titleEn: 'العنوان بالإنجليزية',
  summaryAr: 'الملخص بالعربية',
  summaryEn: 'الملخص بالإنجليزية',
  saveCourse: 'حفظ البرنامج',
  createdToast: 'تم إنشاء البرنامج.',
  cohort: 'الدفعة التنفيذية — أونلاين',
  enroll: 'سجّل الآن',
  enrolled: 'مسجل',
  submitProject: 'تسليم المشروع',
  submittedToast: 'تم تسليم المشروع للمراجعة.',
  feedback: 'ملاحظات المراجعة',
  approve: 'اعتماد',
  reviewToast: 'تم حفظ قرار المراجعة.',
  verifySuccess: 'شهادة صالحة',
  verifyFailed: 'شهادة غير موجودة',
};

async function isMobile(page: Page) {
  return (page.viewportSize()?.width ?? 1440) < 1024;
}

async function openNav(page: Page) {
  if (await isMobile(page)) {
    // Dispatch avoids hit-testing races while the off-canvas drawer animates.
    await page.getByTestId('mobile-menu').dispatchEvent('click');
  }
}

async function switchRole(page: Page, role: 'student' | 'courseAdmin' | 'supervisor') {
  await openNav(page);
  await page.getByTestId('role-switcher').selectOption(role);
}

async function readRole(page: Page) {
  await openNav(page);
  const value = await page.getByTestId('role-switcher').inputValue();
  if (await isMobile(page)) {
    await page.getByLabel('إغلاق').last().dispatchEvent('click');
  }
  return value;
}

test('role switching updates the dashboard and persists after reload', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText(AR.studentTitle);

  await switchRole(page, 'courseAdmin');
  await expect(page.getByRole('heading', { level: 1 })).toContainText(AR.adminTitle);
  expect(await readRole(page)).toBe('courseAdmin');

  await page.reload();
  expect(await readRole(page)).toBe('courseAdmin');
  await expect(page.getByRole('heading', { level: 1 })).toContainText(AR.adminTitle);

  await switchRole(page, 'supervisor');
  await expect(page.getByRole('heading', { level: 1 })).toContainText(AR.supervisorTitle);
  expect(await readRole(page)).toBe('supervisor');
});

test('locale toggle switches Arabic RTL to English LTR', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await page.getByTestId('locale-toggle').click();
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByText('Student workspace')).toBeVisible();

  await page.getByTestId('locale-toggle').click();
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
});

test('reset demo data restores the initial student state', async ({ page }) => {
  await page.goto('/');
  await switchRole(page, 'supervisor');
  await page.reload();
  page.on('dialog', (dialog) => dialog.accept());
  await openNav(page);
  await page.getByRole('button', { name: AR.resetButton }).click();
  await expect(page.getByRole('status')).toContainText(AR.resetToast);
  await expect(page.getByRole('heading', { level: 1 })).toContainText(AR.studentTitle);
  expect(await readRole(page)).toBe('student');
});

test('course catalog search and filters narrow the grid', async ({ page }) => {
  await page.goto('/courses');
  await expect(page.getByTestId('course-card')).toHaveCount(8);
  await page.getByTestId('course-search').fill('SketchUp');
  await expect(page.getByTestId('course-count')).toContainText('1 / 8');
  await expect(page.getByTestId('course-card')).toHaveCount(1);

  await page.getByTestId('course-search').fill('zzzz-no-match');
  await expect(page.getByTestId('course-card')).toHaveCount(0);
  await page.getByRole('button', { name: 'إعادة ضبط الفلاتر' }).click();
  await expect(page.getByTestId('course-card')).toHaveCount(8);
});

test('course admin can create a course that survives reload', async ({ page }) => {
  await page.goto('/');
  await switchRole(page, 'courseAdmin');
  await page.goto('/courses');

  await page.getByRole('button', { name: AR.newCourse }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel(AR.titleAr).fill('برنامج اختبار آلي');
  await dialog.getByLabel(AR.titleEn).fill('Automation Test Program');
  await dialog.getByLabel(AR.summaryAr).fill('ملخص تجريبي للبرنامج.');
  await dialog.getByLabel(AR.summaryEn).fill('Synthetic summary for the program.');
  await dialog.getByRole('button', { name: AR.saveCourse }).click();

  await expect(page.getByRole('status')).toContainText(AR.createdToast);
  await expect(page.getByText('برنامج اختبار آلي').first()).toBeVisible();

  await page.reload();
  await expect(page.getByText('برنامج اختبار آلي').first()).toBeVisible();
  await expect(page.getByTestId('course-card')).toHaveCount(5);
});

test('student enrolls in an active cohort and the state persists', async ({ page }) => {
  await page.goto('/rounds');
  const card = page.locator('section').filter({ hasText: AR.cohort }).first();
  await expect(card).toBeVisible();
  await card.getByRole('button', { name: AR.enroll }).click();
  await expect(card.getByText(AR.enrolled)).toBeVisible();

  await page.reload();
  const reloaded = page.locator('section').filter({ hasText: AR.cohort }).first();
  await expect(reloaded.getByText(AR.enrolled)).toBeVisible();
});

test('project submission, admin review, and student feedback loop', async ({ page }) => {
  await page.goto('/progress');
  const title = 'مشروع اختبار آلي';
  await page.getByTestId('project-title').first().fill(title);
  await page.getByTestId('project-description').first().fill('وصف مشروع تجريبي تم إنشاؤه بواسطة اختبار آلي.');
  await page.getByTestId('submit-project').first().click();
  await expect(page.getByRole('status')).toContainText(AR.submittedToast);

  await switchRole(page, 'courseAdmin');
  await page.goto('/progress');
  const review = page.locator('[data-testid="review-card"]').filter({ hasText: title }).first();
  await expect(review).toBeVisible();
  await review.getByLabel(AR.feedback).fill('ملاحظات مراجعة تجريبية: أضف مخططاً تفصيلياً.');
  await review.getByRole('button', { name: AR.approve }).click();
  await expect(page.getByRole('status')).toContainText(AR.reviewToast);

  await switchRole(page, 'student');
  await page.goto('/progress');
  await expect(page.getByText('ملاحظات مراجعة تجريبية: أضف مخططاً تفصيلياً.')).toBeVisible();
  await expect(page.getByText('معتمد').first()).toBeVisible();
});

test('certificate verification accepts issued codes only', async ({ page }) => {
  await page.goto('/verify?code=MADAR-CERT-2026-014');
  await expect(page.getByText(AR.verifySuccess).first()).toBeVisible();
  await expect(page.getByText('هنا خالد').or(page.getByText('Hana Khaled')).first()).toBeVisible();

  await page.getByTestId('verify-input').fill('MADAR-CERT-2026-021');
  await page.getByTestId('verify-button').click();
  await expect(page.getByText(AR.verifyFailed).first()).toBeVisible();

  await page.getByTestId('verify-input').fill('MADAR-CERT-0000-000');
  await page.getByTestId('verify-button').click();
  await expect(page.getByText(AR.verifyFailed).first()).toBeVisible();
});

test('key pages have no horizontal overflow at 390/768/1024/1440', async ({ page }) => {
  test.setTimeout(120_000);
  const paths = ['/', '/courses', '/rounds', '/progress', '/admin', '/certificates', '/verify'];
  for (const width of [390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of paths) {
      await page.goto(path);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, `${path} overflows at ${width}px`).toBeLessThanOrEqual(1);
    }
  }
});

test('key pages render without console errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(error.message));

  for (const path of ['/', '/courses', '/rounds', '/progress', '/admin', '/certificates', '/verify']) {
    await page.goto(path);
    await page.waitForLoadState('networkidle');
  }
  expect(errors).toEqual([]);
});

test('supervisor and course admin views have no mobile overflow', async ({ page }) => {
  test.setTimeout(90_000);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await switchRole(page, 'supervisor');

  const paths = ['/', '/admin', '/courses', '/rounds', '/progress', '/certificates'];
  for (const path of paths) {
    await page.goto(path);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, `supervisor ${path} overflows at 390px`).toBeLessThanOrEqual(1);
  }

  await switchRole(page, 'courseAdmin');
  for (const path of ['/', '/admin', '/courses', '/rounds', '/progress']) {
    await page.goto(path);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, `course admin ${path} overflows at 390px`).toBeLessThanOrEqual(1);
  }
});

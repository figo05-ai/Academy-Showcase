# Demo Guide

**Live showcase:** <https://academy-showcase.vercel.app><br/>
**Production platform:** <https://landscape-tech-office.com>

This guide covers the independent showcase, not the production platform.

## Run it

```bash
npm ci
npm run dev
```

Open `http://localhost:3000`. The first visit starts as a student in Arabic RTL.

To preview the production artifact:

```bash
npm run build
npx serve out
```

## Roles

Use the role selector at the bottom of the sidebar. On mobile, open the menu first.

| Role | Dashboard | Sees |
| --- | --- | --- |
| Student | Personal learning workspace | Own cohorts, progress, projects, certificates |
| Course admin | Operations centre | Assigned programs (`c1`–`c4`), their cohorts, students, projects |
| Supervisor | Operations centre | Everything, including the full user directory |

Role and all demo state persist in `localStorage` under `madar_academy_showcase_v1`.

## Guided scenarios

### 1. Student enrolls in a cohort

1. Stay as **Student**.
2. Open **الدفعات والتسجيل** (`/rounds`).
3. Find **الدفعة التنفيذية — أونلاين**.
4. Click **سجّل الآن**.
5. The button becomes **مسجل** and a toast confirms enrollment.
6. Reload — the enrollment is still there.

Try the guards: the draft cohort is not visible to students, already-enrolled cohorts show a badge,
and a full cohort disables enrollment.

### 2. Student completes sessions and becomes eligible

1. Open **البرامج التدريبية** → **تصميم شبكات الري**.
2. As the student, toggle curriculum sessions to completed.
3. At 100%, the enrollment becomes `completed` and an `eligible` certificate is created.
4. Open **الشهادات** to see the claim action for the eligible record. Claiming moves it directly to `claimed`; an admin can instead issue it, which moves it to `issued` and exposes the download.

### 3. Project submission and review

1. As **Student**, open **تقدمي والمشروع** (`/progress`).
2. In the project card, enter a title and description, then **تسليم المشروع**.
3. Switch to **مدير كورس**.
4. Open **تقدمي والمشروع**; the project appears in the review queue.
5. Write feedback and choose **اعتماد** or **طلب تعديل**.
6. Switch back to **Student**; the decision and feedback are visible.
7. As an admin, publish the approved project to the gallery from the decided list.

Feedback is mandatory before a decision.

### 4. Create a program and a cohort

1. Switch to **مدير كورس** or **مشرف عام**.
2. Open **البرامج التدريبية** → **برنامج جديد**.
3. Fill Arabic and English titles and summaries, choose track/level, save.
4. The new program appears immediately and survives reload.
5. Open **الدفعات والتسجيل** → **دفعة جديدة** to schedule a draft cohort.
6. Open the cohort and move it through **نشط → مغلق → مؤرشف** using the transition buttons.

Course admins only see programs assigned to them. Supervisors see all eight seed programs plus
anything created.

### 5. Certificate verification

1. Open **التحقق من شهادة** (`/verify`).
2. Try `MADAR-CERT-2026-014` → valid result with holder, program, date, and simulated QR.
3. Try `MADAR-CERT-2026-021` → rejected, because it is only `eligible`.
4. Try `MADAR-CERT-0000-000` → not found.
5. Use the sample chips to fill codes quickly.

Verification is case-insensitive and ignores surrounding whitespace.

### 6. Locale switch

Use the **EN / ع** button in the header. The document switches `dir` and `lang`, the dictionary
changes, and the layout mirrors without horizontal overflow. Switch back to restore Arabic.

### 7. Reset

At the bottom of the sidebar, choose **إعادة ضبط البيانات** and confirm. All demo records, role,
locale, and notifications return to the initial state.

## Demo codes

| Code | State | Result |
| --- | --- | --- |
| `MADAR-CERT-2026-014` | issued | Valid |
| `MADAR-CERT-2026-008` | issued | Valid |
| `MADAR-CERT-2026-021` | eligible | Rejected |
| `MADAR-CERT-0000-000` | unknown | Rejected |

## What is simulated

- Role switching is a UI state change, not authentication.
- Invitation codes are display strings; there is no invitation backend.
- Certificates and QR glyphs are synthetic and clearly labelled.
- Downloads are generated in the browser as SVG.
- No data is sent anywhere.

## Related documentation

- [Frontend Architecture](ARCHITECTURE.md)
- [Data Flow](DATA-FLOW.md)
- [System Design](SYSTEM-DESIGN.md)
- [Engineering Decisions](ENGINEERING-DECISIONS.md)
- [Development Guide](DEVELOPMENT-GUIDE.md)
- [Feature Matrix](FEATURE-MATRIX.md)
- [Roadmap](ROADMAP.md)
- [Security Overview](SECURITY-OVERVIEW.md)
- [Validation](VALIDATION.md)
- [Screenshot Gallery](SCREENSHOT-GALLERY.md)

## Troubleshooting

**Blank page or 404 on refresh**
Serve the exported site with a static server that supports directory indexes, for example
`npx serve out`. Opening `out/index.html` directly with `file://` will break client routing.

**State looks stale**
Use **إعادة ضبط البيانات**, or clear the `madar_academy_showcase_v1` key in DevTools → Application →
Local Storage.

**E2E tests cannot start**
Run `npm run build` first. Playwright starts `serve out` on port 3088; make sure the port is free.

**Fonts look wrong**
Fonts are bundled through Fontsource. Re-run `npm ci` if `node_modules` is incomplete.

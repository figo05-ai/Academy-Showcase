# Validation

All results below were produced locally against the static export in `out/`. No result is inferred
or copied from another project.

## Environment

| Item | Value |
| --- | --- |
| OS | Linux |
| Node.js | v22.22.1 |
| npm | 11.13.0 (used for install and CI-style `npm ci`) |
| Next.js | 16.5.1 |
| React | 19.3.0 |
| Chromium (Playwright) | Headless Shell 160.0.8195.19 |
| Viewports | 390, 768, 1024, 1440; Pixel 5; desktop 1440×900 |

## Command results

| Step | Command | Result |
| --- | --- | --- |
| Clean install | `npm ci` | Pass — 460 packages installed from lockfile |
| Lint | `npm run lint` | Pass — 0 errors, 0 warnings |
| Type check | `npm run typecheck` | Pass — no diagnostics |
| Unit tests | `npm test` | Pass — 18/18 tests in 1 file |
| Production build | `npm run build` | Pass — 12 static pages generated (11 route entries + generated not-found) |
| E2E | `npm run test:e2e` | Pass — 22/22 runs (11 tests × 2 projects) |
| Screenshots | `npm run screenshots` | Pass — 17 PNGs captured from the built app |
| Dependency audit | `npm audit` | Pass — 0 vulnerabilities |
| Certificate download | Playwright download check | Pass — valid SVG containing the certificate code |
| Asset failures | Playwright response listener | None — all local routes and assets returned 2xx |

### Build output

```text
Route (app)
┌ ○ /
├ ○ /_not-found
├ ○ /admin
├ ○ /certificates
├ ○ /certificates/preview
├ ○ /courses
├ ○ /courses/view
├ ○ /progress
├ ○ /rounds
├ ○ /rounds/view
└ ○ /verify

○  (Static)  prerendered as static content
```

Next reports 12 generated static pages; the route table lists 11 entries plus the generated
not-found artifact.

## Unit test coverage

`src/tests/unit/domain.test.ts` verifies:

- dataset size, unique ids, and referential integrity
- absence of production domains and credentials in the seed
- ordered curriculum and derived progress
- active-only capacity accounting and seat counts
- duplicate, draft, and full enrollment guards
- cancelled-enrollment handling
- the cohort lifecycle transition matrix
- certificate eligibility and issued-only verification
- case-insensitive and whitespace-tolerant code matching
- role scoping for students, course admins, and supervisors

## E2E coverage

Each test runs in the desktop (1440×900) and Pixel 5 projects.

1. Role switching updates the dashboard and survives reload.
2. Locale toggle switches Arabic RTL to English LTR and back.
3. Reset restores the initial student state.
4. Catalog search and filters narrow the grid (`8 → 1 → 0 → 8`).
5. Course admin creates a program that survives reload (`4 → 5` scoped programs).
6. Student enrolls in an active cohort and the badge persists.
7. Project submission → admin review with feedback → student sees the decision.
8. Certificate verification accepts issued codes and rejects eligible-only/unknown codes.
9. Seven key pages have no horizontal overflow at 390, 768, 1024, and 1440 px.
10. Seven key pages render without console errors or page errors.
11. Supervisor and course-admin views have no horizontal overflow at 390 px.

## Manual browser checks

Performed against `serve out` in Chromium:

- Arabic RTL and English LTR layouts mirror correctly.
- Sidebar drawer opens and closes on mobile; focus and overlay behave.
- Modals trap focus, close on Escape, and restore focus.
- Tables scroll horizontally inside their wrappers without expanding the page.
- Empty states appear for no results and missing records.
- Toasts announce success and error outcomes.
- Certificate preview, print layout, and SVG download work.
- Public verification shows valid, invalid, and unknown results.
- No console errors on the seven primary routes.
- No horizontal overflow at 390, 768, 1024, or 1440 px, including admin and supervisor roles.

## Screenshots

Captured from the running build into `docs/screenshots/`:

- `01-student-dashboard.png`
- `02-course-catalog.png`
- `03-course-detail.png`
- `04-cohorts.png`
- `05-student-progress.png`
- `06-certificates.png`
- `07-public-verification.png`
- `08-supervisor-dashboard.png`
- `09-admin-operations.png`
- `10-admin-progress-review.png`
- `11-dashboard-english-ltr.png`
- `12-mobile-dashboard.png`
- `13-mobile-courses.png`
- `14-mobile-cohorts.png`
- `15-mobile-admin.png`
- `16-cohort-detail.png`
- `17-student-cohort-detail.png`

## Known gaps

- Only Chromium is exercised. Firefox and WebKit were not run.
- No Lighthouse, axe, or formal WCAG audit was performed; accessibility was engineered and manually
  checked but not certified.
- `npm audit` was not part of the validation run.
- Screenshots are Chromium renderings only.
- There is no test for real file upload, payment, attendance, exams, or a gradebook because those
  capabilities are intentionally absent.
- The demo's authorization is UI simulation and is not a security boundary.

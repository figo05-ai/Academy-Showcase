# Validation

> **Scope note:** this is the recorded validation of the showcase application. The later
> documentation-only full-stack upgrade did not modify application code, dependencies,
> screenshots, or deployment configuration, and did not rerun the application build.

Recorded validation of the showcase release. Results are from the local static export and the public
deployment.

## Environment

| Item | Value |
|---|---|
| OS | Linux |
| Node.js | 22.22.1 |
| npm | 11.13.0 |
| Next.js | 16.5.1 |
| React | 19.3.0 |
| Chromium | Playwright 1.66.0 |
| Viewports | 390×844, 768×1024, 1024×768, 1440×900 |

## Command results

| Step | Command | Result |
|---|---|---|
| Clean install | `npm ci` | Pass — 460 packages |
| Lint | `npm run lint` | Pass — 0 errors, 0 warnings |
| Type check | `npm run typecheck` | Pass |
| Unit tests | `npm test` | **18/18 passed** |
| Build | `npm run build` | Pass — **12 static pages** (11 route entries + generated not-found) |
| E2E | `npm run test:e2e` | **22/22 passed** (11 tests × 2 projects) |
| Screenshot inventory | Path/dimension check | 17 existing approved PNGs verified; not regenerated during this documentation task |
| Dependency audit | `npm audit` | **0 vulnerabilities** |
| Certificate download | Playwright download check | Valid SVG containing `MADAR-CERT-2026-014` |
| Asset/console check | Playwright response + console listeners | No failed responses, console errors, or missing Cairo font |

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
not-found artifact. There are no serverless functions.

## E2E coverage

Each test runs on desktop (1440×900) and Pixel 5:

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

## Responsive checks

- Seven key routes checked at 390, 768, 1024, and 1440 px.
- Supervisor and course-admin dashboards/workspaces checked at 390 px.
- Zero horizontal overflow in the tested routes.
- Mobile sidebar drawer opens/closes with overlay and close control.
- Tables scroll inside their wrappers without expanding the page.

## Accessibility checks

Manual Chromium checks:

- skip links exist on both shells;
- visible focus rings on interactive controls;
- modal dialogs use `role="dialog"`, `aria-modal`, labelled titles, Escape close, focus trap, scroll
  lock, and focus return;
- form fields associate labels, helper text, and `role="alert"` errors;
- tables use header cells and text status labels;
- `prefers-reduced-motion` disables animation;
- icon-only controls have accessible names.

No axe, Lighthouse, or formal WCAG certification was performed.

## Live deployment checks

All routes return HTTP 200:

| Route | Status |
|---|---:|
| `/` | 200 |
| `/admin/` | 200 |
| `/certificates/` | 200 |
| `/certificates/preview/?id=cert-1` | 200 |
| `/courses/` | 200 |
| `/courses/view/?id=c1` | 200 |
| `/progress/` | 200 |
| `/rounds/` | 200 |
| `/rounds/view/?id=r1` | 200 |
| `/verify?code=MADAR-CERT-2026-014` | 200 |
| `/third-party-notices.txt` | 200 |

Live headers include CSP, `X-Content-Type-Options: nosniff`, referrer policy, permissions policy,
`X-Frame-Options: DENY`, and HSTS.

## Screenshots

The 17 approved screenshots in `docs/screenshots/` were captured from the built application with
synthetic data. The gallery groups them by student, courses, cohorts, progress, administration, and
certificates.

## Known gaps

- Chromium only; Firefox and WebKit were not run.
- No axe/Lighthouse or formal WCAG certification.
- No visual-regression suite.
- Unit tests cover the pure domain layer, not every provider action.
- No test for real file upload, payment, attendance, exams, or a gradebook because those capabilities
  are intentionally absent.
- Authorization and role switching are UI simulations, not a security boundary.

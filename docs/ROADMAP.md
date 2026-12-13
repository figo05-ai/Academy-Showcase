# Roadmap

This roadmap records the current baseline and possible follow-ups. It is not a schedule, a commitment,
or a claim that any item is in progress.

## 1. Current implementation

Validated in the current release:

- static Next.js 16 App Router export with Arabic RTL and English LTR;
- student, course-admin, and supervisor dashboards with role-aware navigation;
- eight-program catalog with search, category, and level filters;
- course detail, ordered curriculum, instructors, and student session completion;
- cohorts with draft/active/closed/archived lifecycle, capacity, invitation code, and enrollment;
- graduation-project draft, submission, revision, admin review, feedback, and publication;
- administration workspace for programs, cohorts, enrollments, users, and activity;
- certificate eligibility, issue, claim, preview, SVG download, and public verification;
- deterministic `localStorage` persistence and reset;
- 18 unit tests, 22 Playwright runs, responsive overflow checks, and a clean dependency audit.

## 2. Suggested improvements

### Product depth

- Add a real file-upload flow for project deliverables (the current model stores links).
- Add an explicit certificate claim step for `issued` records, or simplify the state model so the
  eligible-to-claimed and eligible-to-issued paths are intentionally consistent.
- Add course session resources, attendance, and a student calendar if the product scope expands.
- Add cohort waitlists and capacity notifications.
- Add report/export views for enrollment, completion, and certificate issuance.
- Add an instructor portal if instructor identities become first-class users.

### Architecture and reliability

- Add a server-backed variant with real authentication, authorization, database transactions, and
  audit immutability. The current app is intentionally static.
- Add schema migration/versioning beyond the current version guard.
- Add a global error boundary and route-level fallback UI.
- Add optimistic concurrency or conflict handling for multi-user scenarios.
- Add a formal i18n catalogue loader if more than two locales are required.

### Quality

- Add axe or another automated accessibility audit.
- Add visual-regression snapshots for desktop and mobile.
- Add Firefox/WebKit Playwright projects.
- Add unit tests for every provider action, not only the pure domain helpers.
- Add CI for lint, typecheck, unit, build, E2E, and dependency audit.

## 3. Deferred and explicitly excluded

These are not part of the showcase and are not planned as demo features:

- production authentication, sessions, tokens, server-side authorization, or tenant isolation;
- a backend, database, ORM, migrations, queues, workers, or scheduled jobs;
- payments, invoicing, subscriptions, or financial processing;
- attendance, exams, quizzes, question banks, a gradebook, or general assignments;
- real certificate authority, PDF service, scannable QR encoding, or external credential registry;
- real file storage or upload;
- instructor accounts, payroll, HR, or procurement;
- production student, instructor, customer, or company data;
- a replacement for the inspected production LMS.

## 4. Security follow-up

The current `npm audit` is clean. Keep the lockfile committed and re-run audit in CI. A future
server-backed version would need a separate threat model, authorization tests, secret management, and
deployment review; the current static guards are not a security boundary.

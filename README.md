# MADAR Academy — Interactive LMS Showcase

An independent, Arabic-first frontend showcase of an educational platform: courses, cohorts,
enrollment, graduation projects, administration, and verifiable certificates.

Everything in this repository is **synthetic**. There is no backend, no database, no
authentication service, no production API, and no connection to any real academy.

![Student dashboard](docs/screenshots/01-student-dashboard.png)

## What this is

A production-quality, static Next.js application that demonstrates the workflows of a learning
management platform as a working product rather than a set of mockups.

- **Arabic RTL by default**, with a full English LTR switch.
- **Three simulated roles** — student, course admin, and global supervisor — with different
  navigation, dashboards, and permissions.
- **Deterministic local state** persisted in `localStorage`, with a one-click reset.
- **Six functional modules**: dashboard, courses, cohorts/enrollment, progress/projects,
  administration, and certificates.
- **Static export** (`output: "export"`) deployable to any static host, including Vercel.

## What this is not

- It is not the production Academy LMS and shares no code or data with it.
- It does not authenticate real users. Role switching is a UI simulation.
- It does not issue real credentials. Certificates, QR glyphs, and verification are simulated.
- It does not process payments, attendance, exams, quizzes, or a general gradebook — those
  capabilities were not part of the inspected platform and are intentionally out of scope.

## Screens

| Course catalog | Supervisor dashboard |
| --- | --- |
| ![Course catalog](docs/screenshots/02-course-catalog.png) | ![Supervisor dashboard](docs/screenshots/08-supervisor-dashboard.png) |

| Administration | Public verification |
| --- | --- |
| ![Admin operations](docs/screenshots/09-admin-operations.png) | ![Certificate verification](docs/screenshots/07-public-verification.png) |

| Mobile dashboard | Mobile administration |
| --- | --- |
| ![Mobile dashboard](docs/screenshots/12-mobile-dashboard.png) | ![Mobile admin](docs/screenshots/15-mobile-admin.png) |

## Feature modules

### 1. Dashboard and roles

- Student dashboard with KPIs, next session, enrolled cohorts, notifications, and activity.
- Course-admin and supervisor dashboards with scoped KPIs, decision queue, certificate queue,
  program table, and audit feed.
- Role switcher in the sidebar; role persists across reloads.

### 2. Courses

- Eight-program catalog with search, category chips, level filter, and result count.
- Course detail with overview, ordered curriculum, instructor profile, price, duration, and
  cohort list.
- Create and edit programs from the admin experience, including publish state.

### 3. Cohorts and enrollment

- Draft → active → closed → archived lifecycle with allowed transition buttons.
- Capacity, seats remaining, dates, mode, project requirement, and invitation code.
- Student enrollment with duplicate/full/draft guards.
- Roster with progress, status, cancel, and reactivate actions.

### 4. Student progress and graduation projects

- Enrollment timeline with completed and remaining sessions.
- Project draft, submission, revision counter, review feedback, approval, rejection, and gallery
  publication.
- Admin review queue with mandatory feedback before a decision.

### 5. Administration

- Programs, cohorts, enrollments, user directory, and activity log in one tabbed workspace.
- Course-admin scoping (assigned programs only) versus supervisor scope (everything).
- Enrollment cancellation/reactivation and project publication controls.

### 6. Certificates

- Eligibility, issuance, claim, preview, and simulated QR.
- Browser-side SVG download and print layout.
- Public verification page that accepts issued or claimed codes only and rejects unknown or
  merely eligible records.

## Stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16.5.1 (App Router, static export) |
| UI | React 19.3, TypeScript 5.9 strict mode |
| Styling | Tailwind CSS 4.3, scoped design tokens |
| Icons | Lucide React |
| Fonts | Self-hosted Cairo Variable and Manrope Variable (Fontsource, OFL) |
| State | React Context + typed reducer-style actions + `localStorage` |
| Unit tests | Vitest 4 |
| E2E tests | Playwright 1.65 (Chromium desktop + Pixel 5) |

## Quick start

```bash
npm ci
npm run dev          # http://localhost:3000
```

Production build:

```bash
npm run build        # static output in out/
npx serve out        # preview the exported site
```

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Static export to `out/` |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Vitest unit suite |
| `npm run test:e2e` | Playwright against the exported site |
| `npm run screenshots` | Regenerate `docs/screenshots/` from the built app |

`npm run test:e2e` expects a fresh `out/` directory and starts `serve out` automatically.

## Routes

| Route | Description |
| --- | --- |
| `/` | Role-aware dashboard |
| `/courses` | Catalog with search and filters |
| `/courses/view/?id=<courseId>` | Course detail and curriculum |
| `/rounds` | Cohort list and enrollment |
| `/rounds/view/?id=<roundId>` | Cohort detail, roster, lifecycle |
| `/progress` | Student progress/project or admin review queue |
| `/admin` | Administration workspace (student access denied) |
| `/certificates` | Student certificates or admin certificate queue |
| `/certificates/preview/?id=<certificateId>` | Printable certificate preview |
| `/verify?code=<code>` | Public certificate verification |

Query-parameter detail routes are used deliberately: the demo can create new courses and cohorts at
runtime, so dynamic route segments would not exist at build time in a static export.

## Synthetic dataset

- Fictional academy **MADAR Academy** and a fictional technical/landscape training context.
- 8 courses, 3 instructors, 14 students, 2 staff roles, 4 cohorts, 42 sessions, 16 enrollments,
  5 projects, 3 certificates, 7 activity entries, and notifications.
- Stable IDs (`c1`, `r1`, `u-student-1`, `MADAR-CERT-2026-014`) so tests and docs stay deterministic.
- No real people, emails, phone numbers, credentials, companies, or production identifiers.
- Demo emails use the reserved-looking `@madar.demo` domain; certificate codes are prefixed
  `MADAR-CERT-`.

## Architecture

```mermaid
flowchart LR
    subgraph Browser["Browser (static site)"]
        UI["Next.js App Router pages\nRTL/LTR shell"]
        Ctx["DemoProvider\nReact Context"]
        LS[("localStorage\nmadar_academy_showcase_v1")]
    end

    subgraph Build["Build time"]
        Export["next build\noutput: export"]
        Out["out/\nHTML + JS + CSS"]
    end

    subgraph Host["Static hosting"]
        Vercel["Vercel / any static host"]
    end

    UI --> Ctx
    Ctx <--> LS
    Export --> Out
    Out --> Vercel
    Vercel --> Browser
```

No request leaves the browser for application data. Fonts and assets are bundled at build time.

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [System design](docs/SYSTEM-DESIGN.md)
- [Feature matrix](docs/FEATURE-MATRIX.md)
- [Engineering decisions](docs/ENGINEERING-DECISIONS.md)
- [Demo guide](docs/DEMO-GUIDE.md)
- [Security overview](docs/SECURITY-OVERVIEW.md)
- [Validation](docs/VALIDATION.md)

## Independence and confidentiality

This repository was built as a separate project. It does not copy the production Academy
application, does not read its environment files or databases, does not include its proprietary
installers, and does not call its APIs. See [Security overview](docs/SECURITY-OVERVIEW.md).

## Third-party notices

Font and dependency notices are documented in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## License

No open-source license is granted. This is a proprietary demonstration project; all rights are
reserved by the owner. Fonts are used under the SIL Open Font License via Fontsource.

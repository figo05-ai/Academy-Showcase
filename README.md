# Academy — Production LMS & Independent Showcase

**Academy is a real production learning-management platform for a landscaping technical-office
training business.** This repository contains an independent Next.js frontend demonstration of the
product experience and a sanitized engineering overview of the production system. The original
proprietary source code is private and is not included here.

> **Production platform:** [landscape-tech-office.com](https://landscape-tech-office.com)<br/>
> **Alternate verified domain:** [the-technical-office-for-landscaping-works.com](https://the-technical-office-for-landscaping-works.com)<br/>
> **Live showcase:** [academy-showcase.vercel.app](https://academy-showcase.vercel.app)<br/>
> **Public repository:** [github.com/figo05-ai/Academy-Showcase](https://github.com/figo05-ai/Academy-Showcase)

[![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=next.js&logoColor=white)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19-20232A?logo=react&logoColor=61DAFB)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Showcase tests](https://img.shields.io/badge/Showcase_tests-40_passed-brightgreen)](docs/VALIDATION.md)

---

## 1. Product introduction

Academy supports public course discovery, student registration, cohort enrollment, course sessions,
graduation projects, administrative review, certificate eligibility, PDF issuance, QR verification,
and CAD tool licensing. The production system is a Laravel API with a Next.js frontend, MySQL,
Redis-backed queue processing, S3-compatible storage, and Sanctum authentication.

This repository is **not** the production source. It contains:

1. an independent Next.js static showcase with synthetic MADAR Academy data;
2. public documentation of the production architecture, backend, frontend, API, database,
   authentication, authorization, business logic, and queue processing at a sanitized level.

## 2. Production vs public showcase

| Dimension | Production Academy | Public showcase |
|---|---|---|
| Purpose | Real company LMS | Product demonstration |
| Source | Private Laravel + Next.js | Public independent Next.js app |
| Backend | Laravel 13 API | None |
| Frontend | Next.js 16 standalone | Next.js 16 static export |
| Database | MySQL 8.4 | Synthetic localStorage state |
| Auth | Sanctum + HttpOnly BFF cookie | No authentication |
| Authorization | Middleware + policies | Role-switch UI simulation |
| Queue | Redis + worker | No queue |
| Certificates | Server PDF/QR + grants | Simulated SVG/QR |
| Deployment | Docker/Nginx private hosting | Vercel static |

The showcase is not a replica, not a production replacement, and has no connection to production
data or infrastructure.

## 3. Links

| Resource | Link |
|---|---|
| Production platform | <https://landscape-tech-office.com> |
| Alternate production domain | <https://the-technical-office-for-landscaping-works.com> |
| Live showcase | <https://academy-showcase.vercel.app> |
| Public repository | <https://github.com/figo05-ai/Academy-Showcase> |
| Production source | Private; not included |

Both production domains return HTTP 200 and the same Academy page title. The Vercel URL is the
independent demo, not the production platform.

## 4. Main capabilities

### Production

- Public course catalog, instructors, training programs, gallery, portfolio, and tools.
- Student registration/login, dashboard, cohort enrollment, project submission, certificates.
- Admin course/session/round management, invitation links, enrollment, project review.
- Certificate eligibility, issuance, template snapshots, PDF generation, QR verification, claims.
- Tools CMS and CAD device/licensing workflows for SketchUp, AutoCAD, and Maxtree.
- Audit logs, notifications, queue-failure administration.

### Showcase

- Arabic RTL + English LTR.
- Student, course-admin, and supervisor dashboards.
- Course catalog, detail, curriculum, create/edit.
- Cohort lifecycle, capacity, enrollment, roster.
- Progress timeline, project submission/review/publication.
- Administration workspace, user directory, activity feed.
- Certificate eligibility/claim/preview/verification with simulated QR.

## 5. Technology stack

| Layer | Production | Showcase |
|---|---|---|
| Framework | Laravel 13.45.0, PHP 8.5 | Next.js 16.5.1 static export |
| UI | Next.js 16.4.6, React 19.3.0, TypeScript 5.9.3 | React 19.3.0, TypeScript 5.9 strict |
| Styling | Bootstrap RTL + custom CSS | Tailwind CSS 4 + custom tokens |
| Database | MySQL 8.4 | Synthetic `localStorage` |
| Queue | Redis + Laravel queue worker | None |
| Auth | Sanctum + HttpOnly BFF cookie | UI role simulation |
| Storage | S3-compatible object storage | Browser-only |
| Tests | PHPUnit + Playwright (production repo) | Vitest + Playwright |
| Deployment | Docker/Nginx private hosting | Vercel static |

## 6. System architecture

```mermaid
flowchart TB
    subgraph Browser["Browser / CAD clients"]
        UI["Next.js UI"]
        CAD["CAD plugins"]
    end

    subgraph Next["Production Next.js"]
        BFF["BFF route handlers"]
        Cookie[("HttpOnly cookie")]
    end

    subgraph Laravel["Laravel 13 API"]
        API["/api/v1"]
        MW["Sanctum + admin/ability"]
        Services["Domain services"]
        Models["Eloquent models"]
        Policies["Policies"]
    end

    subgraph Data["Data & async"]
        MySQL[("MySQL 8.4")]
        Redis[("Redis")]
        Worker["Queue worker"]
        S3[("S3-compatible storage")]
    end

    UI --> BFF
    BFF <--> Cookie
    BFF --> API
    CAD --> API
    API --> MW --> Services --> Models --> MySQL
    Services --> Policies
    Services --> Redis
    Redis --> Worker
    Worker --> MySQL
    Worker --> S3
```

Production detail: [Production Architecture](docs/PRODUCTION-ARCHITECTURE.md). Showcase detail:
[Showcase Frontend Architecture](docs/ARCHITECTURE.md).

## 7. Backend architecture

- Laravel 13.45 monolith with controllers, Form Requests, services, Eloquent models, policies, jobs,
  and commands.
- Services own transactional workflows: enrollment, rounds, projects, certificates, licensing.
- `DB::transaction` and `lockForUpdate` protect capacity, revisions, sequences, and downloads.
- Policies enforce course-admin/supervisor/student access.
- Exceptions return sanitized JSON for API routes.
- No repository pattern or domain event bus was found.

Full detail: [Backend Architecture](docs/BACKEND-ARCHITECTURE.md).

## 8. Frontend architecture

- Production: Next.js 16.4.6 App Router, React 19.3.0, TypeScript 5.9.3, standalone Node server,
  Bootstrap RTL/custom CSS, Arabic-first UI, 53 pages, 69 components.
- Browser calls a Next.js BFF; the BFF stores the Sanctum token in an HttpOnly cookie and forwards
  it as a Bearer token.
- Showcase: Next.js 16.5.1 static export, Tailwind 4, React Context, synthetic data, Arabic/English.
- The production frontend is not the showcase frontend.

Full detail: [Frontend Architecture](docs/FRONTEND-ARCHITECTURE.md).

## 9. Database and data flow

Production uses **MySQL 8.4**; SQLite is used only for tests/local fallback. Core entities include
users, courses, sessions, instructors, rounds, enrollments, invitation links, project submissions/
revisions/files, certificate requests/certificates/templates/grants, questionnaires, audit logs,
tools, CAD licenses, and notifications.

Public UUIDs identify resources; foreign keys, unique constraints, status indexes, and transactions
protect integrity. Certificate PDFs and project files live in object storage, not MySQL.

Full detail: [Database Architecture](docs/DATABASE-ARCHITECTURE.md) and
[Business Logic](docs/BUSINESS-LOGIC.md).

## 10. Authentication and authorization

- Sanctum token login through the BFF; token kept in an HttpOnly `academy_session` cookie.
- Laravel `auth:sanctum,web` protects student/admin APIs.
- `AdminMiddleware` + policies enforce supervisor, course-admin, tools-manager, and student ownership.
- CAD plugins use scoped Sanctum abilities.
- Frontend navigation filtering is UX only; server policies are authoritative.
- The showcase has no authentication or server authorization.

Full detail: [Authentication](docs/AUTHENTICATION.md) and [Authorization](docs/AUTHORIZATION.md).

## 11. Business logic

Confirmed production workflows:

- course/program creation with instructors, topics, images, audit;
- cohort lifecycle, capacity, invitation links, transactional enrollment;
- session completion via pivot records;
- project submission revisions, review, extensions, publication;
- certificate eligibility, English-name lock, atomic issuance, PDF job, download grants;
- public verification by UUID/number;
- tools CMS and CAD device/licensing workflows;
- audit logs and notifications.

Workflow diagrams and production/showcase boundaries: [Business Logic](docs/BUSINESS-LOGIC.md).

## 12. Queue processing

- Production runs Redis and a dedicated Laravel queue worker.
- `GenerateCertificatePdfJob` renders PDFs/QRs asynchronously with 3 tries, 5s backoff, 60s timeout,
  `afterCommit` dispatch, idempotency, and failure logging.
- `rounds:auto-close` runs every minute via the scheduler.
- Certificate notification and consent-outbox commands exist for backfill/processing.
- Horizon is **not** installed.
- The showcase has no queue; certificate batch progress is simulated.

Full detail: [Queue Processing](docs/QUEUE-PROCESSING.md).

## 13. Engineering decisions

| Decision | Why | Trade-off |
|---|---|---|
| Next.js BFF with HttpOnly cookie | Keeps Sanctum token out of browser JS | Adds a server layer |
| Laravel service layer + policies | Centralizes transactions and authorization | More classes than controller-only |
| MySQL + Redis + worker | Transactional LMS with async PDFs | Operational complexity |
| S3-compatible certificate storage | Private, scalable artifact delivery | External storage dependency |
| UUID public routing | Safer public identifiers | Legacy numeric compatibility paths |
| Static showcase with synthetic data | Safe public demo | Not a production replica |
| localStorage demo state | No backend for showcase | Browser-local only |
| Simulated certificate/QR | No real credential authority | Clearly labelled simulation |

Production decisions: [Engineering Decisions](docs/ENGINEERING-DECISIONS.md) and
[Production Architecture](docs/PRODUCTION-ARCHITECTURE.md).

## 14. Screenshots

All showcase screenshots use synthetic data.

| Student dashboard | Course catalog |
| :---: | :---: |
| <img src="docs/screenshots/01-student-dashboard.png" alt="Student dashboard with KPIs and next session" width="640" /> | <img src="docs/screenshots/02-course-catalog.png" alt="Course catalog with filters" width="640" /> |
| **Supervisor dashboard** | **Certificate verification** |
| <img src="docs/screenshots/08-supervisor-dashboard.png" alt="Supervisor dashboard with scoped KPIs" width="640" /> | <img src="docs/screenshots/07-public-verification.png" alt="Public certificate verification result" width="640" /> |
| **Mobile dashboard** | **Mobile administration** |
| <img src="docs/screenshots/12-mobile-dashboard.png" alt="Mobile student dashboard" width="240" /> | <img src="docs/screenshots/15-mobile-admin.png" alt="Mobile administration" width="240" /> |

All 17 images: [Screenshot Gallery](docs/SCREENSHOT-GALLERY.md).

## 15. Testing and validation

The showcase's last recorded application validation reported:

| Check | Result |
|---|---|
| Unit tests | 18/18 passed |
| Playwright | 22/22 runs |
| Build | 12 static pages |
| Audit | 0 vulnerabilities |
| Responsive | 390/768/1024/1440 checks |
| Certificate download | Valid SVG |

This documentation-only upgrade did not rerun the application build. Documentation checks are
reported in the task report; the recorded application validation is in
[Validation](docs/VALIDATION.md).

## 16. Security boundaries

- Production source, database, credentials, customer records, and infrastructure are private.
- This repository contains no production source, `.env` values, tokens, private endpoints, customer
  data, or internal security reports.
- Production is documented only at a sanitized level; exact endpoint inventories, server paths,
  worker topology, and infrastructure details are withheld.
- Showcase data is synthetic and browser-local.
- Showcase certificates/QRs and role switching are simulations, not real credentials/auth.
- No open-source license is granted.

## 17. Documentation index

| Document | Scope |
|---|---|
| [Production Architecture](docs/PRODUCTION-ARCHITECTURE.md) | System context, layers, deployment, production/showcase boundary |
| [Backend Architecture](docs/BACKEND-ARCHITECTURE.md) | Laravel structure, services, models, middleware, policies, transactions |
| [Frontend Architecture](docs/FRONTEND-ARCHITECTURE.md) | Production Next.js and separate showcase frontend |
| [API Design](docs/API-DESIGN.md) | Resource model, validation, responses, errors, BFF integration |
| [Database Architecture](docs/DATABASE-ARCHITECTURE.md) | MySQL production schema, ER model, constraints, transactions |
| [Authentication](docs/AUTHENTICATION.md) | Sanctum, BFF cookie, protected requests, boundaries |
| [Authorization](docs/AUTHORIZATION.md) | Roles, policies, ownership, admin/student boundaries |
| [Business Logic](docs/BUSINESS-LOGIC.md) | Courses, rounds, enrollment, projects, certificates, verification |
| [Queue Processing](docs/QUEUE-PROCESSING.md) | Redis worker, certificate PDFs, scheduler, retries |
| [Showcase Architecture](docs/ARCHITECTURE.md) | Static Next.js structure and state |
| [Showcase System Design](docs/SYSTEM-DESIGN.md) | Synthetic domain model and workflows |
| [Data Flow](docs/DATA-FLOW.md) | Showcase state transitions |
| [Feature Matrix](docs/FEATURE-MATRIX.md) | Implemented/simulated/out-of-scope showcase features |
| [Engineering Decisions](docs/ENGINEERING-DECISIONS.md) | Architecture and tradeoffs |
| [Development Guide](docs/DEVELOPMENT-GUIDE.md) | Setup, commands, troubleshooting |
| [Demo Guide](docs/DEMO-GUIDE.md) | Showcase walkthrough |
| [Roadmap](docs/ROADMAP.md) | Baseline, improvements, excluded scope |
| [Security Overview](docs/SECURITY-OVERVIEW.md) | Showcase security and boundaries |
| [Validation](docs/VALIDATION.md) | Recorded application validation |
| [Screenshot Gallery](docs/SCREENSHOT-GALLERY.md) | All 17 captioned screenshots |

## License

No open-source license is granted. All rights reserved. Fonts retain their respective OFL licenses;
see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

# Production System Architecture

This document describes the original production Academy LMS at a sanitized engineering level. The
production source is private and was inspected read-only; it is not included in this repository.

## 1. Verified technology baseline

| Layer | Technology | Evidence |
|---|---|---|
| Backend framework | Laravel 13.45.0 (`^13.40`) | `composer.json`, `composer.lock` |
| Language | PHP 8.5 (`^8.5`) | `composer.json`, lock platform |
| API authentication | Laravel Sanctum 4.3.3 | `composer.json`, `config/sanctum.php` |
| Production database | MySQL 8.4 | Production Compose reference; migrations use MySQL-compatible schema |
| Test/local database | SQLite | `phpunit.xml`, `config/database.php` fallback |
| Queue/cache | Redis + Laravel queue worker | Production Compose reference; `queue:work` worker |
| Object storage | S3-compatible object storage | `config/filesystems.php`, `PdfCertificateService` |
| Production frontend | Next.js 16.4.6, React 19.3.0, TypeScript 5.9.3 | `templet/package.json`, lockfile |
| Frontend runtime | Next.js standalone Node server | `templet/next.config.ts` |
| BFF | Next.js route handlers with HttpOnly cookie | `templet/src/app/api/**` |
| PDF/QR | FPDF/FPDI/TCPDF, endroid/qr-code | `composer.json`, `PdfCertificateService` |
| API docs tooling | L5-Swagger | `composer.json` |
| Deployment | Docker images, Nginx, container registry, private hosting | CI/deployment configuration (high level) |

## 2. System context

```mermaid
flowchart TB
    subgraph Clients["Clients"]
        Browser["Browser<br/>Arabic RTL UI"]
        CAD["CAD plugins<br/>SketchUp / AutoCAD / Maxtree"]
    end

    subgraph Next["Next.js 16 standalone frontend"]
        UI["App Router pages<br/>public, student, admin, tools"]
        BFF["BFF route handlers<br/>/api/auth/*<br/>/api/v1/[...path]"]
        Cookie[("HttpOnly academy_session<br/>cookie")]
    end

    subgraph Laravel["Laravel 13 API"]
        Web["Web routes<br/>legacy redirects"]
        API["REST API /api/v1"]
        MW["Sanctum + admin/ability middleware"]
        Controllers["Controllers"]
        Services["Domain services"]
        Models["Eloquent models"]
        Policies["Policies / Gates"]
        Jobs["Queued jobs"]
    end

    subgraph Data["Data and async"]
        MySQL[("MySQL 8.4<br/>production")]
        Redis[("Redis<br/>queue/cache")]
        Worker["Queue worker"]
        Storage[("S3-compatible<br/>object storage")]
    end

    Browser --> UI
    UI --> BFF
    BFF <--> Cookie
    BFF -->|"Bearer token from cookie"| API
    CAD -->|"Scoped Sanctum token"| API
    Web --> UI
    API --> MW --> Controllers --> Services --> Models --> MySQL
    Controllers --> Policies
    Services --> Jobs
    Jobs --> Redis
    Redis --> Worker
    Worker --> MySQL
    Worker --> Storage
```

## 3. Frontend/backend separation

- The production frontend is a **Next.js 16 standalone application** in `templet/`.
- Laravel serves the API and legacy web redirects; it is not the primary UI.
- The browser talks to Next.js route handlers, which act as a backend-for-frontend (BFF).
- The BFF stores the Laravel Sanctum token in an HttpOnly cookie and forwards it as a Bearer token.
- CAD plugin clients call Laravel directly with scoped Sanctum tokens.
- The public showcase is a separate static Next.js export; it has no BFF, API, or production data.

## 4. Application layers

| Layer | Responsibility | Evidence |
|---|---|---|
| Next.js App Router | Public, student, admin, tools and certificate pages | `templet/src/app` |
| BFF | Cookie/token bridge, origin checks, error normalization | `templet/src/app/api/**` |
| Laravel routing | Versioned API, public verification, CAD endpoints, legacy redirects | `routes/api.php`, `routes/web.php` |
| Middleware | Sanctum, admin guard, CAD token abilities, security headers | `app/Http/Middleware` |
| Validation | Inline validation and Form Requests | controllers, `app/Http/Requests` |
| Services | Enrollment, rounds, projects, certificates, licensing, tools | `app/Services` |
| Models | Eloquent domain model with UUID public identifiers | `app/Models` |
| Policies/Gates | Course, round, enrollment, project, certificate, tool authorization | `app/Policies`, `AppServiceProvider` |
| Jobs/commands | Certificate PDFs, round auto-close, notifications, consent outbox | `app/Jobs`, `app/Console/Commands` |

## 5. API communication

- Browser calls same-origin Next.js BFF routes.
- BFF forwards to Laravel's `/api/v1` with the token from `academy_session`.
- BFF enforces same-origin checks on mutations and normalizes Arabic error messages.
- Laravel returns JSON; exceptions are rendered as JSON for `api/*` and `v1/*`.
- Some endpoints are public: course catalog, public gallery, instructors, certificate verification,
  and tool downloads. Authenticated student/admin routes use Sanctum.
- Plugin routes use scoped Sanctum abilities (`sketchup`, `autocad`, `maxtree`).

## 6. Authentication and authorization boundaries

- Sanctum token login, with browser tokens created for the configured session lifetime.
- BFF cookie is HttpOnly, Secure in production, SameSite=Lax, and cleared on logout/401.
- Laravel `auth:sanctum,web` protects student/admin API groups.
- `AdminMiddleware` checks `is_admin`; policies scope course admins to assigned courses.
- Supervisor, course admin, tools manager, and student ownership rules are enforced server-side.
- Frontend navigation visibility is a UX layer, not the authorization boundary.
- See [Authentication](AUTHENTICATION.md) and [Authorization](AUTHORIZATION.md).

## 7. Background processing

- Certificate PDF generation is queued (`GenerateCertificatePdfJob`).
- Production runs Redis and a dedicated Laravel queue worker.
- `rounds:auto-close` runs every minute via the scheduler.
- Certificate eligibility notifications and consent outbox commands exist as backfill/processing
  commands.
- See [Queue Processing](QUEUE-PROCESSING.md).

## 8. Data and storage

- MySQL 8.4 is the production database; SQLite is used only for tests/local fallback.
- Certificate PDFs and project assets use S3-compatible object storage in production.
- The database stores domain records, certificate metadata, audit logs, jobs/failed jobs, and
  notification records.
- No production records, credentials, or storage keys are published.
- See [Database Architecture](DATABASE-ARCHITECTURE.md).

## 9. Deployment boundaries (high level)

- Next.js runs as a standalone Node server.
- Laravel runs as a separate application service with API access.
- Nginx fronts the deployment; Redis and a queue worker run alongside the app.
- MySQL 8.4 is managed as a production database service.
- CI builds immutable images and publishes to a container registry; deployment to private hosting is conditional.
- Internal hostnames, IP addresses, server paths, secrets, and operational procedures are omitted.

## 10. Production vs public showcase

| Dimension | Production Academy | Public showcase |
|---|---|---|
| Source | Private Laravel + Next.js | Public independent Next.js static app |
| Backend | Laravel 13 API | None |
| Database | MySQL 8.4 | Synthetic browser state |
| Auth | Sanctum + HttpOnly BFF cookie | No authentication |
| Authorization | Middleware + policies | Role-switch UI simulation |
| Queue | Redis + worker | No queue |
| Certificates | PDF generation + verification | Simulated SVG/QR preview |
| Deployment | Docker/Nginx private hosting | Vercel static export |

## 11. Confirmed vs not documented

| Area | Status |
|---|---|
| Laravel 13, Next.js 16, Sanctum, BFF cookie bridge | Verified in source |
| MySQL 8.4 production, SQLite tests | Verified in deployment/schema/test configuration |
| Redis + queue worker | Verified in production deployment reference |
| Certificate PDF job and round auto-close schedule | Verified in source |
| Exact worker count, server topology, private hostnames | Not published |
| Payment, attendance, exam, gradebook modules | Not found |

See [Backend Architecture](BACKEND-ARCHITECTURE.md), [Frontend Architecture](FRONTEND-ARCHITECTURE.md),
and [Business Logic](BUSINESS-LOGIC.md).

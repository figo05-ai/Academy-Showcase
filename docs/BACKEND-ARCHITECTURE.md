# Backend Architecture

This document describes the production Laravel backend. The source is private and was inspected
read-only; no production code is reproduced here.

## 1. Runtime and structure

| Item | Value |
|---|---|
| Framework | Laravel 13.45.0 |
| PHP | `^8.5` (lock platform 8.5.0) |
| API auth | Sanctum 4.3.3 |
| Database | MySQL 8.4 production; SQLite tests |
| Queue | Redis-backed worker in production |
| Storage | S3-compatible object storage |
| PDF/QR | FPDF/FPDI/TCPDF, endroid/qr-code |
| API docs | L5-Swagger installed |

```text
app/
├── Console/Commands/        # round auto-close, certificate backfills, imports
├── Http/
│   ├── Controllers/Api/V1/  # public, student, admin, CAD, certificate APIs
│   ├── Middleware/          # admin, CAD abilities, security headers
│   ├── Requests/            # validation for courses, sessions, projects, certificates
│   └── Resources/           # API transformations
├── Jobs/                    # certificate PDF generation
├── Models/                  # Eloquent domain model
├── Policies/                # course/round/enrollment/project/certificate/tool access
├── Providers/               # policy registration, trusted proxies, storage guards
└── Services/                # domain workflows and integrations
```

## 2. Request lifecycle

```mermaid
sequenceDiagram
    autonumber
    participant Browser
    participant BFF as Next.js BFF
    participant Route as Laravel route
    participant Auth as Sanctum / admin / ability middleware
    participant Request as Form Request or inline validation
    participant Controller
    participant Policy as Policy / Gate
    participant Service
    participant Model as Eloquent model
    participant DB as MySQL

    Browser->>BFF: same-origin request + HttpOnly cookie
    BFF->>Route: Bearer token forwarded
    Route->>Auth: authenticate and authorize
    Auth-->>Route: user or 401/403
    Route->>Request: validate payload
    Request-->>Route: validated data or 422
    Route->>Controller: invoke action
    Controller->>Policy: authorize resource action
    Policy-->>Controller: allow or 403
    Controller->>Service: domain operation
    Service->>DB: transaction / query / lock
    DB-->>Service: result
    Service-->>Controller: model / result
    Controller-->>Browser: JSON resource or download
```

## 3. Controllers

Controllers are organized by API area:

| Area | Examples |
|---|---|
| Academy auth/dashboard | Login, register, profile, student dashboard, admin overview |
| Courses | Course CRUD, sessions, topics, catalog comparison |
| Rounds | Round CRUD, lifecycle, project requirements |
| Invitations/enrollment | Invitation links, link enrollment, manual enrollment |
| Projects | Student submission, admin review, extensions, publication |
| Certificates | Eligibility, claims, issuance, templates, download grants, verification |
| Tools/CAD | Tool CMS, versions, media, activation, AutoCAD/SketchUp/Maxtree licensing |
| Administration | Users, roles, CAD licenses, audit logs, queue failures |

Controllers delegate to services for transactions and domain rules. They do not contain the full
business logic for enrollment, rounds, projects, or certificates.

## 4. Validation and exception handling

- Form Requests cover course/session/project/certificate/tool operations.
- Some controllers use inline `$request->validate(...)` for workflow actions.
- Validation failures return `422` with Arabic messages and field errors.
- `bootstrap/app.php` renders JSON for `api/*` and `v1/*`:
  - `401` unauthenticated
  - `403` unauthorized
  - `404` missing resource / invalid certificate
  - `422` validation
  - `429` throttled
  - `500` sanitized server error
- Known Arabic domain exceptions are preserved when safe; SQL/stack details are not exposed.

## 5. Services and business boundaries

Confirmed services include:

- `CourseService` — scoped course listing, creation/update, sessions, topics, audit.
- `RoundService` — round creation, lifecycle, project requirements, auto-close.
- `EnrollmentService` / `InvitationLinkService` — invitation validation, capacity, enrollment.
- `ProjectSubmissionService` — submission revisions, review, extensions, publication.
- `CertificateEligibilityService` / `CertificateIssuanceService` — eligibility, claims, numbering,
  template snapshots, PDF dispatch.
- `CertificateDownloadService` / `PdfCertificateService` — grants, signed download, PDF/QR rendering.
- `CertificateNotificationService` / `ConsentOutboxService` — in-app notification and consent outbox.
- Licensing services — AutoCAD, SketchUp, Maxtree device/license workflows.
- Tools services — CMS content, files, activation providers.

There is no repository pattern. Services use Eloquent models directly. No domain event/listener
system was found; audit logging and some side effects are explicit service/job calls.

## 6. Models and relationships

Core models:

| Model | Relationships |
|---|---|
| `User` | courses, sessions, round enrollments, submissions, certificate requests, certificates, assigned courses, CAD licenses |
| `Course` | sessions, topics, instructors, users, rounds, course admins, certificate templates, questionnaire questions |
| `Round` | course, project requirement, invitation links, enrollments, submissions, certificate requests, certificates |
| `RoundEnrollment` | round, user, invitation link, project submission, certificate request |
| `StudentProjectSubmission` | round, user, revisions, latest revision, review logs |
| `CertificateRequest` | enrollment, user, round, certificate |
| `Certificate` | request, user, round, course, template, download grants, questionnaire/evaluation |
| `CertificateTemplate` | course, certificates |
| `Tool` | versions, media, specs, features, installation steps, FAQs, activation config/events |

Public identifiers are UUIDs. Models use route binding by UUID for public APIs; numeric IDs are
retained only for legacy/admin/CAD paths.

## 7. Middleware and authorization

- `auth:sanctum,web` protects student and admin APIs.
- `AdminMiddleware` requires `is_admin`.
- CAD ability middleware (`EnsureSketchupTokenAbility`, `EnsureAutocadTokenAbility`,
  `EnsureMaxtreeTokenAbility`) protects plugin routes.
- `SecurityHeadersMiddleware` is appended to web and API groups.
- Policies are registered in `AppServiceProvider` for Course, Round, RoundInvitationLink,
  RoundEnrollment, StudentProjectSubmission, Certificate, Tool, and ToolVersion.
- See [Authorization](AUTHORIZATION.md).

## 8. Transactions and concurrency

Services use `DB::transaction` and `lockForUpdate` for critical workflows:

- invitation enrollment locks the link and round, checks capacity, and increments counters;
- round creation/update locks the course/round;
- project submission/review locks the submission;
- certificate issuance locks the request and allocates a sequence atomically;
- certificate download consumes a grant atomically under a row lock.

This is a materially transactional backend, not a frontend-only simulation.

## 9. Persistence and storage

- MySQL stores domain rows, audit logs, notifications, jobs/failed jobs, and certificate metadata.
- Certificate PDFs and project files are stored on S3-compatible object storage in production.
- The certificate PDF job is idempotent and records storage disk/path/hash/generation time.
- Production storage configuration fails clearly if required S3 credentials are absent.

## 10. Patterns and non-patterns

| Pattern | Status |
|---|---|
| MVC + service layer | Confirmed |
| Form Request validation | Confirmed |
| Policy/Gate authorization | Confirmed |
| UUID public routing | Confirmed |
| DB transactions + row locks | Confirmed |
| Queued certificate PDFs | Confirmed |
| Repository pattern | Not found |
| Domain events/listeners | Not found |
| Multi-tenant isolation framework | Not found |

See [API Design](API-DESIGN.md), [Database Architecture](DATABASE-ARCHITECTURE.md), and
[Business Logic](BUSINESS-LOGIC.md).

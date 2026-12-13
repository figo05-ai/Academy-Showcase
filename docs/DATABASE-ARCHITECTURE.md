# Database Architecture

This document describes the production Academy data model at a sanitized level. No records,
credentials, or personal data are included.

## 1. Engines

| Environment | Engine |
|---|---|
| Production | MySQL 8.4 |
| Tests | SQLite in-memory |
| Local development | SQLite fallback |

Production uses MySQL 8.4. SQLite is used only for automated tests and local fallback; it is not the
production database.

## 2. Core entity model

```mermaid
erDiagram
    USER ||--o{ COURSE_USER : enrolls
    COURSE ||--o{ COURSE_USER : has
    USER ||--o{ SESSION_USER : completes
    SESSION ||--o{ SESSION_USER : has
    COURSE ||--o{ SESSION : contains
    COURSE ||--o{ ROUND : schedules
    ROUND ||--o{ ROUND_ENROLLMENT : receives
    USER ||--o{ ROUND_ENROLLMENT : holds
    ROUND ||--o{ ROUND_INVITATION_LINK : invites
    ROUND ||--o{ STUDENT_PROJECT_SUBMISSION : requires
    USER ||--o{ STUDENT_PROJECT_SUBMISSION : submits
    STUDENT_PROJECT_SUBMISSION ||--o{ PROJECT_SUBMISSION_REVISION : has
    PROJECT_SUBMISSION_REVISION ||--o{ PROJECT_SUBMISSION_FILE : contains
    STUDENT_PROJECT_SUBMISSION ||--o{ PROJECT_REVIEW_LOG : reviewed
    ROUND_ENROLLMENT ||--o| CERTIFICATE_REQUEST : requests
    CERTIFICATE_REQUEST ||--o| CERTIFICATE : issues
    COURSE ||--o{ CERTIFICATE_TEMPLATE : defines
    CERTIFICATE ||--o{ CERTIFICATE_DOWNLOAD_GRANT : grants
    USER ||--o{ AUDIT_LOG : performs

    USER {
        bigint id PK
        char uuid UK
        string name
        string email UK
        boolean is_admin
        boolean is_supervisor
        boolean can_manage_tools
        boolean is_active
        string official_english_name
    }

    COURSE {
        bigint id PK
        char uuid UK
        string title
        decimal price
        boolean is_published
        boolean is_featured
        string catalog_placement
        string training_program
    }

    SESSION {
        bigint id PK
        bigint course_id FK
        string title
        int order_number
    }

    ROUND {
        bigint id PK
        char uuid UK
        bigint course_id FK
        int round_number
        enum status
        int capacity
        int enrolled_count
        datetime start_date
        datetime end_date
        boolean is_project_required
    }

    ROUND_ENROLLMENT {
        bigint id PK
        char uuid UK
        bigint round_id FK
        bigint user_id FK
        enum status
        datetime enrolled_at
    }

    STUDENT_PROJECT_SUBMISSION {
        bigint id PK
        char uuid UK
        bigint round_id FK
        bigint user_id FK
        enum status
        int current_revision_number
        boolean is_published_to_works
    }

    CERTIFICATE_REQUEST {
        bigint id PK
        char uuid UK
        bigint round_enrollment_id FK
        bigint user_id FK
        enum status
        enum eligibility_source
    }

    CERTIFICATE {
        bigint id PK
        char uuid UK
        string certificate_number UK
        bigint user_id FK
        bigint course_id FK
        bigint round_id FK
        enum claim_status
        boolean is_active
        string pdf_storage_path
    }
```

Additional production tables include course topics, instructors, course-instructor pivots, round
project requirements, project revisions/files/review logs, certificate templates/download grants,
questionnaires, admin course assignments, audit logs, tools CMS tables, CAD licenses, notifications,
jobs/failed jobs, cache/sessions, and Sanctum tokens.

## 3. Keys, constraints and indexes

Confirmed constraints include:

- numeric primary keys plus unique public UUIDs on domain models;
- unique `users.email`;
- unique `rounds(course_id, round_number)`;
- unique `round_enrollments(round_id, user_id)`;
- unique `certificate_requests.round_enrollment_id`;
- unique `certificates.certificate_number`, `certificates.uuid`, `certificates.numeric_sequence`;
- unique `certificate_templates`/tool slugs where defined;
- foreign keys with restrictive/nullable delete behavior on core relations;
- status and course/status/type indexes on rounds;
- active/claim/publication indexes on certificates, enrollments, and submissions;
- audit log indexes on admin, entity, and created time.

The schema uses foreign-key constraints for core domain tables, not only application-level checks.

## 4. Transactions and concurrency

The production services use database transactions and row locks for high-risk operations:

| Workflow | Concurrency control |
|---|---|
| Invitation enrollment | lock invitation link + round, unique enrollment, capacity counter |
| Round create/update | lock course/round, unique round number, capacity guard |
| Project submit/review | lock submission, revision locking, status guard |
| Certificate issuance | lock request, atomic sequence, unique certificate number |
| Certificate download | lock grant, single-use consumption, expiry check |
| Claim approval | transaction + audit log |

This is a transactional backend, not a browser-only simulation.

## 5. Data integrity

- UUIDs are the public route identifiers; numeric IDs remain for legacy/admin/CAD paths.
- Enrollment capacity is stored as `enrolled_count` and guarded under a row lock.
- Certificate issuance is idempotent per request and allocates a sequence atomically.
- Certificate PDF metadata includes storage disk/path/hash/generation time.
- Audit logs record admin actions with old/new values and request metadata.
- Project review logs preserve revision decisions.
- Invitation tokens are stored as SHA-256 hashes, not raw tokens.

## 6. Storage boundaries

- MySQL stores domain records, audit/notification rows, certificate metadata, and queue tables.
- Certificate PDFs and project files live in S3-compatible object storage in production.
- The database does not store raw certificate PDFs or installer binaries.
- No production storage keys, bucket credentials, or signed URLs are published.

## 7. Modeling decisions

| Decision | Effect |
|---|---|
| Separate `courses` and `rounds` | A course can run multiple cohorts with independent capacity/dates |
| Enrollment unique per round/user | Prevents duplicate seats; cancellation/reactivation is explicit |
| Submission unique per round/user | One project record with revision history |
| Certificate request unique per enrollment | One credential request per completed enrollment |
| Template snapshots on certificates | Historical certificates keep their layout/version |
| Download grants | Single-use/short-lived certificate download entitlements |
| Audit logs | Admin action trace with old/new values |
| Tools CMS + activation tables | Public tool catalog and CAD device/licensing workflows |

## 8. Production vs showcase database

| Production | Showcase |
|---|---|
| MySQL 8.4 | No database |
| Laravel migrations/FKs/transactions | Typed synthetic seed |
| Server-side records | Browser `localStorage` |
| Audit logs | Demo activity feed |
| S3 certificate PDFs | Simulated SVG certificate |

The showcase ER model is a simplified synthetic analogue, not the production schema.

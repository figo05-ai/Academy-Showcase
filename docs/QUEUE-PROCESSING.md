# Queue and Background Processing

This document describes the asynchronous processing confirmed in the production Academy backend.

## 1. Queue infrastructure

| Item | Value |
|---|---|
| Queue framework | Laravel Queue |
| Production queue backend | Redis (provisioned in production) |
| Worker | Dedicated `queue:work` service |
| Worker flags | `--tries=3 --timeout=90` |
| Scheduler | Laravel scheduler |
| Horizon | **Not installed** |
| Failed jobs | Database `failed_jobs` |
| Artifact storage | S3-compatible object storage |

The production deployment includes a Redis service and a dedicated queue worker. The checked-in
queue configuration supports database and Redis drivers; local/test environments use the simpler
drivers. The exact environment connection value is not published.

## 2. Jobs

| Job | Purpose | Configuration |
|---|---|---|
| `GenerateCertificatePdfJob` | Render certificate PDF + QR and store metadata | `ShouldQueue`, 3 tries, 5s backoff, 60s timeout |

There is no general report-export job in the inspected backend. Certificate PDF generation is the
primary queued domain job.

## 3. Dispatch lifecycle

```mermaid
sequenceDiagram
    autonumber
    participant Service as CertificateIssuanceService
    participant DB as MySQL
    participant Queue as Redis queue
    participant Worker
    participant Job as GenerateCertificatePdfJob
    participant PDF as PdfCertificateService
    participant Storage as S3-compatible storage

    Service->>DB: transaction: request + certificate + grant
    Service->>Queue: dispatch afterCommit
    Queue->>Worker: reserve job
    Worker->>Job: handle()
    Job->>DB: check existing PDF (idempotency)
    Job->>PDF: render certificate + QR
    PDF->>Storage: store PDF
    Job->>DB: update disk/path/hash/generated_at
    Job-->>Worker: success
```

- Dispatch uses `afterCommit()` so a worker cannot read an uncommitted certificate.
- The job skips regeneration when a PDF path and generation timestamp already exist unless forced.
- On success it updates certificate metadata and marks the linked request issued.
- On failure it logs critical context and rethrows for Laravel retry handling.

## 4. Retry and failure handling

| Concern | Behavior |
|---|---|
| Attempts | 3 |
| Backoff | 5 seconds |
| Timeout | 60 seconds |
| Failure hook | Critical log with certificate UUID/number |
| Failed jobs | Stored in `failed_jobs` |
| Admin controls | Failed-job list, retry, retry-all, flush, delete |
| Idempotency | Existing PDF metadata prevents duplicate rendering |

The supervisor queue-management API exposes failed-job operations. The exact worker count and
infrastructure topology are not documented.

## 5. Scheduled and command work

| Command | Purpose | Scheduling |
|---|---|---|
| `rounds:auto-close` | Close active rounds past their end datetime in Africa/Cairo | Every minute |
| `certificates:notify-eligible` | Backfill in-app eligibility notifications | Command/backfill |
| `certificate/import/sync` commands | Import templates/tools, sync layouts, backfill UUIDs | Operational commands |
| `ProcessConsentOutboxCommand` | Process pending consent outbox records | Command/outbox workflow |

Only `rounds:auto-close` is registered in the inspected scheduler. Other commands are available for
operational/backfill use; they are not claimed as scheduled unless configured elsewhere.

## 6. Artifact storage and delivery

- Certificate PDFs are stored on S3-compatible object storage.
- The database stores disk/path/hash/generated timestamp, not the PDF bytes.
- Download grants are database records with token hashes and expiry/single-use semantics.
- PDF streaming is handled by the API, not by exposing storage credentials.
- No bucket names, keys, endpoints, or signed URLs are published.

## 7. Synchronous vs asynchronous

| Operation | Execution |
|---|---|
| Login, CRUD, validation, policy checks | Synchronous |
| Invitation enrollment / round lifecycle | Synchronous transaction |
| Project submission/review | Synchronous transaction |
| Certificate request/issuance records | Synchronous transaction |
| Certificate PDF rendering | Asynchronous queued job |
| Certificate download | Synchronous streamed response after grant check |
| Round auto-close | Scheduled command |
| Eligibility notification backfill | Command |

## 8. Explicit non-claims

- No Horizon installation was found.
- No general report-generation queue was found.
- No email/SMS/payment worker was confirmed.
- The public showcase has no queue or worker; certificate batch progress is a browser simulation.

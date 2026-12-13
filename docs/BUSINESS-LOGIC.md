# Business Logic

This document describes verified production Academy workflows. The public showcase simulates a
subset of these workflows with synthetic data.

## 1. Programs and courses

**Objective:** publish training programs with curriculum, instructors, pricing, and certificate
templates.

**Production flow:**

1. A supervisor creates a course through the admin API.
2. `CourseService` runs in a DB transaction, stores the course/image, syncs instructors/topics, and
   writes an audit log.
3. Course admins are assigned separately; only supervisors can create/delete courses or assign
   course admins.
4. Sessions are ordered and managed through course/session endpoints.
5. Course publication/featured flags control catalog visibility.

**Showcase:** a static catalog with eight synthetic programs, local search/filtering, and simulated
create/edit flows.

## 2. Cohorts and enrollment

```mermaid
stateDiagram-v2
    [*] --> draft
    draft --> active
    active --> closed
    closed --> active: reopen
    closed --> archived
    archived --> closed: restore
    archived --> [*]
```

**Round rules:**

- A round belongs to one course; course/type cannot change after creation.
- Round number is unique per course.
- Capacity is mandatory; capacity cannot drop below occupied seats.
- Project-required setting cannot change after enrollments exist.
- Dates are interpreted in the `Africa/Cairo` business timezone.
- Archived rounds block student workflows.
- `rounds:auto-close` closes expired active rounds every minute.

**Enrollment flow:**

```mermaid
sequenceDiagram
    autonumber
    actor Student
    participant Page as Invitation page
    participant API
    participant Link as InvitationLinkService
    participant Enroll as EnrollmentService
    participant DB as MySQL

    Student->>Page: open invitation token
    Page->>API: validate token
    API->>Link: hash token, load link/round/course
    Link-->>Page: course/round/capacity state
    Student->>API: enroll
    API->>Enroll: enrollViaLink(student, token)
    Enroll->>DB: transaction + lock link/round
    Enroll->>DB: check existing enrollment, link validity, capacity
    Enroll->>DB: create enrollment, increment counters, attach course pivot
    Enroll->>DB: audit log
    Enroll-->>Student: active enrollment
```

- Invitation tokens are random and stored as SHA-256 hashes.
- Links have expiry, max uses, suspension/revocation, and usage reporting.
- Enrollment is idempotent for an already-active student.
- A cancelled enrollment requires admin reactivation.
- Manual admin enrollment does not consume invitation quota.

**Showcase:** draft/active/closed/archived UI, capacity, synthetic invitation code, and local
enrollment guards.

## 3. Sessions and learning progress

- `course_user` tracks course enrollment status; `session_user` tracks completed sessions.
- Course sessions are ordered and can be managed by assigned course admins.
- Production progress is based on completion records, not a stored percentage on the enrollment.
- The showcase derives a progress percentage from completed synthetic session ids for display.

## 4. Student projects and review

```mermaid
stateDiagram-v2
    [*] --> submitted
    submitted --> under_review
    submitted --> approved
    submitted --> rejected
    under_review --> approved
    under_review --> rejected
    rejected --> resubmitted
    resubmitted --> under_review
    resubmitted --> approved
    resubmitted --> rejected
    approved --> [*]
```

**Submission:**

- One submission per round/user.
- The student submits a revision with required image counts and optional files.
- Previous revision must be reviewed before a new one is allowed.
- Resubmission count is limited by the round requirement (`max_resubmissions`).
- Deadline windows, grace periods, and individual extensions are enforced.
- Submission creates revision/file records and audit entries.

**Review:**

- Assigned course admin/supervisor reviews the latest revision.
- Decision: approve, approve-and-publish, or reject with feedback.
- Review logs preserve decision, notes, reviewer, and revision.
- Approval can trigger certificate eligibility handling.
- Published projects appear in the public gallery only after approval.

**Showcase:** local draft/submit/review/approve/reject/publish flow with synthetic data; no file
upload, deadline service, or server review log.

## 5. Certificate eligibility and issuance

```mermaid
sequenceDiagram
    autonumber
    actor Admin
    participant API
    participant Issuance as CertificateIssuanceService
    participant DB as MySQL
    participant Job as GenerateCertificatePdfJob
    participant Storage

    Admin->>API: approve project / manual eligibility
    API->>Issuance: create/approve certificate request
    Issuance->>DB: transaction + lock request
    Issuance->>DB: allocate certificate number/sequence
    Issuance->>DB: snapshot template/version and student/course names
    Issuance->>DB: create certificate + download grant
    Issuance->>Job: dispatch after commit
    Job->>Storage: render PDF + QR
    Job->>DB: store disk/path/hash/generated_at
    API-->>Admin: issued certificate
```

- Eligibility can come from project approval, manual admin eligibility, or an exception.
- A locked official English name is required before issuance.
- Certificate number/sequence allocation is atomic.
- Certificate template layout is snapshotted for historical consistency.
- PDF generation is asynchronous and idempotent.
- Certificate downloads require ownership, an active grant, and a completed questionnaire.
- Grants are single-use/short-lived; streaming consumes them atomically.
- Public verification by UUID or certificate number returns only safe fields; inactive certificates
  return no valid credential.

**Showcase:** eligibility/issue/claim/preview/download are simulated with local state and a
decorative QR; no production PDF, registry, or download grant.

## 6. Public certificate verification

- Verification by UUID: active certificate only; returns safe certificate fields.
- Verification by number: valid/inactive status; inactive returns no student data.
- Verification is rate-limited and returns a consistent “No Valid Certificate Found” for missing
  records.
- The showcase implements a local synthetic analogue with `MADAR-CERT-*` codes.

## 7. Administrative workflows

- Course/round/enrollment/project/certificate administration with policies and audit logs.
- User directory, role flags, course assignments, and CAD license administration.
- Tools CMS: draft/publish/archive, versions, media, activation providers, download events.
- Queue failed-job inspection/retry/flush for supervisors.
- Audit log listing and per-entity history.

## 8. Production vs showcase

| Workflow | Production | Showcase |
|---|---|---|
| Course/round management | Laravel + MySQL + policies | Local state |
| Invitation enrollment | Hashed token + transaction + capacity | Synthetic code + local guards |
| Project submission | Files + revisions + deadlines + audit | Links + local revisions |
| Certificate issuance | Sequence + template snapshot + PDF job | Local status transitions |
| Certificate download | S3 PDF + single-use grant + questionnaire gate | Browser SVG |
| Verification | Server registry + rate limits | Local synthetic registry |
| Administration | Policies + audit logs + queue controls | UI simulation |

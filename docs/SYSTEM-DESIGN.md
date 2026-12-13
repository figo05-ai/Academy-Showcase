# Showcase System Design

This document describes the synthetic showcase domain model. The production Academy domain and
workflows are documented in [Business Logic](BUSINESS-LOGIC.md), [Database Architecture](DATABASE-ARCHITECTURE.md),
and [Production Architecture](PRODUCTION-ARCHITECTURE.md).

This document reflects the synthetic demo, not the production Academy system.

## 1. Domain model

```mermaid
erDiagram
    INSTRUCTOR ||--o{ COURSE : teaches
    COURSE ||--o{ SESSION : contains
    COURSE ||--o{ ROUND : schedules
    USER ||--o{ ENROLLMENT : holds
    ROUND ||--o{ ENROLLMENT : receives
    ROUND ||--o{ PROJECT : requires
    USER ||--o{ PROJECT : submits
    COURSE ||--o{ CERTIFICATE : certifies
    ROUND ||--o{ CERTIFICATE : issues
    USER ||--o{ CERTIFICATE : earns
    USER ||--o{ ACTIVITY : performs
    USER ||--o{ NOTIFICATION : receives

    COURSE {
        string id
        string code
        string titleAr
        string titleEn
        enum category
        enum level
        number durationHours
        number price
        string instructorId
        string[] assignedAdminIds
        boolean published
        boolean featured
    }
    SESSION {
        string id
        string courseId
        number order
        enum type
        number durationMinutes
    }
    ROUND {
        string id
        string courseId
        string code
        string titleAr
        string titleEn
        enum status
        number capacity
        date startDate
        date endDate
        enum mode
        boolean projectRequired
        string invitationCode
    }
    ENROLLMENT {
        string id
        string roundId
        string userId
        enum status
        number progress
        string[] completedSessionIds
    }
    PROJECT {
        string id
        string roundId
        string userId
        string title
        string description
        string links
        enum status
        number revision
        string feedback
        boolean published
    }
    CERTIFICATE {
        string id
        string code
        string userId
        string courseId
        string roundId
        enum status
        date issuedAt
        date claimedAt
    }
    USER {
        string id
        string nameAr
        string nameEn
        string email
        string titleAr
        string titleEn
        enum role
        boolean active
        string[] assignedCourseIds
    }
```

## 2. Roles and authorization

| Capability | Student | Course admin | Supervisor |
| --- | --- | --- | --- |
| View published catalog | Yes | Yes (scoped) | Yes (all) |
| View course detail | Yes | Yes | Yes |
| Enroll in active cohort | Yes | No | No |
| Complete a session | Yes (own enrollment) | No | No |
| Submit a project | Yes (own) | No | No |
| Review projects | No | Scoped rounds | All rounds |
| Publish projects | No | Scoped rounds | All rounds |
| Create/edit programs | No | Assigned only | All |
| Create cohorts | No | Assigned only | All |
| Transition cohort status | No | Assigned only | All |
| Cancel/reactivate enrollment | No | Scoped rounds | All |
| View user directory | No | Scoped students | All users |
| Issue certificates | No | Yes (scoped) | Yes (all) |
| View audit feed | No | Yes | Yes |

Authorization is enforced by both navigation filtering and page-level guards. The demo is explicit
that these are UI simulations, not security controls.

`canManageCourse(user, course)` returns true when:

1. the user is a supervisor, or
2. the user is a course admin and either the course lists them in `assignedAdminIds` or the user
   lists the course in `assignedCourseIds`.

`visibleCourses(state, user)` applies that rule for admins and returns published courses for
students.

## 3. Cohort lifecycle

```mermaid
stateDiagram-v2
    [*] --> draft
    draft --> active
    active --> closed
    closed --> active
    closed --> archived
    archived --> [*]
```

- Only `draft → active`, `active → closed`, `closed → active`, and `closed → archived` are allowed.
- The UI renders only valid transitions for the current state.
- Archived cohorts are terminal.
- Students never see draft cohorts.

## 4. Enrollment

```mermaid
flowchart TD
    Start["Student opens /rounds"] --> Visible{"Cohort active?"}
    Visible -- No --> Blocked["Enrollment unavailable"]
    Visible -- Yes --> Duplicate{"Already enrolled?"}
    Duplicate -- Yes --> Already["Show enrolled badge"]
    Duplicate -- No --> Seats{"Seats remaining?"}
    Seats -- No --> Full["Show full state"]
    Seats -- Yes --> Create["Create active enrollment"]
    Create --> Persist["Persist to localStorage"]
    Create --> Log["Append activity entry"]
```

Rules:

- Capacity counts only `active` enrollments. `cancelled` records do not consume seats.
- `cancelled` enrollments can be reactivated by an admin; reactivation can exceed capacity in the
  demo and is labelled as simulated behaviour.
- `completed` enrollments still appear in student progress and certificate eligibility.
- Enrollment is idempotent from the UI: a second attempt returns `already-enrolled`.

## 5. Progress

Progress is derived, not stored independently:

```text
progress = round(completedSessionIds.length / courseSessions.length × 100)
```

- Students toggle sessions from course detail.
- Completing all sessions marks the enrollment `completed` and creates an `eligible` certificate if
  one does not already exist for that user and course.
- The dashboard averages progress across non-cancelled enrollments.

## 6. Graduation projects

```mermaid
stateDiagram-v2
    [*] --> draft
    draft --> submitted: student submits
    submitted --> approved: admin approves
    submitted --> rejected: admin requests changes
    rejected --> submitted: student resubmits
    approved --> published: admin publishes
    published --> approved: admin unpublishes
```

- A student has at most one project per cohort.
- Saving keeps the project in `draft`; submitting increments `revision`, stamps `submittedAt`, and
  clears previous feedback.
- The review UI requires non-empty feedback before a decision. Approval and rejection both notify the student; the provider action itself does not validate the string.
- `under_review` exists in the model and the admin queue, but the current UI does not set it.
- Only approved projects can be published to the gallery.
- Publishing sets status to `published`; unpublishing returns it to `approved`.

## 7. Certificates

```mermaid
stateDiagram-v2
    [*] --> eligible: enrollment completed
    eligible --> issued: admin issues
    eligible --> claimed: student claims
    issued --> [*]: preview / download
    claimed --> [*]
```

- Eligibility is computed from a completed enrollment or 100% progress in any round of the course.
- Issuing stamps `issuedAt`, appends an audit entry, and notifies the student.
- The student certificate page exposes the claim action for `eligible` records; claiming stamps
  `claimedAt` directly. It does not require an intermediate `issued` state.
- `claimCertificate` has no status guard of its own; the page UI limits the action to `eligible`.
- Issued certificates show preview/download; the UI has no `issued → claimed` transition.
- Public verification accepts `issued` and `claimed` only. `eligible` records are not valid
  credentials yet.
- Certificate codes are compared case-insensitively after trimming whitespace.

## 8. Certificate verification flow

```mermaid
sequenceDiagram
    participant Visitor
    participant Page as /verify
    participant State as DemoProvider
    participant Domain as verifiedCertificate

    Visitor->>Page: enter code
    Page->>Domain: verifiedCertificate(state, code)
    Domain->>State: find certificate by code
    alt issued or claimed
        Domain-->>Page: certificate + course + student
        Page-->>Visitor: valid result, details, simulated QR
    else unknown or eligible-only
        Domain-->>Page: undefined
        Page-->>Visitor: not found
    end
```

The QR glyph is a deterministic decorative matrix derived from the code. It is **not** a scannable
QR encoding and is labelled `SIMULATED` in the UI.

## 9. Activity and notifications

- Mutating actions append an `Activity` record with actor, action, target, timestamp, and tone.
- Notifications are addressed to a user id and carry an unread flag and a destination route.
- Marking one or all notifications read updates state and persists.
- The dashboard shows scoped activity; the admin activity tab shows the full feed.

## 10. Data integrity in the demo

- All ids are stable and unique; unit tests assert referential integrity across enrollments,
  projects, and certificates.
- The dataset is deterministic; there are no random values at module load.
- New records use timestamp-plus-random ids only at interaction time, and are persisted.
- A schema version guards against incompatible stored state.

## 11. Deliberate omissions

Not implemented because the inspected production platform did not expose them as product modules:

- payments, invoicing, subscriptions
- attendance tracking
- exams, quizzes, question banks
- general assignments and a gradebook
- instructor accounts or an instructor portal
- real file uploads (projects store links only)
- real PDF generation or QR encoding

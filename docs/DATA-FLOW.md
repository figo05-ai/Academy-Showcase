# Showcase Data Flow

This document follows the showcase's client-side transitions in `src/context/DemoStore.tsx` and the
pages that call them. There is no server, database, queue, or background worker in the showcase.

Production workflows are documented in [Business Logic](BUSINESS-LOGIC.md) and [API Design](API-DESIGN.md).

## 1. State boundary

```mermaid
flowchart LR
    Page[Route component] -->|calls action| Store[DemoProvider]
    Store -->|validates + computes| Next[Next DemoState snapshot]
    Next -->|setState| React[React state]
    Next -->|JSON.stringify| LS[(localStorage)]
    React -->|useDemo| Page
```

Every page reads the same `DemoState`. A project review therefore updates the admin queue, the
student project card, notifications, and the activity feed without a separate synchronization step.

## 2. Dashboard

The dashboard is derived, not stored:

| View | Derivation |
|---|---|
| Student KPIs | Non-cancelled enrollments, average `progress`, enrolled rounds, certificates for the current user |
| Next session | First incomplete session in the first active enrollment's course |
| Upcoming cohort | Active rounds with an end date in the future, sorted by start date |
| Admin KPIs | `visibleCourses`, active rounds in scope, scoped students, projects in `submitted`/`under_review` |
| Decision queue | Scoped projects awaiting review |
| Certificate queue | `eligible` certificates in the scoped course set |
| Activity | Global activity feed, sliced for the dashboard |

No dashboard value is persisted separately.

## 3. Course catalog

```mermaid
flowchart TD
    Load[Open /courses] --> Visible["visibleCourses(state, currentUser)"]
    Visible --> Student{"Role"}
    Student -- Student --> Published["Published courses only"]
    Student -- Course admin --> Assigned["Assigned courses only"]
    Student -- Supervisor --> All["All courses"]
    Published --> Filter["Client-side search + category + level"]
    Assigned --> Filter
    All --> Filter
    Filter --> Cards["Course cards"]
```

- Search matches Arabic/English title, summary, and course code.
- Category and level filters are local component state.
- The catalog count reflects the filtered set.
- A course created at runtime appears immediately because it is part of `state.courses`.
- Detail routes use `/courses/view/?id=<id>` because a static export cannot generate a page for a
  record created after build time.

## 4. Cohort enrollment

```mermaid
sequenceDiagram
    autonumber
    actor Student
    participant Page as /rounds
    participant Store as DemoProvider
    participant LS as localStorage

    Student->>Page: Click enroll
    Page->>Store: enroll(roundId)
    Store->>Store: canEnroll(state, roundId, currentUser.id)
    alt draft, duplicate, or full
        Store-->>Page: { ok: false, reason }
        Page-->>Student: error toast
    else valid
        Store->>Store: append active Enrollment + activity
        Store->>LS: persist snapshot
        Store-->>Page: { ok: true }
        Page-->>Student: enrolled badge + success toast
    end
```

Rules:

- Only `active` rounds are enrollable.
- A non-cancelled enrollment for the same user/round blocks duplicates.
- Capacity counts active enrollments only; cancelled records do not consume seats.
- Students never see draft rounds.
- Cancelling sets `status = cancelled`; reactivating sets `status = active`. Reactivation does not
  re-check capacity, so the demo can exceed capacity and labels the action as simulated.

## 5. Progress and session completion

```mermaid
stateDiagram-v2
    [*] --> active: enrollment
    active --> active: toggle session below 100%
    active --> completed: progress reaches 100%
    active --> cancelled: admin cancels
    completed --> cancelled: admin cancels
    cancelled --> active: admin reactivates
```

`toggleSession(courseId, sessionId)`:

1. Finds the current user's non-cancelled enrollment for any round of the course.
2. Toggles the session id in `completedSessionIds`.
3. Recomputes `progress = round(completed / totalSessions × 100)`.
4. Sets enrollment status to `completed` at 100%, otherwise `active`.
5. If progress reaches 100% and no certificate exists for the user/course, creates an `eligible`
   certificate for that enrollment's round.

The certificate eligibility helper (`isEligibleForCertificate`) uses a completed enrollment or
progress ≥ 100 in any round of the course. Unit tests cover this rule.

## 6. Graduation projects

```mermaid
stateDiagram-v2
    [*] --> draft: save draft
    draft --> submitted: submit
    submitted --> approved: approve with feedback
    submitted --> rejected: request changes
    rejected --> submitted: resubmit
    approved --> published: publish
    published --> approved: unpublish
```

- A student has at most one project per round.
- `saveProjectDraft` updates or creates a `draft` without changing revision or submission time.
- `submitProject` increments `revision`, stamps `submittedAt`, clears previous feedback, and adds a
  notification for the course admin.
- The admin queue includes `submitted` and `under_review`; the UI does not currently set
  `under_review`, but the status exists in the model.
- `reviewProject` requires feedback in the UI and sets `approved` or `rejected`, then notifies the
  student and appends an activity entry.
- `publishProject` only allows publishing from `approved` or `published`; unpublishing returns the
  project to `approved`.

## 7. Administration scoping

```mermaid
flowchart TD
    User[Current user] --> Role{Role}
    Role -- Supervisor --> All["All courses, rounds, users, certificates"]
    Role -- Course admin --> Scope["canManageCourse / visibleCourses"]
    Role -- Student --> Denied["Admin page access denied"]
    Scope --> Courses["Assigned courses"]
    Scope --> Rounds["Rounds of assigned courses"]
    Scope --> Enrollments["Enrollments in those rounds"]
    Scope --> Students["Students enrolled in those rounds"]
    Scope --> Certificates["Certificates for assigned courses"]
```

- `canManageCourse` returns true for supervisors, or for a course admin whose id is in the course's
  `assignedAdminIds` or whose `assignedCourseIds` contains the course.
- The admin workspace, dashboard, certificate queue, and review queue apply the same scope.
- Student access to `/admin` renders an access-denied panel.

## 8. Certificates

```mermaid
stateDiagram-v2
    [*] --> eligible: completion creates eligibility
    eligible --> issued: admin issues
    eligible --> claimed: student claims
    issued --> [*]: preview / download
    claimed --> [*]
```

Actual UI behavior:

- **Issue:** the admin certificate queue lists `eligible` records and calls `issueCertificate`,
  setting `issuedAt` and notifying the student.
- **Claim:** the student certificate page shows the claim action for `eligible` records and calls
  `claimCertificate`, setting `claimedAt` directly. It does **not** require an intermediate `issued`
  state.
- **Download:** `issued` and `claimed` records show the preview/download action; the certificate is
  rendered and downloaded as an SVG in the browser.
- `claimCertificate` itself has no status guard; the page UI is what limits the action to `eligible`.
- There is no UI transition from `issued` to `claimed`.

## 9. Public verification

```mermaid
sequenceDiagram
    autonumber
    actor Visitor
    participant Page as /verify
    participant Domain as verifiedCertificate
    participant State as DemoState

    Visitor->>Page: Enter code
    Page->>Domain: verifiedCertificate(state, code)
    Domain->>State: certificateByCode(trim + case-insensitive)
    alt status issued or claimed
        Domain-->>Page: certificate + course + student
        Page-->>Visitor: valid result + simulated QR
    else unknown or eligible-only
        Domain-->>Page: undefined
        Page-->>Visitor: not found
    end
```

The QR is a deterministic decorative matrix, not a scannable encoding, and is labelled `SIMULATED`.

## 10. Persistence and reset

```mermaid
sequenceDiagram
    autonumber
    participant Mount as Client mount
    participant Store as DemoProvider
    participant LS as localStorage

    Mount->>Store: initial render with INITIAL_STATE
    Store->>LS: read madar_academy_showcase_v1
    alt version matches
        LS-->>Store: persisted DemoState
        Store->>Store: normalize arrays and locale/role
    else missing or incompatible
        Store->>Store: use INITIAL_STATE
    end
    Store->>LS: write state after hydration and each change
    Note over Store: resetDemo removes the key and restores the seed
```

- Storage key: `madar_academy_showcase_v1`.
- Hydration happens after mount, so server markup and the first client render use `INITIAL_STATE`.
- A version mismatch falls back to the seed; malformed arrays are normalized per slice.
- Writes are best effort; storage failure leaves the demo usable in memory.
- There is no cross-tab synchronization, server sync, or migration beyond the version check.

## 11. Cross-module effects

| Action | Courses | Rounds | Enrollments | Projects | Certificates | Activity | Notifications |
|---|---|---|---|---|---|---|---|
| Create/edit course | ✓ | | | | | ✓* | |
| Create round | | ✓ | | | | ✓ | |
| Transition round | | ✓ | | | | ✓ | |
| Enroll | | | ✓ | | | ✓ | |
| Cancel/reactivate | | | ✓ | | | | |
| Toggle session | | | ✓ | | ✓* | | |
| Save/submit project | | | | ✓ | | ✓* | ✓* |
| Review project | | | | ✓ | | ✓ | ✓ |
| Publish project | | | | ✓ | | | |
| Issue certificate | | | | | ✓ | ✓ | ✓ |
| Claim certificate | | | | | ✓ | | |

`*` only when the action creates/updates the relevant record or reaches the eligibility threshold.

## 12. Invariants and limitations

- State is immutable at the action boundary; each action computes a new snapshot.
- There is no server transaction, rollback, or concurrent-user conflict handling.
- `localStorage` is user-controlled and can be edited or cleared.
- Role and page guards are UI simulations, not security controls.
- Project files are links, not uploads.
- `under_review` is modeled but not set by the current UI.
- Certificate claim is exposed for `eligible` records, not for `issued` records.

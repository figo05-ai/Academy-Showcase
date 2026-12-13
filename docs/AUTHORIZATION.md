# Authorization

This document describes the production Academy access-control model. It documents verified
enforcement and does not claim perfect isolation.

## 1. Roles and flags

| Flag / role | Scope |
|---|---|
| `is_admin` | Access to administrative APIs |
| `is_supervisor` | Global supervisor: all courses, users, tools, licensing, audit |
| `can_manage_tools` | Tools CMS access for non-supervisor admins |
| `is_active` | Account eligibility |
| Student | Authenticated non-admin user with ownership-scoped resources |

`isSupervisor()` requires both `is_admin` and `is_supervisor`. Course admins are admins scoped to
assigned courses. Tools permission is explicit; course admins do not receive it automatically.

## 2. Enforcement layers

```mermaid
flowchart TB
    Request[API request] --> BFF[Next.js BFF]
    BFF --> Sanctum{auth:sanctum,web}
    Sanctum -- No --> U[401]
    Sanctum -- Yes --> AdminRoute{Admin route?}
    AdminRoute -- No --> StudentScope[Student ownership checks]
    AdminRoute -- Yes --> AdminMW{is_admin}
    AdminMW -- No --> F[403]
    AdminMW -- Yes --> Policy{Gate / Policy}
    Policy -- No --> F
    Policy -- Yes --> Service[Scoped service operation]
    StudentScope --> Service
    Service --> DB[(MySQL)]
```

| Layer | Responsibility |
|---|---|
| Sanctum | Validates browser/plugin tokens |
| `AdminMiddleware` | Requires `is_admin` for admin API groups |
| CAD ability middleware | Restricts plugin tokens to matching tool ability |
| Policies/Gates | Resource-level course/round/project/certificate/tool checks |
| Services | Course scoping, ownership, state validation |
| BFF | Cookie bridge and origin checks; not authorization |

## 3. Policy model

Policies are registered for:

- Course
- Round
- RoundInvitationLink
- RoundEnrollment
- StudentProjectSubmission
- Certificate
- Tool
- ToolVersion

Key rules:

| Resource | Rule |
|---|---|
| Course create/delete | Supervisor only |
| Course update/sessions | Assigned course admin or supervisor |
| Round lifecycle | Assigned course admin or supervisor |
| Assign/remove course admins | Supervisor only |
| Invitation links | Assigned course admin or supervisor |
| Enrollments | Assigned course admin or supervisor |
| Project review/extend/reopen | Assigned course admin or supervisor |
| Project view | Owner, assigned admin, or published gallery |
| Certificate view | Owner, assigned course admin, or supervisor |
| Claim review/reopen/toggle | Assigned course admin or supervisor |
| English-name correction/historical import | Supervisor only |
| Tools CMS | `canManageTools()` |
| Tool versions | Supervisor only |

## 4. Student ownership

- Students can access their own dashboard, enrollments, submissions, certificates, and notifications.
- A student cannot view another student's project unless it is published to the public gallery.
- Certificate download requires ownership plus an active download grant and completed questionnaire.
- Enrollment is unique per round/user; cancellation/reactivation is admin-controlled.
- Public certificate verification exposes only safe fields, not account data.

## 5. Administrative boundaries

- Course admins see only assigned courses/rounds/enrollments/projects/certificates.
- Supervisors see all courses/users/audit logs/tools/licensing.
- Tools managers need `can_manage_tools` or supervisor status.
- CAD license administration is supervisor-only.
- Queue failed-job management is supervisor-only.
- Admin user management and audit logs are admin-only; sensitive operations are supervisor-only.

## 6. Frontend visibility vs server enforcement

- `navigation-access.ts` hides links based on the backend profile.
- The admin layout guard prevents unauthenticated/non-admin UI access.
- These are UX controls; Laravel middleware and policies enforce the API.
- A user who manipulates the browser cannot bypass server-side policy checks.
- The BFF cookie is HttpOnly, but the browser is still untrusted.

## 7. Organization/tenant scope

Academy is a single-organization LMS. The codebase does not implement a multi-tenant isolation
framework. Course-admin scope is assignment-based; it is not tenant isolation. Do not present the
showcase workspace switcher as multi-tenancy.

## 8. Showcase authorization

The public showcase has no server authorization:

- Student/Course Admin/Supervisor switching is local UI state;
- navigation filtering and access-denied panels are simulations;
- certificates, downloads, and verification are synthetic;
- there is no protected API or database.

See [Authentication](AUTHENTICATION.md) and [API Design](API-DESIGN.md).

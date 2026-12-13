# RESTful API Design

This document describes the production Academy API at a sanitized level. Endpoint examples are
illustrative and are not a complete inventory.

## 1. API surface

| Area | Purpose | Access |
|---|---|---|
| Auth | Login, register, forgot/reset, profile, logout | Public / Sanctum |
| Public catalog | Courses, instructors, gallery, tools | Public |
| Student | Dashboard, project submission, certificates, notifications | Sanctum |
| Admin | Courses, rounds, enrollments, projects, certificates, users, audit, tools | Sanctum + admin |
| Public certificates | Verification by UUID/number, download | Public / signed grant |
| CAD plugins | License status, device authorization, logout | Scoped Sanctum token |
| BFF | Browser-facing same-origin proxy | HttpOnly cookie |

The production API is versioned under `/api/v1`. The Next.js BFF exposes `/api/v1/[...path]` and
forwards to Laravel; plugin clients can use scoped Bearer tokens directly.

## 2. Request lifecycle

```mermaid
sequenceDiagram
    autonumber
    participant SPA as Next.js browser UI
    participant BFF as Next.js BFF
    participant Route as Laravel route
    participant Auth as Sanctum/admin/ability
    participant Form as Form Request / validation
    participant Controller
    participant Policy as Policy/Gate
    participant Service
    participant DB as MySQL

    SPA->>BFF: same-origin request + HttpOnly cookie
    BFF->>Route: Bearer token + request
    Route->>Auth: authenticate/authorize
    Auth-->>Route: allow or 401/403
    Route->>Form: validate
    Form-->>Route: valid or 422
    Route->>Controller: invoke
    Controller->>Policy: authorize action
    Controller->>Service: domain operation
    Service->>DB: transaction/query
    DB-->>Service: result
    Service-->>Controller: result
    Controller-->>SPA: JSON or binary response
```

## 3. HTTP semantics

| Method | Use |
|---|---|
| `GET` | Read resources, catalog, verification, downloads |
| `POST` | Login/register, create, enroll, submit, review, issue, verify |
| `PUT` | Update resources/settings |
| `PATCH` | Selective updates where used |
| `DELETE` | Delete/cancel resources |

State transitions use action endpoints (activate/close/reopen/archive, cancel/reactivate, review,
issue, claim) rather than overloading a single generic update.

## 4. Validation

Validation is split between:

- inline `$request->validate(...)` in workflow controllers;
- Form Requests for courses, sessions, projects, certificates, invitations, users, and tools.

Confirmed rules include:

- email/password and registration confirmation;
- UUID existence for public resources;
- round date ordering, capacity, and lifecycle constraints;
- invitation expiration/usage limits;
- project image counts, resubmission limits, review decisions;
- certificate program/date/hours/claim rules;
- CAD license/device payloads.

Validation failures return `422` with `message` and `errors`.

## 5. Response structures

The API is not perfectly uniform because it evolved across legacy and V1 surfaces. Confirmed shapes:

```json
{ "success": true, "token": "...", "user": {} }
```

```json
{ "data": [] }
```

```json
{ "message": "Arabic error message", "errors": { "field": ["..."] } }
```

Illustrative only. Frontend API helpers normalize errors and unwrap data where appropriate.

## 6. Authentication integration

- Browser login goes through the Next.js BFF, which stores the Sanctum token in an HttpOnly cookie.
- The BFF forwards the token as `Authorization: Bearer ...`.
- CAD plugins send their own scoped Bearer token.
- Protected routes use `auth:sanctum,web`; admin routes add `AdminMiddleware`.
- `401` clears the BFF cookie and returns the guest state.
- See [Authentication](AUTHENTICATION.md).

## 7. Authorization integration

- Admin route groups require `is_admin`.
- Policies scope course admins to assigned courses.
- Student resources enforce ownership.
- Certificate download grants are single-use/short-lived.
- Public verification exposes only safe certificate fields.
- See [Authorization](AUTHORIZATION.md).

## 8. Pagination and filtering

- Course listing has opt-in pagination in the service layer.
- Admin/student lists use filters such as status, search, course/round, and date where implemented.
- Some endpoints return full collections because the dataset/UI expects a flat list.
- Notification/audit lists may be capped or paginated depending on the endpoint.
- The API is not a uniform cursor-paginated API.

## 9. Error handling

`bootstrap/app.php` renders JSON for `api/*` and `v1/*`:

| Status | Meaning |
|---|---|
| `401` | Unauthenticated / expired session |
| `403` | Forbidden policy/role |
| `404` | Missing resource; certificate verification uses a safe “No Valid Certificate Found” |
| `422` | Validation/domain state error |
| `429` | Rate limit |
| `500` | Sanitized server error |

Known Arabic domain messages are preserved when safe; SQL/stack traces are not exposed.

## 10. Rate limiting

Rate limits are applied to sensitive public surfaces:

- login/register/password reset;
- certificate verification by UUID/number;
- CAD device authorization/exchange/login/status;
- selected download endpoints.

Limits are environment-sensitive for testing; exact production values are not reproduced here.

## 11. File and certificate workflows

- Certificate PDFs are streamed from private object storage through a short-lived download grant.
- Certificate verification returns only safe public fields.
- Project files are served through controlled file endpoints.
- Tool installers are delivered through signed/controlled download routes.
- No production file paths, storage keys, or signed URLs are published.

## 12. API documentation status

L5-Swagger is installed as a dependency, but this repository does not publish the production OpenAPI
contract or endpoint inventory. The documentation here is an engineering overview, not a public
integration contract.

# Authentication

This document describes the production Academy authentication implementation. No tokens, secrets, or
session values are published.

## 1. Mechanism

| Item | Implementation |
|---|---|
| API auth | Laravel Sanctum personal access tokens |
| Browser login | Laravel auth endpoint via Next.js BFF |
| Token storage | HttpOnly `academy_session` cookie set by the BFF |
| Token transport to Laravel | `Authorization: Bearer ...` |
| Protected browser API | `auth:sanctum,web` |
| CAD plugins | Scoped Sanctum tokens with tool abilities |
| Password hashing | Laravel `hashed` cast / `Hash::check` |

## 2. Browser login flow

```mermaid
sequenceDiagram
    autonumber
    actor Student
    participant UI as Next.js sign-in page
    participant BFF as /api/auth/login
    participant API as Laravel auth endpoint
    participant DB as users table

    Student->>UI: email + password
    UI->>BFF: POST credentials
    BFF->>API: POST credentials
    API->>DB: find user + verify password hash
    alt invalid or inactive
        API-->>BFF: 422/401
        BFF-->>UI: normalized error
    else valid
        API->>API: create Sanctum browser token
        API-->>BFF: token + safe user profile
        BFF->>BFF: set HttpOnly academy_session cookie
        BFF-->>UI: ok + user
        UI->>UI: render authenticated shell
    end
```

The token is created for the configured session lifetime and is not stored in browser
`localStorage`.

## 3. Login validation

The production login validates:

- required email format;
- required password;
- credential match against the stored hash;
- account eligibility (`is_active` / login policy).

Registration validates name, unique email, password confirmation/minimum length, and optional
official English name. Password reset routes are rate-limited.

## 4. Protected request lifecycle

```mermaid
flowchart TD
    Request[Browser request] --> BFF[Next.js BFF]
    BFF --> Cookie{academy_session present?}
    Cookie -- No --> Unauthorized[401 guest state]
    Cookie -- Yes --> Laravel[Laravel API + Bearer token]
    Laravel --> Sanctum{auth:sanctum,web}
    Sanctum -- No --> Unauthorized
    Sanctum -- Yes --> Admin{Admin route?}
    Admin -- Yes --> AdminMW{is_admin}
    AdminMW -- No --> Forbidden[403]
    AdminMW -- Yes --> Controller
    Admin -- No --> Controller
    Controller --> Response[JSON / binary]
```

- BFF forwards the cookie token to Laravel.
- Laravel validates the Sanctum token.
- Admin routes add `AdminMiddleware`.
- Policies/Gates then enforce resource-level access.
- A `401` clears the cookie and returns the guest state.

## 5. Logout

- The BFF calls Laravel's logout endpoint with the Bearer token.
- The BFF clears the `academy_session` cookie on all paths.
- The frontend clears its cached profile and returns to the public site.
- Cookie clearing happens even if the backend logout call fails.

## 6. CAD plugin authentication

- Plugin clients use scoped Sanctum tokens.
- Ability middleware restricts SketchUp/AutoCAD/Maxtree routes to the matching token ability.
- Device-code/authorization flows are rate-limited.
- Plugin tokens are separate from the browser BFF cookie.

## 7. Security boundaries

- The BFF cookie is HttpOnly, Secure in production, SameSite=Lax.
- Origin checks protect mutation requests at the BFF.
- The browser never receives the long-lived Laravel token in JavaScript.
- Frontend route visibility is not authentication; Laravel validates every protected API request.
- No credentials, token formats, or session values are documented.
- MFA/SSO was not confirmed in the inspected production flow.

## 8. Showcase authentication

The public showcase has **no authentication**:

- role switching is local UI state;
- there is no login, session, token, or identity provider;
- page guards are demonstration-only;
- certificates and verification are synthetic.

Do not confuse the showcase role switch with the production Sanctum flow.

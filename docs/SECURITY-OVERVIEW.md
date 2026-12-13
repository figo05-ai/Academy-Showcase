# Security Overview

## 1. Scope

This document covers the independent `Academy-Showcase` application only. The production Academy
LMS is a separate private system documented at a sanitized level in
[Production Architecture](PRODUCTION-ARCHITECTURE.md), [Authentication](AUTHENTICATION.md), and
[Authorization](AUTHORIZATION.md). Production infrastructure, credentials, and customer data are
not published.

## 2. Trust boundary

```mermaid
flowchart LR
    User["Browser user"] --> Static["Static files\nHTML/CSS/JS"]
    Static --> LS[("localStorage\nsynthetic state")]
    Static -.->|"no requests"| Backend["No backend"]
    Static --> Fonts["Bundled fonts/assets"]
```

- The application is fully client-side.
- There are no API calls, cookies, tokens, sessions, or server functions.
- There is no production URL, hostname, credential, or customer record in the source.

## 3. Data classification

| Data | Classification | Notes |
| --- | --- | --- |
| Course, cohort, project, certificate records | Synthetic | Fictional names and identifiers |
| User names and emails | Synthetic | `@madar.demo` addresses only |
| Certificate codes | Synthetic | `MADAR-CERT-*` |
| Activity and notifications | Synthetic | Generated from demo actions |
| `localStorage` state | Local demo data | Never transmitted |
| Source code | Proprietary demo | No license granted |

No real student, instructor, customer, or company data is present.

## 4. Authentication and authorization are simulated

- There is no login, password, token, or identity provider.
- The role selector changes local state only.
- Page guards and navigation filtering demonstrate intended product behaviour; they are **not**
  security controls.
- The UI states this explicitly on dashboards and in the admin access-denied screen.

Do not deploy this demo as a real LMS or reuse its guards as an authorization layer.

### Certificate simulation boundaries

- Eligibility, issuance, claiming, and verification operate only on synthetic local records.
- The QR glyph is a deterministic decorative matrix, not a scannable encoding.
- The SVG download is generated in the browser; no PDF service or external registry exists.
- `issued` and `claimed` records verify; `eligible` records do not.
- No certificate represents a real accreditation or identity.

## 5. Secrets and configuration

- No `.env` files, API keys, tokens, database URLs, or deployment credentials are included.
- No build step contacts a private service.
- Fonts are self-hosted packages; there is no runtime font request.
- `vercel.json` contains the framework/build command and public security headers only; no secrets.

## 6. Client-side risks

| Risk | Assessment | Mitigation |
| --- | --- | --- |
| Stored XSS through demo input | Low | React escapes rendered text; no `dangerouslySetInnerHTML` |
| Malicious project links | Low | Rendered as `href` with `target="_blank"` and `rel="noreferrer"` |
| `localStorage` tampering | Expected | State is user-controlled by design; version guard falls back to seed |
| Sensitive data in storage | None | Only synthetic records |
| SVG download injection | Low | Values are XML-escaped before string interpolation |
| Open redirect | None | No redirect parameters or external navigation logic |
| Third-party scripts | None | No analytics, ads, or remote scripts |
| Dependency compromise | Moderate | Minimal dependency set; lockfile committed; no postinstall scripts |

The SVG download builds a string from dictionary text and demo record fields. All interpolated
values pass through `escapeXml` before entering the SVG.

## 7. Threat model summary

| Actor | Goal | Result |
| --- | --- | --- |
| Curious visitor | Inspect demo data | Sees only synthetic records |
| Visitor with DevTools | Change role or state | Can edit `localStorage`; no privilege is real |
| Attacker | Reach production Academy | No endpoint, credential, or hostname exists |
| Attacker | Inject script via input | React escaping and no raw HTML prevent execution |
| Attacker | Use the demo to fake a credential | UI labels certificates and QR as simulated; no registry exists |

## 8. Privacy

- No analytics, tracking pixels, cookies, or fingerprinting.
- No network requests for application behaviour.
- Clearing site data removes all demo state.

## 9. Dependency posture

- Runtime dependencies: `next`, `react`, `react-dom`, `lucide-react`, `clsx`, `tailwind-merge`,
  and two Fontsource packages.
- Development dependencies: TypeScript, ESLint, Tailwind/PostCSS, Vitest, Playwright, and `serve`.
- `package-lock.json` is committed for reproducible installs.
- Fresh `npm audit` result: **0 vulnerabilities** (production and full dependency tree).
- Run `npm audit` in CI and re-check after dependency changes.

## 10. Deployment guidance

- Host the `out/` directory on a static host.
- The current `vercel.json` applies:
  - `Content-Security-Policy` with `default-src 'self'`, self scripts/styles, data/blob images, self
    fonts, no objects, and `frame-ancestors 'none'`;
  - `X-Content-Type-Options: nosniff`;
  - `Referrer-Policy: strict-origin-when-cross-origin`;
  - `Permissions-Policy` disabling camera, microphone, geolocation, payment, USB, and browsing topics;
  - `X-Frame-Options: DENY`.
- The CSP allows `'unsafe-inline'` for scripts and styles because the Next.js static export emits inline
  bootstrap/style markup. It was validated against the application and its assets before deployment.
- Do not attach the production Academy domain, repository secrets, or deployment pipeline.
- Keep the demo on a separate Vercel project or static bucket.

## 11. Reporting

This is a demonstration project with no production users or data. If it is published and a security
issue is found, report it privately to the repository owner rather than opening a public issue with
exploit details.

## 12. Explicit non-goals

- Real authentication or authorization
- Real certificate issuance or verification authority
- Real file upload or storage
- Real payment or personal data handling
- Compliance certification (WCAG, SOC 2, ISO, GDPR) — accessibility was engineered and tested, but
  no formal certification was performed

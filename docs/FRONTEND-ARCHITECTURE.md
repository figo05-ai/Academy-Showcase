# Frontend Architecture

Academy has **two separate frontends**:

1. the original production Next.js application;
2. the independent public showcase in this repository.

They share a product domain but not a codebase.

## 1. Production frontend

### 1.1 Technology

| Layer | Technology | Evidence |
|---|---|---|
| Framework | Next.js 16.4.6 App Router | `templet/package.json`, `templet/src/app` |
| UI runtime | React 19.3.0 | `templet/package.json` |
| Language | TypeScript 5.9.3 | lockfile |
| Runtime | Next.js standalone Node server | `templet/next.config.ts` |
| Styling | Bootstrap RTL + custom CSS + CSS Modules | `templet/src/app/layout.tsx`, `globals.css` |
| Fonts | Cairo, Lexend, Inter via `next/font/google` | `templet/src/app/layout.tsx` |
| API bridge | Next.js BFF route handlers + HttpOnly cookie | `templet/src/app/api/**` |
| State | React Context + page state | `auth-context`, notifications/tools contexts |

### 1.2 Runtime structure

```mermaid
flowchart TB
    Browser --> Pages["Next.js App Router<br/>53 pages"]
    Pages --> Shell["Public / student / admin shells<br/>Header, Footer, admin nav"]
    Shell --> Features["Courses, rounds, progress,<br/>certificates, tools, admin"]
    Features --> BFF["Next.js BFF<br/>/api/auth/* + /api/v1/[...path]"]
    BFF <--> Cookie[("HttpOnly academy_session")]
    BFF -->|Bearer token| Laravel["Laravel API /api/v1"]
    Features --> Contexts["AuthContext<br/>NotificationsContext<br/>ToolsNavContext"]
    Contexts --> BFF
```

### 1.3 Routing groups

| Area | Examples |
|---|---|
| Public marketing | `/`, `/about`, `/training/*`, `/course-list`, `/single-course`, `/gallery`, `/portfolio`, `/contact`, `/volunteer` |
| Auth | `/signin`, `/signup`, `/forgot-password` |
| Student | `/user/dashboard`, `/user/profile`, `/user/certificates`, `/user/rounds/[uuid]/project`, `/certificates/claim`, `/certificates/verify` |
| Admin | `/admin/academy`, course/round management, projects, certificates, questionnaires, users, audit logs |
| Tools/CAD | `/tools`, `/tools/[slug]`, activation/authorize/approved pages |
| BFF | `/api/auth/login`, `/register`, `/me`, `/logout`; `/api/v1/[...path]` |

### 1.4 State and data access

- `AuthContext` loads the authenticated profile from the BFF, caches a minimal profile in
  `sessionStorage`, and refreshes it from the server.
- `NotificationsContext` handles in-app notification state.
- `ToolsNavContext` supports the tools/CAD navigation.
- Page-level state owns filters, forms, dialogs, and admin tables.
- No Redux/Zustand/React Query layer is used.
- The browser never stores the Sanctum token in `localStorage`; the BFF keeps it in an HttpOnly
  cookie.

### 1.5 API integration

- `apiRequest` calls same-origin BFF routes with `credentials: "same-origin"`.
- The BFF forwards the cookie token as a Laravel Bearer token.
- Mutations are origin-checked by the BFF.
- Binary responses (PDF/images) are streamed through the BFF.
- Errors are normalized into Arabic messages; `401` clears the cookie and returns the guest state.

### 1.6 Forms, loading and errors

- Forms use controlled React state with client-side checks; Laravel remains authoritative.
- BFF and pages surface validation field errors and Arabic error messages.
- `app/loading.tsx` and `app/not-found.tsx` provide route-level fallbacks.
- Auth loading state prevents premature protected rendering.
- Admin navigation is filtered from the backend profile, not a browser-controlled flag.

### 1.7 Localization and RTL

- Production is Arabic-first RTL (`<html lang="ar" dir="rtl">`).
- Bootstrap RTL, Arabic typography, and logical layout are used.
- No full English locale switch was found in the production frontend.
- The public showcase adds an English LTR switch.

### 1.8 Build and deployment

- `next build` produces a standalone Node server and traced dependencies.
- Next.js security headers and a `/storage` rewrite are configured.
- Production serves the Next.js app and Laravel API behind Nginx.
- The showcase uses a static export instead.

## 2. Public showcase frontend

| Layer | Technology |
|---|---|
| Framework | Next.js 16.5.1 App Router, `output: "export"` |
| UI | React 19.3.0, TypeScript 5.9 strict |
| Styling | Tailwind CSS 4, custom tokens, Cairo/Manrope Fontsource |
| State | React Context + typed actions + `localStorage` |
| Routing | Static routes with query-parameter detail pages |
| Auth | None; role switching is a UI simulation |
| Data | Deterministic synthetic seed |
| Tests | Vitest + Playwright |
| Deployment | Vercel static export |

The showcase has ten route entries, 17 screenshots, no BFF, no API, and no production data. Detailed
structure is in [ARCHITECTURE.md](ARCHITECTURE.md) and [DATA-FLOW.md](DATA-FLOW.md).

## 3. Production vs showcase frontend

| Dimension | Production | Showcase |
|---|---|---|
| Framework | Next.js 16.4.6 standalone | Next.js 16.5.1 static export |
| React | 19.3.0 | 19.3.0 |
| Language | TypeScript 5.9 | TypeScript 5.9 strict |
| Styling | Bootstrap RTL + custom CSS | Tailwind CSS 4 |
| API | BFF → Laravel `/api/v1` | None |
| Auth | Sanctum + HttpOnly cookie | No auth; UI role switch |
| State | Context + server data | DemoContext + localStorage |
| Locale | Arabic RTL | Arabic RTL + English LTR |
| Data | MySQL production | Synthetic seed |
| Certificates | Server PDF + QR + grants | Browser SVG + simulated QR |
| Deployment | Node server + Laravel + Nginx | Vercel static |

The showcase is not a replica of the production UI or a production replacement.

## 4. Related documents

- [Production Architecture](PRODUCTION-ARCHITECTURE.md)
- [API Design](API-DESIGN.md)
- [Authentication](AUTHENTICATION.md)
- [Authorization](AUTHORIZATION.md)
- [Showcase Frontend Architecture](ARCHITECTURE.md)

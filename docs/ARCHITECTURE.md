# Showcase Frontend Architecture

This document covers the **public showcase only**. The production Academy system is a separate
Laravel + Next.js application documented in [Production Architecture](PRODUCTION-ARCHITECTURE.md)
and [Frontend Architecture](FRONTEND-ARCHITECTURE.md).

## 1. Overview

MADAR Academy Showcase is a single static Next.js application. All behaviour runs in the browser;
there is no server runtime, API route, middleware, Server Action, database, or authentication
service.

```mermaid
flowchart TB
    subgraph App["Next.js App Router"]
        Root["app/layout.tsx<br/>html lang=ar dir=rtl<br/>DemoProvider"]
        Workspace["app/(workspace)/layout.tsx<br/>AppShell"]
        Public["app/(public)/layout.tsx<br/>PublicShell"]
        Pages["Workspace pages<br/>/ /courses /rounds /progress<br/>/admin /certificates"]
        Verify["Public page<br/>/verify"]
    end

    subgraph Shell["UI shell"]
        Sidebar["Sidebar<br/>nav + role switcher + reset"]
        Header["Header<br/>breadcrumb + search + locale + notifications"]
        Components["Shared components<br/>cards, tables, modals, badges"]
    end

    subgraph State["State"]
        Provider["DemoProvider<br/>React Context"]
        Seed["INITIAL_STATE<br/>src/data/seed.ts"]
        Domain["Pure domain helpers<br/>src/lib/domain.ts"]
        Storage[("localStorage")]
    end

    Root --> Workspace
    Root --> Public
    Workspace --> Pages
    Public --> Verify
    Workspace --> Shell
    Pages --> Components
    Components --> Provider
    Provider --> Seed
    Provider --> Domain
    Provider <--> Storage
```

## 2. Route groups and pages

| Route | Group | Responsibility |
|---|---|---|
| `/` | workspace | Role-aware dashboard |
| `/courses` | workspace | Catalog with search/category/level filters |
| `/courses/view/?id=` | workspace | Course detail, curriculum, instructor, cohorts |
| `/rounds` | workspace | Cohort list, filters, enrollment |
| `/rounds/view/?id=` | workspace | Cohort detail, lifecycle, roster |
| `/progress` | workspace | Student progress/project or admin review queue |
| `/admin` | workspace | Programs, cohorts, enrollments, users, activity |
| `/certificates` | workspace | Student certificates or admin issue queue |
| `/certificates/preview/?id=` | workspace | Printable certificate preview |
| `/verify` | public | Public certificate verification |

### Route groups

| Group | Layout | Purpose |
|---|---|---|
| `src/app/(workspace)` | `AppShell` with sidebar/header | Product-style authenticated shell |
| `src/app/(public)` | `PublicShell` with minimal header | Public verification page |
| `src/app` | Root layout | HTML direction, fonts, metadata, provider |

The two shells avoid branching on `usePathname()` inside one layout. With `trailingSlash: true`, the
prerendered and hydrated path forms can differ; a structural branch produced a hydration mismatch.

## 3. Navigation structure

```mermaid
flowchart LR
    Shell[AppShell] --> Sidebar[Sidebar]
    Shell --> Header[Header]
    Sidebar --> Student["Student nav<br/>Dashboard, Programs, Cohorts,<br/>Progress, Certificates, Verify"]
    Sidebar --> Admin["Admin nav<br/>Dashboard, Programs, Cohorts,<br/>Certificates, Academy admin, Verify"]
    Header --> Search["Search -> /courses?q="]
    Header --> Locale["AR / EN"]
    Header --> Notifications["Notification centre"]
```

- Sidebar items are filtered by `role`.
- The active route is highlighted with `aria-current="page"`.
- Mobile uses an off-canvas drawer with an overlay and close control.
- The public `/verify` route uses its own header and no sidebar.

## 4. Component hierarchy

```mermaid
flowchart TB
    RootLayout --> DemoProvider
    DemoProvider --> AppShell
    AppShell --> Sidebar
    AppShell --> Header
    AppShell --> Page["Route page"]

    Page --> Dashboard
    Page --> CoursesCatalog
    Page --> CourseDetail
    Page --> RoundsList
    Page --> RoundDetail
    Page --> ProgressPage
    Page --> AdminPage
    Page --> CertificatesPage
    Page --> CertificatePreview

    CoursesCatalog --> CourseCard
    CoursesCatalog --> CourseFormModal
    CourseDetail --> CourseFormModal
    CourseDetail --> StatusBadge
    RoundsList --> RoundFormModal
    RoundDetail --> StatusBadge
    ProgressPage --> StatusBadge
    CertificatesPage --> CertificateDocument
    CertificatePreview --> CertificateDocument

    Dashboard --> UI["UI primitives"]
    AdminPage --> UI
    CourseDetail --> UI
    CertificatesPage --> UI
```

Shared primitives in `src/components/ui`: `Button`, `Card`, `Badge`, `Field`/`Input`/`Select`/
`Textarea`, `Modal`, `Tabs`, `ProgressBar`, `Avatar`, `EmptyState`, `PageHeader`, `StatCard`.

Feature components live in `src/components/features`; shell components in `src/components/shell`.

## 5. Context and state management

`src/context/DemoStore.tsx` is the single state boundary. It exposes:

| Group | Actions |
|---|---|
| Shell | `setLocale`, `setRole`, `notify`, `resetDemo`, `markNotificationRead`, `markAllNotificationsRead` |
| Courses | `createCourse`, `updateCourse` |
| Cohorts | `createRound`, `transitionRound` |
| Enrollment | `enroll`, `cancelEnrollment`, `reactivateEnrollment` |
| Progress | `toggleSession` |
| Projects | `saveProjectDraft`, `submitProject`, `reviewProject`, `publishProject` |
| Certificates | `issueCertificate`, `claimCertificate` |

Action contract:

1. Read the current state.
2. Validate against role, status, capacity, or ownership rules.
3. Compute a complete next `DemoState`.
4. Call `setState` and append activity/notification records where relevant.
5. Persist through the provider's effect.

There is no reducer, external store, server cache, or optimistic update layer.

## 6. Domain models and helpers

`src/types/domain.ts` defines the client-side model:

| Entity | Key fields |
|---|---|
| `Course` | bilingual title/summary, category, level, price, instructor, assigned admins, published |
| `Session` | course id, order, type, duration |
| `Round` | course id, code, status, capacity, dates, mode, invitation code |
| `Enrollment` | round/user, status, progress, completed session ids |
| `Project` | round/user, title, links, status, revision, feedback, published |
| `Certificate` | code, user/course/round, status, issued/claimed timestamps |
| `User` | bilingual name/title, email, role, active, assigned courses |
| `Instructor` | bilingual name/title/bio, initials |
| `Activity`, `Notification` | audit and in-app notification records |

`src/lib/domain.ts` is pure and UI-free:

| Function | Responsibility |
|---|---|
| `courseSessions`, `courseById`, `roundById`, `userById` | Lookup and ordering |
| `activeEnrollmentsForRound`, `seatsRemaining` | Capacity accounting |
| `enrollmentFor`, `canEnroll` | Duplicate/draft/full guards |
| `canTransitionRound` | Cohort lifecycle state machine |
| `roundProgress` | Session completion percentage |
| `isEligibleForCertificate` | Completion rule |
| `verifiedCertificate` | Public verification rule |
| `canManageCourse`, `visibleCourses` | Role scoping |
| `roleLanding` | Role-to-route mapping |

## 7. Persistence and hydration

```mermaid
sequenceDiagram
    participant User
    participant UI as React page
    participant Ctx as DemoProvider
    participant LS as localStorage

    User->>UI: action
    UI->>Ctx: typed action
    Ctx->>Ctx: immutable state update
    Ctx->>LS: persist full demo state
    Ctx-->>UI: re-render
    User->>UI: reload
    UI->>Ctx: mount
    Ctx->>LS: read persisted state
    Ctx-->>UI: hydrate demo state
```

- Key: `madar_academy_showcase_v1`.
- A version mismatch falls back to the seed.
- Hydration runs in an effect, so server markup and the first client render use `INITIAL_STATE`.
- Writes are best effort; storage failure leaves the demo usable in memory.
- `resetDemo()` removes the key and restores `INITIAL_STATE`.
- There is no cross-tab sync or server persistence.

## 8. Localization and RTL/LTR

- Typed dictionaries in `src/lib/i18n.ts` for Arabic and English.
- The provider sets `document.documentElement.lang` and `dir` on locale change.
- Logical CSS properties (`margin-inline-start`, `inset-inline-start`, `ps-*`, `pe-*`, `start-*`,
  `end-*`) mirror the layout.
- The sidebar, header, tables, and certificate layout are tested in both directions.
- Dates, times, and currency use deterministic formatters (`src/lib/format.ts`) rather than `Intl`,
  avoiding Node/browser ICU differences and hydration mismatches.
- No runtime i18n library; two locales and a fixed dictionary are sufficient.

## 9. Design system

Tailwind 4 `@theme` tokens in `src/app/globals.css`:

| Family | Values |
|---|---|
| Forest | `#0b2119` → `#1f4c39` |
| Moss | `#2f6f4e`, `#3f8560`, `#dcebe1` |
| Cream | `#fbf8f1`, `#f4efe4`, `#e9e1d2`, `#d9cebb` |
| Gold | `#9b7740`, `#b08a4f`, `#f3e7d3` |
| Ink | `#1a2923`, `#34483e`, `#66776e` |

Cairo Variable is used for Arabic-first UI, Manrope Variable for Latin display text. Both are
self-hosted through Fontsource.

## 10. Error, loading, and empty states

| Concern | Implementation |
|---|---|
| Empty catalog | Filtered empty state with clear-filters action |
| Missing course/round/certificate | Explicit empty state with back link |
| Admin access denied | Student-facing access-denied panel |
| Form validation | Inline errors in course/round/project forms |
| Feedback required | Review decision blocked until feedback is entered |
| Loading | Static pages hydrate immediately; no route-level skeleton |
| Global error boundary | Not implemented |
| 404 | Generated static not-found page |

## 11. Accessibility and responsive behavior

- Semantic landmarks and skip links on both shells.
- `:focus-visible` outlines.
- Modal dialog semantics, Escape close, focus trap, scroll lock, focus return.
- Tables use header cells; status has text labels, not colour alone.
- Icon-only controls have Arabic/English accessible names.
- `prefers-reduced-motion` disables animation.
- Responsive checks at 390, 768, 1024, and 1440 px; supervisor/course-admin views at 390 px.
- No horizontal overflow in the tested routes.

## 12. Build and delivery

```mermaid
flowchart LR
    Src["TypeScript source"] --> Build["next build"]
    Build --> Export["Static export<br/>out/"]
    Export --> Host["Vercel static host"]
    Host --> Browser["Browser"]
    Browser --> LS[("localStorage")]
```

`next.config.ts`:

```ts
output: 'export'
trailingSlash: true
images: { unoptimized: true }
reactStrictMode: true
```

`vercel.json` sets the Next.js framework, `npm run build`, and platform headers (CSP, `nosniff`,
referrer policy, permissions policy, frame protection). There is no output-directory override; Vercel
detects the static export. There are no functions, rewrites, or environment variables.

## 13. Testing architecture

```mermaid
flowchart LR
    Unit["Vitest<br/>18 tests"] --> Domain["src/lib/domain.ts<br/>src/data/seed.ts"]
    E2E["Playwright<br/>11 tests x 2 viewports"] --> Export["out/ static export"]
    E2E --> Flows["roles, catalog, enrollment,<br/>project review, certificates,<br/>overflow, console"]
```

See [Data Flow](DATA-FLOW.md) for workflow transitions, [System Design](SYSTEM-DESIGN.md) for the
domain model, and [Validation](VALIDATION.md) for fresh results.

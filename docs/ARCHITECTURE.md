# Architecture

## 1. Overview

MADAR Academy Showcase is a single static Next.js application. All behaviour runs in the browser;
there is no server runtime, API route, middleware, Server Action, or database.

```mermaid
flowchart TB
    subgraph App["Next.js App Router"]
        Root["app/layout.tsx\nhtml lang=ar dir=rtl\nDemoProvider"]
        Workspace["app/(workspace)/layout.tsx\nAppShell"]
        Public["app/(public)/layout.tsx\nPublicShell"]
        Pages["Pages\n/ /courses /rounds /progress\n/admin /certificates"]
        Verify["/verify"]
    end

    subgraph Shell["UI shell"]
        Sidebar["Sidebar\nnav + role switcher + reset"]
        Header["Header\nbreadcrumb + search + locale + notifications"]
        Components["Shared components\ncards, tables, modals, badges"]
    end

    subgraph State["State"]
        Provider["DemoProvider\nReact Context"]
        Seed["INITIAL_STATE\nsrc/data/seed.ts"]
        Domain["Pure domain helpers\nsrc/lib/domain.ts"]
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

## 2. Route groups

| Group | Layout | Purpose |
| --- | --- | --- |
| `src/app/(workspace)` | `AppShell` with sidebar and header | Authenticated-style product experience |
| `src/app/(public)` | `PublicShell` with a minimal header | Public certificate verification |
| `src/app` | Root layout | HTML language/direction, fonts, provider |

Route groups keep URLs clean while giving the public verification page a genuinely different
chrome. The earlier alternative — branching inside one shell on `usePathname()` — was rejected
because static prerendering and client hydration can disagree about the trailing-slash form of the
path, producing a hydration mismatch.

## 3. Build and delivery

```mermaid
flowchart LR
    Src["TypeScript source"] --> Next["next build"]
    Next --> Export["Static export\nout/"]
    Export --> CDN["Static host / Vercel"]
    CDN --> Browser["Browser"]
    Browser --> LS[("localStorage")]
```

- `next.config.ts` sets `output: 'export'`, `trailingSlash: true`, and `images.unoptimized: true`.
- Every route is prerendered (`○ Static` in the build report).
- There is no `vercel.json` rewrite or function; the repository includes a minimal
  `{"framework":"nextjs"}` marker.
- Deployment only needs the `out/` directory. `npm run build` is the complete build step.

## 4. State architecture

```mermaid
sequenceDiagram
    participant User
    participant UI as React page
    participant Ctx as DemoProvider
    participant LS as localStorage

    User->>UI: action (enroll, submit, review)
    UI->>Ctx: typed action function
    Ctx->>Ctx: immutable state update
    Ctx->>LS: persist full demo state
    Ctx-->>UI: re-render with new state
    User->>UI: reload
    UI->>Ctx: mount
    Ctx->>LS: read persisted state
    Ctx-->>UI: hydrate demo state
```

- `DemoProvider` owns a single `DemoState` object.
- Actions are explicit functions (`enroll`, `submitProject`, `reviewProject`, `issueCertificate`, …),
  not free-form object mutation.
- State is persisted under `madar_academy_showcase_v1`. A version mismatch falls back to the seed.
- Hydration reads storage in an effect, so server markup and the first client render both use
  `INITIAL_STATE`. This avoids hydration mismatches at the cost of a brief first-paint reset.
- `resetDemo()` removes the storage key and restores `INITIAL_STATE`.

## 5. Domain layer

`src/lib/domain.ts` is pure and UI-free:

| Function | Responsibility |
| --- | --- |
| `courseSessions`, `courseById`, `roundById`, `userById` | Lookup and ordering |
| `activeEnrollmentsForRound`, `seatsRemaining` | Capacity accounting |
| `enrollmentFor`, `canEnroll` | Duplicate/draft/full guards |
| `canTransitionRound` | Lifecycle state machine |
| `roundProgress` | Session completion percentage |
| `isEligibleForCertificate` | Completion rule |
| `verifiedCertificate` | Public verification rule |
| `canManageCourse`, `visibleCourses` | Role scoping |

Keeping these functions out of components makes them unit-testable without React and prevents
authorization rules from drifting between screens.

## 6. Internationalization

- A typed dictionary (`src/lib/i18n.ts`) provides `ar` and `en` copies.
- The provider sets `document.documentElement.lang` and `dir` on locale change.
- The layout uses logical CSS properties (`margin-inline-start`, `inset-inline-start`, `ps-*`,
  `pe-*`, `start-*`, `end-*`) so the same components mirror correctly.
- No runtime i18n library is used; the demo has exactly two locales and a fixed dictionary.
- Numbers, dates, and currency are formatted by deterministic helpers (`src/lib/format.ts`) rather
  than `Intl`, because Node and browser ICU data can differ and cause hydration mismatches.

## 7. Design system

Design tokens are declared in `src/app/globals.css` via Tailwind's `@theme`:

| Token family | Values |
| --- | --- |
| Forest | `#0b2119` → `#1f4c39` |
| Moss | `#2f6f4e`, `#3f8560`, `#dcebe1` |
| Cream | `#fbf8f1`, `#f4efe4`, `#e9e1d2`, `#d9cebb` |
| Gold | `#9b7740`, `#b08a4f`, `#f3e7d3` |
| Ink | `#1a2923`, `#34483e`, `#66776e` |

Typography: Cairo Variable for Arabic-first UI, Manrope Variable for Latin display text. Both are
self-hosted through Fontsource, so builds do not depend on Google Fonts.

Reusable primitives live in `src/components/ui` (button, card, badge, field, modal, tabs, progress,
avatar, empty state, page header, stat card). Feature components live in
`src/components/features`, and shell components in `src/components/shell`.

## 8. Accessibility

- Semantic landmarks: `header`, `nav`, `main`, `aside`, `footer`, `section`.
- Skip link on both shells.
- Visible `:focus-visible` outline.
- Modal: `role="dialog"`, `aria-modal`, labelled title, Escape to close, focus trap, focus return.
- Tables have header cells; status is conveyed by text, not colour alone.
- Icon-only controls have Arabic/English accessible names.
- `prefers-reduced-motion` disables animation.
- Responsive layouts are tested at 390, 768, 1024, and 1440 px with zero horizontal overflow.

## 9. Testing architecture

```mermaid
flowchart LR
    Unit["Vitest\n18 tests\ndomain + dataset"] --> Domain["src/lib/domain.ts\nsrc/data/seed.ts"]
    E2E["Playwright\n11 tests x 2 viewports"] --> Export["out/ static export"]
    E2E --> Flows["roles, catalog, enrollment,\nproject review, certificates,\noverflow, console"]
```

- Unit tests import the pure domain layer and seed directly.
- E2E tests run against the real exported site through `serve out`, not a development server.
- The Playwright config defines desktop (1440×900) and Pixel 5 projects with one worker so
  localStorage scenarios stay isolated per test context.

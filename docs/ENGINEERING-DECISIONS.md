# Engineering Decisions

Short records of the choices that shape the **public showcase**. Production architecture decisions
are documented in [Production Architecture](PRODUCTION-ARCHITECTURE.md) and
[Backend Architecture](BACKEND-ARCHITECTURE.md).

## ADR-001 — Static export instead of a server runtime

**Decision:** `output: 'export'` with no API routes, middleware, Server Actions, or SSR.

**Why:** the showcase must deploy anywhere as static files, must not depend on a backend, and must
never connect to the production Academy system. Static hosting also removes an entire class of
runtime and secret-management risk.

**Trade-off:** no server-side data, no dynamic route segments, and no incremental rendering. State
must be client-side.

## ADR-002 — Independent repository and application

**Decision:** build in `Academy-Showcase` with its own source, Git history, and deployment target.

**Why:** the production Academy repository contains commercial source, infrastructure, and
proprietary binaries. Copying it would leak confidential material and couple the demo to its CI.

**Trade-off:** some visual and workflow knowledge is re-implemented rather than reused. That is
intentional and keeps the demo clean-room.

## ADR-003 — Query-parameter detail routes

**Decision:** `/courses/view/?id=…`, `/rounds/view/?id=…`, `/certificates/preview/?id=…`.

**Why:** a static export cannot generate a page for a course or cohort created at runtime. Dynamic
segments would 404 for newly created records. Query parameters work for every record without a
server.

**Trade-off:** URLs are less pretty than `/courses/landscape-design`. Acceptable for a demo.

## ADR-004 — Route groups for two shells

**Decision:** `(workspace)` and `(public)` route groups with separate layouts.

**Why:** the public verification page should not show the product sidebar. Branching on
`usePathname()` inside one shell caused a hydration mismatch because the prerendered path form and
the hydrated path form can differ with `trailingSlash: true`.

**Trade-off:** one extra layout file and a small amount of structural duplication.

## ADR-005 — React Context plus explicit action functions

**Decision:** one `DemoProvider` holding `DemoState`, with typed action functions and
`localStorage` persistence. No Redux, Zustand, or React Query.

**Why:** the state is small, single-user, and local. Context plus pure domain helpers is enough and
keeps dependencies low. Explicit actions make transitions auditable and testable.

**Trade-off:** every consumer re-renders on any state change. For a demo of this size that is
imperceptible; a larger product would split contexts or use a store with selectors.

## ADR-006 — Deterministic formatting instead of `Intl`

**Decision:** hand-written date, time, and currency formatters using UTC and fixed month names.

**Why:** Node's ICU data and the browser's ICU data can produce different Arabic strings, which
causes React hydration mismatch error #418. Deterministic output guarantees identical server and
client markup.

**Trade-off:** no automatic locale-aware pluralization or number shaping. The demo uses Western
digits in both languages.

## ADR-007 — Self-hosted variable fonts

**Decision:** `@fontsource-variable/cairo` and `@fontsource-variable/manrope`, imported in the root
layout.

**Why:** no build-time network dependency on Google Fonts, predictable rendering, and clear OFL
licensing.

**Trade-off:** font files are part of the bundle. The variable formats keep the payload reasonable.

## ADR-008 — Tailwind CSS 4 with custom tokens, no component library

**Decision:** Tailwind 4 with `@theme` tokens and hand-built primitives.

**Why:** the visual identity (deep green, cream, gold, Cairo typography) is specific and should not
look like a stock dashboard. A component library would add weight and generic styling.

**Trade-off:** primitives such as modal focus trapping and tabs are maintained in-repo. They are
small and covered by browser checks.

## ADR-009 — Synthetic data with stable IDs

**Decision:** a deterministic seed module with fixed ids (`c1`, `r1`, `u-student-1`) and clearly
fictional names, emails, and certificate codes.

**Why:** tests can assert exact records; documentation and screenshots stay reproducible; no real
person or organization is represented.

**Trade-off:** the dataset is small. It is intentionally sized to demonstrate workflows, not scale.

## ADR-010 — Simulated credentials and QR

**Decision:** certificates, verification, and QR glyphs are generated locally and labelled
`SIMULATED`.

**Why:** issuing real-looking credentials would be misleading and potentially harmful. A real QR
encoder and PDF pipeline would add dependencies without demonstrating more product thinking.

**Trade-off:** the QR is not scannable. The UI says so in the certificate and verification pages.

## ADR-011 — Playwright against the exported build

**Decision:** E2E tests run `serve out` and target `http://127.0.0.1:3088`, not `next dev`.

**Why:** the shipped artifact is the static export. Testing it catches export-specific issues such
as route resolution, hydration, and missing assets.

**Trade-off:** tests require a build before running. The npm script and Playwright `webServer`
configuration make that explicit.

## ADR-012 — One worker for E2E

**Decision:** `fullyParallel: false`, `workers: 1`.

**Why:** tests exercise persisted `localStorage` state and role switching. Serial execution keeps
scenarios deterministic and avoids cross-test interference on a shared static server.

**Trade-off:** slower suite. The current suite completes in roughly half a minute per project.

## ADR-013 — No open-source license

**Decision:** do not add a license file or SPDX identifier.

**Why:** licensing is an owner decision. The project contains original design and product work and
must not be implicitly opened.

**Trade-off:** others may not reuse the code until the owner chooses a license.

## ADR-014 — RTL/LTR with logical properties and typed dictionaries

**Decision:** Arabic is the default `dir="rtl"` layout; English switches `lang`/`dir` and swaps a
typed dictionary. Components use logical properties (`margin-inline`, `padding-inline`,
`inset-inline`, `ps-*`, `pe-*`, `start-*`, `end-*`) rather than left/right overrides.

**Why:** a mirrored layout should come from one component tree, not a duplicated RTL stylesheet.
Logical properties keep navigation, cards, tables, and modals aligned in both directions.

**Trade-off:** some directional icons and decorative elements need explicit `rtl:` transforms. Mixed
Arabic/English content and Western digits still require bidi-aware formatting.

## ADR-015 — Accessibility built into the primitives

**Decision:** implement skip links, focus-visible rings, modal focus trapping, Escape close, focus
return, labelled form fields, `aria-current`, and text-plus-colour status in the shared primitives.

**Why:** accessibility is a product requirement and is cheapest to enforce once in reusable
components rather than per page.

**Trade-off:** the project owns this behavior instead of inheriting it from a component library. A
formal WCAG audit has not been performed.

## ADR-016 — Responsive shell with an overflow guard

**Decision:** desktop sidebar at `lg`, off-canvas drawer below it, wrapping header controls, and a
Playwright guard that checks 390/768/1024/1440 px for horizontal overflow, including admin roles.

**Why:** dense tables and RTL controls are the most likely source of mobile clipping. The guard
turns that into a test failure rather than a visual review item.

**Trade-off:** the guard checks page-level overflow, not every internal scroll container or visual
regression.

## ADR-017 — Browser-side certificate SVG generation

**Decision:** render the certificate preview as DOM, then generate an SVG string in the browser for
download. Escape all interpolated values with `escapeXml`.

**Why:** a static site cannot run a PDF service. An SVG download demonstrates the credential layout
without adding a server, font pipeline, or PDF dependency.

**Trade-off:** the download is not a PDF, the QR is a decorative matrix rather than a scannable
encoding, and no external credential registry exists. The UI labels the certificate as simulated.

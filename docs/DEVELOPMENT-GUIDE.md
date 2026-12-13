# Development Guide

## 1. Requirements

| Requirement | Value |
|---|---|
| Node.js | 22.x (validated with 22.22.1) |
| npm | 11.x (validated with 11.13.0) |
| Browser | Current Chromium for Playwright |
| Environment variables | None |

The application is a static Next.js export. It has no backend, database, API, authentication service,
or production connection.

## 2. Install

From the repository root:

```bash
npm ci
```

`npm ci` installs from `package-lock.json`. Do not commit `node_modules/`, `.next/`, `out/`,
`test-results/`, or `*.tsbuildinfo`.

## 3. Commands

| Command | Purpose |
|---|---|
| `npm run dev` | Development server at <http://localhost:3000> |
| `npm run build` | Static export to `out/` |
| `npm start` | Serve the exported `out/` directory |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Vitest unit suite |
| `npm run test:watch` | Vitest watch mode |
| `npm run test:e2e` | Playwright against the static export |
| `npm run screenshots` | Regenerate `docs/screenshots/` from the built app |

### Local development

```bash
npm run dev
```

The first visit starts as a student in Arabic RTL. Use the sidebar role selector to try course admin
or supervisor. On mobile, open the menu first.

### Production preview

```bash
npm run build
npm start
```

`npm start` runs `serve out`. The export uses root-relative `/_next/` assets and must be served at a
domain root.

## 4. Testing

```bash
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e
```

- Unit tests cover the pure domain layer and synthetic dataset.
- Playwright starts `serve out` on port `3088` and runs 11 tests on desktop (1440×900) and Pixel 5.
- E2E covers role switching, locale, reset, catalog filtering, course creation, enrollment, project
  review, certificate verification, responsive overflow, and console errors.
- If browsers are missing: `npx playwright install chromium`.

Screenshots are generated from the built app with synthetic data. Do not edit them manually.

## 5. Build output

Expected:

- `out/index.html` and the static routes for `/courses`, `/courses/view`, `/rounds`,
  `/rounds/view`, `/progress`, `/admin`, `/certificates`, `/certificates/preview`, `/verify`;
- `out/_next/` JavaScript, CSS, and font assets;
- not-found/404 output.

The build reports 12 generated static pages (11 route entries plus the generated not-found artifact).
There are no serverless functions.

## 6. Deployment

The public demo is a static Vercel deployment:

| Setting | Value |
|---|---|
| Project | `academy-showcase` |
| Root directory | repository root |
| Framework | Next.js |
| Node.js | 22.x |
| Build command | `npm run build` |
| Output directory | Next.js default static export (`out`) |
| Environment variables | None |

`vercel.json` adds the CSP and baseline security headers. No API, function, rewrite, or environment
variable is required. Any static host that serves `out/` at a domain root is also supported.

## 7. Troubleshooting

| Symptom | Resolution |
|---|---|
| `EADDRINUSE` on 3000 | Stop the other dev server or run `npm run dev -- -p 3001` |
| E2E cannot start | Build first; free port 3088 |
| Blank page from `file://` | Serve `out/` over HTTP; client routing and root-relative assets require a server |
| State looks stale | Use **إعادة ضبط البيانات**, or clear `madar_academy_showcase_v1` in DevTools → Application → Local Storage |
| Fonts look wrong | Re-run `npm ci`; fonts are bundled through Fontsource |
| Screenshots missing | Run `npm run build` then `npm run screenshots` |
| CSP blocks an asset after a change | Review `vercel.json`; the current policy allows self-hosted scripts/styles, data/blob images, and self fonts |
| Hydration warning after changing formatting | Keep date/currency formatting deterministic; do not reintroduce `Intl` differences between server and client |

## 8. Documentation changes

Documentation-only changes must not modify `src/`, `package.json`, `package-lock.json`,
`next.config.ts`, `vercel.json`, or `docs/screenshots/`. Validate links and Mermaid blocks, then run
application checks only if code changed.

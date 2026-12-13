# Feature Matrix

See [Data Flow](DATA-FLOW.md) for the actual transitions and [Roadmap](ROADMAP.md) for
suggested follow-ups.

Status vocabulary:

- **Implemented** — works in the static demo and is covered by automated tests or manual browser
  verification.
- **Simulated** — intentionally fake behaviour (roles, credentials, QR) that is clearly labelled in
  the UI.
- **Not included** — deliberately out of scope.

## 1. Platform and shell

| Capability | Status | Where | Evidence |
| --- | --- | --- | --- |
| Arabic RTL default | Implemented | `app/layout.tsx`, `globals.css` | E2E locale test; screenshots |
| English LTR switch | Implemented | Header `locale-toggle` | E2E locale test |
| Responsive sidebar and drawer | Implemented | `components/shell/Sidebar.tsx` | Mobile E2E suite; 390 px overflow test |
| Sticky header with breadcrumb, search, notifications | Implemented | `components/shell/Header.tsx` | Browser verification |
| Global search routes to catalog | Implemented | Header form | Manual verification |
| Notification centre and read state | Implemented | Header, `DemoProvider` | Manual verification |
| Demo role switcher | Simulated | Sidebar select | E2E role test |
| Reset demo data | Implemented | Sidebar reset | E2E reset test |
| Persistence across reload | Implemented | `localStorage` | E2E role/enrollment/course tests |
| Static export | Implemented | `next.config.ts` | Build report: all routes static |

## 2. Module 1 — Dashboard and roles

| Capability | Status | Where | Evidence |
| --- | --- | --- | --- |
| Student KPI cards | Implemented | `/` | Screenshot 01 |
| Continue-learning card with next session | Implemented | `/` | Manual verification |
| Enrolled cohort summary | Implemented | `/` | Manual verification |
| Student notifications and activity | Implemented | `/` | Manual verification |
| Course-admin dashboard | Implemented | `/` | E2E role test |
| Supervisor dashboard | Implemented | `/` | Screenshot 08; E2E role test |
| Scoped KPIs and decision queue | Implemented | `/` | Manual verification |
| Certificate queue | Implemented | `/`, `/certificates` | Manual verification |
| Role-aware navigation | Implemented | Sidebar | E2E role test |
| Access denied for students in admin | Implemented | `/admin` | Manual verification |

## 3. Module 2 — Courses

| Capability | Status | Where | Evidence |
| --- | --- | --- | --- |
| Course catalog (8 programs) | Implemented | `/courses` | E2E catalog test |
| Text search across title/summary/code | Implemented | `/courses` | E2E catalog test |
| Category chips | Implemented | `/courses` | Manual verification |
| Level filter | Implemented | `/courses` | Manual verification |
| Result count | Implemented | `/courses` | E2E `1 / 8` assertion |
| Course detail | Implemented | `/courses/view/?id=` | Screenshot 03 |
| Ordered curriculum | Implemented | Course detail | Manual verification |
| Instructor profile | Implemented | Course detail | Manual verification |
| Student session completion toggle | Implemented | Course detail | Manual verification |
| Create program (admin) | Implemented | `/courses`, `/admin` | E2E create test |
| Edit program (admin) | Implemented | Course detail, `/admin` | Manual verification |
| Publish/unpublish state | Implemented | Course form | Manual verification |
| Course-admin scoping | Implemented | `visibleCourses` | Unit tests |

## 4. Module 3 — Cohorts and enrollment

| Capability | Status | Where | Evidence |
| --- | --- | --- | --- |
| Cohort list with status filters | Implemented | `/rounds` | Screenshot 04 |
| Draft/active/closed/archived lifecycle | Implemented | `/rounds/view/?id=` | Unit tests |
| Valid transition buttons only | Implemented | Cohort detail | Unit tests + manual |
| Capacity and seats remaining | Implemented | `/rounds`, detail | Unit tests |
| Invitation code display and copy | Simulated | `/rounds`, detail | Manual verification |
| Student enrollment | Implemented | `/rounds` | E2E enrollment test |
| Duplicate/full/draft guards | Implemented | `canEnroll` | Unit tests |
| Roster with progress and status | Implemented | Cohort detail | Manual verification |
| Cancel/reactivate enrollment | Implemented | Cohort detail, `/admin` | Manual verification |
| Create cohort (admin) | Implemented | `/rounds`, `/admin` | Manual verification |

## 5. Module 4 — Progress and projects

| Capability | Status | Where | Evidence |
| --- | --- | --- | --- |
| Enrolled cohort progress | Implemented | `/progress` | Screenshot 05 |
| Session timeline | Implemented | `/progress` | Manual verification |
| Project draft save | Implemented | `/progress` | Manual verification |
| Project submit and revision | Implemented | `/progress` | E2E project test |
| Review queue | Implemented | `/progress` (admin) | E2E project test |
| `under_review` status | Not set by UI | Model/queue only | Status exists but no action assigns it |
| Mandatory review feedback | Implemented | `ReviewCard` | E2E project test |
| Approve / request changes | Implemented | `/progress` (admin) | E2E project test |
| Student sees feedback | Implemented | `/progress` (student) | E2E project test |
| Publish/unpublish project | Implemented | `/progress` (admin) | Manual verification |
| File upload | Not included | — | Links only |
| General assignments/gradebook | Not included | — | Out of scope |

## 6. Module 5 — Administration

| Capability | Status | Where | Evidence |
| --- | --- | --- | --- |
| Tabbed admin workspace | Implemented | `/admin` | Screenshot 09 |
| Program table and edit entry points | Implemented | `/admin` | Manual verification |
| Cohort table and management links | Implemented | `/admin` | Manual verification |
| Enrollment roster across cohorts | Implemented | `/admin` | Manual verification |
| User directory with search | Implemented | `/admin` | Manual verification |
| Role filter (supervisor only) | Implemented | `/admin` | Manual verification |
| Course-admin scoping | Implemented | `visibleCourses` | Unit tests |
| Activity/audit feed | Implemented | `/admin` | Screenshot 08 |
| User creation/deactivation | Not included | — | Directory is read-only |
| Real audit persistence beyond localStorage | Simulated | — | Demo state only |

## 7. Module 6 — Certificates

| Capability | Status | Where | Evidence |
| --- | --- | --- | --- |
| Eligibility display | Implemented | `/certificates` | Manual verification |
| Issue certificate | Implemented | `/certificates` (admin) | Manual verification |
| Claim certificate | Implemented | `/certificates` (student) | Claim is exposed for `eligible` records and sets `claimed` directly |
| Certificate preview | Implemented | `/certificates/preview/?id=` | Screenshot 07 |
| Browser-side SVG download | Implemented | `CertificateDocument` | Manual verification |
| Print layout | Implemented | `CertificateDocument` | Manual verification |
| Public verification | Implemented | `/verify` | E2E certificate test |
| Case-insensitive code matching | Implemented | `verifiedCertificate` | Unit tests |
| Reject eligible-only codes | Implemented | `verifiedCertificate` | Unit tests + E2E |
| QR code | Simulated | `QrGlyph` | Labelled `SIMULATED` |
| Issued certificate download | Implemented | `/certificates/preview/?id=` | Browser SVG download |
| `issued → claimed` transition | Not included | — | No UI action; issued records are downloadable |
| Real credential authority | Not included | — | No external registry |

## 8. Cross-cutting

| Capability | Status | Evidence |
| --- | --- | --- |
| TypeScript strict mode | Implemented | `tsconfig.json`, `tsc --noEmit` |
| ESLint clean | Implemented | `npm run lint` |
| Unit tests | Implemented | 18 Vitest tests |
| E2E tests | Implemented | 22 Playwright runs (11 × 2 projects) |
| Responsive verification | Implemented | 390/768/1024/1440 overflow checks |
| Console-error check | Implemented | E2E console test |
| Dependency audit | Implemented | `npm audit` — 0 vulnerabilities |
| Reduced motion | Implemented | `globals.css` |
| Keyboard focus and modal trap | Implemented | `Modal.tsx` |
| Real authentication | Not included | Role switch only |
| Backend/API/database | Not included | Static export |
| Payments, attendance, exams, subscriptions | Not included | Out of scope |

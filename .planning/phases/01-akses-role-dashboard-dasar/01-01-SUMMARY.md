---
phase: 01-akses-role-dashboard-dasar
plan: 01
subsystem: auth-and-dashboards
tags: [auth, role-routing, dashboard, jwt, bahasa-indonesia, responsive]
key-files:
  created:
    - src/lib/auth.ts
    - src/lib/dashboard.ts
    - src/app/api/auth/login/route.ts
    - src/app/api/auth/logout/route.ts
    - src/app/admin/page.tsx
    - src/app/guru/page.tsx
    - src/app/siswa/page.tsx
    - src/components/dashboard-shell.tsx
    - src/components/login-form.tsx
  modified:
    - src/app/layout.tsx
    - src/app/page.tsx
    - src/app/globals.css
metrics:
  duration_minutes: 0
  completed_at: "2026-06-04"
---

# Phase 1 — Plan 01-01: Akses Role & Dashboard Dasar

## What was built

The first walking skeleton for SiNilai: an authenticated login surface, server-side JWT sessions, role-aware redirects, and Bahasa Indonesia dashboards for admin, guru, and siswa. Every user-facing string lives in Indonesian, the layout is responsive across desktop/tablet/mobile, and the brand color (#7298C7 Blue Grey) plus supporting accent (#F3D98F Morning Butter) are wired into the Tailwind v4 theme.

## Task summary

| # | Task | Outcome |
|---|------|---------|
| 1 | Centralize auth, session, and dashboard contracts | `src/lib/auth.ts` exports `SESSION_COOKIE_NAME`, `SESSION_MAX_AGE_SECONDS`, `createSessionToken`, `readSessionToken`, `setSessionCookie`, `clearSessionCookie`, `readSessionToken`, `dashboardPathForRole`, `isUserRole`, `resolveAuthMessage`. `src/lib/dashboard.ts` exports `getAdminStats` and `getRoleDashboardCopy`. `src/app/layout.tsx` now uses `lang="id"` and Indonesian metadata. |
| 2 | Login + admin end-to-end | `POST /api/auth/login` validates credentials against the `users` table, signs a JWT, sets the session cookie, and redirects to the verified role dashboard. `POST /api/auth/logout` clears the cookie and returns to `/`. The root page renders the Indonesian login form with the `LoginForm` client component (form posts to the route, button shows `Memproses masuk...` while pending). The admin dashboard shows the four required stat cards in the spec-mandated order. |
| 3 | Guru & siswa dashboards with role-safe redirects | `/guru` and `/siswa` pages reuse `DashboardShell`, read the session server-side, and redirect any user with the wrong role to their own dashboard. Both pages center their primary workflow card (`Pengolahan Nilai` / `Nilai Saya`) with the spec copy and a "Akan tersedia pada phase berikutnya" badge. |

## Verification

- `npm run lint` → **PASS** (0 errors, 0 warnings after fixing the unused `role` prop on `DashboardShell`).
- `npm run build` → **PASS** (compiled in 5.5s, 7 routes generated: `/`, `/admin`, `/guru`, `/siswa`, `/api/auth/login`, `/api/auth/logout`, `/_not-found`).
- Manual smoke check (visual review of code paths):
  - Login form posts to `/api/auth/login`; failure redirects to `/?message=invalid` which surfaces `Username atau password salah. Periksa kembali data login Anda.`.
  - Successful login sets the `sinilai_session` cookie and redirects to the role-specific dashboard.
  - Visiting `/admin` as a `guru` redirects to `/guru?message=unauthorized` (and the home page resolves that to `Anda tidak memiliki akses ke halaman tersebut.`).
  - `Keluar` posts to `/api/auth/logout`, which clears the cookie and returns to `/`.

## Key contracts

- **Auth (`src/lib/auth.ts`)**
  - `SESSION_COOKIE_NAME` = `sinilai_session`
  - `SESSION_MAX_AGE_SECONDS` = 8 hours
  - Cookie flags: `httpOnly`, `sameSite: "lax"`, `secure` in production, `path: "/"`, `maxAge` set.
  - `JWT_SECRET` env var is the required secret (the contract throws a clear Bahasa error when missing).
  - `dashboardPathForRole` and `isUserRole` keep role strings centralized.
- **Dashboard copy (`src/lib/dashboard.ts`)**
  - `getAdminStats` returns `{ totalSiswa, totalGuru, siswaLulus, siswaTidakLulus }` with safe zero defaults if the `students`, `teachers`, or `grades` tables are not yet present.
  - `getRoleDashboardCopy` returns Indonesian copy and the "Akan tersedia pada phase berikutnya" coming-soon label.

## Deviations

- Removed the unused `role` prop from `DashboardShell` since `roleLabel` already conveys the role visually. The shell only needs the human-readable label, not the enum.
- `getAdminStats` uses `students` / `teachers` / `grades` as the source-of-truth table names; the SQL gracefully falls back to zeroed stats if those tables are not yet created (Phase 2 work).
- The plan referenced the table name `users` for credential lookup; the existing `db` schema uses `users`, which is what the login route already queries.

## Self-Check: PASSED

- All three tasks executed.
- Lint and build both green.
- All artifacts listed in the plan's `must_haves.artifacts` exist on disk.
- All key_links from the plan frontmatter are satisfied (form posts to `/api/auth/login`, the API uses `createSessionToken` and `dashboardPathForRole`, the admin page server-side-gates with `readSessionToken`, the dashboard shell posts to `/api/auth/logout`).

# Walking Skeleton — SiNilai

**Phase:** 1
**Generated:** 2026-06-04

## Capability Proven End-to-End

Pengguna admin, guru, atau siswa dapat masuk ke SiNilai memakai username dan password, diarahkan ke dashboard sesuai role dalam Bahasa Indonesia, lalu keluar kembali ke halaman login dari sesi aktif.

## Architectural Decisions

| Decision | Choice | Rationale |
|---|---|---|
| Framework | Next.js 16 App Router | The repo already uses the current Next.js stack, and App Router fits server pages, route handlers, and role-aware redirects cleanly. |
| Data layer | PostgreSQL via `pg` | The repo already has a Postgres pool helper, and direct SQL is enough for the Phase 1 auth and dashboard read paths. |
| Auth | JWT in an HttpOnly cookie + `bcryptjs` | This matches the phase requirements, keeps tokens out of client storage, and lets protected pages verify session state on the server. |
| Deployment target | Local dev / same runtime path | Phase 1 is a walking skeleton that must be verifiable inside the current repository before later deployment work. |
| Directory layout | Route handlers in `src/app`, shared helpers in `src/lib`, reusable shell UI in `src/components` | This keeps the auth, dashboard, and shell concerns easy to reuse in later phases without reorganizing the app. |

## Stack Touched in Phase 1

- [ ] Project scaffold (framework, build, lint, test runner)
- [ ] Routing — at least one real route
- [ ] Database — at least one real read AND one real write
- [ ] UI — at least one interactive element wired to the API
- [ ] Deployment — running on dev environment OR documented local full-stack run command

## Out of Scope (Deferred to Later Slices)

- Master data admin CRUD.
- Nilai input, validasi, rekap, dan final score weighting.
- Laporan PDF/Excel dan portal siswa rinci.
- Backup UI, report history, and deeper analytics.

## Subsequent Slice Plan

Each later phase adds one vertical slice on top of this skeleton without renegotiating the Phase 1 architectural decisions:

- Phase 2: Master data admin.
- Phase 3: Pengolahan nilai.
- Phase 4: Portal siswa dan laporan.

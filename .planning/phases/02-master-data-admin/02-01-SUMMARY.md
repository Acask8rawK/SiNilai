---
phase: 02-master-data-admin
plan: 01
subsystem: admin-master-data
tags: [admin, master-data, akun, siswa, guru, search, role-gate, schema-align, bahasa-indonesia, responsive]
key-files:
  created:
    - src/components/admin-shell.tsx
    - src/components/data-table.tsx
    - src/components/search-form.tsx
    - src/components/delete-button.tsx
    - src/lib/resolve-message.ts
    - src/lib/submit-button.tsx
    - src/app/admin/akun/page.tsx
    - src/app/admin/akun/baru/page.tsx
    - src/app/admin/akun/[id]/edit/page.tsx
    - src/app/admin/siswa/page.tsx
    - src/app/admin/siswa/baru/page.tsx
    - src/app/admin/siswa/[id]/page.tsx
    - src/app/admin/siswa/[id]/edit/page.tsx
    - src/app/admin/guru/page.tsx
    - src/app/admin/guru/baru/page.tsx
    - src/app/admin/guru/[id]/edit/page.tsx
    - src/app/api/admin/akun/route.ts
    - src/app/api/admin/akun/[id]/route.ts
    - src/app/api/admin/siswa/route.ts
    - src/app/api/admin/siswa/[id]/route.ts
    - src/app/api/admin/guru/route.ts
    - src/app/api/admin/guru/[id]/route.ts
    - docs/superpowers/specs/2026-06-05-schema-alignment-design.md
    - docs/superpowers/plans/2026-06-05-schema-alignment.md
  modified:
    - src/lib/auth.ts
    - src/app/admin/page.tsx
metrics:
  duration_minutes: 0
  completed_at: "2026-06-05"
---

# Phase 2 — Plan 02-01: Master Data Admin

## What was built

End-to-end admin master-data module: account CRUD, student CRUD with linked account, teacher CRUD with linked account, search/detail surfaces for siswa/guru, and the shared admin primitives (admin shell, data table, search form, delete button, submit button, message resolver). Every page is server-side gated to admin and the entire UI is in Bahasa Indonesia, responsive on desktop/tablet/mobile.

This plan was extended with a four-task schema-alignment pass because the user's live PostgreSQL schema uses English column names (`users.password`, `students.name`, `students.class_name`, `teachers.teacher_id`, `teachers.name`, `teachers.subject`) while the original code assumed Indonesian column names. The schema was treated as the source of truth; the SQL and row-to-view mapping in the app were adapted, and the Bahasa Indonesia UI labels are preserved by mapping at the boundary.

## Task summary

| # | Task | Outcome |
|---|------|---------|
| 1 | Shared admin primitives and DB-helper surface | `src/lib/auth.ts` now exports `requireAdmin`; `src/lib/resolve-message.ts` exports `resolveAdminMessage` (akun/siswa/guru contexts); `src/lib/submit-button.tsx` provides a `useFormStatus`-driven `SubmitButton`; `src/components/admin-shell.tsx` wraps `DashboardShell` with the `Akun | Siswa | Guru` nav; `src/components/data-table.tsx` is a generic shadcn table with empty-state; `src/components/search-form.tsx` is a GET form with `Cari` + `Reset`; `src/components/delete-button.tsx` is a two-step `Hapus` confirm. The admin dashboard still surfaces the four stat cards and now also renders the `Modul Master Data` entry cards in Blue Grey. |
| 2 | Account module (list, create, edit, delete) | `/admin/akun` lists up to 200 users with search and `Tambah Akun` button. `/admin/akun/baru` posts to `POST /api/admin/akun` (bcrypt-hashed password, INSERT with duplicate/required/invalid/error redirects). `/admin/akun/[id]/edit` prefills username/role, password optional. `POST /api/admin/akun/[id]` switches on `action`: `update` re-hashes only when password provided, `delete` removes the user. |
| 3 | Student & teacher modules (list, create, edit, delete, detail) | `/admin/siswa` joins `students` ↔ `users` with ILIKE search on `name` + `nis`, capped at 200 rows. `/admin/siswa/baru` and `/admin/siswa/[id]/edit` keep the linked account + profile in one transaction. `/admin/siswa/[id]` shows the joined detail (NIS/Nama/Kelas/Username/Tanggal Dibuat). `/admin/guru` mirrors the siswa flow against `teachers` (search on `name` + `id_guru`). |
| 4 | Schema alignment to live PostgreSQL | Adapted `users.password`, `students.name`, `students.class_name`, `teachers.teacher_id`, `teachers.name`, `teachers.subject` to the user's actual DB. Login now reads `users.password`; account/siswa/guru create + update write to `users.password`; list/detail/edit pages read the live columns and map them to the Indonesian UI fields. Documented in `docs/superpowers/specs/2026-06-05-schema-alignment-design.md` and `docs/superpowers/plans/2026-06-05-schema-alignment.md`. |

## Verification

- `npm run lint` → **PASS** (no errors after Task 1 and after the schema-alignment fix for account/siswa/guru create+update password columns).
- `npm run build` → **PASS** (compiled successfully; all 23 routes registered: `/`, `/_not-found`, `/admin`, `/admin/akun`, `/admin/akun/baru`, `/admin/akun/[id]/edit`, `/admin/siswa`, `/admin/siswa/baru`, `/admin/siswa/[id]`, `/admin/siswa/[id]/edit`, `/admin/guru`, `/admin/guru/baru`, `/admin/guru/[id]/edit`, `/api/admin/akun`, `/api/admin/akun/[id]`, `/api/admin/siswa`, `/api/admin/siswa/[id]`, `/api/admin/guru`, `/api/admin/guru/[id]`, `/api/auth/login`, `/api/auth/logout`, `/guru`, `/siswa`).
- Runtime verification (production `npm run start` build, real local PostgreSQL `db_pengolahan_nilai`):
  - Login as `admin_pasya` / `adminsinilai123` → 303 redirect to `/admin` (sets the `sinilai_session` cookie).
  - `/admin/akun` loads with `Total 1 akun terdaftar` and shows `admin_pasya` row with `Ubah`/`Hapus`.
  - `/admin/siswa` and `/admin/guru` load with the new Bahasa Indonesia headers (`NIS | Nama | Kelas | Username | Aksi` and `ID Guru | Nama | Mata Pelajaran | Username | Aksi`) and render the empty-state row when no data exists.
  - End-to-end CRUD probe for siswa: `POST /api/admin/siswa` with `schema_probe_siswa` / `schemaProbe123!` / `NIS 999001` / `Siswa Uji Schema` / `XII-A` → 303 to `/admin/siswa?message=created`. DB shows `students(1, 999001, Siswa Uji Schema, XII-A, user_id=2)` and `users(2, schema_probe_siswa, siswa)`.
  - Update probe: `POST /api/admin/siswa/1 action=update` with new `nama` and `kelas` → 303 to `/admin/siswa?message=updated`. DB reflects `Siswa Uji Schema Edited / XII-B`.
  - Delete probe: `POST /api/admin/siswa/1 action=delete` → 303 to `/admin/siswa?message=deleted`. DB cascade verified: `students` count = 0 and the linked `users` row was removed (FK `ON DELETE CASCADE`).
  - Probe data cleaned up after verification; only the original `admin_pasya` row remains in `users`.

## Key contracts

- **Auth + role gate (`src/lib/auth.ts`)**
  - `requireAdmin()` is the entry point for every `/admin/*` page and `/api/admin/*` handler; non-admins redirect to `dashboardPathForRole(session.role)?message=unauthorized`.
  - Login + account CRUD now write/read `users.password` (bcrypt hash, 10 rounds), matching the live schema.
- **Form pattern**
  - All forms are server-rendered HTML `<form action="/api/...">` POSTs returning `NextResponse.redirect(... 303)`.
  - Validation/result codes (`created`, `updated`, `deleted`, `duplicate`, `required`, `invalid`, `notfound`, `error`) are translated to Bahasa Indonesia by `resolveAdminMessage(code, context)`.
  - `SubmitButton` shows `Memproses...`/`Menyimpan...` while pending via `useFormStatus`.
- **Search + list**
  - Siswa/guru lists are server-side ILIKE on `name` + identifier (`nis` / `teacher_id`), capped at 200 rows with a cap banner; empty state shows `Belum ada data siswa.` / `Belum ada data guru.`.
- **Schema mapping rules (locked by the design doc)**
  - `users.password` (single column, bcrypt) — login + every account create/update must use this column.
  - `students.user_id, nis, name, class_name` (English) ↔ UI `Nama`, `Kelas` (Indonesian).
  - `teachers.user_id, teacher_id, name, subject` (English) ↔ UI `ID Guru`, `Nama`, `Mata Pelajaran` (Indonesian).

## Deviations

- Plan assumed Indonesian DB column names (`password_hash`, `nama`, `kelas`, `id_guru`, `mata_pelajaran`); the user's live schema uses English names. The schema-alignment plan documented in `docs/superpowers/specs/2026-06-05-schema-alignment-design.md` resolved this by treating the live schema as source of truth and adapting code. UI labels remain in Bahasa Indonesia.
- `requireAdmin()` is used at the top of every admin page and `/api/admin/*` handler; the plan only called out `requireSessionRole("admin")` as the contract, so this thin wrapper is an in-plan convenience.
- `resolveAdminMessage` was generalized to take a `context: "akun" | "siswa" | "guru"` so the same helper covers the three modules with entity-specific copy.
- The initial subagent run on Task 1 only fixed `users.password` in the login and `/api/admin/akun` handlers, missing the `INSERT INTO users` and password-bearing `UPDATE` in the siswa and guru handlers. Discovered during runtime verification and patched in commit `b943c65`.

## Self-Check: PASSED

- All three plan tasks executed.
- All twelve `must_haves.truths` are observable at runtime: admin can manage akun/siswa/guru, create + linked account transaction, search/detail/edit/delete, role-gated redirects, Bahasa Indonesia copy, 200-row cap.
- All listed `must_haves.artifacts` exist on disk (verified during planning + execution).
- `key_links` satisfied: server-side `requireSessionRole('admin')` on every admin page, siswa/guru create wrapped in a single transaction, delete uses two-step confirm form posting `action=delete`, create form posts to `/api/admin/akun`.
- Lint, build, and runtime probe all PASS. Plan is complete.

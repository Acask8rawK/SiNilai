# Phase 2: Master Data Admin - Context

**Gathered:** 2026-06-04
**Status:** Ready for planning
**Source:** Generated inline (discuss-phase skipped by user)

<domain>
## Phase Boundary

Admin dapat menyiapkan dan merawat data operasional utama: akun pengguna, siswa, dan guru. Phase ini menyediakan CRUD admin untuk ketiga entity tersebut, search/list, dan detail view untuk siswa. Seluruh UI tetap berbahasa Indonesia dan responsif.

What this phase delivers:
- Account management (admin/guru/siswa) — create, edit, delete
- Student management (linked to account, NIS, nama, kelas) — create, edit, delete, search, detail
- Teacher management (linked to account, ID guru, nama, mata pelajaran) — create, edit, delete, search
- Server-side gates so only admins can access these pages
- Empty/zero data handling that mirrors the Phase 1 admin stats pattern

What this phase does NOT deliver (out of scope, deferred to other phases):
- Pengolahan nilai (Phase 3)
- Portal siswa & laporan / export (Phase 4)
- Bulk import
- Pagination for very large datasets (the project target is 500 siswa, client-side filtering is sufficient)
- Password reset / forgot password flow

</domain>

<decisions>
## Implementation Decisions

### Account ↔ student/guru link (locked)
- Creating a siswa or guru always creates the linked `users` row in the same POST. The form collects both the account fields (username, password, role) and the profile fields (NIS/ID guru, nama, kelas/mata pelajaran). One create form, one server transaction.
- Username must be unique; rejected with inline error.
- Password is required on create; can be left blank on edit (leave blank = keep current hash).
- The `users.role` column and the `students` / `teachers` row must agree. The create route enforces this server-side; the form prefills the role from the create button (admin/guru/siswa).
- Username for admin accounts is provided by the admin (no auto-generation). Same for guru. Siswa username is also provided by admin — keep it simple, no auto-generation.

### Search & list UX (locked)
- Single search box per list page (`/admin/siswa`, `/admin/guru`).
- Server-side query: case-insensitive `ILIKE` against `nama` AND the relevant identifier (NIS for siswa, ID guru for guru).
- Submit on form submit (no debounced live search). Empty query returns full list.
- Results capped at 200 rows; the UI shows "Hasil dibatasi 200 baris — perbaiki pencarian" if hit.
- Search box lives in a Card above the table; clears via a "Reset" button next to the input.

### Form management (locked)
- All forms are server-rendered, action-based POSTs against `/api/...` route handlers, matching the existing login + logout pattern.
- The login form already uses `useFormStatus` for the "Memproses masuk..." state; the new forms reuse the same pattern via a small `SubmitButton` client component.
- Validation errors come back as `?message=invalid|duplicate|required|...` redirect query params, which `resolveAuthMessage` already understands (extend it or add a sibling helper for the new codes).
- Edit pages are pre-filled server-side using `db.query`; no client-side data fetching.

### Delete confirmation flow (locked)
- Each row's delete action is a form with a confirm step: a small client component shows `Yakin menghapus {nama}?` with `Batal` and `Hapus` buttons, then submits the form.
- Deleting a siswa/guru cascades to the linked `users` row. The route handler runs both deletes in a single transaction. If the siswa/guru has grades, the route refuses and shows `Tidak dapat menghapus: siswa/guru ini memiliki data nilai.`
- For Phase 2 we DO NOT yet block deletes on grades; the message above is the placeholder. The real check is added in Phase 3 when grades exist. For now delete just succeeds.

### Claude's Discretion
- Exact `SubmitButton` implementation and `resolveAuthMessage` extension (or new helper) — implementation detail.
- Card layout density and pagination row count — keep within the existing Tailwind/spacing scale from Phase 1's UI spec.
- Whether to render the admin nav (link cards to the new pages) inline on the admin dashboard or via a separate sidebar component. The existing admin dashboard has no nav; **for Phase 2, add a small Card grid of entry buttons on the admin dashboard that links to /admin/akun, /admin/siswa, /admin/guru, /admin/kelas** (kelas is just a label pointing to a Phase 2.1 follow-up unless we add it now; if we don't, omit kelas).
- Empty-state copy wording per the existing "Belum ada data dashboard" pattern.

</decisions>

<canonical_refs>
## Canonical References

Downstream agents MUST read these before planning or implementing.

- `.planning/REQUIREMENTS.md` — ACCT-01..03, STUD-01..05, TCHR-01..04 (source of truth for what each plan must cover)
- `.planning/ROADMAP.md` — Phase 2 success criteria
- `.planning/phases/01-akses-role-dashboard-dasar/01-UI-SPEC.md` — Bahasa Indonesia copy patterns, color tokens, spacing scale, typography roles to reuse
- `.planning/phases/01-akses-role-dashboard-dasar/01-01-PLAN.md` — established plan structure (frontmatter, must_haves, key_links, threat_model)
- `.planning/phases/01-akses-role-dashboard-dasar/01-01-SUMMARY.md` — established execution/commit pattern
- `src/lib/auth.ts` — session/role gates to call from server pages
- `src/lib/dashboard.ts` — existing pattern for data-access functions returning safe empty defaults
- `src/app/api/auth/login/route.ts` + `src/app/api/auth/logout/route.ts` — established route handler pattern to mirror
- `src/components/login-form.tsx` — established `useFormStatus` SubmitButton pattern
- `src/components/dashboard-shell.tsx` — established responsive shell
- `src/app/admin/page.tsx` — established admin page server-gate pattern
- `node_modules/next/dist/docs/01-app/01-getting-started/15-route-handlers.md` — Next 16 route handler conventions

</canonical_refs>

<specifics>
## Specific Ideas

- Reuse the same Blue Grey (#7298C7) accent for primary CTAs, Morning Butter (#F3D98F) for "Akan tersedia..." badges, as in Phase 1.
- All new copy in Bahasa Indonesia: "Tambah Akun", "Tambah Siswa", "Tambah Guru", "Ubah", "Hapus", "Batal", "Cari", "Reset", "Tidak ada data".
- Tables use the installed shadcn `Table` component with header row + striped body.
- Search input uses the installed shadcn `Input` component; submit uses `Button`; cards use the installed `Card`.
- The new admin pages sit under the existing `DashboardShell` so the `Keluar` action and brand header are consistent.

</specifics>

<deferred>
## Deferred Ideas

- Pagination beyond 200 rows — handled later if dataset grows past 500.
- Bulk import / export of students and teachers — Phase 4 (RPT-*) area, but export is more relevant for grades.
- Audit log of who created/edited/deleted accounts — tracked in PROJECT.md as v2 OPS-*.
- Password reset / forgot password — out of scope for v1.

</deferred>

---
*Phase: 02-master-data-admin*
*Context gathered: 2026-06-04 (inline, discuss-phase skipped)*

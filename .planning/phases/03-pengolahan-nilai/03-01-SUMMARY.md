---
phase: 03-pengolahan-nilai
plan: 01
subsystem: pengolahan-nilai
tags: [guru, admin, nilai, validasi, rekap]
requires: ["Phase 1 auth/dashboard", "Phase 2 master data", "PostgreSQL grades validation columns"]
provides: ["guru grade workflow", "admin read-only grade visibility", "automatic final score calculation"]
affects: ["src/lib/grading.ts", "src/lib/grades.ts", "src/app/guru/nilai", "src/app/admin/nilai"]
tech_stack:
  added: []
  patterns: ["Next.js 16 route handlers", "server-rendered forms", "PostgreSQL pg queries", "shadcn/ui tables/cards/forms"]
key_files:
  created:
    - src/lib/grading.ts
    - src/lib/teacher-profile.ts
    - src/lib/grades.ts
    - src/components/guru-shell.tsx
    - src/app/guru/nilai/page.tsx
    - src/app/guru/nilai/baru/page.tsx
    - src/app/guru/nilai/[id]/edit/page.tsx
    - src/app/guru/nilai/rekap/page.tsx
    - src/app/api/guru/nilai/route.ts
    - src/app/api/guru/nilai/[id]/route.ts
    - src/app/admin/nilai/page.tsx
  modified:
    - src/lib/auth.ts
    - src/lib/resolve-message.ts
    - src/components/admin-shell.tsx
    - src/app/admin/page.tsx
    - src/app/guru/page.tsx
decisions:
  - "Nilai akhir dikunci pada bobot 30% Tugas, 30% UTS, 40% UAS dengan ambang lulus 70."
  - "Validasi nilai memakai grades.validated_at dan grades.validated_by sebagai sumber kunci edit."
  - "Admin Phase 3 hanya read-only untuk data nilai siswa."
metrics:
  completed_at: "2026-06-05T03:45:00Z"
  duration_minutes: 45
  tasks_completed: 3
  files_changed: 16
---

# Phase 3 Plan 1: Pengolahan Nilai Summary

## One-liner

Alur pengolahan nilai guru dan visibilitas admin read-only selesai dengan rumus otomatis 30/30/40, status kelulusan `Lulus`/`Tidak Lulus`, dan kunci validasi berbasis `validated_at`.

## Completed Tasks

| Task | Name | Commit | Result |
| ---- | ---- | ------ | ------ |
| 1 | Lock the live schema and shared grading contracts | 132b396 | Shared helper, schema precondition, grading formula, teacher lookup, and grade data access foundation completed before resume. |
| 2 | Ship the guru end-to-end grade workflow | 387ec38 | Guru dashboard CTA, daftar/input/edit/rekap pages, and create/update/validate/reopen route handlers completed. |
| 3 | Expose admin read-only visibility and verify the live workflow | accf1f1 | Admin nav/dashboard entry and `/admin/nilai` read-only searchable table completed. |
| 4 | Address code review findings (BL-01 + 4 warnings) | 23fd2f1 | `validateGrade` now refuses to overwrite a validated row, update route distinguishes `notfound` from `locked`, rekap summary respects `q`, search input no longer drifts, and student list warns on truncation. |

## What Shipped

- Guru can open `/guru/nilai`, search owned grade rows, input scores, edit unlocked scores, validate rows, reopen validated rows, and view rekap cards.
- Grade writes compute `final_score` server-side using 30/30/40 and compute `status` server-side using threshold 70.
- Server route handlers reject missing scores, out-of-range scores, duplicate `(student_id, teacher_id)`, unauthorized ownership access, and edits to validated rows.
- Admin can open `/admin/nilai` to search all grade rows by siswa/NIS/guru and see scores/status/validation state without mutation controls.
- Dashboard guru and admin now link to the real Phase 3 grade-processing workflow.

## Verification

| Command / Check | Result |
| --------------- | ------ |
| `npm run lint` after guru workflow | Passed |
| `npm run build` after admin workflow | Passed |
| Live login as admin via local app | Passed (`303` to `/admin`) |
| Seed/check one guru and one siswa through existing admin handlers | Passed; existing smoke records were reused when duplicate messages appeared |
| Live guru invalid score `101` | Passed (`message=invalid-range`) |
| Live guru create score `80/70/90` | Passed (`final_score=81.00`, `status=Lulus`) |
| Live duplicate grade create | Passed (`message=duplicate`) |
| Live validate then update while locked | Passed (`message=validated`, then locked update redirects with `message=locked`) |
| Live reopen and update to `60/60/60` | Passed (`final_score=60.00`, `status=Tidak Lulus`) |
| Live admin `/admin/nilai?q=P3SMOKE001` | Passed; row visible and no mutate copy present |
| Live admin dashboard stats page | Passed; page renders `Siswa Tidak Lulus` stat after smoke row update |

## Deviations from Plan

### Auto-fixed Issues

- None beyond continuing from the already-completed Task 1 partial state. The local PostgreSQL schema precondition was supplied as satisfied by the user and Task 1 helper work was already committed in `132b396`.
- Code review (see `03-REVIEW.md`) raised one blocker and four warnings; all five were resolved in `23fd2f1` and re-verified with `npm run lint` and `npm run build` before manual handoff.

## Auth Gates

None. Admin and guru logins were exercised through the local app during the smoke workflow.

## Known Stubs

None found in Phase 3 files. Empty states are intentional UI states for zero grade/search results and do not block the workflow.

## Threat Flags

No new unplanned trust boundaries were introduced. The planned `/api/guru/nilai` and `/api/guru/nilai/[id]` mutation surfaces enforce role gate, teacher ownership, server-side score calculation, numeric range checks, duplicate protection, and validation locks.

## Manual Smoke Data

The live workflow used these local-only smoke records:

- Guru username: `guru_p3smoke`
- Siswa NIS: `P3SMOKE001`
- Final updated grade: `60.00`, `Tidak Lulus`, reopened/unlocked after the validation-lock check

## Self-Check: PASSED

- Summary file exists: `.planning/phases/03-pengolahan-nilai/03-01-SUMMARY.md`
- Task commits exist: `132b396`, `387ec38`, `accf1f1`
- Required final verification commands were run: `npm run lint`, `npm run build`
- Live workflow was attempted and completed against the local app on port 3001 because port 3000 was occupied by another process.
- Code review follow-up in `23fd2f1` was re-verified with `npm run lint` and `npm run build` on the dev server bound to `http://localhost:3000`, and the user confirmed `all passed` after exercising the full 12-step manual flow.

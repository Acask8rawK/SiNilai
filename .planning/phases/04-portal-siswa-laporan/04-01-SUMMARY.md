---
phase: 04-portal-siswa-laporan
plan: 01
subsystem: ui
tags: [nextjs, postgres, auth, siswa, laporan-nilai]
requires:
  - phase: 03-pengolahan-nilai
    provides: alur nilai guru/admin, final score, dan status kelulusan
provides:
  - helper auth server-side untuk role siswa
  - query read-only laporan nilai pribadi berbasis session.userId
  - portal /siswa/nilai dengan empty state dan cap warning
  - CTA aktif dari dashboard siswa ke portal nilai
affects: [phase-4-portal, portal-siswa, laporan]
tech-stack:
  added: []
  patterns: [server-side role gate, parameterized postgres query, read-only portal siswa]
key-files:
  created:
    - src/lib/student-report.ts
    - src/app/siswa/nilai/page.tsx
  modified:
    - src/lib/auth.ts
    - src/app/siswa/page.tsx
key-decisions:
  - "Gunakan requireSiswa() sebagai wrapper tipis di atas requireSessionRole('siswa') agar pola auth tetap konsisten."
  - "Scope query portal siswa langsung dari students.user_id = session.userId tanpa menerima student id dari client."
patterns-established:
  - "Portal siswa read-only memakai helper query terpusat dengan LIMIT 201 untuk mendeteksi cap 200 baris."
  - "Halaman siswa memakai DashboardShell dan komponen shadcn dengan CTA Blue Grey serta aksen Morning Butter."
requirements-completed: [PORT-01, PORT-02]
duration: 2min
completed: 2026-06-05
---

# Phase 4 Plan 1: Portal Siswa Laporan Summary

**Portal nilai pribadi siswa dengan gate role server-side, query PostgreSQL scoped ke session.userId, dan dashboard CTA aktif ke laporan nilai.**

## Performance

- **Duration:** 2 min
- **Started:** 2026-06-05T08:59:47Z
- **Completed:** 2026-06-05T09:01:47Z
- **Tasks:** 3
- **Files modified:** 4

## Accomplishments
- Menambahkan `requireSiswa()` untuk membatasi akses server-side ke portal siswa.
- Membuat helper `getStudentReportByUserId()` yang hanya membaca nilai milik siswa yang terhubung ke `session.userId` dengan pola limit 200 baris.
- Mengirim halaman `/siswa/nilai` dan CTA aktif dari `/siswa` dengan copy Bahasa Indonesia, empty state, dan cap warning.

## Task Commits

Each task was committed atomically:

1. **Task 1: Add the siswa auth gate and shared portal query** - `6399ab7` (feat)
2. **Task 2: Build the student nilai portal page** - `123f4b6` (feat)
3. **Task 3: Activate the siswa dashboard entry** - `e76e90a` (feat)

**Plan metadata:** skipped (commit_docs disabled)

## Files Created/Modified
- `src/lib/auth.ts` - Menambah helper `requireSiswa()` mengikuti pola auth role yang sudah ada.
- `src/lib/student-report.ts` - Menyediakan query read-only laporan nilai pribadi berbasis `students.user_id`.
- `src/app/siswa/nilai/page.tsx` - Menampilkan portal nilai pribadi siswa dengan ringkasan, tabel, empty state, dan cap warning.
- `src/app/siswa/page.tsx` - Mengaktifkan CTA dashboard siswa ke `/siswa/nilai`.

## Decisions Made
- Gunakan helper query khusus portal siswa agar halaman tidak menerima identitas siswa dari client dan tetap aman di sisi server.
- Pertahankan gaya visual shell Phase 1 dengan CTA Blue Grey dan aksen Morning Butter agar slice Phase 4 terasa konsisten.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered
- None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness
- Portal siswa dasar untuk melihat nilai pribadi sudah siap dipakai ulang untuk slice unduh laporan pribadi.
- Filter dan export laporan admin masih menjadi pekerjaan plan Phase 4 berikutnya.

## Self-Check: PASSED
- File summary dan file implementasi utama ditemukan.
- Semua commit task (`6399ab7`, `123f4b6`, `e76e90a`) terverifikasi ada di git log.

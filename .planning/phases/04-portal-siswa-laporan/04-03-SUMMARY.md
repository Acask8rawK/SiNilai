---
phase: 04-portal-siswa-laporan
plan: 03
subsystem: ui
tags: [nextjs, postgres, auth, admin, laporan, pdf, excel, xlsx]
requires:
  - phase: 04-portal-siswa-laporan/04-01
    provides: auth role gates and core grade data model
  - phase: 04-portal-siswa-laporan/04-02
    provides: export route/header pattern for student PDF download
provides:
  - shared admin report filter parsing and SQL query builder
  - admin laporan page with q, kelas, and status filters
  - filtered PDF and Excel export routes that follow active filters
  - read-only reporting flow for admin
affects: [phase-4-portal, laporan-admin, export]
tech-stack:
  added: []
  patterns: [shared filter helper, capped report query, route-handler exports with attachment headers]
key-files:
  created:
    - src/lib/report-filters.ts
    - src/app/api/admin/laporan/pdf/route.ts
    - src/app/api/admin/laporan/excel/route.ts
  modified:
    - src/app/admin/nilai/page.tsx
key-decisions:
  - "Semua filter admin dipusatkan di report-filters.ts agar halaman dan export selalu memakai sumber query yang sama."
  - "Export PDF dan Excel mengikuti query string aktif sehingga hasil unduhan selalu cocok dengan tabel yang sedang ditampilkan."
  - "Query tetap memakai LIMIT 201 dengan cap 200 baris untuk menjaga performa dan konsisten dengan UI."
patterns-established:
  - "Halaman laporan admin memakai filter q/kelas/status dan membentuk tautan export lewat reportFiltersToQueryString()."
  - "Route export admin menggunakan requireAdmin(), parseReportFilters(), dan runReportQuery() sebagai jalur read-only tunggal."
requirements-completed: [RPT-01, RPT-02, RPT-03, RPT-04]
duration: 3min
completed: 2026-06-05
---

# Phase 4 Plan 3: Laporan Nilai Admin dengan Filter dan Export

**Mengirim halaman laporan admin read-only dengan filter q/kelas/status, plus export PDF dan Excel yang selalu mengikuti baris terfilter aktif.**

## Performance

- **Duration:** 3 min
- **Started:** 2026-06-05T10:08:00Z
- **Completed:** 2026-06-05T10:30:00Z
- **Tasks:** 3
- **Files modified:** 4

## Accomplishments

- Membuat `src/lib/report-filters.ts` untuk parsing filter, pembentukan SQL parameterized, opsi kelas, dan query string export.
- Merombak `/admin/nilai` menjadi halaman laporan read-only dengan filter `q`, `kelas`, dan `status`, plus tombol `Unduh PDF` dan `Unduh Excel`.
- Menambahkan route `GET /api/admin/laporan/pdf` dan `GET /api/admin/laporan/excel` yang memerlukan admin login dan menggunakan data terfilter yang sama dengan halaman admin.
- Menjaga seluruh alur laporan tetap read-only tanpa mutasi data nilai, siswa, guru, atau laporan.

## Task Commits

Each task was committed atomically:

1. **Task 1: Add shared admin report filter parsing and query building** - `3968868` (feat)
2. **Task 2: Build the admin laporan page with filters and export actions** - `dec6b7e` (feat)
3. **Task 3: Implement PDF and Excel exports for the filtered admin report** - `d4e8bf5` (feat)

**Plan metadata:** skipped (commit_docs disabled; `.planning/` is gitignored, so SUMMARY lives on disk only)

## Files Created/Modified

- `src/lib/report-filters.ts` - Shared filter contract, capped report query, class options, and query-string helper.
- `src/app/admin/nilai/page.tsx` - Admin laporan UI dengan filter aktif, tabel hasil, dan aksi export PDF/Excel.
- `src/app/api/admin/laporan/pdf/route.ts` - Route PDF export dengan attachment header Bahasa Indonesia.
- `src/app/api/admin/laporan/excel/route.ts` - Route Excel export dengan workbook `xlsx` dan attachment header Bahasa Indonesia.

## Decisions Made

- Filter `q` dibatasi ke nama siswa dan NIS sesuai plan; guru tidak lagi dipakai sebagai kunci pencarian utama.
- Nama file export admin mengikuti pola `laporan-nilai-admin[-kelas-...][-status-...][-cari-...].{pdf|xlsx}` agar mudah dikenali pengguna.
- Route export reuse helper yang sama dengan halaman admin supaya hasil unduhan tidak pernah menyimpang dari tabel UI.

## Deviations from Plan

- Tidak ada deviasi produk. Subagent sempat gagal karena error 502 setelah dua task pertama selesai, sehingga task ketiga dan summary diselesaikan dari state kerja yang sudah ada.

## Issues Encountered

- Executor 04-03 terkena error jaringan 502 saat menutup task ketiga. Perubahan kode tetap tersimpan dan diverifikasi, lalu commit final dilakukan secara manual di checkout utama.

## User Setup Required

None - tidak ada konfigurasi layanan tambahan yang dibutuhkan.

## Next Phase Readiness

- Semua capability Phase 04 sekarang sudah terimplementasi di kode.
- Phase-level verification, manual smoke check export, dan pembaruan artefak fase masih perlu dijalankan sebagai langkah penutupan terpisah.

## Self-Check: PASSED

- `npm run lint` lulus setelah seluruh implementasi plan 04-03 selesai.
- Commit `3968868`, `dec6b7e`, dan `d4e8bf5` terverifikasi ada di git log.
- File helper filter dan kedua route export admin terverifikasi ada di filesystem.

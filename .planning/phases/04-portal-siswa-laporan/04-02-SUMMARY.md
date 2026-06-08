---
phase: 04-portal-siswa-laporan
plan: 02
subsystem: ui
tags: [nextjs, postgres, auth, siswa, laporan-pdf, jspdf]
requires:
  - phase: 04-portal-siswa-laporan/04-01
    provides: helper requireSiswa dan getStudentReportByUserId
provides:
  - route GET /api/siswa/laporan yang menghasilkan PDF pribadi dengan header Bahasa Indonesia
  - tombol Unduh Laporan PDF dari portal siswa yang mengarah ke route download
  - lapisan share read-only antara portal siswa dan unduhan PDF
affects: [phase-4-portal, portal-siswa, laporan]
tech-stack:
  added: []
  patterns: [route-handler dengan requireSiswa, jsPDF A4, attachment filename UTF-8]
key-files:
  created:
    - src/app/api/siswa/laporan/route.ts
  modified:
    - src/app/siswa/nilai/page.tsx
key-decisions:
  - "Route memakai jsPDF tanpa dependensi baru dan tetap membaca data lewat getStudentReportByUserId sehingga isi PDF selalu cocok dengan portal."
  - "Nama file PDF memakai pola laporan-nilai-<nis>.pdf dengan fallback nama siswa yang sudah disanitasi untuk filesystem."
  - "Response memakai header application/pdf, attachment filename, dan Cache-Control no-store agar file langsung terunduh."
patterns-established:
  - "Route unduhan siswa menggunakan getStudentReportByUserId sebagai single source of truth, tidak menerima student id dari client."
  - "Tombol Unduh Laporan PDF di portal siswa berupa Link ke endpoint dengan attribute download, tidak ada logika tambahan di klien."
requirements-completed: [PORT-03]
duration: 2min
completed: 2026-06-05
---

# Phase 4 Plan 2: Unduhan PDF Laporan Nilai Pribadi Siswa

**Menambahkan route unduhan PDF siswa yang membaca data dari helper read-only dan menambah tombol Unduh Laporan PDF di portal siswa.**

## Performance

- **Duration:** 2 min
- **Started:** 2026-06-05T09:08:00Z
- **Completed:** 2026-06-05T09:10:00Z
- **Tasks:** 2
- **Files modified:** 2

## Accomplishments

- Membuat route handler `GET /api/siswa/laporan` yang memerlukan sesi siswa dan membuat PDF A4 dari data pribadi.
- Mengirim PDF dengan `Content-Type: application/pdf` dan `Content-Disposition: attachment; filename="laporan-nilai-<nis>.pdf"`.
- Menambahkan tombol Unduh Laporan PDF di `/siswa/nilai` yang langsung mengarah ke route tersebut dengan label Bahasa Indonesia.
- Memastikan route dan portal memakai sumber data yang sama (`getStudentReportByUserId`) sehingga nilai yang diunduh selalu cocok dengan yang ditampilkan.

## Task Commits

Each task was committed atomically:

1. **Task 1: Implement the student PDF export route** - `b0ad018` (feat)
2. **Task 2: Connect the portal page to the PDF download endpoint** - `2d419f9` (feat)

**Plan metadata:** skipped (commit_docs disabled)

## Files Created/Modified

- `src/app/api/siswa/laporan/route.ts` - Route handler GET yang membuat PDF pribadi siswa dengan header attachment Bahasa Indonesia.
- `src/app/siswa/nilai/page.tsx` - Menambahkan tombol Unduh Laporan PDF yang mengarah ke `/api/siswa/laporan` menggunakan `Link` dengan attribute `download`.

## Decisions Made

- Pakai helper `getStudentReportByUserId` yang sama dengan portal untuk menjaga konsistensi data antara tampilan dan unduhan.
- Format PDF A4 disusun dengan tabel nilai, ringkasan pribadi, dan catatan cap data; fallback nama siswa dipakai bila NIS kosong.
- Header `Cache-Control: no-store` ditambahkan agar laporan selalu diambil ulang pada saat siswa menekan tombol unduh.

## Deviations from Plan

- Summary file ini ditulis ulang secara manual setelah proses eksekusi subagent terputus. Semua perubahan kode tetap sesuai PLAN, tidak ada deviasi fungsional.

## Issues Encountered

- Subagent eksekusi mengalami socket drop sebelum menulis SUMMARY sehingga pelaporan harus dirangkum ulang dari commit history dan state file.

## User Setup Required

None - tidak ada konfigurasi layanan tambahan yang dibutuhkan.

## Next Phase Readiness

- Portal siswa dan unduhan PDF siap dipakai ulang untuk slice laporan admin.
- Plan 04-03 dapat dibangun di atas helper `getStudentReportByUserId` atau query baru yang memakai pola filter untuk admin.

## Self-Check: PASSED

- `npm run lint` lulus setelah kedua task.
- Commit task (`b0ad018`, `2d419f9`) dan file `src/app/api/siswa/laporan/route.ts` terverifikasi ada di git log dan filesystem.
- Tombol unduh terlihat di portal siswa dengan label Bahasa Indonesia.

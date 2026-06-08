# SiNilai

## What This Is

SiNilai adalah aplikasi web pengolahan nilai siswa berbasis role untuk admin, guru, dan siswa. Produk v1 sudah mencakup login berbasis role, master data akademik, pengolahan nilai, portal siswa, dan laporan admin. Milestone v1.2 memfokuskan pengembangan pada **periode akademik** dan **analitik nilai** agar sistem lebih siap dipakai lintas semester/tahun ajaran dan memberi insight yang lebih berguna bagi admin maupun guru.

## Core Value

Pengolahan nilai siswa harus bisa dilakukan cepat, akurat, dan jelas oleh tiap role tanpa proses manual yang rawan salah.

## Current Milestone: v1.2 Periode Akademik & Analitik Nilai

**Goal:** Menjadikan SiNilai lebih siap dipakai secara operasional dengan dukungan periode akademik aktif serta dashboard analitik yang relevan untuk admin dan guru.

**Target features:**
- Admin dapat mengelola tahun ajaran dan semester serta menetapkan satu periode aktif sistem.
- Nilai, laporan admin, portal siswa, dan rekap guru dapat difilter berdasarkan periode akademik.
- Admin dan guru dapat melihat analitik nilai berbasis periode akademik.

## Requirements

### Validated

- ✓ Pengguna dapat login, logout, dan diarahkan ke dashboard sesuai role — v1.0 Phase 1
- ✓ Admin dapat melihat dashboard dasar dan statistik inti — v1.0 Phase 1
- ✓ Admin dapat mengelola akun, siswa, dan guru — v1.0 Phase 2
- ✓ Guru dapat input, ubah, validasi, reopen, dan rekap nilai — v1.0 Phase 3
- ✓ Sistem menghitung nilai akhir otomatis dan menentukan status lulus/tidak lulus — v1.0 Phase 3
- ✓ Siswa dapat melihat nilai pribadi dan mengunduh laporan PDF — v1.0 Phase 4
- ✓ Admin dapat melihat, memfilter, dan mengekspor laporan nilai ke PDF/Excel — v1.0 Phase 4
- ✓ Semua antarmuka user-facing utama menggunakan Bahasa Indonesia dan mengikuti pola UI responsif — v1.0 baseline

### Active

- [ ] Admin dapat membuat dan mengelola periode akademik (tahun ajaran + semester).
- [ ] Sistem memiliki satu periode aktif yang menjadi default untuk input nilai baru.
- [ ] Admin, guru, dan siswa dapat memakai filter periode akademik pada alur yang relevan.
- [ ] Admin dan guru dapat melihat analitik nilai berbasis periode akademik.
- [ ] Baseline flow v1 harus tetap berjalan tanpa regresi setelah model periode ditambahkan.

### Out of Scope

- Import Excel massal — bernilai tinggi, tetapi tidak dipilih untuk milestone v1.2.
- Publish/unpublish nilai ke siswa — relevan setelah fondasi periode akademik stabil.
- Audit log perubahan nilai — penting untuk governance, tetapi tidak masuk fokus milestone ini.
- Riwayat export dan preset filter — optimasi laporan lanjutan, bukan prioritas saat ini.
- Pembayaran sekolah — tidak termasuk dalam dokumen spesifikasi sistem.
- Absensi siswa — secara eksplisit dikecualikan dari batasan sistem.
- Aplikasi mobile native — fokus proyek saat ini adalah web responsif.
- Multi-bahasa — user meminta seluruh antarmuka menggunakan Bahasa Indonesia.

## Context

- Codebase aktif sudah menyelesaikan capability inti v1 melalui 4 phase: auth/role dashboard, master data admin, pengolahan nilai, serta portal siswa dan laporan admin.
- Dokumentasi planning tertinggal dari codebase: beberapa requirement dan status roadmap/state belum sinkron dengan implementasi yang sudah ada.
- Database aktif menggunakan PostgreSQL dengan query SQL manual lewat `pg`, bukan ORM.
- Auth memakai JWT session cookie dan role gate server-side (`admin`, `guru`, `siswa`).
- Rule bisnis inti pengolahan nilai sudah locked dan dipakai lintas modul.
- Milestone v1.2 dipilih untuk memperkuat kesiapan operasional nyata sekolah: data nilai perlu dipisah per periode akademik, dan data yang sudah terkumpul perlu ditampilkan sebagai insight, bukan hanya daftar/export.
- User juga meminta dokumen implementasi yang sangat detail setelah milestone v1.2 didefinisikan, termasuk software/dependency yang perlu disiapkan dan kode siap paste.

## Constraints

- **Tech stack**: Gunakan stack repo saat ini (Next.js 16.2.7, React 19, TypeScript, Tailwind CSS 4, shadcn-style component patterns) — agar pengembangan konsisten dengan codebase aktif.
- **Database**: PostgreSQL dengan query SQL manual — fitur baru harus mengikuti pola query parameterized yang sudah ada.
- **Authentication**: JWT + RBAC (`admin`, `guru`, `siswa`) — akses fitur baru harus dijaga lewat helper auth yang sudah ada.
- **Business rules**: Rumus nilai akhir tetap 30/30/40 dan ambang lulus tetap 70 — milestone v1.2 tidak mengubah aturan akademik inti.
- **Backward compatibility**: Flow v1 yang sudah berjalan (input nilai, portal siswa, export laporan) harus tetap berfungsi setelah penambahan periode.
- **UX**: UI harus tetap berbahasa Indonesia, responsif, dan sederhana untuk pengguna non-teknis.
- **Delivery style**: User mengutamakan output yang praktis dan langsung siap dikerjakan, termasuk panduan implementasi detail.

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Jadikan capability v1 sebagai baseline tervalidasi | Codebase sudah melampaui status dokumen planning lama | ✓ Good |
| Fokus milestone v1.2 pada periode akademik dan analitik | Dua fitur ini paling meningkatkan kesiapan operasional nyata dan pemanfaatan data yang sudah ada | — Pending |
| Gunakan model `periode aktif + filter periode` | Memberi jalur implementasi yang jelas tanpa memaksa redesign total semua alur v1 | — Pending |
| Analytics v1.2 ditujukan untuk admin dan guru, bukan siswa | Insight operasional paling dibutuhkan dua role ini; portal siswa tetap fokus pada hasil pribadi | — Pending |
| Pertahankan aturan bisnis nilai yang sudah locked | Menghindari scope creep dan menjaga konsistensi hasil akademik | ✓ Good |
| PRD v1 dan shortlist v1.2 ditulis sebelum roadmap baru | User ingin memahami baseline produk dahulu sebelum memilih fitur milestone | ✓ Good |

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase transition** (via `/gsd-transition`):
1. Requirements invalidated? → Move to Out of Scope with reason
2. Requirements validated? → Move to Validated with phase reference
3. New requirements emerged? → Add to Active
4. Decisions to log? → Add to Key Decisions
5. "What This Is" still accurate? → Update if drifted

**After each milestone** (via `/gsd-complete-milestone`):
1. Full review of all sections
2. Core Value check — still the right priority?
3. Audit Out of Scope — reasons still valid?
4. Update Context with current state

---
*Last updated: 2026-06-08 after milestone v1.2 definition*
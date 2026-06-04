# SiNilai

## What This Is

SiNilai adalah aplikasi web pengolahan nilai siswa untuk admin, guru, dan siswa. Aplikasi ini memusatkan login berbasis role, pengelolaan data akademik, input serta validasi nilai, perhitungan nilai akhir, status kelulusan, dan laporan hasil belajar dalam satu sistem yang rapi dan mudah dipakai. Proyek ini memakai fondasi Next.js yang sudah dibuat user dan akan dilanjutkan dengan arah visual mengikuti referensi color palette dan typography yang sudah diberikan.

## Core Value

Pengolahan nilai siswa harus bisa dilakukan cepat, akurat, dan jelas oleh tiap role tanpa proses manual yang rawan salah.

## Requirements

### Validated

(None yet — ship to validate)

### Active

- [ ] Admin dapat login dan mengakses dashboard sesuai role.
- [ ] Admin dapat mengelola data siswa, guru, akun, dan laporan nilai.
- [ ] Guru dapat input, ubah, dan validasi nilai siswa.
- [ ] Siswa dapat melihat nilai pribadi, nilai akhir, status kelulusan, dan mengunduh laporan.
- [ ] Sistem menghitung nilai akhir dan status kelulusan secara otomatis.
- [ ] Sistem menyediakan pencarian, rekap, dan export laporan PDF/Excel.
- [ ] Semua antarmuka pengguna menggunakan Bahasa Indonesia.

### Out of Scope

- Pembayaran sekolah — tidak termasuk dalam dokumen spesifikasi.
- Absensi siswa — secara eksplisit dikecualikan dari batasan sistem.
- Aplikasi mobile native — fokus proyek saat ini adalah web responsif.

## Context

- Sumber utama konteks berasal dari dokumen spesifikasi `dokumentasi spesifikasi program_51422281.docx`.
- User juga memberi dokumen progres `what ive done.docx` yang menunjukkan fondasi proyek sudah dibuat: create-next-app, dependency dasar, setup shadcn/ui, skema database PostgreSQL, dan koneksi awal database.
- Repo saat ini masih berada pada tahap scaffold: landing page bawaan Next masih ada, `src/lib/db.ts` sudah dibuat, dan beberapa komponen UI shadcn sudah tersedia.
- Referensi visual sudah diberikan melalui image color palette dan typography untuk dipakai sebagai arah desain UI nanti.
- User menegaskan bahwa semua teks antarmuka harus menggunakan Bahasa Indonesia.
- Dokumen spesifikasi menyebut Next.js 15, tetapi repo yang aktif saat ini sudah menggunakan Next.js 16.2.7, React 19.2.4, Tailwind CSS 4, dan shadcn/ui. Perencanaan akan mengikuti stack aktual repo, bukan menurunkan versi ke spesifikasi lama.
- Skema database yang sudah disiapkan user mencakup tabel `users`, `students`, `teachers`, `grades`, dan `reports`.
- Sistem memakai 3 role utama: `admin`, `guru`, dan `siswa`, dengan redirect dashboard otomatis berdasarkan role dari tabel `users`.
- Ada satu detail bisnis yang masih perlu dipastikan saat planning fase implementasi: rumus bobot final score belum tertulis jelas di dokumen sumber walaupun fitur perhitungan otomatis diwajibkan.

## Constraints

- **Tech stack**: Gunakan stack repo saat ini (Next.js 16.2.7, React 19, TypeScript, Tailwind CSS 4, shadcn/ui) — ini sudah menjadi fondasi implementasi yang berjalan.
- **Database**: PostgreSQL dengan query SQL manual — sudah sesuai spesifikasi dan setup user.
- **Authentication**: JWT + bcrypt hash + RBAC — disebut eksplisit dalam kebutuhan non-fungsional.
- **Performance**: Waktu respons target maksimal 3 detik dan mampu menangani minimal 500 data siswa — berasal dari dokumen spesifikasi.
- **Scope**: Sistem hanya untuk pengolahan nilai akademik — pembayaran dan absensi tidak termasuk.
- **UX**: UI harus responsif, mudah dipakai oleh pengguna non-teknis, dan navigasinya sederhana — kebutuhan non-fungsional utama.
- **Language**: Semua antarmuka user-facing harus berbahasa Indonesia — ini instruksi eksplisit dari user.
- **Delivery style**: User meminta proses dibuat cepat dan ringan, tanpa fokus pada automated testing berat — mempengaruhi cara fase-fase akan disusun.

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Lanjutkan dari repo yang sudah ada, bukan mulai ulang | User sudah membuat scaffold Next.js, dependency, dan setup awal database | — Pending |
| Gunakan stack aktual repo (Next.js 16) alih-alih patuh literal ke spesifikasi Next.js 15 | Repo aktif sudah berjalan di versi yang lebih baru, dan menurunkan versi akan menambah kerja tanpa nilai tambahan | — Pending |
| Pertahankan arsitektur 3 role: admin, guru, siswa | Ini adalah inti use case dan alur sistem di dokumen spesifikasi | — Pending |
| Prioritaskan setup planning yang cepat dan minim overhead | User secara eksplisit meminta proses yang lebih cepat dan tidak berat di automated testing | — Pending |
| Gunakan Bahasa Indonesia untuk seluruh antarmuka pengguna | User menambahkan persyaratan bahasa setelah review requirements | — Pending |
| Tunda keputusan detail rumus final score sampai phase planning jika belum ditemukan sumber yang lebih spesifik | Dokumen menuntut perhitungan otomatis tetapi bobot rumus tidak tertulis jelas di teks yang tersedia | — Pending |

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
*Last updated: 2026-06-04 after initialization*
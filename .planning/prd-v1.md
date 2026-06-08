# PRD v1 — SiNilai

**Tanggal:** 2026-06-08  
**Jenis dokumen:** Product summary / current-state PRD  
**Sumber:** `.planning/PROJECT.md`, `.planning/REQUIREMENTS.md`, `.planning/ROADMAP.md`, `.planning/STATE.md`, seluruh summary phase, dan codebase aktif

---

## 1. Ringkasan Produk

**SiNilai** adalah aplikasi web pengolahan nilai siswa berbasis role untuk **admin**, **guru**, dan **siswa**. Sistem ini memusatkan login, master data akademik, input dan validasi nilai, perhitungan nilai akhir, status kelulusan, portal nilai pribadi siswa, serta laporan admin dalam satu aplikasi berbasis web berbahasa Indonesia.

Fokus v1 yang sudah dibangun adalah membuat alur pengolahan nilai berjalan **lebih cepat, akurat, dan jelas** dibanding proses manual atau spreadsheet terpisah.

### Core Value

> Pengolahan nilai siswa harus bisa dilakukan cepat, akurat, dan jelas oleh tiap role tanpa proses manual yang rawan salah.

---

## 2. Masalah yang Diselesaikan

Sebelum ada sistem seperti SiNilai, proses nilai sekolah biasanya tersebar di banyak file, sulit dikontrol, dan rawan kesalahan saat:

- input nilai oleh guru,
- validasi nilai final,
- rekap hasil siswa,
- pelaporan untuk admin,
- distribusi hasil nilai ke siswa.

SiNilai menyatukan proses tersebut ke satu alur yang punya kontrol akses per role, perhitungan otomatis, dan laporan yang bisa diekspor.

---

## 3. Pengguna Utama dan Kebutuhan Mereka

### Admin
Admin membutuhkan satu tempat untuk:
- mengelola akun pengguna,
- mengelola data siswa,
- mengelola data guru,
- memantau hasil nilai seluruh siswa,
- memfilter laporan,
- mengekspor laporan ke PDF dan Excel.

### Guru
Guru membutuhkan alur yang cepat untuk:
- memasukkan nilai tugas, UTS, dan UAS,
- mengubah nilai selama belum divalidasi,
- memvalidasi nilai final,
- membuka kembali nilai jika ada revisi,
- melihat rekap nilai siswa yang dia ampu.

### Siswa
Siswa membutuhkan akses sederhana untuk:
- melihat nilai pribadi,
- melihat nilai akhir,
- melihat status kelulusan,
- mengunduh laporan pribadi.

---

## 4. Scope v1 yang Sudah Tersedia

## Phase 1 — Akses Role & Dashboard Dasar
Sudah tersedia:
- login dengan username + password,
- sesi berbasis JWT cookie,
- logout,
- redirect otomatis ke dashboard berdasarkan role,
- dashboard admin, guru, dan siswa,
- UI user-facing dalam Bahasa Indonesia,
- layout dashboard responsif.

## Phase 2 — Master Data Admin
Sudah tersedia:
- CRUD akun pengguna,
- CRUD data siswa,
- CRUD data guru,
- pencarian data,
- detail siswa,
- guard admin-only untuk alur manajemen data,
- shell dashboard admin dan komponen tabel/form yang reusable.

## Phase 3 — Pengolahan Nilai
Sudah tersedia:
- input nilai tugas, UTS, dan UAS oleh guru,
- edit nilai selama belum divalidasi,
- validasi nilai final,
- reopen / buka kembali nilai tervalidasi,
- rekap nilai untuk guru,
- daftar seluruh nilai untuk admin (read-only),
- validasi range nilai 0–100,
- perhitungan nilai akhir otomatis,
- status lulus/tidak lulus otomatis.

## Phase 4 — Portal Siswa & Laporan
Sudah tersedia:
- portal nilai pribadi siswa,
- PDF laporan pribadi siswa,
- halaman laporan admin read-only,
- filter laporan admin berdasarkan kata kunci, kelas, dan status kelulusan,
- export laporan admin ke PDF,
- export laporan admin ke Excel.

---

## 5. Fitur v1 yang Sudah Bisa Dipakai

### A. Authentication & Role Access
- Login role-based (`admin`, `guru`, `siswa`)
- Session cookie `sinilai_session`
- Logout aman
- Redirect ke dashboard sesuai role
- Unauthorized user diarahkan kembali ke dashboard yang benar

### B. Dashboard
- Dashboard admin dengan statistik utama
- Dashboard guru untuk akses cepat ke modul nilai
- Dashboard siswa untuk akses cepat ke nilai pribadi
- Sidebar role-based yang konsisten

### C. Admin Master Data
- Kelola akun pengguna
- Kelola data siswa
- Kelola data guru
- Cari data siswa/guru/akun
- Lihat detail siswa

### D. Pengolahan Nilai Guru
- Tambah nilai baru
- Edit nilai
- Validasi nilai
- Reopen nilai tervalidasi
- Rekap nilai

### E. Laporan & Portal
- Siswa melihat nilai pribadi
- Siswa download PDF pribadi
- Admin melihat laporan seluruh siswa
- Admin filter laporan
- Admin export PDF
- Admin export Excel

---

## 6. Aturan Bisnis yang Sudah Locked

Aturan berikut **sudah menjadi baseline sistem** dan sebaiknya tidak diubah tanpa diskusi eksplisit:

### Formula Nilai Akhir
- **Tugas:** 30%
- **UTS:** 30%
- **UAS:** 40%
- Hasil dibulatkan ke **2 angka desimal**

### Status Kelulusan
- `nilai_akhir >= 70` → **Lulus**
- `nilai_akhir < 70` → **Tidak Lulus**

### Validasi Nilai
- Semua komponen nilai harus berada di rentang **0–100**
- Nilai yang sudah divalidasi dikunci oleh `validated_at`
- Nilai tervalidasi hanya dapat diubah setelah proses reopen

### Keamanan Data
- Guru hanya dapat mengelola nilai sesuai identitas guru yang terkait dengan akunnya
- Siswa hanya dapat melihat data pribadi berdasarkan `session.userId`
- Admin melihat laporan secara read-only

### UX / Product Constraint
- Seluruh antarmuka user-facing harus menggunakan **Bahasa Indonesia**
- Aplikasi harus nyaman dipakai di desktop, tablet, dan smartphone

---

## 7. Tech Stack Aktual

## Framework & Runtime
- **Next.js:** `16.2.7`
- **React:** `19.2.4`
- **React DOM:** `19.2.4`
- **TypeScript:** `5`

## Styling & UI
- **Tailwind CSS:** `4`
- **@tailwindcss/postcss:** `^4`
- **shadcn:** `^4.10.0`
- **radix-ui:** `^1.4.3`
- **class-variance-authority:** `^0.7.1`
- **clsx:** `^2.1.1`
- **tailwind-merge:** `^3.6.0`
- **tw-animate-css:** `^1.4.0`
- **lucide-react:** `^1.17.0`
- **sonner:** `^2.0.7`

## Data & Auth
- **pg:** `^8.21.0`
- **bcryptjs:** `^3.0.3`
- **jsonwebtoken:** `^9.0.3`
- **zod:** `^4.4.3`

## Reporting & Visualization
- **jspdf:** `^4.2.1`
- **xlsx:** `^0.18.5`
- **recharts:** `^3.8.1`

## Dev Tooling
- **eslint:** `^9`
- **eslint-config-next:** `16.2.7`
- **babel-plugin-react-compiler:** `1.0.0`
- `@types/jsonwebtoken`, `@types/node`, `@types/pg`, `@types/react`, `@types/react-dom`

---

## 8. Library yang Perlu Di-install

Jika mulai dari clone project yang bersih:

```bash
npm install bcryptjs class-variance-authority clsx jsonwebtoken jspdf lucide-react next pg radix-ui react react-dom recharts shadcn sonner tailwind-merge tw-animate-css xlsx zod
npm install -D @tailwindcss/postcss @types/jsonwebtoken @types/node @types/pg @types/react @types/react-dom babel-plugin-react-compiler eslint eslint-config-next tailwindcss typescript
```

> Catatan: dalam repo saat ini, dependency tersebut sudah tercatat di `package.json`. Jadi pada setup normal, cukup jalankan `npm install`.

---

## 9. Software dan Tools yang Perlu Siap

Agar project bisa langsung dijalankan, siapkan:

### Wajib
- **Node.js** versi modern yang kompatibel dengan Next.js 16  
  Rekomendasi praktis: **Node.js 22 atau 24 LTS**
- **npm** (umumnya ikut Node.js)
- **PostgreSQL** yang aktif dan bisa diakses aplikasi
- **Git** untuk clone repository

### Sangat disarankan
- **VS Code** atau editor TypeScript lain
- **pgAdmin / DBeaver / TablePlus** untuk mengecek database
- **Postman / Bruno / Insomnia** jika ingin mengetes API route secara manual

### Sistem operasi
- Repo ini saat ini berjalan di **Windows 11**, tetapi stack-nya tetap standar Node/PostgreSQL sehingga bisa juga dijalankan di macOS/Linux jika environment sesuai.

---

## 10. Environment Variables yang Dibutuhkan

Berdasarkan codebase aktif, minimal environment berikut harus tersedia:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_password
DB_NAME=sinilai
JWT_SECRET=replace_with_a_long_random_secret
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### Penjelasan
- `DB_HOST` → host PostgreSQL
- `DB_PORT` → port PostgreSQL
- `DB_USER` → username database
- `DB_PASSWORD` → password database
- `DB_NAME` → nama database
- `JWT_SECRET` → secret untuk sign/verify session JWT
- `NEXT_PUBLIC_APP_URL` → base URL aplikasi untuk redirect/fallback tertentu

> Saat ini repo belum menunjukkan `.env.example` yang siap pakai, jadi pembuatan file env masih perlu dilakukan manual.

---

## 11. Struktur Data yang Dipakai Sistem

Dari query dan planning yang ada, struktur inti aplikasi saat ini berpusat pada tabel:

- `users`
- `students`
- `teachers`
- `grades`

Kolom penting yang sudah dikunci oleh implementasi:

### `users`
- `username`
- `password`
- `role`

### `students`
- `user_id`
- `nis`
- `name`
- `class_name`

### `teachers`
- `user_id`
- `teacher_id`
- `name`
- `subject`

### `grades`
- menyimpan relasi siswa-guru dan komponen nilai (`task`, `uts`, `uas`),
- nilai akhir,
- status kelulusan,
- status validasi.

> Catatan penting: repo saat ini **belum memperlihatkan migration/schema bootstrap resmi** di dalam project. Jadi database harus disiapkan sesuai struktur yang sudah digunakan codebase.

---

## 12. Halaman dan Modul Utama

### Public
- `/` → halaman login

### Admin
- `/admin`
- `/admin/akun`
- `/admin/akun/baru`
- `/admin/siswa`
- `/admin/siswa/[id]`
- `/admin/guru`
- `/admin/nilai`

### Guru
- `/guru`
- `/guru/nilai`
- `/guru/nilai/baru`
- `/guru/nilai/[id]/edit`
- `/guru/nilai/rekap`

### Siswa
- `/siswa`
- `/siswa/nilai`

### API utama
- `/api/auth/login`
- `/api/auth/logout`
- `/api/admin/...`
- `/api/guru/...`
- `/api/siswa/laporan`
- `/api/admin/laporan/pdf`
- `/api/admin/laporan/excel`

---

## 13. Cara Menjalankan Project

## Setup awal
1. Clone repository.
2. Masuk ke folder project.
3. Install dependency.
4. Siapkan database PostgreSQL.
5. Buat file environment (`.env.local` atau mekanisme env setara).
6. Jalankan server development.

### Command setup
```bash
git clone <repo-url>
cd sinilai
npm install
npm run dev
```

### Buka aplikasi
- URL lokal default: `http://localhost:3000`

---

## 14. Command Penting untuk Development

```bash
npm run dev
npm run lint
npm run build
npm run start
```

### Fungsi masing-masing
- `npm run dev` → jalankan development server
- `npm run lint` → cek kualitas/lint code
- `npm run build` → validasi bahwa app bisa di-build production
- `npm run start` → jalankan build production lokal

---

## 15. Cara Sistem Ini Dibuat / Pola Arsitektur

SiNilai saat ini mengikuti pola implementasi berikut:

### 1. App Router server-first
Sebagian besar halaman memakai server-rendered page di `src/app/**`.

### 2. Route handler untuk mutasi
Operasi create/update/delete/login/export ditempatkan di `src/app/api/**/route.ts`.

### 3. Guard akses per role
Role gate dipusatkan di helper auth:
- `requireAdmin()`
- `requireGuru()`
- `requireSiswa()`

### 4. Query SQL manual
Akses database dilakukan langsung memakai `pg` dan query parameterized.

### 5. Shared helper untuk domain rules
Aturan seperti kalkulasi nilai dan parsing filter laporan dipusatkan di `src/lib/**`.

### 6. Shared shell per role
Dashboard role memakai shell/sidebar reusable untuk konsistensi navigasi.

---

## 16. Cara Melanjutkan / Membuat Fitur Baru

Jika ingin menambah fitur baru, pola paling aman untuk mengikuti codebase sekarang adalah:

1. Tentukan **role** yang memakai fitur.
2. Tambahkan halaman di `src/app/<role>/<fitur>/page.tsx` bila perlu UI.
3. Tambahkan API route di `src/app/api/...` bila perlu mutasi/export.
4. Gunakan `requireAdmin`, `requireGuru`, atau `requireSiswa` untuk proteksi akses.
5. Simpan aturan bisnis reusable di `src/lib/...`.
6. Pakai query SQL parameterized melalui helper database yang sudah ada.
7. Jaga seluruh copy user-facing tetap Bahasa Indonesia.
8. Jika fitur muncul di navigasi, update sidebar role terkait.
9. Verifikasi minimal dengan:
   - `npm run lint`
   - `npm run build`
   - smoke test manual untuk flow utama.

---

## 17. Status Requirements v1

Secara produk, capability v1 utama **sudah terimplementasi**. Namun ada mismatch dokumentasi planning yang perlu dibereskan:

- beberapa requirement di `.planning/REQUIREMENTS.md` masih bertanda pending padahal fiturnya sudah ada,
- `.planning/ROADMAP.md` masih menunjukkan Phase 1, 2, dan 4 belum sinkron dengan summary phase,
- `.planning/STATE.md` masih membawa state milestone lama yang tidak konsisten dengan progress real codebase,
- `README.md` masih template default Next.js dan belum mencerminkan project nyata.

Artinya: **produk lebih maju daripada dokumentasinya**.

---

## 18. Kelebihan v1 Saat Ini

- Role-based flow sudah jelas
- Rumus nilai sudah dikunci dan konsisten
- Guru punya workflow input → validasi → rekap yang utuh
- Siswa sudah bisa self-service melihat hasil pribadi
- Admin sudah bisa export laporan
- Struktur codebase cukup rapi untuk dilanjutkan

---

## 19. Keterbatasan / Gap v1 Saat Ini

Beberapa hal yang belum terlihat kuat di v1:

- belum ada manajemen semester / tahun ajaran,
- belum ada import data massal,
- belum ada audit log detail perubahan nilai,
- belum ada export history,
- belum ada setup docs resmi untuk schema database,
- belum ada `.env.example` siap pakai,
- README masih default.

---

## 20. Kesimpulan Singkat

**SiNilai v1 sudah berhasil menjadi aplikasi web pengolahan nilai yang usable end-to-end** untuk tiga role utama. Fondasi produk, auth, CRUD master data, workflow nilai, portal siswa, dan laporan admin sudah ada. Pekerjaan paling masuk akal berikutnya adalah **merapikan dokumentasi produk** dan memilih improvement v1.2 yang paling berdampak agar aplikasi lebih siap dipakai secara operasional nyata.

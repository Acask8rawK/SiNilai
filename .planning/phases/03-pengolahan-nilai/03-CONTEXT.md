# Phase 3: Pengolahan Nilai - Context

**Gathered:** 2026-06-05
**Status:** Ready for planning
**Source:** Generated inline (discuss-phase skipped by user; formula confirmed 2026-06-05 via AskUserQuestion)

<domain>
## Phase Boundary

Guru dan admin dapat menjalankan alur inti pengolahan nilai dari input sampai rekap dengan nilai akhir dan status kelulusan otomatis. Guru menginput dan mengubah nilai tugas, UTS, UAS; memvalidasi nilai siswa; dan melihat rekap. Admin dapat melihat seluruh nilai siswa (read-only). Sistem menghitung nilai akhir dan status lulus secara otomatis, menolak nilai di luar 0-100, dan menjaga input/output konsisten dengan database live.

What this phase delivers:
- Guru dapat input nilai (tugas, UTS, UAS) untuk seorang siswa, terikat ke guru tersebut dan mata pelajaran guru
- Guru dapat mengubah nilai yang sudah tersimpan selama belum divalidasi
- Sistem menolak nilai di luar rentang 0-100 (server-side validation, gagal sebelum INSERT)
- Guru dapat memvalidasi nilai (toggle `validated`/status final per row); setelah valid, nilai dianggap final dan tidak lagi diedit (atau hanya dengan re-open)
- Sistem menghitung `final_score` dari `task_score`, `uts_score`, `uas_score` saat row disimpan/diubah, dengan rumus `Nilai Akhir = (30% × Tugas) + (30% × UTS) + (40% × UAS)` (dibulatkan ke 2 desimal, NUMERIC(5,2))
- Sistem menentukan `status` lulus/tidak lulus otomatis dengan aturan `final_score >= 70 -> "Lulus"`, `final_score < 70 -> "Tidak Lulus"` (string sesuai nilai kolom `grades.status` varchar(20))
- Guru dapat melihat rekap nilai siswa (filtered by guru yang login — hanya nilai yang dia input)
- Admin dapat melihat seluruh nilai siswa (read-only list) dan rekap agregat
- Pintu masuk `Pengolahan Nilai` di dashboard guru dialihkan dari placeholder "Akan tersedia..." ke halaman alur nilai yang sebenarnya
- Empty/zero data handling yang konsisten dengan pola Phase 1/2

What this phase does NOT deliver (out of scope, deferred to other phases):
- Portal siswa (lihat nilai pribadi, unduh laporan) — Phase 4
- Export laporan PDF/Excel — Phase 4
- Filter lanjutan berdasarkan nama/NIS/kelas/status di halaman admin (read-only full list Phase 3 cukup) — Phase 4
- Bulk input nilai (impor CSV) — v2
- Audit log perubahan nilai — v2
- Pagination for very large datasets (project target 500 siswa, MAX_ROWS = 200 masih cukup)

</domain>

<decisions>
## Implementation Decisions

### Skema basis data (locked — source of truth dari `psql \d grades`)
Tabel `grades` yang sudah live:
- `id` (serial PK)
- `student_id` (FK -> `students.id`, ON DELETE CASCADE)
- `teacher_id` (FK -> `teachers.id`, ON DELETE SET NULL)
- `task_score`, `uts_score`, `uas_score` (NUMERIC(5,2) NOT NULL)
- `final_score` (NUMERIC(5,2) NOT NULL) — dihitung di aplikasi
- `status` (VARCHAR(20) NOT NULL) — diisi aplikasi dengan literal `Lulus` / `Tidak Lulus`
- `created_at` (TIMESTAMP, default CURRENT_TIMESTAMP)

Aplikasi tidak boleh menambah/mengubah kolom pada phase ini. Tidak ada kolom `validated`/`is_validated` di tabel — validasi ditangani via field `status` (karena `status` saat ini berfungsi sebagai penanda kelulusan akhir). Untuk fase ini, **validasi guru dipisahkan dari penentuan lulus/tidak lulus**: aplikasi memakai field internal `validated_at`/`validated_by` yang disimpan sebagai kolom tambahan jika disetujui user, atau disimpan di tabel terpisah. **Putusan operasional**: tambah kolom `validated_at TIMESTAMP NULL` dan `validated_by INTEGER NULL REFERENCES users(id)` ke tabel `grades` (ALTER TABLE di awal phase). Ini adalah satu-satunya perubahan schema pada Phase 3 — bukan redesign. Kolom `status` tetap dipakai untuk "Lulus"/"Tidak Lulus" sesuai sumber spesifikasi.

**Jika ALTER TABLE tidak mungkin di environment live**, fallback: simpan state validasi di tabel `grade_validations(grade_id, validated_at, validated_by)` baru. Planner harus memilih salah satu dan menuliskannya di `<action>`.

### Rumus nilai akhir (locked)
`final_score = ROUND((task_score * 0.30) + (uts_score * 0.30) + (uas_score * 0.40), 2)` dibulatkan ke 2 desimal. Disimpan ke kolom `final_score` NUMERIC(5,2). Konstanta bobot (`WEIGHT_TASK = 0.30`, `WEIGHT_UTS = 0.30`, `WEIGHT_UAS = 0.40`) hidup di satu helper module (`src/lib/grading.ts`).

### Status kelulusan (locked)
`status = final_score >= 70 ? "Lulus" : "Tidak Lulus"`. String persis sesuai dengan query `getAdminStats` yang sudah live (`LOWER(COALESCE(status, '')) = 'lulus'`). Tidak ada margin error, threshold tunggal, tidak bisa di-override per fase.

### Rentang nilai (locked — GRAD-03)
Semua input nilai (`task_score`, `uts_score`, `uas_score`) harus numerik dan dalam rentang inklusif 0 sampai 100. Validasi dilakukan server-side pada route handler SEBELUM INSERT/UPDATE. Form UI juga melakukan validasi HTML (`min="0" max="100" step="0.01"`) sebagai first line, tapi server check adalah yang mengikat. Pesan error: `Nilai harus antara 0 dan 100.`

### Otorisasi peran (locked)
- Hanya role `guru` yang boleh POST/PUT ke alur input/ubah/validasi nilai. Setiap route handler memanggil `requireSessionRole("guru")` di awal.
- Guru hanya boleh mengelola nilai yang `teacher_id` cocok dengan `teachers.id` miliknya (di-resolve dari `session.userId` -> `teachers.user_id`). Percobaan mengelola nilai guru lain ditolak dengan `?message=unauthorized`.
- Admin hanya boleh GET (read-only) ke daftar/rekap seluruh nilai. Tidak ada POST/PUT dari admin di Phase 3.
- Siswa di Phase 3 belum di-scope — Phase 4 yang membuka portal siswa.
- Pintu masuk guru di `/guru` jadi aktif (kartu `Pengolahan Nilai` jadi tautan ke `/guru/nilai`, bukan placeholder "Akan tersedia...").
- Pintu masuk admin di `/admin` ditambah card baru `Modul Pengolahan Nilai` yang menautk ke `/admin/nilai` (read-only).

### Alur input & ubah nilai (locked)
- Guru memilih siswa dari daftar siswa di kelas (atau semua siswa kalau belum ada filter). Tiap siswa punya satu baris `grades` per `(student_id, teacher_id)` — UNIQUE composite yang harus di-enforce.
- INSERT/POST `/api/guru/nilai`:
  - Validasi 0-100 (server). Gagal -> `?message=invalid-range`
  - Hitung `final_score` via helper `computeFinalScore(...)`
  - Set `status` via `computeStatus(finalScore)`
  - INSERT ke `grades` (student_id, teacher_id, task_score, uts_score, uas_score, final_score, status). 23505 (duplicate siswa-guru) -> `?message=duplicate`
- UPDATE/POST `/api/guru/nilai/[id]`:
  - Ambil row, validasi `teacher_id` cocok dengan guru login, validasi 0-100, hitung ulang `final_score` dan `status`, UPDATE kolom di atas. `validated_at IS NOT NULL` -> reject `?message=locked` kecuali field `action=reopen` dikirim.
- Setiap guru hanya melihat/mengelola nilai yang ia input. List page `/guru/nilai` query `WHERE g.teacher_id = $currentTeacherId`, join `students` + `teachers`.

### Alur validasi guru (locked — GRAD-04)
- Setelah semua nilai siswa (tugas/UTS/UAS) terisi dan dianggap benar, guru menekan tombol "Validasi Nilai" di baris.
- POST `/api/guru/nilai/[id]?action=validate`:
  - Validasi 0-100 final (kalau ada yang kosong/tidak valid, tolak dengan `?message=incomplete`)
  - Set `validated_at = NOW()`, `validated_by = session.userId`
  - Hitung ulang `final_score` dan `status` lalu UPDATE
  - Redirect `?message=validated`
- Re-open: POST `?action=reopen` (hanya guru pemilik) -> `validated_at = NULL`, `validated_by = NULL`. Redirect `?message=reopened`. Tindakan ini tidak mengubah skor/status.
- Read-only display: row dengan `validated_at IS NOT NULL` tampil badge "Tervalidasi" (warna Morning Butter `#F3D98F`) dan tombol Ubah diganti "Buka Kembali" + tombol "Lihat".

### Rekap nilai (locked — GRAD-07, GRAD-08)
- `/guru/nilai/rekap` menampilkan rekap nilai untuk siswa yang diajar guru login:
  - Kolom: `NIS | Nama | Kelas | Tugas | UTS | UAS | Nilai Akhir | Status | Status Validasi | Aksi`
  - Filter server-side by `q` (cari nama/NIS), MAX_ROWS = 200, sama dengan pola Phase 2.
  - Tabel dengan badge status kelulusan: `Lulus` hijau (emerald-50/600), `Tidak Lulus` oranye (orange-50/600). Badge "Tervalidasi" Morning Butter.
- `/admin/nilai` menampilkan seluruh nilai siswa (read-only):
  - Kolom: `NIS | Nama | Kelas | Guru Pengampu | Mata Pelajaran | Tugas | UTS | UAS | Nilai Akhir | Status`
  - Filter server-side by `q` (cari nama/NIS/nama guru), MAX_ROWS = 200.
  - Tanpa tombol ubah/hapus/validasi.

### Pintu masuk dashboard (locked)
- `/guru`: kartu `Pengolahan Nilai` jadi `<Link href="/guru/nilai">` dengan label "Masuk" menggantikan badge "Akan tersedia...". Copy body tetap Bahasa Indonesia.
- `/admin`: tambah section `Modul Pengolahan Nilai` di bawah `Modul Master Data` dengan satu Card `Lihat Nilai Siswa` -> `/admin/nilai`.

### Bahasa Indonesia (locked)
Semua copy UI, label, pesan error, badge, dan placeholder dalam Bahasa Indonesia. Tidak ada teks bahasa Inggris yang lolos ke UI. Pesan error yang akan dipakai:
- `required`: "Nilai tugas, UTS, dan UAS wajib diisi."
- `invalid-range`: "Nilai harus antara 0 dan 100."
- `duplicate`: "Nilai untuk siswa ini sudah ada. Gunakan Ubah untuk memperbarui."
- `locked`: "Nilai sudah divalidasi. Buka kembali jika perlu mengubah."
- `incomplete`: "Lengkapi semua nilai (tugas, UTS, UAS) sebelum validasi."
- `unauthorized`: "Anda tidak memiliki akses ke nilai ini."
- `created`/`updated`/`validated`/`reopened`: `"Nilai berhasil dibuat/diperbarui/divalidasi/dibuka kembali."`

### Claude's Discretion
- Apakah kolom `validated_at`/`validated_by` di-`ALTER TABLE` ke `grades` atau disimpan di tabel terpisah `grade_validations` — lihat decision di bagian "Skema basis data". Planner harus memilih satu dan menuliskannya di `<action>` Task 1.
- Urutan field dan densitas layout tabel — mengikuti pola shadcn `Table` dari Phase 2.
- Penamaan helper internal (`computeFinalScore`, `computeStatus`, `getCurrentTeacherId`) selama ekspornya jelas dan dipakai konsisten.
- Copy micro (placeholder, helper text) selama tetap dalam Bahasa Indonesia dan nada akadmemik-admin.
- Pengurutan default list (alfabetis nama siswa, atau NIS ascending) — mengikuti pola siswa/guru.
- Apakah halaman input nilai menggunakan layout wizard multi-step atau satu form panjang — default satu form (lebih cocok dengan pola Phase 2).

</decisions>

<canonical_refs>
## Canonical References

Downstream agents MUST read these before planning or implementing.

- `.planning/REQUIREMENTS.md` — GRAD-01..08 (source of truth untuk cakupan plan)
- `.planning/ROADMAP.md` — Phase 3 success criteria
- `.planning/PROJECT.md` — batasan stack (Next.js 16, React 19, Tailwind 4, shadcn/ui) dan constraint Bahasa Indonesia
- `.planning/STATE.md` — catatan blocker (sekarang sudah teratasi dengan rumus 30/30/40)
- `.planning/phases/01-akses-role-dashboard-dasar/01-UI-SPEC.md` — palet Blue Grey + Morning Butter, skala spasi, tipografi, pola Card
- `.planning/phases/01-akses-role-dashboard-dasar/01-01-PLAN.md` — struktur plan (frontmatter, must_haves, key_links, threat_model)
- `.planning/phases/01-akses-role-dashboard-dasar/01-01-SUMMARY.md` — pola eksekusi/commit
- `.planning/phases/02-master-data-admin/02-CONTEXT.md` dan `02-01-PLAN.md` — pola form server-rendered, `useFormStatus`, `resolveAdminMessage`, `SubmitButton`, `AdminShell`, `DataTable`, `SearchForm`, `DeleteButton`
- `src/lib/auth.ts` — `requireSessionRole`, `requireAdmin`, `readSessionToken` (pakai untuk gate guru)
- `src/lib/db.ts` — `pg` Pool, pola `db.query<T>(...)`
- `src/lib/dashboard.ts` — `getAdminStats` (query `grades.status` LOWER(...) cocok dengan literal "Lulus"/"Tidak Lulus"), `getRoleDashboardCopy`
- `src/lib/resolve-message.ts` — extend untuk kode nilai baru (`invalid-range`, `duplicate`, `locked`, `incomplete`, `validated`, `reopened`)
- `src/app/admin/page.tsx` — pola tambah section Modul baru di dashboard admin
- `src/app/guru/page.tsx` dan `src/app/siswa/page.tsx` — pola ubah pintu masuk dari placeholder ke link aktif
- `src/app/admin/siswa/page.tsx` dan `src/app/api/admin/siswa/route.ts` — pola list + search + POST + transaksi INSERT
- `src/components/admin-shell.tsx` — extend dengan nav `Akun | Siswa | Guru | Nilai` (atau buat `GuruShell`/`NilaiShell` paralel untuk halaman guru)
- `node_modules/next/dist/docs/01-app/01-getting-started/15-route-handlers.md` — konvensi route handler Next 16

</canonical_refs>

<specifics>
## Specific Ideas

- Reuse Blue Grey `#7298C7` untuk primary CTA (Simpan Nilai, Validasi, Cari) dan active nav, Morning Butter `#F3D98F` untuk badge "Tervalidasi" dan label informasional, sama dengan Phase 1/2.
- Copy dalam Bahasa Indonesia:
  - Halaman guru: "Pengolahan Nilai", "Input Nilai", "Ubah Nilai", "Validasi Nilai", "Buka Kembali", "Rekap Nilai".
  - Halaman admin: "Daftar Nilai Siswa", "Lihat Nilai Siswa".
  - Label field: "NIS", "Nama Siswa", "Kelas", "Mata Pelajaran", "Guru Pengampu", "Nilai Tugas", "Nilai UTS", "Nilai UAS", "Nilai Akhir", "Status", "Status Validasi", "Aksi".
  - Pesan: "Nilai harus antara 0 dan 100.", "Nilai berhasil disimpan.", "Nilai berhasil divalidasi."
- Tabel memakai shadcn `Table` (sudah terpasang) dengan header row + striped body, sama dengan pola siswa/guru.
- Search input memakai shadcn `Input`; submit Button `Cari`; Reset button; cards pakai shadcn `Card`; badge `Lulus`/`Tidak Lulus`/`Tervalidasi` memakai shadcn `Badge`.
- Field input nilai menggunakan `type="number"` dengan `min="0" max="100" step="0.01"` (validasi dasar di HTML; server tetap sumber kebenaran).
- Tombol validasi hanya muncul di list page saat baris milik guru login dan `validated_at IS NULL`. Setelah divalidasi, tombol berganti jadi "Buka Kembali" (POST `?action=reopen`).
- Pintu masuk `/guru` diupdate sehingga guru yang sudah login bisa langsung ke `/guru/nilai` tanpa placeholder. Siswa di `/siswa` tetap di Phase 4.

</specifics>

<deferred>
## Deferred Ideas

- Filter lanjutan (berdasarkan kelas, mata pelajaran, status) di halaman admin — Phase 4 bersama filter laporan.
- Pagination di atas 200 baris — handled later jika dataset melewati 500 siswa.
- Bulk input nilai (impor CSV per kelas) — v2.
- Audit log perubahan nilai (siapa mengubah, kapan) — v2 (terkait OPS-* di PROJECT.md).
- Notifikasi ke siswa saat nilai divalidasi — v2.
- Re-evaluasi nilai akhir manual oleh admin (override rumus) — di luar scope, rumus deterministik.
- Edit nilai setelah validasi tanpa re-open (admin override) — di luar scope untuk fase ini.

</deferred>

---

*Phase: 03-pengolahan-nilai*
*Context gathered: 2026-06-05 (inline, discuss-phase skipped — formula confirmed 30/30/40 via AskUserQuestion)*
</content>
</invoke>
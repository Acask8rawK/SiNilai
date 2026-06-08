# Requirements: SiNilai Milestone v1.2

**Defined:** 2026-06-08
**Core Value:** Pengolahan nilai siswa harus bisa dilakukan cepat, akurat, dan jelas oleh tiap role tanpa proses manual yang rawan salah.

## Baseline v1 (Validated)

Capability berikut sudah ada di codebase dan menjadi baseline yang harus tetap aman selama milestone v1.2:

- Pengguna dapat login, logout, dan diarahkan ke dashboard sesuai role.
- Admin dapat mengelola akun, siswa, dan guru.
- Guru dapat input, ubah, validasi, reopen, dan rekap nilai.
- Sistem menghitung nilai akhir otomatis dan menentukan status lulus/tidak lulus.
- Siswa dapat melihat nilai pribadi dan mengunduh laporan PDF.
- Admin dapat melihat, memfilter, dan mengekspor laporan nilai ke PDF dan Excel.
- Seluruh antarmuka utama tetap berbahasa Indonesia dan responsif.

## Milestone v1.2 Requirements

### Periode Akademik

- [ ] **TERM-01**: Admin dapat membuat periode akademik dengan informasi tahun ajaran dan semester.
- [ ] **TERM-02**: Admin dapat mengubah data periode akademik yang belum diarsipkan.
- [ ] **TERM-03**: Admin dapat menetapkan tepat satu periode akademik sebagai periode aktif sistem.
- [ ] **TERM-04**: Sistem otomatis menautkan data nilai baru ke periode akademik yang aktif.
- [ ] **TERM-05**: Admin dapat memfilter laporan nilai berdasarkan periode akademik.
- [ ] **TERM-06**: Guru dapat memfilter daftar nilai dan rekap nilai berdasarkan periode akademik.
- [ ] **TERM-07**: Siswa dapat melihat laporan nilai pribadi berdasarkan periode akademik yang dipilih.

### Analitik

- [ ] **ANLT-01**: Admin dapat melihat ringkasan analitik nilai berdasarkan periode akademik yang dipilih.
- [ ] **ANLT-02**: Admin dapat melihat analitik nilai per kelas pada periode akademik yang dipilih.
- [ ] **ANLT-03**: Guru dapat melihat ringkasan analitik nilai untuk data yang relevan dengan dirinya pada periode akademik yang dipilih.
- [ ] **ANLT-04**: Sistem menampilkan metrik minimal berupa jumlah data nilai, rata-rata nilai akhir, jumlah lulus, dan jumlah tidak lulus.
- [ ] **ANLT-05**: Sistem menampilkan visualisasi grafik atau tabel ringkas yang mudah dibaca oleh admin dan guru.

## Future Requirements

### Data Import

- **IMPT-01**: Admin dapat mengimpor data siswa massal melalui template Excel.
- **IMPT-02**: Admin dapat mengimpor data guru massal melalui template Excel.
- **IMPT-03**: Admin atau guru dapat mengimpor data nilai massal melalui template Excel.

### Publication & Governance

- **PUBL-01**: Admin dapat mempublish atau menyembunyikan nilai siswa dari portal siswa per periode akademik.
- **AUDT-01**: Admin dapat melihat audit log perubahan nilai, termasuk actor, waktu, dan before/after value.

### Operasional

- **OPS-01**: Admin dapat menjalankan backup database dari antarmuka aplikasi.
- **OPS-02**: Admin dapat melihat riwayat pembuatan laporan PDF dan Excel.
- **OPS-03**: Admin dapat menyimpan preset filter laporan yang sering dipakai.

## Out of Scope

| Feature | Reason |
|---------|--------|
| Pembayaran sekolah | Tidak termasuk dalam dokumen spesifikasi sistem |
| Absensi siswa | Secara eksplisit dikecualikan dari batasan sistem |
| Aplikasi mobile native | Fokus proyek saat ini adalah web responsif |
| Multi-bahasa | User meminta seluruh antarmuka menggunakan Bahasa Indonesia |
| Redesign total rule perhitungan nilai | Rumus 30/30/40 dan ambang lulus 70 sudah locked |

## User Stories

- Sebagai **admin**, saya ingin mengelola periode akademik dan melihat analitik berbasis periode agar data sekolah terorganisir lintas semester/tahun ajaran.
- Sebagai **guru**, saya ingin memfilter nilai per periode dan melihat insight ringkas agar saya lebih cepat memahami performa siswa yang saya tangani.
- Sebagai **siswa**, saya ingin memilih periode akademik saat melihat laporan pribadi agar hasil belajar saya lebih jelas per semester.

## Acceptance Criteria

- Admin dapat membuat, mengubah, dan mengaktifkan periode akademik tanpa merusak flow nilai yang sudah ada.
- Input nilai baru otomatis tercatat pada periode aktif.
- Laporan admin, daftar/rekap guru, dan portal siswa mendukung filter periode akademik.
- Admin dan guru dapat melihat analitik berbasis periode dengan metrik minimal yang konsisten.
- Semua antarmuka baru tetap berbahasa Indonesia, responsif, dan konsisten dengan pola UI saat ini.

## Definition of Done

- Semua requirement milestone v1.2 dipetakan ke phase roadmap.
- Fitur periode akademik bekerja end-to-end dari pengelolaan periode sampai pemakaian filter di modul terkait.
- Dashboard analitik admin dan guru menampilkan data yang konsisten dengan periode terpilih.
- Baseline flow v1 tetap berjalan setelah penambahan model periode.
- Dokumentasi implementasi detail untuk milestone v1.2 tersedia dan bisa langsung dipakai coding.

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| TERM-01 | Phase 5 | Pending |
| TERM-02 | Phase 5 | Pending |
| TERM-03 | Phase 5 | Pending |
| TERM-04 | Phase 5 | Pending |
| TERM-05 | Phase 5 | Pending |
| TERM-06 | Phase 5 | Pending |
| TERM-07 | Phase 5 | Pending |
| ANLT-01 | Phase 6 | Pending |
| ANLT-02 | Phase 6 | Pending |
| ANLT-03 | Phase 6 | Pending |
| ANLT-04 | Phase 6 | Pending |
| ANLT-05 | Phase 6 | Pending |

**Coverage:**
- milestone v1.2 requirements: 12 total
- Mapped to phases: 12
- Unmapped: 0
- Duplicate mappings: 0

---
*Requirements defined: 2026-06-08*
*Last updated: 2026-06-08 after milestone v1.2 roadmap creation*

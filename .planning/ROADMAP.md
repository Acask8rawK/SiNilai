# Roadmap: SiNilai Milestone v1.2

## Overview

Milestone v1.2 melanjutkan baseline v1.0 yang sudah mencakup akses role, master data, pengolahan nilai, portal siswa, dan laporan. Roadmap milestone ini hanya memetakan pekerjaan v1.2 mulai dari Phase 5: periode akademik aktif beserta filter di alur nilai, lalu Phase 6: dashboard analitik berbasis periode untuk admin dan guru. Seluruh pekerjaan harus mempertahankan UI Bahasa Indonesia, rumus nilai akhir 30/30/40, ambang lulus 70, PostgreSQL dengan SQL manual, dan role gate JWT yang sudah ada.

## Historical Baseline

- v1.0 ended at Phase 4 and is treated as shipped baseline for this milestone.
- Baseline flows that must remain safe: login/logout role-based, admin master data, guru input/validasi/reopen/rekap nilai, siswa melihat dan mengunduh laporan pribadi, admin filter/export laporan, dan perhitungan nilai akhir locked.

## Phases

**Phase Numbering:**

- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

Decimal phases appear between their surrounding integers in numeric order.

- [ ] **Phase 5: Periode Akademik Aktif & Filter Nilai** - Admin dapat mengelola periode akademik aktif, nilai baru otomatis masuk periode aktif, dan admin/guru/siswa dapat memfilter data nilai berdasarkan periode.
- [ ] **Phase 6: Dashboard Analitik Nilai** - Admin dan guru dapat melihat ringkasan serta visualisasi analitik nilai yang konsisten dengan periode akademik terpilih.

## Phase Details

### Phase 5: Periode Akademik Aktif & Filter Nilai

**Goal**: Admin, guru, dan siswa dapat memakai periode akademik sebagai konteks operasional nilai tanpa mengganggu flow v1 yang sudah berjalan.
**Mode:** milestone-v1.2
**Depends on**: Phase 4
**Requirements**: TERM-01, TERM-02, TERM-03, TERM-04, TERM-05, TERM-06, TERM-07
**Success Criteria** (what must be TRUE):

  1. Admin dapat membuat periode akademik berisi tahun ajaran dan semester, lalu mengubah periode yang belum diarsipkan.
  2. Admin dapat menetapkan satu periode aktif, dan sistem memastikan hanya satu periode yang menjadi default aktif pada satu waktu.
  3. Guru yang menyimpan nilai baru melihat data tersebut tercatat pada periode akademik aktif tanpa memilih periode secara manual.
  4. Admin dapat memfilter laporan nilai berdasarkan periode akademik tanpa kehilangan filter laporan v1 yang sudah ada.
  5. Guru dan siswa dapat memilih periode akademik saat melihat daftar nilai, rekap nilai, atau laporan pribadi yang relevan.

**Plans**: TBD
**UI hint**: yes

### Phase 6: Dashboard Analitik Nilai

**Goal**: Admin dan guru dapat memahami performa nilai melalui metrik dan visualisasi ringkas yang mengikuti periode akademik terpilih.
**Mode:** milestone-v1.2
**Depends on**: Phase 5
**Requirements**: ANLT-01, ANLT-02, ANLT-03, ANLT-04, ANLT-05
**Success Criteria** (what must be TRUE):

  1. Admin dapat memilih periode akademik dan melihat ringkasan analitik nilai untuk seluruh data pada periode tersebut.
  2. Admin dapat melihat analitik nilai per kelas pada periode akademik yang dipilih.
  3. Guru dapat memilih periode akademik dan melihat ringkasan analitik hanya untuk data nilai yang relevan dengan dirinya.
  4. Admin dan guru dapat melihat metrik jumlah data nilai, rata-rata nilai akhir, jumlah lulus, dan jumlah tidak lulus dengan angka yang konsisten dengan laporan nilai.
  5. Admin dan guru dapat membaca grafik atau tabel ringkas analitik dengan label Bahasa Indonesia yang jelas dan responsif.

**Plans**: TBD
**UI hint**: yes

## Progress

**Execution Order:**
Phases execute in numeric order: 5 → 6

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 5. Periode Akademik Aktif & Filter Nilai | 0/TBD | Not started | - |
| 6. Dashboard Analitik Nilai | 0/TBD | Not started | - |

## Coverage

| Requirement | Phase |
|-------------|-------|
| TERM-01 | Phase 5 |
| TERM-02 | Phase 5 |
| TERM-03 | Phase 5 |
| TERM-04 | Phase 5 |
| TERM-05 | Phase 5 |
| TERM-06 | Phase 5 |
| TERM-07 | Phase 5 |
| ANLT-01 | Phase 6 |
| ANLT-02 | Phase 6 |
| ANLT-03 | Phase 6 |
| ANLT-04 | Phase 6 |
| ANLT-05 | Phase 6 |

**Coverage Status:** 12/12 milestone v1.2 requirements mapped. No orphaned requirements. No duplicate mappings.

---
*Last updated: 2026-06-08 for milestone v1.2 roadmap creation*

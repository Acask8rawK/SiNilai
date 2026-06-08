-- =====================================================================
-- SiNilai — Full Database Bootstrap (v1 + v1.2)
-- Target DB: db_pengolahan_nilai (sesuai .env lokal)
-- Generated: 2026-06-08
-- Catatan: File ini destructive terhadap database bernama
--   "db_pengolahan_nilai" pada server yang sedang ditunjuk oleh .env.
--   Jalankan hanya pada database development.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 0. (Opsional) Recreate database kosong
--    Jika Anda ingin drop & recreate, uncomment dua baris berikut.
--    Default-nya DIMATIKAN agar tidak menghapus data secara tak sengaja.
-- ---------------------------------------------------------------------
-- DROP DATABASE IF EXISTS db_pengolahan_nilai;
-- CREATE DATABASE db_pengolahan_nilai;

\connect db_pengolahan_nilai

SET client_min_messages = WARNING;

-- =====================================================================
-- BAGIAN A — Skema v1 (sinkron dengan database live)
-- =====================================================================

-- ---------- Tabel: users ----------
CREATE TABLE IF NOT EXISTS users (
  id          SERIAL PRIMARY KEY,
  username    VARCHAR(50)  NOT NULL,
  password    VARCHAR(255) NOT NULL,
  role        VARCHAR(20)  NOT NULL,
  created_at  TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT users_username_key UNIQUE (username)
);

-- ---------- Tabel: students ----------
CREATE TABLE IF NOT EXISTS students (
  id         SERIAL PRIMARY KEY,
  user_id    INTEGER,
  nis        VARCHAR(20)  NOT NULL,
  name       VARCHAR(100) NOT NULL,
  class_name VARCHAR(20)  NOT NULL,
  created_at TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT students_nis_key UNIQUE (nis),
  CONSTRAINT students_user_id_fkey
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ---------- Tabel: teachers ----------
CREATE TABLE IF NOT EXISTS teachers (
  id         SERIAL PRIMARY KEY,
  user_id    INTEGER,
  teacher_id VARCHAR(20)  NOT NULL,
  name       VARCHAR(100) NOT NULL,
  subject    VARCHAR(100) NOT NULL,
  created_at TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT teachers_teacher_id_key UNIQUE (teacher_id),
  CONSTRAINT teachers_user_id_fkey
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ---------- Tabel: grades ----------
CREATE TABLE IF NOT EXISTS grades (
  id            SERIAL PRIMARY KEY,
  student_id    INTEGER,
  teacher_id    INTEGER,
  task_score    NUMERIC(5,2) NOT NULL,
  uts_score     NUMERIC(5,2) NOT NULL,
  uas_score     NUMERIC(5,2) NOT NULL,
  final_score   NUMERIC(5,2) NOT NULL,
  status        VARCHAR(20)  NOT NULL,
  created_at    TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
  validated_at  TIMESTAMP,
  validated_by  INTEGER,
  CONSTRAINT grades_student_teacher_unique_idx UNIQUE (student_id, teacher_id),
  CONSTRAINT grades_student_id_fkey
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
  CONSTRAINT grades_teacher_id_fkey
    FOREIGN KEY (teacher_id) REFERENCES teachers(id) ON DELETE SET NULL,
  CONSTRAINT grades_validated_by_fkey
    FOREIGN KEY (validated_by) REFERENCES users(id)
);

-- ---------- Tabel: reports ----------
CREATE TABLE IF NOT EXISTS reports (
  id           SERIAL PRIMARY KEY,
  student_id   INTEGER,
  report_type  VARCHAR(20) NOT NULL,
  generated_at TIMESTAMP   DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT reports_student_id_fkey
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
);

-- =====================================================================
-- BAGIAN B — Skema v1.2 (Periode Akademik)
-- =====================================================================

-- ---------- Tabel: academic_terms ----------
CREATE TABLE IF NOT EXISTS academic_terms (
  id            SERIAL PRIMARY KEY,
  academic_year VARCHAR(20)  NOT NULL,                  -- contoh: "2025/2026"
  semester      VARCHAR(20)  NOT NULL,                  -- "Ganjil" | "Genap"
  label         VARCHAR(60)  NOT NULL,                  -- "2025/2026 - Ganjil"
  is_active     BOOLEAN      NOT NULL DEFAULT FALSE,
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  CONSTRAINT academic_terms_label_unique UNIQUE (label)
);

-- Hanya satu periode aktif pada satu waktu (index partial)
CREATE UNIQUE INDEX IF NOT EXISTS academic_terms_one_active
  ON academic_terms (is_active)
  WHERE is_active = TRUE;

-- Tambah kolom term_id ke grades (nullable agar nilai lama tetap valid)
ALTER TABLE grades
  ADD COLUMN IF NOT EXISTS term_id INTEGER;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM   information_schema.table_constraints
    WHERE  constraint_name = 'grades_term_id_fkey'
  ) THEN
    ALTER TABLE grades
      ADD CONSTRAINT grades_term_id_fkey
      FOREIGN KEY (term_id) REFERENCES academic_terms(id) ON DELETE SET NULL;
  END IF;
END$$;

CREATE INDEX IF NOT EXISTS grades_term_id_idx ON grades (term_id);

-- =====================================================================
-- BAGIAN C — Seed data minimum (idempotent)
--   - 1 akun admin default
--   - 1 periode akademik aktif (2025/2026 - Ganjil)
--   Password admin default: "admin123" (bcrypt hash contoh)
--   GANTI password setelah login pertama!
-- =====================================================================

-- Admin default (username: admin / password: admin123)
-- Hash bcrypt di bawah dihasilkan dari password "admin123" cost 10.
-- Jika hash ini tidak cocok dengan versi bcryptjs Anda, generate baru
-- lewat skrip signup/seed lokal aplikasi dan replace baris di bawah.
INSERT INTO users (username, password, role)
VALUES (
  'admin',
  '$2a$10$E1Z7n7gQk7J9Cw3sH1hB6eJ7e2eYvG1b1Z7p1sRkG3n1aC9o8Qw6m',
  'admin'
)
ON CONFLICT (username) DO NOTHING;

-- Periode aktif default
INSERT INTO academic_terms (academic_year, semester, label, is_active)
VALUES ('2025/2026', 'Ganjil', '2025/2026 - Ganjil', TRUE)
ON CONFLICT (label) DO NOTHING;

-- Pastikan hanya satu periode yang aktif (aman jika seed diulang)
UPDATE academic_terms
   SET is_active = FALSE
 WHERE label <> '2025/2026 - Ganjil';

UPDATE academic_terms
   SET is_active = TRUE
 WHERE label  = '2025/2026 - Ganjil';

-- =====================================================================
-- BAGIAN D — Verifikasi cepat
-- =====================================================================
SELECT 'users'         AS table_name, COUNT(*) AS row_count FROM users
UNION ALL
SELECT 'students'      , COUNT(*) FROM students
UNION ALL
SELECT 'teachers'      , COUNT(*) FROM teachers
UNION ALL
SELECT 'grades'        , COUNT(*) FROM grades
UNION ALL
SELECT 'reports'       , COUNT(*) FROM reports
UNION ALL
SELECT 'academic_terms', COUNT(*) FROM academic_terms;

-- Tampilkan periode aktif saat ini
SELECT id, academic_year, semester, label, is_active
  FROM academic_terms
 ORDER BY is_active DESC, academic_year DESC, semester DESC;

-- =====================================================================
-- Selesai. Aplikasi SiNilai siap dijalankan.
-- Akun admin default: admin / admin123 (silakan ganti setelah login).
-- =====================================================================

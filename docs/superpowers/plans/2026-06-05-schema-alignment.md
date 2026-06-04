# Schema Alignment Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the existing SiNilai app work against the user's current PostgreSQL schema without changing the database structure.

**Architecture:** Keep the current routes, UI, and Bahasa Indonesia copy exactly as they are, but change the SQL statements and row-to-view mappings so the app reads and writes the user's live schema. Treat the database schema as the source of truth and adapt login, account CRUD, student CRUD, teacher CRUD, and any blocking dashboard stats queries to match it.

**Tech Stack:** Next.js 16 app router, TypeScript, PostgreSQL via `pg`, bcryptjs, Playwright/runtime verification, ESLint

---

## File Structure

- `src/app/api/auth/login/route.ts` — login query; must read the live password column used by the existing `users` table.
- `src/app/api/admin/akun/route.ts` — account create handler; must write hashed passwords into the live `users.password` column.
- `src/app/api/admin/akun/[id]/route.ts` — account update/delete handler; must update the live password column and keep delete behavior intact.
- `src/app/admin/siswa/page.tsx` — student list/search view; must query `students.name` and `students.class_name` while still rendering `Nama` and `Kelas` in the UI.
- `src/app/admin/siswa/[id]/page.tsx` — student detail view; must read the live student columns and map them to the Indonesian labels.
- `src/app/admin/siswa/[id]/edit/page.tsx` — student edit form; must prefill from the live student columns.
- `src/app/api/admin/siswa/route.ts` — student create handler; must insert into `students (user_id, nis, name, class_name)`.
- `src/app/api/admin/siswa/[id]/route.ts` — student update/delete handler; must update/delete against the live schema.
- `src/app/admin/guru/page.tsx` — teacher list/search view; must query `teachers.teacher_id`, `teachers.name`, and `teachers.subject`.
- `src/app/admin/guru/[id]/edit/page.tsx` — teacher edit form; must prefill from the live teacher columns.
- `src/app/api/admin/guru/route.ts` — teacher create handler; must insert into `teachers (user_id, teacher_id, name, subject)`.
- `src/app/api/admin/guru/[id]/route.ts` — teacher update/delete handler; must update/delete against the live schema.
- `src/lib/dashboard.ts` — only change if login succeeds but `/admin` still fails because the local `grades` schema differs from the current assumptions.

---

### Task 1: Align authentication and account handlers with `users.password`

**Files:**
- Modify: `src/app/api/auth/login/route.ts`
- Modify: `src/app/api/admin/akun/route.ts`
- Modify: `src/app/api/admin/akun/[id]/route.ts`

- [ ] **Step 1: Write the failing runtime expectation in your notes before editing**

Record this exact expectation for the running app:

```text
Given a users row with username='admin_pasya', a bcrypt-hashed password stored in users.password, and role='admin', posting the login form should redirect to /admin instead of /?message=invalid.
```

- [ ] **Step 2: Inspect the current auth query and both account handlers**

Read these files completely before editing:

```text
src/app/api/auth/login/route.ts
src/app/api/admin/akun/route.ts
src/app/api/admin/akun/[id]/route.ts
```

Confirm the current mismatch:

```sql
SELECT id, username, password_hash, role FROM users WHERE username = $1 LIMIT 1
```

and the current account writes:

```sql
INSERT INTO users (username, password_hash, role) VALUES ($1, $2, $3)
UPDATE users SET username = $1, role = $2, password_hash = $3 WHERE id = $4
```

- [ ] **Step 3: Change the login query to read `users.password`**

Update the row type and query in `src/app/api/auth/login/route.ts` so the route reads the live schema.

Use this exact shape:

```ts
type UserRow = {
  id: number | string;
  username: string;
  password: string;
  role: string;
};
```

and this exact query:

```ts
const result = await db.query<UserRow>(
  "SELECT id, username, password, role FROM users WHERE username = $1 LIMIT 1",
  [username],
);
```

Then change the bcrypt comparison from `user.password_hash` to `user.password`:

```ts
passwordValid = await bcrypt.compare(password, user.password);
```

- [ ] **Step 4: Change account creation to write `users.password`**

In `src/app/api/admin/akun/route.ts`, keep the bcrypt hashing and redirects exactly as they are, but change the insert SQL to:

```ts
await db.query(
  "INSERT INTO users (username, password, role) VALUES ($1, $2, $3)",
  [username, passwordHash, role],
);
```

Do not rename the local variable `passwordHash`; only change the DB column name.

- [ ] **Step 5: Change account update to write `users.password`**

In `src/app/api/admin/akun/[id]/route.ts`, keep the optional-password behavior, but change the password update SQL to:

```ts
const result = await db.query(
  "UPDATE users SET username = $1, role = $2, password = $3 WHERE id = $4",
  [username, role, passwordHash, id],
);
```

Leave the non-password update query as:

```ts
const result = await db.query(
  "UPDATE users SET username = $1, role = $2 WHERE id = $3",
  [username, role, id],
);
```

- [ ] **Step 6: Run lint to catch auth/account regressions**

Run:

```bash
npm run lint
```

Expected: exit code 0 with no ESLint errors.

- [ ] **Step 7: Commit Task 1**

Run:

```bash
git add src/app/api/auth/login/route.ts src/app/api/admin/akun/route.ts src/app/api/admin/akun/[id]/route.ts
git commit -m "fix(schema): align auth and account password column"
```

---

### Task 2: Align student pages and handlers with `students.name` and `students.class_name`

**Files:**
- Modify: `src/app/admin/siswa/page.tsx`
- Modify: `src/app/admin/siswa/[id]/page.tsx`
- Modify: `src/app/admin/siswa/[id]/edit/page.tsx`
- Modify: `src/app/api/admin/siswa/route.ts`
- Modify: `src/app/api/admin/siswa/[id]/route.ts`

- [ ] **Step 1: Inspect all student SQL statements before editing**

Read these files completely:

```text
src/app/admin/siswa/page.tsx
src/app/admin/siswa/[id]/page.tsx
src/app/admin/siswa/[id]/edit/page.tsx
src/app/api/admin/siswa/route.ts
src/app/api/admin/siswa/[id]/route.ts
```

List the current assumptions you are replacing:

```text
students.nama -> students.name
students.kelas -> students.class_name
```

- [ ] **Step 2: Update the list-page row type and query**

In `src/app/admin/siswa/page.tsx`, change the row type to match the DB and keep the UI mapping explicit:

```ts
type SiswaRow = {
  id: number;
  nis: string;
  name: string;
  class_name: string;
  username: string;
};
```

Change the SQL to:

```ts
const result = await db.query<SiswaRow>(
  `SELECT s.id, s.nis, s.name, s.class_name, u.username
     FROM students s
     JOIN users u ON u.id = s.user_id
     WHERE ($1::text IS NULL OR s.name ILIKE '%' || $1 || '%' OR s.nis ILIKE '%' || $1 || '%')
     ORDER BY s.name ASC
     LIMIT ${MAX_ROWS + 1}`,
  [query ? query : null],
);
```

Map the fetched rows back into the UI’s Indonesian fields:

```ts
const fetched = result.rows.map((row) => ({
  id: Number(row.id),
  nis: row.nis ?? "",
  nama: row.name ?? "",
  kelas: row.class_name ?? "",
  username: row.username ?? "",
}));
```

Keep the table headers as `NIS | Nama | Kelas | Username | Aksi`.

- [ ] **Step 3: Update the student detail page query**

In `src/app/admin/siswa/[id]/page.tsx`, change the query to:

```ts
const result = await db.query<SiswaDetail>(
  `SELECT s.id, s.nis, s.name, s.class_name, u.username, s.created_at
     FROM students s
     JOIN users u ON u.id = s.user_id
     WHERE s.id = $1
     LIMIT 1`,
  [id],
);
```

Use this row type:

```ts
type SiswaDetail = {
  id: number;
  nis: string;
  name: string;
  class_name: string;
  username: string;
  created_at: string | Date | null;
};
```

Then map it to the UI shape right after reading the row:

```ts
siswa = {
  id: Number(row.id),
  nis: row.nis ?? "",
  nama: row.name ?? "",
  kelas: row.class_name ?? "",
  username: row.username ?? "",
  created_at: row.created_at ?? null,
};
```

Do not change any visible labels.

- [ ] **Step 4: Update the student edit page query**

In `src/app/admin/siswa/[id]/edit/page.tsx`, change the query to:

```ts
const result = await db.query<SiswaRecord>(
  `SELECT s.id, s.user_id, s.nis, s.name, s.class_name, u.username
     FROM students s
     JOIN users u ON u.id = s.user_id
     WHERE s.id = $1
     LIMIT 1`,
  [id],
);
```

Use this row type:

```ts
type SiswaRecord = {
  id: number;
  user_id: number;
  nis: string;
  name: string;
  class_name: string;
  username: string;
};
```

Then map it immediately for the form defaults:

```ts
siswa = {
  id: Number(row.id),
  user_id: Number(row.user_id),
  nis: row.nis ?? "",
  nama: row.name ?? "",
  kelas: row.class_name ?? "",
  username: row.username ?? "",
};
```

- [ ] **Step 5: Update student create and update SQL**

In `src/app/api/admin/siswa/route.ts`, change the insert SQL to:

```ts
await client.query(
  "INSERT INTO students (user_id, nis, name, class_name) VALUES ($1, $2, $3, $4)",
  [userId, nis, nama, kelas],
);
```

In `src/app/api/admin/siswa/[id]/route.ts`, change the update SQL to:

```ts
await client.query(
  "UPDATE students SET nis = $1, name = $2, class_name = $3 WHERE id = $4",
  [nis, nama, kelas, id],
);
```

Keep delete order as `DELETE FROM students` then `DELETE FROM users`.

- [ ] **Step 6: Run lint and build after the student alignment**

Run:

```bash
npm run lint
npm run build
```

Expected:
- lint exits 0
- build exits 0 and still registers `/admin/siswa`, `/admin/siswa/[id]`, `/admin/siswa/[id]/edit`, and `/api/admin/siswa*`

- [ ] **Step 7: Commit Task 2**

Run:

```bash
git add src/app/admin/siswa/page.tsx src/app/admin/siswa/[id]/page.tsx src/app/admin/siswa/[id]/edit/page.tsx src/app/api/admin/siswa/route.ts src/app/api/admin/siswa/[id]/route.ts
git commit -m "fix(schema): align student module to live columns"
```

---

### Task 3: Align teacher pages and handlers with `teachers.teacher_id`, `teachers.name`, and `teachers.subject`

**Files:**
- Modify: `src/app/admin/guru/page.tsx`
- Modify: `src/app/admin/guru/[id]/edit/page.tsx`
- Modify: `src/app/api/admin/guru/route.ts`
- Modify: `src/app/api/admin/guru/[id]/route.ts`

- [ ] **Step 1: Inspect all teacher SQL statements before editing**

Read these files completely:

```text
src/app/admin/guru/page.tsx
src/app/admin/guru/[id]/edit/page.tsx
src/app/api/admin/guru/route.ts
src/app/api/admin/guru/[id]/route.ts
```

List the current assumptions you are replacing:

```text
teachers.id_guru -> teachers.teacher_id
teachers.nama -> teachers.name
teachers.mata_pelajaran -> teachers.subject
```

- [ ] **Step 2: Update the teacher list-page row type and query**

In `src/app/admin/guru/page.tsx`, use this row type:

```ts
type GuruRow = {
  id: number;
  teacher_id: string;
  name: string;
  subject: string;
  username: string;
};
```

Change the SQL to:

```ts
const result = await db.query<GuruRow>(
  `SELECT t.id, t.teacher_id, t.name, t.subject, u.username
     FROM teachers t
     JOIN users u ON u.id = t.user_id
     WHERE ($1::text IS NULL OR t.name ILIKE '%' || $1 || '%' OR t.teacher_id ILIKE '%' || $1 || '%')
     ORDER BY t.name ASC
     LIMIT ${MAX_ROWS + 1}`,
  [query ? query : null],
);
```

Map the fetched rows into the UI shape:

```ts
const fetched = result.rows.map((row) => ({
  id: Number(row.id),
  id_guru: row.teacher_id ?? "",
  nama: row.name ?? "",
  mata_pelajaran: row.subject ?? "",
  username: row.username ?? "",
}));
```

Keep the visible headers as `ID Guru | Nama | Mata Pelajaran | Username | Aksi`.

- [ ] **Step 3: Update the teacher edit-page query**

In `src/app/admin/guru/[id]/edit/page.tsx`, use this row type:

```ts
type GuruRecord = {
  id: number;
  user_id: number;
  teacher_id: string;
  name: string;
  subject: string;
  username: string;
};
```

Change the SQL to:

```ts
const result = await db.query<GuruRecord>(
  `SELECT t.id, t.user_id, t.teacher_id, t.name, t.subject, u.username
     FROM teachers t
     JOIN users u ON u.id = t.user_id
     WHERE t.id = $1
     LIMIT 1`,
  [id],
);
```

Then map it for the form defaults:

```ts
guru = {
  id: Number(row.id),
  user_id: Number(row.user_id),
  id_guru: row.teacher_id ?? "",
  nama: row.name ?? "",
  mata_pelajaran: row.subject ?? "",
  username: row.username ?? "",
};
```

- [ ] **Step 4: Update teacher create and update SQL**

In `src/app/api/admin/guru/route.ts`, change the insert SQL to:

```ts
await client.query(
  "INSERT INTO teachers (user_id, teacher_id, name, subject) VALUES ($1, $2, $3, $4)",
  [userId, idGuru, nama, mataPelajaran],
);
```

In `src/app/api/admin/guru/[id]/route.ts`, change the update SQL to:

```ts
await client.query(
  "UPDATE teachers SET teacher_id = $1, name = $2, subject = $3 WHERE id = $4",
  [idGuru, nama, mataPelajaran, id],
);
```

Keep delete order as `DELETE FROM teachers` then `DELETE FROM users`.

- [ ] **Step 5: Run lint and build after the teacher alignment**

Run:

```bash
npm run lint
npm run build
```

Expected:
- lint exits 0
- build exits 0 and still registers `/admin/guru`, `/admin/guru/[id]/edit`, and `/api/admin/guru*`

- [ ] **Step 6: Commit Task 3**

Run:

```bash
git add src/app/admin/guru/page.tsx src/app/admin/guru/[id]/edit/page.tsx src/app/api/admin/guru/route.ts src/app/api/admin/guru/[id]/route.ts
git commit -m "fix(schema): align teacher module to live columns"
```

---

### Task 4: Runtime verification against the live local database

**Files:**
- Runtime surface only: `http://localhost:3000`
- Possibly modify: `src/lib/dashboard.ts` only if `/admin` still fails due to a blocking schema mismatch in `grades`
- Possibly modify: `src/app/admin/siswa/baru/page.tsx`
- Possibly modify: `src/app/admin/guru/baru/page.tsx`

- [ ] **Step 1: Start the app against the real local database**

Run:

```bash
npm run start
```

Expected:

```text
▲ Next.js 16.2.7
- Local:         http://localhost:3000
✓ Ready
```

If port 3000 is already serving the current build, reuse it instead of starting a duplicate.

- [ ] **Step 2: Log in with the provided admin account**

Use the browser and submit these exact credentials:

```text
username: admin_pasya
password: adminsinilai123
```

Expected runtime result:

```text
Browser redirects to /admin
```

If the browser still lands on `/?message=invalid`, stop and inspect the live `users` row plus the login query again before changing anything else.

- [ ] **Step 3: Verify the account page loads**

In the running browser, open:

```text
/admin/akun
```

Expected:
- page renders without database errors
- the list shows rows from `users`
- the `Tambah Akun` button is visible

Capture one runtime observation, for example:

```text
/admin/akun rendered with N rows and no error banner
```

- [ ] **Step 4: Verify the student page loads**

In the running browser, open:

```text
/admin/siswa
```

Expected:
- page renders without database errors
- any existing student rows appear
- no column mismatch crashes occur

If the create page is needed for a probe, open:

```text
/admin/siswa/baru
```

and confirm the form renders.

- [ ] **Step 5: Verify the teacher page loads**

In the running browser, open:

```text
/admin/guru
```

Expected:
- page renders without database errors
- any existing teacher rows appear
- no column mismatch crashes occur

If the create page is needed for a probe, open:

```text
/admin/guru/baru
```

and confirm the form renders.

- [ ] **Step 6: Probe one safe end-to-end write path**

Choose exactly one of these probes in the running app:

**Probe A — create an account only**
```text
Visit /admin/akun/baru
Create username: schema_probe_admin
Password: schemaProbe123!
Role: guru
Submit
Expected: redirect to /admin/akun?message=created and new row visible in list
```

**Probe B — create a student if the DB is empty**
```text
Visit /admin/siswa/baru
Create username: schema_probe_siswa
Password: schemaProbe123!
NIS: 999001
Nama: Siswa Uji Schema
Kelas: XII-A
Submit
Expected: redirect to /admin/siswa?message=created and row visible in list
```

Use only one probe to limit side effects.

- [ ] **Step 7: If `/admin` still breaks, apply the smallest dashboard fix**

Only do this if login succeeds but `/admin` fails due to a `grades` schema mismatch.

Inspect `src/lib/dashboard.ts` and compare the `grades` columns used by this query:

```ts
SELECT COUNT(*)::int AS count FROM grades WHERE LOWER(COALESCE(status, '')) = 'lulus'
```

If the live `grades` table lacks `status`, change `getAdminStats()` minimally so it still returns safe counts without crashing the dashboard. The acceptable minimal fallback is:

```ts
export async function getAdminStats(): Promise<AdminStats> {
  try {
    const [students, teachers] = await Promise.all([
      db.query("SELECT COUNT(*)::int AS count FROM students"),
      db.query("SELECT COUNT(*)::int AS count FROM teachers"),
    ]);

    return {
      totalSiswa: countFromRows(students.rows),
      totalGuru: countFromRows(teachers.rows),
      siswaLulus: 0,
      siswaTidakLulus: 0,
    };
  } catch {
    return DEFAULT_ADMIN_STATS;
  }
}
```

Only use this fallback if the runtime observation proves the current `grades` query blocks `/admin`.

- [ ] **Step 8: Run final lint and build after any runtime-driven code fix**

Run:

```bash
npm run lint
npm run build
```

Expected: both exit 0.

- [ ] **Step 9: Commit the verification-driven fix if Task 4 changed code**

If you changed `src/lib/dashboard.ts` or any other code during runtime verification, run:

```bash
git add src/lib/dashboard.ts
git commit -m "fix(schema): keep admin dashboard compatible with local db"
```

If Task 4 changed no code, skip this commit step and record that no code changes were required.

- [ ] **Step 10: Write down the runtime evidence before claiming success**

Record these exact facts in your implementation summary:

```text
- login with admin_pasya/adminsinilai123: PASS or FAIL
- /admin/akun runtime load: PASS or FAIL
- /admin/siswa runtime load: PASS or FAIL
- /admin/guru runtime load: PASS or FAIL
- safe write probe used: A or B
- safe write probe result: PASS or FAIL
```

Do not claim success without those observations.

---

## Self-Review

### Spec coverage
- login compatibility with `users.password` -> Task 1
- account handlers writing to the live password column -> Task 1
- student queries and writes using `name`/`class_name` -> Task 2
- teacher queries and writes using `teacher_id`/`name`/`subject` -> Task 3
- runtime verification with the provided admin user -> Task 4
- narrow, schema-focused scope with no UI redesign -> enforced across Tasks 1-4

### Placeholder scan
- No `TBD`, `TODO`, or “similar to previous task” placeholders remain.
- Each code-changing step includes the concrete SQL or TypeScript shape to use.
- Runtime steps name the exact routes, credentials, and expected observations.

### Type consistency
- `users.password` is used consistently across login and account writes.
- student mapping consistently translates `name -> nama` and `class_name -> kelas`.
- teacher mapping consistently translates `teacher_id -> id_guru`, `name -> nama`, and `subject -> mata_pelajaran`.

---

Plan complete and saved to `docs/superpowers/plans/2026-06-05-schema-alignment.md`.

Two execution options:

**1. Subagent-Driven (recommended)** - I dispatch a fresh subagent per task, review between tasks, fast iteration

**2. Inline Execution** - Execute tasks in this session using executing-plans, batch execution with checkpoints

**Which approach?**

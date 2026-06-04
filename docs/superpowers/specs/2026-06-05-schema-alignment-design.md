# Schema Alignment Design

**Date:** 2026-06-05  
**Project:** SiNilai  
**Topic:** Align application code to the existing PostgreSQL schema

## Goal

Make the current SiNilai application work against the user's existing PostgreSQL schema without changing the database structure.

The database schema is the source of truth. The application code must adapt to it.

## Confirmed Source-of-Truth Schema

### users
- `id`
- `username`
- `password`
- `role`
- `created_at`

### students
- `id`
- `user_id`
- `nis`
- `name`
- `class_name`
- `created_at`

### teachers
- `id`
- `user_id`
- `teacher_id`
- `name`
- `subject`
- `created_at`

### grades
- exists and is reachable
- not the primary focus of this change unless runtime verification reveals a blocking mismatch

## Recommended Approach

Adapt the application queries and field mapping to the existing database schema.

This means:
- login uses `users.password`
- student CRUD uses `students.name` and `students.class_name`
- teacher CRUD uses `teachers.teacher_id`, `teachers.name`, and `teachers.subject`
- UI labels remain in Bahasa Indonesia
- route paths remain unchanged
- runtime verification is performed after the code changes

## Alternatives Considered

### 1. Adapt code to the existing schema
**Chosen.**

Pros:
- fastest path to a working local app
- preserves current database state and seeded data
- avoids manual DB migration work

Cons:
- internal code needs field mapping between Indonesian business terms and English DB columns

### 2. Add a compatibility abstraction layer
Pros:
- centralizes field translation
- keeps UI-facing code closer to business naming

Cons:
- adds unnecessary abstraction for a small project
- makes debugging harder during MVP work

### 3. Change the database to match the app's current schema assumptions
Rejected.

Pros:
- preserves current query naming in code

Cons:
- conflicts with the user's decision
- risks breaking existing DB state and credentials

## Scope

### In scope
- auth login query compatibility with `users.password`
- student page queries, detail queries, create/update/delete handlers
- teacher page queries, create/update/delete handlers
- any list/detail mapping needed so rendered values remain correct
- runtime verification using the real app and the provided admin account

### Out of scope
- redesigning UI/UX
- renaming database columns
- broad refactoring unrelated to schema alignment
- changing route structure
- changing copy language away from Bahasa Indonesia

## Code Areas Expected To Change

### Authentication
- `src/app/api/auth/login/route.ts`

### Student module
- `src/app/admin/siswa/page.tsx`
- `src/app/admin/siswa/[id]/page.tsx`
- `src/app/admin/siswa/[id]/edit/page.tsx`
- `src/app/admin/siswa/baru/page.tsx` (only if field wiring requires it)
- `src/app/api/admin/siswa/route.ts`
- `src/app/api/admin/siswa/[id]/route.ts`

### Teacher module
- `src/app/admin/guru/page.tsx`
- `src/app/admin/guru/[id]/edit/page.tsx`
- `src/app/admin/guru/baru/page.tsx` (only if field wiring requires it)
- `src/app/api/admin/guru/route.ts`
- `src/app/api/admin/guru/[id]/route.ts`

### Possibly touched if runtime demands it
- `src/lib/dashboard.ts`

## Mapping Rules

### users
- app expects password verification from DB -> read `password`
- bcrypt comparison remains the same
- new account creation and password update must write to `password`

### students
UI/business meaning:
- Nama -> `name`
- Kelas -> `class_name`

CRUD rules:
- create inserts into `students (user_id, nis, name, class_name)`
- list reads `students.name`, `students.class_name`
- detail reads `students.name`, `students.class_name`, `students.created_at`
- edit updates `students.name`, `students.class_name`
- search matches `students.name` and `students.nis`

### teachers
UI/business meaning:
- ID Guru -> `teacher_id`
- Nama -> `name`
- Mata Pelajaran -> `subject`

CRUD rules:
- create inserts into `teachers (user_id, teacher_id, name, subject)`
- list reads `teachers.teacher_id`, `teachers.name`, `teachers.subject`
- edit updates `teachers.teacher_id`, `teachers.name`, `teachers.subject`
- search matches `teachers.name` and `teachers.teacher_id`

## Behavioral Expectations After Change

After implementation:
1. login with `admin_pasya / adminsinilai123` succeeds
2. `/admin/akun` loads using the real database
3. `/admin/siswa` loads and renders rows from `students`
4. `/admin/guru` loads and renders rows from `teachers`
5. create/update/delete handlers write to the existing schema correctly
6. user-facing labels remain in Bahasa Indonesia

## Error Handling

The current redirect-based error model remains in place:
- invalid login -> `?message=invalid`
- auth/session issues -> existing auth redirects
- CRUD validation errors -> existing `resolveAdminMessage` flow
- DB issues -> generic Indonesian error messages already used by the app

No new error delivery mechanism will be introduced.

## Testing And Verification Strategy

### Implementation verification
- run lint after code changes
- run build after code changes

### Runtime verification
Use the real app at `http://localhost:3000` and the real database.

Minimum runtime checks:
1. log in with `admin_pasya / adminsinilai123`
2. open `/admin/akun`
3. open `/admin/siswa`
4. open `/admin/guru`
5. verify at least one safe CRUD path if data conditions allow
6. capture actual runtime evidence before making success claims

## Risks

1. **Hidden schema mismatches beyond the already observed columns**  
   Mitigation: verify each affected runtime surface in the browser after implementation.

2. **Dashboard queries may also assume a different grade schema**  
   Mitigation: only adjust dashboard queries if runtime verification shows a blocker.

3. **Password storage format may differ from bcrypt expectations**  
   Mitigation: verify login against the provided admin account before claiming completion.

## Success Criteria

This design is successful when:
- the code works with the existing PostgreSQL schema unchanged
- admin login succeeds with the provided credentials
- akun, siswa, and guru admin pages load against the real DB
- CRUD handlers are compatible with current table and column names
- all user-facing copy remains in Bahasa Indonesia

## Implementation Notes

Keep the changes narrow and schema-focused. Do not refactor unrelated modules. Preserve the current page URLs, redirect patterns, and role-gating behavior.

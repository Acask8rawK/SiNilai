---
phase: 03-pengolahan-nilai
status: issues_found
review_depth: standard
files_reviewed: 16
findings:
  blocker: 1
  warning: 4
  info: 0
  total: 5
updated: 2026-06-05T00:00:00Z
---

# Code Review: Phase 03

## Summary

Review scope was derived from `03-01-SUMMARY.md` and covered the Phase 3 grade-processing source files.

- Blocker: 1
- Warning: 4
- Info: 0
- Total: 5

## Findings

### BL-01: Validation can be re-submitted and overwrite the audit trail
**Files:**
- `src/app/api/guru/nilai/[id]/route.ts`
- `src/lib/grades.ts`

**Evidence:**
- `src/app/api/guru/nilai/[id]/route.ts:43-55`
- `src/lib/grades.ts:199-216`

**Issue:**
The `action=validate` path allows repeated validation requests as long as the row belongs to the teacher. `validateGrade()` unconditionally overwrites `validated_at` and `validated_by`, so a repeated or crafted POST can replace the original validator identity and timestamp. That breaks the audit trail and bypasses the intended lock semantics.

**Recommended fix:**
Add `validated_at IS NULL` to the update boundary in `validateGrade()`, return a `locked` result when no row is updated, and have the route redirect with the existing `message=locked` behavior for already-validated rows.

### WR-01: Search input state can drift from the server query and show the wrong filter text
**Files:**
- `src/components/search-form.tsx`
- `src/app/guru/nilai/page.tsx`
- `src/app/guru/nilai/rekap/page.tsx`
- `src/app/admin/nilai/page.tsx`

**Evidence:**
- `src/components/search-form.tsx:17-28`

**Issue:**
`SearchForm` stores local state initialized from `defaultValue` only once. After navigation changes the query string, the server-rendered results can reflect the new `q` while the input still shows the old client-side value.

**Recommended fix:**
Either use an uncontrolled input with `defaultValue` only, or sync local state when `defaultValue` changes.

### WR-02: Rekap summary cards ignore the active search filter, so the page shows contradictory totals
**File:**
- `src/app/guru/nilai/rekap/page.tsx`

**Evidence:**
- `src/app/guru/nilai/rekap/page.tsx:54-60`
- `src/app/guru/nilai/rekap/page.tsx:66-71`
- `src/app/guru/nilai/rekap/page.tsx:91-99`
- `src/app/guru/nilai/rekap/page.tsx:113-134`

**Issue:**
The table is filtered by `query`, but the summary cards always use the unfiltered teacher-wide totals. Searching for one student can therefore show a filtered table under global totals for all students.

**Recommended fix:**
Apply the same query filter to the summary helper, or explicitly label the cards as global totals separate from filtered results.

### WR-03: Student selection is silently capped at 500, making some students impossible to grade
**Files:**
- `src/lib/grades.ts`
- `src/app/guru/nilai/baru/page.tsx`

**Evidence:**
- `src/lib/grades.ts:252-260`
- `src/app/guru/nilai/baru/page.tsx:56-68`

**Issue:**
`listStudentsForGradeForm()` hard-limits the selector to 500 students with no UI notice. In larger datasets, students beyond that cap disappear from the form, preventing grade creation for them.

**Recommended fix:**
Avoid silent truncation. Use a searchable server-backed lookup, pagination/autocomplete, or at minimum detect truncation and display a warning.

### WR-04: Update route can misreport a missing row as “locked”
**File:**
- `src/app/api/guru/nilai/[id]/route.ts`

**Evidence:**
- `src/app/api/guru/nilai/[id]/route.ts:62-85`

**Issue:**
The route interprets any zero-row update as `locked`. But a zero-row update can also happen if the row was deleted or changed between lookup and update, causing a misleading message.

**Recommended fix:**
Distinguish failure causes in `updateGrade()` or re-check the row after a zero-row update so the route can return `notfound` versus `locked` accurately.

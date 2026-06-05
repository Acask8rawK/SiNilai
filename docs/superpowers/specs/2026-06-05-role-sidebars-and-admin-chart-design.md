# Role Sidebars and Admin Chart Design

**Date:** 2026-06-05  
**Project:** SiNilai  
**Topic:** Introduce role-based sidebars and put the existing Recharts dependency to use safely

## Goal

Improve navigation clarity for all three roles without changing business behavior, and introduce one meaningful chart using the already-installed `recharts` dependency.

The change must be conservative:
- preserve all existing route paths
- preserve all auth and data-loading behavior
- preserve Bahasa Indonesia UI copy
- avoid breaking the Phase 1–4 flows that the user has already validated manually

## Chosen Approach

Use **separate sidebar shells per role**.

This means:
- admin gets a full left sidebar for all current admin routes
- guru gets a full left sidebar for all current guru routes
- siswa gets a minimal left sidebar for the currently available siswa routes
- mobile uses a drawer/sheet pattern instead of a permanently visible sidebar
- `recharts` is introduced only on **Dashboard Admin** as a visual summary of pass/fail student counts

This was chosen over a generic role-shell abstraction because the current priority is safety and minimal disruption, not architecture generalization.

## Alternatives Considered

### 1. Separate sidebar shells per role
**Chosen.**

Pros:
- easiest to reason about per role
- keeps changes localized
- lower risk of accidental cross-role layout regressions
- matches the user’s request directly

Cons:
- some layout/navigation duplication may remain between roles
- less abstract than a shared generic role shell

### 2. Single generic sidebar shell with role config
Pros:
- cleaner long-term architecture
- less duplication
- easier to extend after more phases

Cons:
- higher refactor surface right now
- a mistake in the shared shell would affect all roles at once

### 3. Quick inline conversion of current nav bars to sidebars
Pros:
- fastest to ship

Cons:
- higher technical debt
- weaker mobile behavior
- less consistent structure, especially for siswa

## Current Context

Today the project has:
- `DashboardShell` as the shared visual frame
- `AdminShell` with horizontal role navigation
- `GuruShell` with horizontal feature navigation
- no dedicated siswa sidebar shell yet
- `recharts` installed in `package.json` but not used in `src/`

The admin dashboard already exposes aggregate counts through `getAdminStats()` and is the safest place to add the first chart.

## Navigation Design

### Admin sidebar
Visible on:
- `/admin`
- `/admin/akun`
- `/admin/siswa`
- `/admin/guru`
- `/admin/nilai`

Menu items:
- Dashboard
- Akun
- Siswa
- Guru
- Nilai

Behavior:
- replaces the existing horizontal nav entirely
- active item is visually highlighted
- keeps the same role label, page title, description, and logout affordance

### Guru sidebar
Visible on:
- `/guru`
- `/guru/nilai`
- `/guru/nilai/baru`
- `/guru/nilai/rekap`
- pages under `/guru/nilai/[id]/edit`

Menu items:
- Dashboard
- Daftar Nilai
- Input Nilai
- Rekap Nilai

Behavior:
- replaces the existing horizontal nav entirely
- edit pages should still map back to the nearest relevant nav section (`Daftar Nilai`)
- keeps the current role-gating and page content unchanged

### Siswa sidebar
Visible on:
- `/siswa`
- `/siswa/nilai`

Menu items:
- Dashboard
- Nilai Saya

Behavior:
- intentionally minimal
- no disabled “coming soon” items
- the current siswa portal CTA can remain on the page content, but the primary navigation responsibility moves to the sidebar

## Layout Behavior

### Desktop
- sidebar sits on the left for role pages
- main content sits on the right
- header remains available for identity and logout, but route navigation itself lives in the sidebar
- the overall visual language remains consistent with the current Phase 1–4 style: Blue Grey primary, Morning Butter accent, white cards, slate neutrals

### Mobile
- sidebar is hidden by default
- a menu button opens a drawer/sheet
- the same role-specific nav items appear in the drawer
- the page remains usable even if the drawer is never opened

This avoids squeezing a permanent sidebar into narrow viewports.

## Recharts Placement

### Chosen location
**Dashboard Admin** only.

### Chosen chart purpose
Add one compact chart that visualizes:
- `Siswa Lulus`
- `Siswa Tidak Lulus`

### Preferred chart form
A simple bar chart or pie chart is acceptable. The main requirement is clarity, not visual complexity.

### Data source
Reuse the existing `getAdminStats()` output already used by the dashboard stat cards.

No new business query should be introduced unless a tiny adapter/helper is needed to shape the data for Recharts.

### Fallback behavior
- if data is zero, the chart still renders a safe empty state
- if the chart cannot render for any reason, the stat cards remain the primary source of truth and the page still works

This keeps the chart as a progressive enhancement, not a dependency for the admin workflow.

## Scope

### In scope
- replace admin horizontal role nav with an admin sidebar
- replace guru horizontal feature nav with a guru sidebar
- add a minimal siswa sidebar
- ensure dashboard pages (`/admin`, `/guru`, `/siswa`) also use their role sidebars
- add mobile drawer behavior for role sidebars
- add one Recharts-based visualization to Dashboard Admin
- preserve all current user-facing copy in Bahasa Indonesia

### Out of scope
- changing route paths
- changing auth/session logic
- changing database queries for grades, reports, exports, or role routing
- adding new siswa features beyond `Dashboard` and `Nilai Saya`
- adding charts to guru, siswa, or laporan pages in this change
- redesigning the full visual system

## Expected File Impact

### Likely modified
- `src/components/dashboard-shell.tsx`
- `src/components/admin-shell.tsx`
- `src/components/guru-shell.tsx`
- `src/app/admin/page.tsx`
- `src/app/guru/page.tsx`
- `src/app/siswa/page.tsx`
- `src/app/siswa/nilai/page.tsx`

### Likely created
- admin sidebar component
- guru sidebar component
- siswa sidebar component
- a reusable mobile drawer/sidebar helper if needed
- a small admin chart component if keeping chart code out of `src/app/admin/page.tsx` improves clarity

### Should remain untouched unless truly necessary
- auth helpers
- DB access helpers
- grade/report/export route handlers
- grading logic
- student PDF export flow
- admin PDF/Excel export flow

## Safety Rules

1. **Do not change routes.** Navigation surfaces may move, but URLs stay exactly the same.
2. **Do not change data contracts.** Sidebar work is presentation-layer work.
3. **Do not replace working page content with charts.** Admin chart augments the current stat area.
4. **Do not introduce speculative menu items.** Siswa stays minimal for now.
5. **Do not couple chart rendering to admin page success.** Cards must still render independently.

## Accessibility And UX Notes

- active nav state must be obvious through color and/or emphasis
- drawer trigger must have clear accessible labeling
- sidebar links must remain keyboard reachable
- icon usage should support, not replace, readable Bahasa Indonesia labels
- mobile drawer close behavior should be obvious and predictable

## Testing And Verification Strategy

### Implementation checks
- run `npm run lint`
- verify role pages still render

### Manual checks
1. log in as admin and confirm sidebar appears on `/admin` and child admin pages
2. confirm admin nav no longer uses the old horizontal bar
3. log in as guru and confirm sidebar appears on `/guru` and child guru pages
4. confirm guru edit flow still feels connected to the correct nav state
5. log in as siswa and confirm the minimal sidebar appears on `/siswa` and `/siswa/nilai`
6. on mobile width, confirm the drawer opens and navigation remains usable
7. on Dashboard Admin, confirm the chart matches `Siswa Lulus` and `Siswa Tidak Lulus` values shown by the cards

## Risks

1. **Layout regressions across role pages**  
   Mitigation: keep shell changes narrow and verify each role’s primary routes manually.

2. **Sidebar active-state mismatch on nested routes**  
   Mitigation: define explicit active mapping for nested pages like `/guru/nilai/[id]/edit`.

3. **Mobile navigation becoming harder to use**  
   Mitigation: use drawer behavior instead of forcing a persistent small sidebar.

4. **Chart adds noise without value**  
   Mitigation: limit Recharts to one admin summary visualization tied to existing stats.

## Success Criteria

This design is successful when:
- admin, guru, and siswa each have a sidebar in their role area
- admin and guru no longer rely on horizontal route nav
- siswa navigation remains minimal and clear
- mobile role navigation works through a drawer
- the admin dashboard uses `recharts` in one meaningful, low-risk place
- all existing Phase 1–4 user flows continue to work without route or data contract changes

## Implementation Notes

Prefer incremental implementation:
1. establish sidebar layout pattern
2. migrate admin
3. migrate guru
4. add siswa minimal sidebar
5. add admin chart
6. verify all existing role flows

Keep the change focused on navigation and visual structure. Do not use this task as an excuse for unrelated refactoring.
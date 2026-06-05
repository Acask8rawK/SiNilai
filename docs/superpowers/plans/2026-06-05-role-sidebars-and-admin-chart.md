# Role Sidebars and Admin Chart Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Introduce left sidebars for admin, guru, and siswa, then add one low-risk Recharts summary to Dashboard Admin without changing routes, auth behavior, or business logic.

**Architecture:** Keep `DashboardShell` as the shared visual frame, extend it with optional desktop-sidebar and mobile-drawer slots, and let role-specific shells inject their own navigation. Implement separate nav components for admin, guru, and siswa, then add one isolated client-side chart component that consumes existing `getAdminStats()` data on the admin dashboard.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript, Tailwind CSS 4, shadcn/ui `Button` + `Dialog`, Lucide icons, Recharts

---

> **Verification note:** This repository currently uses `npm run lint` plus manual smoke checks instead of an automated UI test suite. Do **not** introduce a new test framework in this change. Keep verification lightweight and focused.

## File Structure

- `src/components/dashboard-shell.tsx` — shared page frame; gains optional sidebar slots while keeping role badge, username, and logout behavior.
- `src/components/role-sidebar-drawer.tsx` — reusable mobile drawer trigger + content wrapper for role navigation.
- `src/components/admin-sidebar-nav.tsx` — admin-only sidebar items and active-state rendering.
- `src/components/guru-sidebar-nav.tsx` — guru-only sidebar items and active-state rendering.
- `src/components/siswa-sidebar-nav.tsx` — minimal siswa sidebar items and active-state rendering.
- `src/components/admin-shell.tsx` — admin wrapper that plugs admin nav into `DashboardShell`.
- `src/components/guru-shell.tsx` — guru wrapper that plugs guru nav into `DashboardShell`.
- `src/components/siswa-shell.tsx` — new siswa wrapper that plugs siswa nav into `DashboardShell`.
- `src/components/admin-status-chart.tsx` — isolated client Recharts component for admin pass/fail summary.
- `src/app/admin/page.tsx` — switches to `AdminShell` and renders the chart card.
- `src/app/guru/page.tsx` — switches to `GuruShell` so the dashboard also uses the sidebar layout.
- `src/app/siswa/page.tsx` — switches to `SiswaShell` so the dashboard also uses the sidebar layout.
- `src/app/siswa/nilai/page.tsx` — switches to `SiswaShell` with the minimal siswa nav active state.

## Constraints To Preserve

- All route paths stay exactly the same.
- All user-facing copy stays in Bahasa Indonesia.
- Do not touch auth helpers, DB helpers, PDF/Excel export code, or grading logic unless a compile error forces a tiny import change.
- Keep the admin chart as a visual enhancement only; the existing stat cards remain the primary source of truth.

### Task 1: Add shared sidebar slots to the dashboard frame

**Files:**
- Create: `src/components/role-sidebar-drawer.tsx`
- Modify: `src/components/dashboard-shell.tsx`
- Verify: `src/components/dashboard-shell.tsx`, `src/components/role-sidebar-drawer.tsx`

- [ ] **Step 1: Create the mobile drawer helper**

Create `src/components/role-sidebar-drawer.tsx` with this exact component:

```tsx
"use client";

import type { ReactNode } from "react";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export function RoleSidebarDrawer({
  label,
  description,
  children,
}: {
  label: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          className="border-slate-300 bg-white text-slate-700 hover:bg-slate-100 sm:h-9 sm:w-9"
          aria-label={label}
        >
          <Menu className="size-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="left-0 top-0 h-screen w-[280px] max-w-[85vw] translate-x-0 translate-y-0 rounded-none border-r border-slate-200 bg-white p-0 sm:max-w-[320px]">
        <DialogHeader className="border-b border-slate-200 px-4 py-4">
          <DialogTitle className="text-base font-semibold text-slate-950">{label}</DialogTitle>
          <DialogDescription className="text-sm text-slate-600">
            {description}
          </DialogDescription>
        </DialogHeader>
        <div className="overflow-y-auto px-4 py-4">{children}</div>
      </DialogContent>
    </Dialog>
  );
}
```

- [ ] **Step 2: Extend `DashboardShell` with sidebar slots**

Modify `src/components/dashboard-shell.tsx` so the prop type and layout become:

```tsx
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { ReactNode } from "react";

type DashboardShellProps = {
  roleLabel: string;
  title: string;
  description: string;
  username: string;
  children: ReactNode;
  navigation?: ReactNode;
  mobileNavigation?: ReactNode;
};

export function DashboardShell({
  roleLabel,
  title,
  description,
  username,
  children,
  navigation,
  mobileNavigation,
}: DashboardShellProps) {
  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-950">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            {mobileNavigation ? <div className="sm:hidden">{mobileNavigation}</div> : null}
            <span className="text-sm font-semibold uppercase tracking-[0.2em] text-[#7298C7]">
              SiNilai
            </span>
            <Badge variant="secondary" className="bg-slate-100 text-slate-700">
              {roleLabel}
            </Badge>
          </div>
          <div className="flex items-center justify-between gap-3 sm:justify-end">
            <span className="text-sm text-slate-600">
              Masuk sebagai <span className="font-semibold text-slate-900">{username}</span>
            </span>
            <form action="/api/auth/logout" method="post">
              <Button
                type="submit"
                variant="outline"
                size="default"
                className="h-11 gap-2 border-slate-300 bg-white text-slate-900 hover:bg-slate-100 sm:h-9"
              >
                <LogOut aria-hidden className="size-4" />
                <span>Keluar</span>
              </Button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <div className={navigation ? "lg:flex lg:items-start lg:gap-6" : ""}>
          {navigation ? (
            <aside className="hidden lg:sticky lg:top-8 lg:block lg:w-64 lg:shrink-0">
              {navigation}
            </aside>
          ) : null}
          <div className="min-w-0 flex-1">
            <div className="mb-6 space-y-1">
              <h1 className="text-[28px] font-semibold leading-tight text-slate-950">{title}</h1>
              <p className="text-base leading-7 text-slate-600">{description}</p>
            </div>
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
```

- [ ] **Step 3: Run lint for the shared layout files**

Run:

```bash
npm run lint -- src/components/dashboard-shell.tsx src/components/role-sidebar-drawer.tsx
```

Expected: `eslint` exits successfully with no errors.

- [ ] **Step 4: Commit the shared layout foundation**

Run:

```bash
git add src/components/dashboard-shell.tsx src/components/role-sidebar-drawer.tsx
git commit -m "refactor: add sidebar support to dashboard shell"
```

### Task 2: Move admin navigation into a dedicated sidebar

**Files:**
- Create: `src/components/admin-sidebar-nav.tsx`
- Modify: `src/components/admin-shell.tsx`
- Verify: `src/components/admin-sidebar-nav.tsx`, `src/components/admin-shell.tsx`

- [ ] **Step 1: Create the admin sidebar nav component**

Create `src/components/admin-sidebar-nav.tsx` with this exact content:

```tsx
import Link from "next/link";
import {
  ClipboardList,
  GraduationCap,
  LayoutDashboard,
  UserCog,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";

const ADMIN_ITEMS = [
  { href: "/admin", label: "Dashboard", key: "dashboard", icon: LayoutDashboard },
  { href: "/admin/akun", label: "Akun", key: "akun", icon: UserCog },
  { href: "/admin/siswa", label: "Siswa", key: "siswa", icon: Users },
  { href: "/admin/guru", label: "Guru", key: "guru", icon: GraduationCap },
  { href: "/admin/nilai", label: "Nilai", key: "nilai", icon: ClipboardList },
] as const;

export type AdminActiveSection = (typeof ADMIN_ITEMS)[number]["key"];

export function AdminSidebarNav({ active }: { active: AdminActiveSection }) {
  return (
    <nav aria-label="Navigasi admin" className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
      <div className="mb-3 px-3">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Menu Admin</p>
      </div>
      <ul className="space-y-1">
        {ADMIN_ITEMS.map(({ href, label, key, icon: Icon }) => {
          const isActive = active === key;
          return (
            <li key={href}>
              <Link
                href={href}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors",
                  isActive
                    ? "bg-[#7298C7] text-white"
                    : "text-slate-700 hover:bg-slate-100 hover:text-slate-950",
                )}
              >
                <Icon className="size-4" aria-hidden />
                <span>{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
```

- [ ] **Step 2: Replace the old admin horizontal nav with the sidebar shell wiring**

Update `src/components/admin-shell.tsx` so it becomes:

```tsx
import type { ReactNode } from "react";
import { DashboardShell } from "@/components/dashboard-shell";
import { AdminSidebarNav, type AdminActiveSection } from "@/components/admin-sidebar-nav";
import { RoleSidebarDrawer } from "@/components/role-sidebar-drawer";
import { ROLE_LABELS, type SessionPayload } from "@/lib/auth";

export function AdminShell({
  session,
  title,
  description,
  active,
  children,
}: {
  session: SessionPayload;
  title: string;
  description: string;
  active?: AdminActiveSection;
  children: ReactNode;
}) {
  const resolvedActive = active ?? "dashboard";

  return (
    <DashboardShell
      roleLabel={ROLE_LABELS.admin}
      title={title}
      description={description}
      username={session.username}
      navigation={<AdminSidebarNav active={resolvedActive} />}
      mobileNavigation={
        <RoleSidebarDrawer
          label="Navigasi admin"
          description="Pilih modul admin SiNilai."
        >
          <AdminSidebarNav active={resolvedActive} />
        </RoleSidebarDrawer>
      }
    >
      {children}
    </DashboardShell>
  );
}
```

- [ ] **Step 3: Run lint for the admin sidebar files**

Run:

```bash
npm run lint -- src/components/admin-sidebar-nav.tsx src/components/admin-shell.tsx
```

Expected: `eslint` exits successfully with no errors.

- [ ] **Step 4: Commit the admin sidebar migration**

Run:

```bash
git add src/components/admin-sidebar-nav.tsx src/components/admin-shell.tsx
git commit -m "refactor: move admin navigation into sidebar"
```

### Task 3: Build guru and siswa sidebar shells

**Files:**
- Create: `src/components/guru-sidebar-nav.tsx`
- Create: `src/components/siswa-sidebar-nav.tsx`
- Create: `src/components/siswa-shell.tsx`
- Modify: `src/components/guru-shell.tsx`
- Verify: `src/components/guru-sidebar-nav.tsx`, `src/components/siswa-sidebar-nav.tsx`, `src/components/siswa-shell.tsx`, `src/components/guru-shell.tsx`

- [ ] **Step 1: Create the guru sidebar nav component**

Create `src/components/guru-sidebar-nav.tsx` with this exact content:

```tsx
import Link from "next/link";
import { ClipboardList, LayoutDashboard, PencilLine, TableOfContents } from "lucide-react";
import { cn } from "@/lib/utils";

const GURU_ITEMS = [
  { href: "/guru", label: "Dashboard", key: "dashboard", icon: LayoutDashboard },
  { href: "/guru/nilai", label: "Daftar Nilai", key: "daftar", icon: ClipboardList },
  { href: "/guru/nilai/baru", label: "Input Nilai", key: "input", icon: PencilLine },
  { href: "/guru/nilai/rekap", label: "Rekap Nilai", key: "rekap", icon: TableOfContents },
] as const;

export type GuruActiveSection = (typeof GURU_ITEMS)[number]["key"];

export function GuruSidebarNav({ active }: { active: GuruActiveSection }) {
  return (
    <nav aria-label="Navigasi guru" className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
      <div className="mb-3 px-3">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Menu Guru</p>
      </div>
      <ul className="space-y-1">
        {GURU_ITEMS.map(({ href, label, key, icon: Icon }) => {
          const isActive = active === key;
          return (
            <li key={href}>
              <Link
                href={href}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors",
                  isActive
                    ? "bg-[#7298C7] text-white"
                    : "text-slate-700 hover:bg-slate-100 hover:text-slate-950",
                )}
              >
                <Icon className="size-4" aria-hidden />
                <span>{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
```

- [ ] **Step 2: Create the siswa sidebar nav and shell components**

Create `src/components/siswa-sidebar-nav.tsx` with this exact content:

```tsx
import Link from "next/link";
import { BookOpenCheck, LayoutDashboard } from "lucide-react";
import { cn } from "@/lib/utils";

const SISWA_ITEMS = [
  { href: "/siswa", label: "Dashboard", key: "dashboard", icon: LayoutDashboard },
  { href: "/siswa/nilai", label: "Nilai Saya", key: "nilai", icon: BookOpenCheck },
] as const;

export type SiswaActiveSection = (typeof SISWA_ITEMS)[number]["key"];

export function SiswaSidebarNav({ active }: { active: SiswaActiveSection }) {
  return (
    <nav aria-label="Navigasi siswa" className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
      <div className="mb-3 px-3">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Menu Siswa</p>
      </div>
      <ul className="space-y-1">
        {SISWA_ITEMS.map(({ href, label, key, icon: Icon }) => {
          const isActive = active === key;
          return (
            <li key={href}>
              <Link
                href={href}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors",
                  isActive
                    ? "bg-[#7298C7] text-white"
                    : "text-slate-700 hover:bg-slate-100 hover:text-slate-950",
                )}
              >
                <Icon className="size-4" aria-hidden />
                <span>{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
```

Create `src/components/siswa-shell.tsx` with this exact content:

```tsx
import type { ReactNode } from "react";
import { DashboardShell } from "@/components/dashboard-shell";
import { RoleSidebarDrawer } from "@/components/role-sidebar-drawer";
import { SiswaSidebarNav, type SiswaActiveSection } from "@/components/siswa-sidebar-nav";
import { ROLE_LABELS, type SessionPayload } from "@/lib/auth";

export function SiswaShell({
  session,
  title,
  description,
  active,
  children,
}: {
  session: SessionPayload;
  title: string;
  description: string;
  active?: SiswaActiveSection;
  children: ReactNode;
}) {
  const resolvedActive = active ?? "dashboard";

  return (
    <DashboardShell
      roleLabel={ROLE_LABELS.siswa}
      title={title}
      description={description}
      username={session.username}
      navigation={<SiswaSidebarNav active={resolvedActive} />}
      mobileNavigation={
        <RoleSidebarDrawer
          label="Navigasi siswa"
          description="Buka halaman utama dan portal nilai pribadi."
        >
          <SiswaSidebarNav active={resolvedActive} />
        </RoleSidebarDrawer>
      }
    >
      {children}
    </DashboardShell>
  );
}
```

- [ ] **Step 3: Update `GuruShell` to use the new sidebar nav**

Replace the body of `src/components/guru-shell.tsx` with:

```tsx
import type { ReactNode } from "react";
import { DashboardShell } from "@/components/dashboard-shell";
import { GuruSidebarNav, type GuruActiveSection } from "@/components/guru-sidebar-nav";
import { RoleSidebarDrawer } from "@/components/role-sidebar-drawer";
import { ROLE_LABELS, type SessionPayload } from "@/lib/auth";

export function GuruShell({
  session,
  title,
  description,
  active,
  children,
}: {
  session: SessionPayload;
  title: string;
  description: string;
  active?: GuruActiveSection;
  children: ReactNode;
}) {
  const resolvedActive = active ?? "dashboard";

  return (
    <DashboardShell
      roleLabel={ROLE_LABELS.guru}
      title={title}
      description={description}
      username={session.username}
      navigation={<GuruSidebarNav active={resolvedActive} />}
      mobileNavigation={
        <RoleSidebarDrawer
          label="Navigasi guru"
          description="Masuk ke daftar, input, dan rekap nilai siswa."
        >
          <GuruSidebarNav active={resolvedActive} />
        </RoleSidebarDrawer>
      }
    >
      {children}
    </DashboardShell>
  );
}
```

- [ ] **Step 4: Run lint for the guru/siswa sidebar files**

Run:

```bash
npm run lint -- src/components/guru-sidebar-nav.tsx src/components/siswa-sidebar-nav.tsx src/components/siswa-shell.tsx src/components/guru-shell.tsx
```

Expected: `eslint` exits successfully with no errors.

- [ ] **Step 5: Commit the guru and siswa sidebar shells**

Run:

```bash
git add src/components/guru-sidebar-nav.tsx src/components/siswa-sidebar-nav.tsx src/components/siswa-shell.tsx src/components/guru-shell.tsx
git commit -m "feat: add guru and siswa sidebar shells"
```

### Task 4: Migrate dashboard and siswa pages to the new role shells

**Files:**
- Modify: `src/app/admin/page.tsx`
- Modify: `src/app/guru/page.tsx`
- Modify: `src/app/siswa/page.tsx`
- Modify: `src/app/siswa/nilai/page.tsx`
- Verify: all four pages above

- [ ] **Step 1: Switch the admin dashboard page to `AdminShell`**

In `src/app/admin/page.tsx`, replace the `DashboardShell` import and wrapper with this exact pattern:

```tsx
import { AdminShell } from "@/components/admin-shell";
```

and:

```tsx
return (
  <AdminShell
    session={session}
    title={copy.title}
    description={copy.description}
    active="dashboard"
  >
    {/* keep the existing admin dashboard sections exactly as they are for now */}
  </AdminShell>
);
```

Do **not** change the existing stat-card or module content in this step.

- [ ] **Step 2: Switch the guru and siswa dashboard pages to their shells**

In `src/app/guru/page.tsx`, replace the `DashboardShell` import and wrapper with:

```tsx
import { GuruShell } from "@/components/guru-shell";
```

and:

```tsx
return (
  <GuruShell
    session={session}
    title={copy.title}
    description={copy.description}
    active="dashboard"
  >
    {/* keep the existing guru dashboard card content unchanged */}
  </GuruShell>
);
```

In `src/app/siswa/page.tsx`, add the shell import:

```tsx
import { SiswaShell } from "@/components/siswa-shell";
```

Then keep the current auth logic intact, but replace the wrapper with:

```tsx
return (
  <SiswaShell
    session={session}
    title={copy.title}
    description={copy.description}
    active="dashboard"
  >
    {/* keep the existing siswa dashboard card content unchanged */}
  </SiswaShell>
);
```

- [ ] **Step 3: Switch the siswa nilai page to `SiswaShell`**

In `src/app/siswa/nilai/page.tsx`, replace the `DashboardShell` import and wrapper with:

```tsx
import { SiswaShell } from "@/components/siswa-shell";
```

and:

```tsx
return (
  <SiswaShell
    session={session}
    title="Portal Nilai Pribadi"
    description="Lihat rincian nilai, nilai akhir, dan status kelulusan Anda secara mandiri."
    active="nilai"
  >
    {/* keep the existing portal cards, download button, and table content unchanged */}
  </SiswaShell>
);
```

- [ ] **Step 4: Run lint for the migrated role pages**

Run:

```bash
npm run lint -- src/app/admin/page.tsx src/app/guru/page.tsx src/app/siswa/page.tsx src/app/siswa/nilai/page.tsx
```

Expected: `eslint` exits successfully with no errors.

- [ ] **Step 5: Manually verify the role dashboards before adding the chart**

Run:

```bash
npm run dev
```

Then check:
- `/admin` shows the admin sidebar on desktop and a menu trigger on mobile width
- `/guru` shows the guru sidebar on desktop and a menu trigger on mobile width
- `/siswa` shows the minimal siswa sidebar on desktop and a menu trigger on mobile width
- `/siswa/nilai` still shows the PDF download button and existing table content

Expected: all four pages render with sidebars and existing content remains intact.

- [ ] **Step 6: Commit the role-page migration**

Run:

```bash
git add src/app/admin/page.tsx src/app/guru/page.tsx src/app/siswa/page.tsx src/app/siswa/nilai/page.tsx
git commit -m "refactor: apply role sidebars to dashboard pages"
```

### Task 5: Add the admin Recharts summary card

**Files:**
- Create: `src/components/admin-status-chart.tsx`
- Modify: `src/app/admin/page.tsx`
- Verify: `src/components/admin-status-chart.tsx`, `src/app/admin/page.tsx`

- [ ] **Step 1: Create the isolated Recharts component**

Create `src/components/admin-status-chart.tsx` with this exact content:

```tsx
"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const COLORS = {
  lulus: "#10b981",
  tidakLulus: "#f97316",
} as const;

export function AdminStatusChart({
  passed,
  failed,
}: {
  passed: number;
  failed: number;
}) {
  const data = [
    { name: "Lulus", total: passed, fill: COLORS.lulus },
    { name: "Tidak Lulus", total: failed, fill: COLORS.tidakLulus },
  ];

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="name" tickLine={false} axisLine={false} stroke="#64748b" />
          <YAxis allowDecimals={false} tickLine={false} axisLine={false} stroke="#64748b" />
          <Tooltip
            cursor={{ fill: "rgba(148, 163, 184, 0.12)" }}
            contentStyle={{ borderRadius: 12, borderColor: "#cbd5e1" }}
            labelStyle={{ color: "#0f172a", fontWeight: 600 }}
          />
          <Bar dataKey="total" radius={[10, 10, 0, 0]}>
            {data.map((entry) => (
              <Cell key={entry.name} fill={entry.fill} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
```

- [ ] **Step 2: Render the chart on the admin dashboard**

In `src/app/admin/page.tsx`, add this import:

```tsx
import { AdminStatusChart } from "@/components/admin-status-chart";
```

Then insert this new section **between** the stat cards section and the existing “Modul Master Data” section:

```tsx
<section className="mt-8" aria-labelledby="admin-kelulusan-chart">
  <Card className="border-slate-200 bg-white shadow-sm">
    <CardHeader className="space-y-2">
      <CardTitle id="admin-kelulusan-chart" className="text-lg font-semibold text-slate-950">
        Ringkasan Kelulusan Siswa
      </CardTitle>
      <CardDescription>
        Grafik ini memakai data yang sama dengan kartu statistik di atas dan membantu admin membaca kondisi kelulusan secara cepat.
      </CardDescription>
    </CardHeader>
    <CardContent className="space-y-3">
      <AdminStatusChart
        passed={stats.siswaLulus}
        failed={stats.siswaTidakLulus}
      />
      <p className="text-sm leading-6 text-slate-500">
        Jika seluruh nilai masih kosong, grafik tetap tampil dengan nilai 0 tanpa memengaruhi dashboard admin.
      </p>
    </CardContent>
  </Card>
</section>
```

Do **not** remove the existing statistic cards.

- [ ] **Step 3: Run the full lint check**

Run:

```bash
npm run lint
```

Expected: `eslint` exits successfully with no errors.

- [ ] **Step 4: Run the final manual verification matrix**

Run:

```bash
npm run dev
```

Then manually verify this exact checklist:
- Admin desktop: `/admin`, `/admin/akun`, `/admin/siswa`, `/admin/guru`, `/admin/nilai`
- Guru desktop: `/guru`, `/guru/nilai`, `/guru/nilai/baru`, `/guru/nilai/rekap`, `/guru/nilai/[id]/edit`
- Siswa desktop: `/siswa`, `/siswa/nilai`
- Mobile width: one page per role confirms drawer opens and the same nav items appear
- Admin dashboard chart: chart labels and values match `Siswa Lulus` and `Siswa Tidak Lulus` cards
- Existing flow check: siswa PDF button still works from `/siswa/nilai`

Expected: all routes keep working, sidebars replace the old horizontal navs, and the chart is additive only.

- [ ] **Step 5: Commit the chart enhancement**

Run:

```bash
git add src/components/admin-status-chart.tsx src/app/admin/page.tsx
git commit -m "feat: add admin kelulusan summary chart"
```

## Self-Review Checklist

Before implementation starts, confirm this plan still satisfies the approved design:
- Admin, guru, and siswa all receive sidebars through separate role-specific nav components.
- Mobile behavior is handled by a drawer, not a persistent tiny sidebar.
- Only Dashboard Admin receives a chart, and it uses existing `getAdminStats()` data.
- No route or business-logic changes are introduced.
- Every code-changing step above names exact files, concrete code, concrete commands, and expected outcomes.

import Link from "next/link";
import type { ReactNode } from "react";
import { DashboardShell } from "@/components/dashboard-shell";
import { ROLE_LABELS, type SessionPayload } from "@/lib/auth";

const ADMIN_NAV = [
  { href: "/admin/akun", label: "Akun" },
  { href: "/admin/siswa", label: "Siswa" },
  { href: "/admin/guru", label: "Guru" },
  { href: "/admin/nilai", label: "Nilai" },
];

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
  active?: "akun" | "siswa" | "guru" | "nilai";
  children: ReactNode;
}) {
  return (
    <DashboardShell
      roleLabel={ROLE_LABELS.admin}
      title={title}
      description={description}
      username={session.username}
    >
      <nav aria-label="Navigasi master data" className="mb-6 flex flex-wrap gap-2">
        {ADMIN_NAV.map((item) => {
          const isActive = active ? item.href.endsWith(active) : false;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={
                "inline-flex h-11 items-center rounded-md border px-4 text-sm font-semibold transition-colors sm:h-9 " +
                (isActive
                  ? "border-[#7298C7] bg-[#7298C7] text-white"
                  : "border-slate-200 bg-white text-slate-700 hover:border-[#7298C7] hover:text-[#7298C7]")
              }
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
      {children}
    </DashboardShell>
  );
}

import Link from "next/link";
import type { ReactNode } from "react";
import { DashboardShell } from "@/components/dashboard-shell";
import { ROLE_LABELS, type SessionPayload } from "@/lib/auth";

const GURU_NAV = [
  { href: "/guru/nilai", label: "Daftar Nilai", active: "daftar" },
  { href: "/guru/nilai/baru", label: "Input Nilai", active: "input" },
  { href: "/guru/nilai/rekap", label: "Rekap Nilai", active: "rekap" },
] as const;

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
  active?: "daftar" | "input" | "rekap";
  children: ReactNode;
}) {
  return (
    <DashboardShell
      roleLabel={ROLE_LABELS.guru}
      title={title}
      description={description}
      username={session.username}
    >
      <nav aria-label="Navigasi pengolahan nilai" className="mb-6 flex flex-wrap gap-2">
        {GURU_NAV.map((item) => {
          const isActive = active === item.active;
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

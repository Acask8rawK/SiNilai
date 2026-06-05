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
    <nav aria-label="Navigasi guru" className="flex h-full flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
      <div className="px-3 pt-1">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Menu Guru</p>
      </div>
      <ul className="flex-1 space-y-1">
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

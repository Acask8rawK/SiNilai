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
    <nav aria-label="Navigasi siswa" className="flex h-full flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
      <div className="px-3 pt-1">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Menu Siswa</p>
      </div>
      <ul className="flex-1 space-y-1">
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

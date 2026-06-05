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
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            {mobileNavigation ? <div className="sm:hidden">{mobileNavigation}</div> : null}
            <span className="text-sm font-semibold uppercase tracking-[0.2em] text-[#7298C7]">
              SiNilai
            </span>
            <Badge variant="secondary" className="bg-slate-100 text-slate-700">
              {roleLabel}
            </Badge>
          </div>
        </div>
      </header>
      <div className="mx-auto flex w-full max-w-7xl gap-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {navigation ? (
          <aside className="hidden h-[calc(100vh-6rem)] w-64 shrink-0 self-start overflow-hidden border-r border-slate-200 bg-white lg:sticky lg:top-24 lg:flex lg:flex-col">
            <div className="h-full overflow-y-auto px-4 py-4">{navigation}</div>
            <div className="border-t border-slate-200 px-4 py-3">
              <p className="text-xs text-slate-500">Masuk sebagai</p>
              <p className="mt-0.5 truncate text-sm font-semibold text-slate-900">{username}</p>
              <form action="/api/auth/logout" method="post" className="mt-3">
                <Button
                  type="submit"
                  variant="outline"
                  size="default"
                  className="h-9 w-full justify-center gap-2 border-slate-300 bg-white text-slate-900 hover:bg-slate-100"
                >
                  <LogOut aria-hidden className="size-4" />
                  <span>Keluar</span>
                </Button>
              </form>
            </div>
          </aside>
        ) : null}
        <main className="min-w-0 flex-1">
          <div className="mb-6 space-y-1">
            <h1 className="text-[28px] font-semibold leading-tight text-slate-950">{title}</h1>
            <p className="text-base leading-7 text-slate-600">{description}</p>
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}

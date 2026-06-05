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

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

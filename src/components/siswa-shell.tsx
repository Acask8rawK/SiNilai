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

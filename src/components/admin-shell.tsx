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

import { Users, GraduationCap, CheckCircle2, XCircle } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DashboardShell } from "@/components/dashboard-shell";
import {
  ROLE_LABELS,
  dashboardPathForRole,
  readSessionToken,
} from "@/lib/auth";
import { getAdminStats, getRoleDashboardCopy } from "@/lib/dashboard";
import { redirect } from "next/navigation";

type AdminStat = {
  key: keyof Awaited<ReturnType<typeof getAdminStats>>;
  label: string;
  value: number;
  icon: typeof Users;
  tone: "neutral" | "success" | "warning";
};

export default async function AdminDashboardPage() {
  const session = await readSessionToken();
  if (!session) {
    redirect("/?message=session-expired");
  }
  if (session.role !== "admin") {
    redirect(`${dashboardPathForRole(session.role)}?message=unauthorized`);
  }

  const copy = getRoleDashboardCopy("admin");
  const stats = await getAdminStats();

  const cards: AdminStat[] = [
    {
      key: "totalSiswa",
      label: "Total Siswa",
      value: stats.totalSiswa,
      icon: Users,
      tone: "neutral",
    },
    {
      key: "totalGuru",
      label: "Total Guru",
      value: stats.totalGuru,
      icon: GraduationCap,
      tone: "neutral",
    },
    {
      key: "siswaLulus",
      label: "Siswa Lulus",
      value: stats.siswaLulus,
      icon: CheckCircle2,
      tone: "success",
    },
    {
      key: "siswaTidakLulus",
      label: "Siswa Tidak Lulus",
      value: stats.siswaTidakLulus,
      icon: XCircle,
      tone: "warning",
    },
  ];

  return (
    <DashboardShell
      roleLabel={ROLE_LABELS.admin}
      title={copy.title}
      description={copy.description}
      username={session.username}
    >
      <section
        aria-labelledby="admin-stats-heading"
        className="space-y-3"
      >
        <h2 id="admin-stats-heading" className="sr-only">
          Statistik utama SiNilai
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {cards.map(({ key, label, value, icon: Icon, tone }) => (
            <Card key={key} className="border-slate-200 bg-white shadow-sm">
              <CardHeader className="space-y-2">
                <div className="flex items-center justify-between">
                  <CardDescription className="text-sm font-semibold text-slate-500">
                    {label}
                  </CardDescription>
                  <span
                    aria-hidden
                    className={
                      "flex h-9 w-9 items-center justify-center rounded-md " +
                      (tone === "success"
                        ? "bg-emerald-50 text-emerald-600"
                        : tone === "warning"
                          ? "bg-orange-50 text-orange-600"
                          : "bg-slate-100 text-slate-700")
                    }
                  >
                    <Icon className="size-5" />
                  </span>
                </div>
                <CardTitle className="text-2xl font-semibold text-slate-950">
                  {value}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-6 text-slate-500">
                  Ringkasan agregat dari data master terbaru.
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="mt-8 space-y-3" aria-labelledby="admin-master-data">
        <h2
          id="admin-master-data"
          className="text-xl font-semibold leading-tight text-slate-950"
        >
          Master Data
        </h2>
        <p className="text-base leading-7 text-slate-600">
          Akses pengelolaan master data akan tersedia setelah phase 2 siap.
        </p>
        <Card className="border-slate-200 bg-white shadow-sm">
          <CardHeader>
            <CardTitle className="text-base font-semibold text-slate-950">
              Master Data Admin
            </CardTitle>
            <CardDescription>
              Pintu masuk ke pengelolaan siswa, guru, dan kelas.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="inline-flex items-center rounded-full bg-[#F3D98F]/40 px-3 py-1 text-sm font-semibold text-slate-700">
              Akan tersedia pada phase berikutnya
            </p>
          </CardContent>
        </Card>
      </section>
    </DashboardShell>
  );
}

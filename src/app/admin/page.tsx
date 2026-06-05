import Link from "next/link";
import { Users, GraduationCap, CheckCircle2, XCircle, UserCog, ClipboardList } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AdminShell } from "@/components/admin-shell";
import { AdminStatusChart } from "@/components/admin-status-chart";
import { Button } from "@/components/ui/button";
import { requireAdmin } from "@/lib/auth";
import { getAdminStats, getRoleDashboardCopy } from "@/lib/dashboard";

type AdminStat = {
  key: keyof Awaited<ReturnType<typeof getAdminStats>>;
  label: string;
  value: number;
  icon: typeof Users;
  tone: "neutral" | "success" | "warning";
};

const masterDataModules = [
  {
    title: "Akun",
    description: "Kelola akun admin, guru, dan siswa untuk akses SiNilai.",
    href: "/admin/akun",
    cta: "Kelola Akun",
    icon: UserCog,
  },
  {
    title: "Siswa",
    description: "Tambah, ubah, cari, dan lihat detail data siswa.",
    href: "/admin/siswa",
    cta: "Kelola Siswa",
    icon: Users,
  },
  {
    title: "Guru",
    description: "Tambah, ubah, cari, dan hapus data guru beserta akun terkait.",
    href: "/admin/guru",
    cta: "Kelola Guru",
    icon: GraduationCap,
  },
];

const gradeModules = [
  {
    title: "Lihat Nilai Siswa",
    description: "Pantau seluruh nilai siswa, guru pengampu, nilai akhir, status kelulusan, dan status validasi.",
    href: "/admin/nilai",
    cta: "Lihat Nilai",
    icon: ClipboardList,
  },
];

export default async function AdminDashboardPage() {
  const session = await requireAdmin();
  const copy = getRoleDashboardCopy("admin");
  const stats = await getAdminStats();

  const cards: AdminStat[] = [
    { key: "totalSiswa", label: "Total Siswa", value: stats.totalSiswa, icon: Users, tone: "neutral" },
    { key: "totalGuru", label: "Total Guru", value: stats.totalGuru, icon: GraduationCap, tone: "neutral" },
    { key: "siswaLulus", label: "Siswa Lulus", value: stats.siswaLulus, icon: CheckCircle2, tone: "success" },
    { key: "siswaTidakLulus", label: "Siswa Tidak Lulus", value: stats.siswaTidakLulus, icon: XCircle, tone: "warning" },
  ];

  return (
    <AdminShell
      session={session}
      title={copy.title}
      description={copy.description}
      active="dashboard"
    >
      <section aria-labelledby="admin-stats-heading" className="space-y-3">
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
                <CardTitle className="text-2xl font-semibold text-slate-950">{value}</CardTitle>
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

      <section className="mt-8" aria-labelledby="admin-kelulusan-chart">
        <Card className="border-slate-200 bg-white shadow-sm">
          <CardHeader className="space-y-2">
            <CardTitle id="admin-kelulusan-chart" className="text-lg font-semibold text-slate-950">
              Ringkasan Kelulusan Siswa
            </CardTitle>
            <CardDescription>
              Grafik ini memakai data yang sama dengan kartu statistik di atas dan membantu admin membaca kondisi kelulusan secara cepat.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <AdminStatusChart
              passed={stats.siswaLulus}
              failed={stats.siswaTidakLulus}
            />
            <p className="text-sm leading-6 text-slate-500">
              Jika seluruh nilai masih kosong, grafik tetap tampil dengan nilai 0 tanpa memengaruhi dashboard admin.
            </p>
          </CardContent>
        </Card>
      </section>

      <section className="mt-8 space-y-3" aria-labelledby="admin-master-data">
        <div className="space-y-1">
          <h2 id="admin-master-data" className="text-xl font-semibold leading-tight text-slate-950">
            Modul Master Data
          </h2>
          <p className="text-base leading-7 text-slate-600">
            Pilih modul untuk merawat akun pengguna, data siswa, dan data guru.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {masterDataModules.map(({ title, description, href, cta, icon: Icon }) => (
            <Card key={href} className="border-slate-200 bg-white shadow-sm">
              <CardHeader className="space-y-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-md bg-[#7298C7]/10 text-[#7298C7]">
                  <Icon className="size-5" aria-hidden />
                </span>
                <div className="space-y-1">
                  <CardTitle className="text-xl font-semibold text-slate-950">{title}</CardTitle>
                  <CardDescription className="text-base leading-7">{description}</CardDescription>
                </div>
              </CardHeader>
              <CardContent>
                <Button asChild className="h-11 bg-[#7298C7] text-white hover:bg-[#6287b6] sm:h-9">
                  <Link href={href}>{cta}</Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="mt-8 space-y-3" aria-labelledby="admin-grade-module">
        <div className="space-y-1">
          <h2 id="admin-grade-module" className="text-xl font-semibold leading-tight text-slate-950">
            Modul Pengolahan Nilai
          </h2>
          <p className="text-base leading-7 text-slate-600">
            Lihat seluruh nilai siswa secara read-only untuk memantau hasil belajar.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {gradeModules.map(({ title, description, href, cta, icon: Icon }) => (
            <Card key={href} className="border-slate-200 bg-white shadow-sm">
              <CardHeader className="space-y-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-md bg-[#7298C7]/10 text-[#7298C7]">
                  <Icon className="size-5" aria-hidden />
                </span>
                <div className="space-y-1">
                  <CardTitle className="text-xl font-semibold text-slate-950">{title}</CardTitle>
                  <CardDescription className="text-base leading-7">{description}</CardDescription>
                </div>
              </CardHeader>
              <CardContent>
                <Button asChild className="h-11 bg-[#7298C7] text-white hover:bg-[#6287b6] sm:h-9">
                  <Link href={href}>{cta}</Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </AdminShell>
  );
}

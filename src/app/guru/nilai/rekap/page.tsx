import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DataTable } from "@/components/data-table";
import { GuruShell } from "@/components/guru-shell";
import { SearchForm } from "@/components/search-form";
import { requireGuru } from "@/lib/auth";
import { getGradeSummaryForTeacher, listGradesForTeacher, MAX_GRADE_ROWS, type GradeRow } from "@/lib/grades";
import { getTeacherProfileForUser } from "@/lib/teacher-profile";

export const dynamic = "force-dynamic";

type RekapNilaiPageProps = {
  searchParams?: Promise<{ q?: string | string[] }>;
};

function formatScore(score: number) {
  return score.toFixed(2);
}

function StatusBadge({ status }: { status: GradeRow["status"] }) {
  return (
    <Badge className={status === "Lulus" ? "bg-emerald-50 text-emerald-700" : "bg-orange-50 text-orange-700"}>
      {status}
    </Badge>
  );
}

function ValidationBadge({ validatedAt }: { validatedAt: Date | null }) {
  return validatedAt ? (
    <Badge className="bg-[#F3D98F]/70 text-slate-800">Tervalidasi</Badge>
  ) : (
    <Badge variant="outline" className="border-slate-300 text-slate-600">Belum validasi</Badge>
  );
}

export default async function RekapNilaiPage({ searchParams }: RekapNilaiPageProps) {
  const session = await requireGuru();
  const teacher = await getTeacherProfileForUser(session.userId);
  const params = (await searchParams) ?? {};
  const queryRaw = Array.isArray(params.q) ? params.q[0] : params.q;
  const query = queryRaw?.trim() ?? "";

  let rows: GradeRow[] = [];
  let hitCap = false;
  let loadError: string | null = null;
  let summary = { total: 0, validated: 0, passed: 0, failed: 0 };

  if (!teacher) {
    loadError = "Profil guru belum terhubung dengan akun ini.";
  } else {
    try {
      const [fetched, counts] = await Promise.all([
        listGradesForTeacher(teacher.id, query),
        getGradeSummaryForTeacher(teacher.id, query),
      ]);
      hitCap = fetched.length > MAX_GRADE_ROWS;
      rows = hitCap ? fetched.slice(0, MAX_GRADE_ROWS) : fetched;
      summary = counts;
    } catch {
      loadError = "Gagal memuat rekap nilai. Coba lagi.";
    }
  }

  const cards = [
    { label: "Total Nilai", value: summary.total },
    { label: "Tervalidasi", value: summary.validated },
    { label: "Lulus", value: summary.passed },
    { label: "Tidak Lulus", value: summary.failed },
  ];

  return (
    <GuruShell
      session={session}
      title="Rekap Nilai"
      description="Lihat ringkasan dan rekap nilai siswa yang Anda ampu."
      active="rekap"
    >
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <Card key={card.label} className="border-slate-200 bg-white shadow-sm">
            <CardHeader className="space-y-1">
              <CardDescription className="text-sm font-semibold text-slate-500">{card.label}</CardDescription>
              <CardTitle className="text-2xl font-semibold text-slate-950">{card.value}</CardTitle>
            </CardHeader>
          </Card>
        ))}
      </div>

      <Card className="mb-6 border-slate-200 bg-white shadow-sm">
        <CardHeader className="space-y-2">
          <CardTitle className="text-lg font-semibold text-slate-950">Pencarian Rekap</CardTitle>
          <CardDescription>Ketik nama atau NIS siswa untuk memfilter rekap nilai.</CardDescription>
        </CardHeader>
        <CardContent>
          <SearchForm action="/guru/nilai/rekap" defaultValue={query} placeholder="Cari nama atau NIS" />
        </CardContent>
      </Card>

      {loadError ? (
        <div role="alert" className="mb-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {loadError}
        </div>
      ) : null}

      {hitCap ? (
        <div role="status" className="mb-4 rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-700">
          Hasil dibatasi 200 baris - perbaiki pencarian.
        </div>
      ) : null}

      <Card className="border-slate-200 bg-white shadow-sm">
        <CardHeader className="space-y-1">
          <CardTitle className="text-lg font-semibold text-slate-950">Tabel Rekap Nilai</CardTitle>
          <CardDescription>Total {rows.length} nilai ditampilkan. Maksimum 200 baris per halaman.</CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <DataTable
            columns={[
              { key: "nis", header: "NIS", render: (row) => <span className="font-medium text-slate-900">{row.nis}</span> },
              { key: "nama", header: "Nama", render: (row) => <span className="text-slate-900">{row.studentName}</span> },
              { key: "kelas", header: "Kelas", render: (row) => row.className },
              { key: "tugas", header: "Tugas", render: (row) => formatScore(row.taskScore) },
              { key: "uts", header: "UTS", render: (row) => formatScore(row.utsScore) },
              { key: "uas", header: "UAS", render: (row) => formatScore(row.uasScore) },
              { key: "akhir", header: "Nilai Akhir", render: (row) => formatScore(row.finalScore) },
              { key: "status", header: "Status", render: (row) => <StatusBadge status={row.status} /> },
              { key: "validasi", header: "Status Validasi", render: (row) => <ValidationBadge validatedAt={row.validatedAt} /> },
              { key: "aksi", header: "Aksi", render: (row) => <Button asChild size="sm" variant="outline" className="h-8 border-slate-300 bg-white text-slate-700"><Link href={`/guru/nilai/${row.id}/edit`}>Lihat</Link></Button> },
            ]}
            rows={rows}
            emptyState={query ? "Belum ada rekap yang cocok dengan pencarian Anda." : "Belum ada data nilai untuk direkap."}
          />
        </CardContent>
      </Card>
    </GuruShell>
  );
}

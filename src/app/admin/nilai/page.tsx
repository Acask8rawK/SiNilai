import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AdminShell } from "@/components/admin-shell";
import { DataTable } from "@/components/data-table";
import { SearchForm } from "@/components/search-form";
import { requireAdmin } from "@/lib/auth";
import { listAllGrades, MAX_GRADE_ROWS, type GradeRow } from "@/lib/grades";

export const dynamic = "force-dynamic";

type AdminNilaiPageProps = {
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

export default async function AdminNilaiPage({ searchParams }: AdminNilaiPageProps) {
  const session = await requireAdmin();
  const params = (await searchParams) ?? {};
  const queryRaw = Array.isArray(params.q) ? params.q[0] : params.q;
  const query = queryRaw?.trim() ?? "";

  let rows: GradeRow[] = [];
  let loadError: string | null = null;
  let hitCap = false;

  try {
    const fetched = await listAllGrades(query);
    hitCap = fetched.length > MAX_GRADE_ROWS;
    rows = hitCap ? fetched.slice(0, MAX_GRADE_ROWS) : fetched;
  } catch {
    loadError = "Gagal memuat daftar nilai siswa. Coba lagi.";
  }

  return (
    <AdminShell
      session={session}
      title="Daftar Nilai Siswa"
      description="Pantau seluruh nilai siswa secara read-only tanpa aksi ubah atau validasi."
      active="nilai"
    >
      <Card className="mb-6 border-slate-200 bg-white shadow-sm">
        <CardHeader className="space-y-2">
          <CardTitle className="text-lg font-semibold text-slate-950">Pencarian Nilai</CardTitle>
          <CardDescription>Ketik nama siswa, NIS, atau nama guru untuk memfilter daftar nilai.</CardDescription>
        </CardHeader>
        <CardContent>
          <SearchForm action="/admin/nilai" defaultValue={query} placeholder="Cari siswa, NIS, atau guru" />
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
          <CardTitle className="text-lg font-semibold text-slate-950">Nilai Siswa</CardTitle>
          <CardDescription>Total {rows.length} nilai ditampilkan. Maksimum 200 baris per halaman.</CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <DataTable
            columns={[
              { key: "nis", header: "NIS", render: (row) => <span className="font-medium text-slate-900">{row.nis}</span> },
              { key: "nama", header: "Nama", render: (row) => <span className="text-slate-900">{row.studentName}</span> },
              { key: "kelas", header: "Kelas", render: (row) => row.className },
              { key: "guru", header: "Guru Pengampu", render: (row) => row.teacherName || "-" },
              { key: "mapel", header: "Mata Pelajaran", render: (row) => row.subject || "-" },
              { key: "tugas", header: "Tugas", render: (row) => formatScore(row.taskScore) },
              { key: "uts", header: "UTS", render: (row) => formatScore(row.utsScore) },
              { key: "uas", header: "UAS", render: (row) => formatScore(row.uasScore) },
              { key: "akhir", header: "Nilai Akhir", render: (row) => formatScore(row.finalScore) },
              { key: "status", header: "Status", render: (row) => <StatusBadge status={row.status} /> },
              { key: "validasi", header: "Validasi", render: (row) => <ValidationBadge validatedAt={row.validatedAt} /> },
            ]}
            rows={rows}
            emptyState={query ? "Belum ada nilai yang cocok dengan pencarian Anda." : "Belum ada data nilai siswa."}
          />
        </CardContent>
      </Card>
    </AdminShell>
  );
}

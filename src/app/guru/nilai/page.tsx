import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DataTable } from "@/components/data-table";
import { GuruShell } from "@/components/guru-shell";
import { SearchForm } from "@/components/search-form";
import { requireGuru } from "@/lib/auth";
import { MAX_GRADE_ROWS, listGradesForTeacher, type GradeRow } from "@/lib/grades";
import { resolveGradeMessage } from "@/lib/resolve-message";
import { getTeacherProfileForUser } from "@/lib/teacher-profile";

export const dynamic = "force-dynamic";

type GuruNilaiPageProps = {
  searchParams?: Promise<{
    q?: string | string[];
    message?: string | string[];
  }>;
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

export default async function GuruNilaiPage({ searchParams }: GuruNilaiPageProps) {
  const session = await requireGuru();
  const teacher = await getTeacherProfileForUser(session.userId);
  const params = (await searchParams) ?? {};
  const queryRaw = Array.isArray(params.q) ? params.q[0] : params.q;
  const query = queryRaw?.trim() ?? "";
  const messageCode = Array.isArray(params.message) ? params.message[0] : params.message;
  const message = resolveGradeMessage(messageCode);

  let rows: GradeRow[] = [];
  let loadError: string | null = null;
  let hitCap = false;

  if (!teacher) {
    loadError = "Profil guru belum terhubung dengan akun ini.";
  } else {
    try {
      const fetched = await listGradesForTeacher(teacher.id, query);
      hitCap = fetched.length > MAX_GRADE_ROWS;
      rows = hitCap ? fetched.slice(0, MAX_GRADE_ROWS) : fetched;
    } catch {
      loadError = "Gagal memuat daftar nilai. Coba lagi.";
    }
  }

  return (
    <GuruShell
      session={session}
      title="Pengolahan Nilai"
      description="Kelola input, perubahan, validasi, dan buka kembali nilai siswa."
      active="daftar"
    >
      <Card className="mb-6 border-slate-200 bg-white shadow-sm">
        <CardHeader className="space-y-2">
          <CardTitle className="text-lg font-semibold text-slate-950">Pencarian Nilai</CardTitle>
          <CardDescription>Ketik nama atau NIS siswa untuk memfilter daftar nilai.</CardDescription>
        </CardHeader>
        <CardContent>
          <SearchForm action="/guru/nilai" defaultValue={query} placeholder="Cari nama atau NIS" />
        </CardContent>
      </Card>

      {message ? (
        <div
          role="status"
          aria-live="polite"
          className={
            "mb-4 rounded-md border px-4 py-3 text-sm font-medium " +
            (["created", "updated", "validated", "reopened"].includes(messageCode ?? "")
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border-red-200 bg-red-50 text-red-700")
          }
        >
          {message}
        </div>
      ) : null}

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
        <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <CardTitle className="text-lg font-semibold text-slate-950">Daftar Nilai</CardTitle>
            <CardDescription>Total {rows.length} nilai ditampilkan. Maksimum 200 baris per halaman.</CardDescription>
          </div>
          <Button asChild className="h-11 bg-[#7298C7] text-white hover:bg-[#6287b6] sm:h-9">
            <Link href="/guru/nilai/baru">Input Nilai</Link>
          </Button>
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
              { key: "validasi", header: "Validasi", render: (row) => <ValidationBadge validatedAt={row.validatedAt} /> },
              {
                key: "aksi",
                header: "Aksi",
                render: (row) => (
                  <div className="flex flex-wrap gap-2">
                    {row.validatedAt ? (
                      <form action={`/api/guru/nilai/${row.id}`} method="post">
                        <input type="hidden" name="action" value="reopen" />
                        <Button size="sm" variant="outline" className="h-8 border-slate-300 bg-white text-slate-700" type="submit">
                          Buka Kembali
                        </Button>
                      </form>
                    ) : (
                      <>
                        <Button asChild size="sm" variant="outline" className="h-8 border-slate-300 bg-white text-slate-700">
                          <Link href={`/guru/nilai/${row.id}/edit`}>Ubah</Link>
                        </Button>
                        <form action={`/api/guru/nilai/${row.id}`} method="post">
                          <input type="hidden" name="action" value="validate" />
                          <Button size="sm" className="h-8 bg-[#7298C7] text-white hover:bg-[#6287b6]" type="submit">
                            Validasi Nilai
                          </Button>
                        </form>
                      </>
                    )}
                  </div>
                ),
              },
            ]}
            rows={rows}
            emptyState={query ? "Belum ada nilai yang cocok dengan pencarian Anda." : "Belum ada data nilai."}
          />
        </CardContent>
      </Card>
    </GuruShell>
  );
}

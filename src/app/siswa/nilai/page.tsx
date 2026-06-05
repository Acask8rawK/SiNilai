import Link from "next/link";
import { ArrowLeft, BookOpenCheck, Download, GraduationCap, Layers3, TriangleAlert } from "lucide-react";
import { DashboardShell } from "@/components/dashboard-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ROLE_LABELS, requireSiswa } from "@/lib/auth";
import { MAX_REPORT_ROWS, getStudentReportByUserId, type StudentReportRow } from "@/lib/student-report";

export const dynamic = "force-dynamic";

function formatScore(score: number) {
  return score.toFixed(2);
}

function StatusBadge({ status }: { status: StudentReportRow["status"] }) {
  return status === "Lulus" ? (
    <Badge className="bg-emerald-50 text-emerald-700">Lulus</Badge>
  ) : (
    <Badge className="bg-orange-50 text-orange-700">Tidak Lulus</Badge>
  );
}

function ValidationBadge({ validatedAt }: { validatedAt: Date | null }) {
  return validatedAt ? (
    <Badge className="bg-[#F3D98F]/70 text-slate-800">Tervalidasi</Badge>
  ) : (
    <Badge variant="outline" className="border-slate-300 text-slate-600">
      Belum validasi
    </Badge>
  );
}

export default async function SiswaNilaiPage() {
  const session = await requireSiswa();
  const report = await getStudentReportByUserId(session.userId);
  const student = report.student;
  const rows = report.rows;

  const summary = {
    totalMapel: rows.length,
    rataRataAkhir:
      rows.length > 0
        ? rows.reduce((sum, row) => sum + row.finalScore, 0) / rows.length
        : 0,
    lulus: rows.filter((row) => row.status === "Lulus").length,
    tervalidasi: rows.filter((row) => row.validatedAt !== null).length,
  };

  return (
    <DashboardShell
      roleLabel={ROLE_LABELS.siswa}
      title="Portal Nilai Pribadi"
      description="Lihat rincian nilai, nilai akhir, dan status kelulusan Anda secara mandiri."
      username={session.username}
    >
      <div className="space-y-6">
        <Card className="border-slate-200 bg-white shadow-sm">
          <CardHeader className="space-y-4">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="space-y-3">
                <span
                  aria-hidden
                  className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#7298C7]/15 text-[#7298C7]"
                >
                  <BookOpenCheck className="size-6" />
                </span>
                <div className="space-y-2">
                  <CardTitle className="text-2xl font-semibold text-slate-950">
                    {student ? student.studentName : session.username}
                  </CardTitle>
                  <CardDescription className="max-w-2xl text-base leading-7 text-slate-600">
                    Portal ini hanya menampilkan data nilai milik akun Anda yang terhubung ke sesi saat ini.
                  </CardDescription>
                </div>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <Button
                  asChild
                  className="bg-[#7298C7] text-white hover:bg-[#5d82b3]"
                >
                  <Link href="/api/siswa/laporan" prefetch={false} download>
                    <Download className="size-4" />
                    Unduh Laporan PDF
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
                >
                  <Link href="/siswa">
                    <ArrowLeft className="size-4" />
                    Kembali ke Dashboard
                  </Link>
                </Button>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">NIS</p>
                <p className="mt-2 text-base font-semibold text-slate-950">{student?.nis ?? "Belum terhubung"}</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Kelas</p>
                <p className="mt-2 text-base font-semibold text-slate-950">{student?.className ?? "Belum terhubung"}</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Status Data</p>
                <div className="mt-2">
                  {student ? (
                    <Badge className="bg-[#7298C7] text-white">Akun siswa aktif</Badge>
                  ) : (
                    <Badge variant="outline" className="border-amber-300 bg-[#F3D98F]/30 text-slate-700">
                      Profil siswa belum ditemukan
                    </Badge>
                  )}
                </div>
              </div>
            </div>
          </CardHeader>
        </Card>

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Ringkasan nilai pribadi">
          <Card className="border-slate-200 bg-white shadow-sm">
            <CardHeader className="space-y-1">
              <CardDescription className="text-sm font-semibold text-slate-500">Jumlah Mata Pelajaran</CardDescription>
              <CardTitle className="text-2xl font-semibold text-slate-950">{summary.totalMapel}</CardTitle>
            </CardHeader>
          </Card>
          <Card className="border-slate-200 bg-white shadow-sm">
            <CardHeader className="space-y-1">
              <CardDescription className="text-sm font-semibold text-slate-500">Rata-rata Nilai Akhir</CardDescription>
              <CardTitle className="text-2xl font-semibold text-slate-950">
                {rows.length > 0 ? formatScore(summary.rataRataAkhir) : "0.00"}
              </CardTitle>
            </CardHeader>
          </Card>
          <Card className="border-slate-200 bg-white shadow-sm">
            <CardHeader className="space-y-1">
              <CardDescription className="text-sm font-semibold text-slate-500">Status Lulus</CardDescription>
              <CardTitle className="text-2xl font-semibold text-slate-950">{summary.lulus}</CardTitle>
            </CardHeader>
          </Card>
          <Card className="border-slate-200 bg-white shadow-sm">
            <CardHeader className="space-y-1">
              <CardDescription className="text-sm font-semibold text-slate-500">Nilai Tervalidasi</CardDescription>
              <CardTitle className="text-2xl font-semibold text-slate-950">{summary.tervalidasi}</CardTitle>
            </CardHeader>
          </Card>
        </section>

        {report.hitCap ? (
          <div
            role="status"
            className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800"
          >
            <TriangleAlert className="mt-0.5 size-4 shrink-0" />
            <p>
              Data nilai dibatasi sampai {MAX_REPORT_ROWS} baris untuk menjaga performa tampilan. Hubungi admin jika Anda
              memerlukan rekap yang lebih lengkap.
            </p>
          </div>
        ) : null}

        <Card className="border-slate-200 bg-white shadow-sm">
          <CardHeader className="space-y-2">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle className="text-lg font-semibold text-slate-950">Rincian Nilai Pribadi</CardTitle>
                <CardDescription>
                  Tugas, UTS, UAS, nilai akhir, dan status kelulusan Anda ditampilkan secara read-only.
                </CardDescription>
              </div>
              <div className="flex flex-wrap gap-2">
                <Badge variant="outline" className="border-slate-300 bg-white text-slate-600">
                  Maksimum {MAX_REPORT_ROWS} baris
                </Badge>
                <Badge className="bg-[#F3D98F]/60 text-slate-800">Aksen laporan siswa</Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {!student ? (
              <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-4 text-sm leading-6 text-amber-800">
                Akun Anda belum terhubung ke profil siswa pada sistem. Hubungi admin agar data siswa dapat dipetakan ke akun ini.
              </div>
            ) : rows.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-center">
                <div className="mx-auto flex max-w-md flex-col items-center gap-3">
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#7298C7]/12 text-[#7298C7]">
                    <Layers3 className="size-6" />
                  </span>
                  <h2 className="text-lg font-semibold text-slate-950">Belum ada nilai untuk ditampilkan</h2>
                  <p className="text-sm leading-6 text-slate-600">
                    Nilai tugas, UTS, UAS, nilai akhir, dan status kelulusan Anda akan muncul di halaman ini setelah guru
                    menyimpan data nilai.
                  </p>
                </div>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-sm font-semibold text-slate-700">Mata Pelajaran</TableHead>
                    <TableHead className="text-sm font-semibold text-slate-700">Guru Pengampu</TableHead>
                    <TableHead className="text-sm font-semibold text-slate-700">Tugas</TableHead>
                    <TableHead className="text-sm font-semibold text-slate-700">UTS</TableHead>
                    <TableHead className="text-sm font-semibold text-slate-700">UAS</TableHead>
                    <TableHead className="text-sm font-semibold text-slate-700">Nilai Akhir</TableHead>
                    <TableHead className="text-sm font-semibold text-slate-700">Status</TableHead>
                    <TableHead className="text-sm font-semibold text-slate-700">Validasi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map((row) => (
                    <TableRow key={row.id} className="odd:bg-slate-50/60">
                      <TableCell className="font-medium text-slate-900">{row.subject || "Mata pelajaran belum diatur"}</TableCell>
                      <TableCell className="text-slate-700">
                        <div className="flex flex-col">
                          <span>{row.teacherName || "Guru belum diatur"}</span>
                          {row.teacherCode ? (
                            <span className="text-xs text-slate-500">ID Guru: {row.teacherCode}</span>
                          ) : null}
                        </div>
                      </TableCell>
                      <TableCell className="text-slate-700">{formatScore(row.taskScore)}</TableCell>
                      <TableCell className="text-slate-700">{formatScore(row.utsScore)}</TableCell>
                      <TableCell className="text-slate-700">{formatScore(row.uasScore)}</TableCell>
                      <TableCell className="font-semibold text-slate-900">{formatScore(row.finalScore)}</TableCell>
                      <TableCell>
                        <StatusBadge status={row.status} />
                      </TableCell>
                      <TableCell>
                        <ValidationBadge validatedAt={row.validatedAt} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        <Card className="border-slate-200 bg-[#7298C7]/[0.08] shadow-sm">
          <CardContent className="flex flex-col gap-3 py-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#7298C7]">Informasi Akademik</p>
              <h2 className="text-lg font-semibold text-slate-950">Gunakan portal ini hanya untuk memantau hasil belajar pribadi.</h2>
              <p className="text-sm leading-6 text-slate-600">
                Jika ada perbedaan data, hubungi guru pengampu atau admin sekolah untuk verifikasi lebih lanjut.
              </p>
            </div>
            <span className="inline-flex items-center gap-2 rounded-full bg-[#F3D98F]/70 px-3 py-1 text-sm font-semibold text-slate-800">
              <GraduationCap className="size-4" />
              Portal siswa read-only
            </span>
          </CardContent>
        </Card>
      </div>
    </DashboardShell>
  );
}

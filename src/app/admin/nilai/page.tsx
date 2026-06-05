import Link from "next/link";
import { Download, FileSpreadsheet, FileText, Filter, TriangleAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { AdminShell } from "@/components/admin-shell";
import { DataTable, type DataTableColumn } from "@/components/data-table";
import { requireAdmin } from "@/lib/auth";
import {
  listReportClassOptions,
  MAX_REPORT_ROWS,
  parseReportFilters,
  reportFiltersToQueryString,
  REPORT_STATUS_VALUES,
  runReportQuery,
  type ReportDbRow,
  type ReportFilters,
  type ReportStatus,
} from "@/lib/report-filters";

export const dynamic = "force-dynamic";

type AdminNilaiPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

function formatScore(score: number) {
  return score.toFixed(2);
}

function StatusBadge({ status }: { status: ReportStatus }) {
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
    <Badge variant="outline" className="border-slate-300 text-slate-600">Belum validasi</Badge>
  );
}

function buildHref(base: string, filters: ReportFilters) {
  return `${base}${reportFiltersToQueryString(filters)}`;
}

const PAGE_PATH = "/admin/nilai";

function FilterForm({ filters, classOptions }: { filters: ReportFilters; classOptions: { value: string; label: string }[] }) {
  return (
    <form action={PAGE_PATH} method="get" className="grid gap-4 md:grid-cols-[1.4fr_1fr_1fr_auto]">
      <div className="space-y-1.5">
        <label htmlFor="q" className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
          Cari siswa / NIS
        </label>
        <Input
          id="q"
          name="q"
          defaultValue={filters.q}
          key={`q-${filters.q}`}
          placeholder="Nama siswa atau NIS"
          className="h-11 bg-white text-base sm:h-10"
        />
      </div>
      <div className="space-y-1.5">
        <label htmlFor="kelas" className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
          Kelas
        </label>
        <select
          id="kelas"
          name="kelas"
          defaultValue={filters.kelas}
          key={`kelas-${filters.kelas}`}
          className="h-11 w-full rounded-md border border-slate-300 bg-white px-3 text-base text-slate-900 shadow-xs transition focus:border-[#7298C7] focus:outline-none focus:ring-2 focus:ring-[#7298C7]/30 sm:h-10 sm:text-sm"
        >
          <option value="">Semua kelas</option>
          {classOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-1.5">
        <label htmlFor="status" className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
          Status
        </label>
        <select
          id="status"
          name="status"
          defaultValue={filters.status ?? ""}
          key={`status-${filters.status ?? ""}`}
          className="h-11 w-full rounded-md border border-slate-300 bg-white px-3 text-base text-slate-900 shadow-xs transition focus:border-[#7298C7] focus:outline-none focus:ring-2 focus:ring-[#7298C7]/30 sm:h-10 sm:text-sm"
        >
          <option value="">Semua status</option>
          {REPORT_STATUS_VALUES.map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </select>
      </div>
      <div className="flex items-end gap-2">
        <Button type="submit" className="h-11 bg-[#7298C7] text-white hover:bg-[#6287b6] sm:h-10">
          <Filter className="size-4" />
          Terapkan
        </Button>
        <Button
          asChild
          type="button"
          variant="outline"
          className="h-11 border-slate-300 bg-white text-slate-700 hover:bg-slate-100 sm:h-10"
        >
          <Link href={PAGE_PATH}>Reset</Link>
        </Button>
      </div>
    </form>
  );
}

export default async function AdminNilaiPage({ searchParams }: AdminNilaiPageProps) {
  const session = await requireAdmin();
  const resolvedParams = (await searchParams) ?? {};
  const filters = parseReportFilters(resolvedParams);

  let rows: ReportDbRow[] = [];
  let classOptions: { value: string; label: string }[] = [];
  let loadError: string | null = null;
  let hitCap = false;

  try {
    const [report, classes] = await Promise.all([runReportQuery(filters), listReportClassOptions()]);
    rows = report.rows;
    hitCap = report.hitCap;
    classOptions = classes;
  } catch {
    loadError = "Gagal memuat daftar nilai siswa. Coba lagi.";
  }

  const columns: DataTableColumn<ReportDbRow>[] = [
    { key: "nis", header: "NIS", render: (row) => <span className="font-medium text-slate-900">{row.nis || "-"}</span> },
    { key: "nama", header: "Nama", render: (row) => <span className="text-slate-900">{row.studentName || "-"}</span> },
    { key: "kelas", header: "Kelas", render: (row) => row.className || "-" },
    { key: "guru", header: "Guru Pengampu", render: (row) => row.teacherName || "-" },
    { key: "mapel", header: "Mata Pelajaran", render: (row) => row.subject || "-" },
    { key: "tugas", header: "Tugas", render: (row) => formatScore(row.taskScore) },
    { key: "uts", header: "UTS", render: (row) => formatScore(row.utsScore) },
    { key: "uas", header: "UAS", render: (row) => formatScore(row.uasScore) },
    { key: "akhir", header: "Nilai Akhir", render: (row) => <span className="font-semibold text-slate-900">{formatScore(row.finalScore)}</span> },
    { key: "status", header: "Status", render: (row) => <StatusBadge status={row.status} /> },
    { key: "validasi", header: "Validasi", render: (row) => <ValidationBadge validatedAt={row.validatedAt} /> },
  ];

  const hasActiveFilter = Boolean(filters.q || filters.kelas || filters.status);
  const emptyState = hasActiveFilter
    ? "Belum ada nilai yang cocok dengan filter yang diterapkan."
    : "Belum ada data nilai siswa.";

  const pdfHref = buildHref("/api/admin/laporan/pdf", filters);
  const excelHref = buildHref("/api/admin/laporan/excel", filters);

  return (
    <AdminShell
      session={session}
      title="Laporan Nilai Siswa"
      description="Pantau, filter, dan ekspor seluruh nilai siswa secara read-only dalam Bahasa Indonesia."
      active="nilai"
    >
      <Card className="mb-6 border-slate-200 bg-white shadow-sm">
        <CardHeader className="space-y-2">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <CardTitle className="text-lg font-semibold text-slate-950">Filter Laporan</CardTitle>
              <CardDescription>
                Gunakan kombinasi nama siswa/NIS, kelas, dan status kelulusan untuk membatasi baris yang ditampilkan dan
                diekspor.
              </CardDescription>
            </div>
            <Badge variant="outline" className="border-slate-300 bg-white text-slate-600">
              Maksimum {MAX_REPORT_ROWS} baris per tampilan
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <FilterForm filters={filters} classOptions={classOptions} />
        </CardContent>
      </Card>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h2 className="text-base font-semibold text-slate-950">Hasil Laporan</h2>
          <p className="text-sm text-slate-600">
            Total {rows.length} nilai ditampilkan untuk filter aktif.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            asChild
            className="h-11 bg-[#7298C7] text-white hover:bg-[#6287b6] sm:h-10"
            title="Unduh laporan nilai dalam format PDF"
          >
            <Link href={pdfHref} prefetch={false} download>
              <FileText className="size-4" />
              Unduh PDF
            </Link>
          </Button>
          <Button
            asChild
            variant="outline"
            className="h-11 border-slate-300 bg-white text-slate-700 hover:bg-slate-100 sm:h-10"
            title="Unduh laporan nilai dalam format Excel"
          >
            <Link href={excelHref} prefetch={false} download>
              <FileSpreadsheet className="size-4" />
              Unduh Excel
            </Link>
          </Button>
          <Button
            asChild
            variant="ghost"
            className="h-11 text-slate-600 hover:bg-slate-100 sm:h-10"
            title="Buka dokumentasi unduhan laporan"
          >
            <Link href="#panduan-unduh">
              <Download className="size-4" />
              Panduan Unduh
            </Link>
          </Button>
        </div>
      </div>

      {loadError ? (
        <div
          role="alert"
          className="mb-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
        >
          {loadError}
        </div>
      ) : null}

      {hitCap ? (
        <div
          role="status"
          className="mb-4 flex items-start gap-3 rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800"
        >
          <TriangleAlert className="mt-0.5 size-4 shrink-0" />
          <p>
            Hasil dibatasi {MAX_REPORT_ROWS} baris. Perbaiki filter untuk melihat data lain.
          </p>
        </div>
      ) : null}

      <Card className="border-slate-200 bg-white shadow-sm">
        <CardHeader className="space-y-2">
          <CardTitle className="text-lg font-semibold text-slate-950">Nilai Siswa (Read-only)</CardTitle>
          <CardDescription>
            Tabel ini bersifat informatif. Tidak ada aksi ubah, validasi, atau hapus pada halaman ini.
          </CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <DataTable columns={columns} rows={rows} emptyState={emptyState} />
        </CardContent>
      </Card>

      <Card id="panduan-unduh" className="mt-6 border-slate-200 bg-[#7298C7]/[0.08] shadow-sm">
        <CardContent className="flex flex-col gap-3 py-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#7298C7]">Panduan Unduh</p>
            <h2 className="text-lg font-semibold text-slate-950">Ekspor hanya mengikuti filter aktif.</h2>
            <p className="text-sm leading-6 text-slate-600">
              Tombol Unduh PDF dan Unduh Excel akan selalu menghasilkan dokumen dengan baris yang sama persis dengan tabel
              di atas, lengkap dengan ringkasan jumlah siswa, nilai akhir, dan status kelulusan.
            </p>
          </div>
          <span className="inline-flex items-center gap-2 rounded-full bg-[#F3D98F]/70 px-3 py-1 text-sm font-semibold text-slate-800">
            <Download className="size-4" />
            Ekspor Bahasa Indonesia
          </span>
        </CardContent>
      </Card>
    </AdminShell>
  );
}

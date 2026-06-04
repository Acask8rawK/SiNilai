import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AdminShell } from "@/components/admin-shell";
import { DataTable } from "@/components/data-table";
import { SearchForm } from "@/components/search-form";
import { DeleteButton } from "@/components/delete-button";
import { requireAdmin } from "@/lib/auth";
import { resolveAdminMessage } from "@/lib/resolve-message";
import { db } from "@/lib/db";

type SiswaRow = {
  id: number;
  nis: string;
  name: string;
  class_name: string;
  username: string;
};

type SiswaView = {
  id: number;
  nis: string;
  nama: string;
  kelas: string;
  username: string;
};

const MAX_ROWS = 200;

type SiswaPageProps = {
  searchParams?: Promise<{
    q?: string | string[];
    message?: string | string[];
  }>;
};

export default async function SiswaPage({ searchParams }: SiswaPageProps) {
  const session = await requireAdmin();
  const params = (await searchParams) ?? {};
  const queryRaw = Array.isArray(params.q) ? params.q[0] : params.q;
  const query = queryRaw?.trim() ?? "";
  const messageCode = Array.isArray(params.message) ? params.message[0] : params.message;
  const message = resolveAdminMessage(messageCode, "siswa");

  let rows: SiswaView[] = [];
  let loadError: string | null = null;
  let hitCap = false;

  try {
    const result = await db.query<SiswaRow>(
      `SELECT s.id, s.nis, s.name, s.class_name, u.username
         FROM students s
         JOIN users u ON u.id = s.user_id
         WHERE ($1::text IS NULL OR s.name ILIKE '%' || $1 || '%' OR s.nis ILIKE '%' || $1 || '%')
         ORDER BY s.name ASC
         LIMIT ${MAX_ROWS + 1}`,
      [query ? query : null],
    );
    const fetched = result.rows.map((row) => ({
      id: Number(row.id),
      nis: row.nis ?? "",
      nama: row.name ?? "",
      kelas: row.class_name ?? "",
      username: row.username ?? "",
    }));
    if (fetched.length > MAX_ROWS) {
      hitCap = true;
      rows = fetched.slice(0, MAX_ROWS);
    } else {
      rows = fetched;
    }
  } catch {
    loadError = "Gagal memuat daftar siswa. Coba lagi.";
  }

  return (
    <AdminShell
      session={session}
      title="Manajemen Siswa"
      description="Kelola data siswa dan akun login yang terkait untuk SiNilai."
      active="siswa"
    >
      <Card className="mb-6 border-slate-200 bg-white shadow-sm">
        <CardHeader className="space-y-2">
          <CardTitle className="text-lg font-semibold text-slate-950">Pencarian Siswa</CardTitle>
          <CardDescription>
            Ketik nama atau NIS untuk memfilter daftar siswa di bawah ini.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <SearchForm
            action="/admin/siswa"
            defaultValue={query}
            placeholder="Cari nama atau NIS"
          />
        </CardContent>
      </Card>

      {message ? (
        <div
          role="status"
          aria-live="polite"
          className={
            "mb-4 rounded-md border px-4 py-3 text-sm font-medium " +
            (messageCode === "deleted" || messageCode === "created" || messageCode === "updated"
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border-red-200 bg-red-50 text-red-700")
          }
        >
          {message}
        </div>
      ) : null}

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
          className="mb-4 rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-700"
        >
          Hasil dibatasi 200 baris - perbaiki pencarian
        </div>
      ) : null}

      <Card className="border-slate-200 bg-white shadow-sm">
        <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <CardTitle className="text-lg font-semibold text-slate-950">Daftar Siswa</CardTitle>
            <CardDescription>
              Total {rows.length} siswa ditampilkan. Maksimum 200 baris per halaman.
            </CardDescription>
          </div>
          <Button
            asChild
            className="h-11 bg-[#7298C7] text-white hover:bg-[#6287b6] sm:h-9"
          >
            <Link href="/admin/siswa/baru">Tambah Siswa</Link>
          </Button>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={[
              {
                key: "nis",
                header: "NIS",
                render: (row) => <span className="font-medium text-slate-900">{row.nis}</span>,
              },
              {
                key: "nama",
                header: "Nama",
                render: (row) => <span className="text-slate-900">{row.nama}</span>,
              },
              {
                key: "kelas",
                header: "Kelas",
                render: (row) => row.kelas,
              },
              {
                key: "username",
                header: "Username",
                render: (row) => <span className="text-slate-600">{row.username}</span>,
              },
              {
                key: "aksi",
                header: "Aksi",
                render: (row) => (
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      asChild
                      size="sm"
                      variant="outline"
                      className="h-8 border-slate-300 bg-white text-slate-700"
                    >
                      <Link href={`/admin/siswa/${row.id}`}>Detail</Link>
                    </Button>
                    <Button
                      asChild
                      size="sm"
                      variant="outline"
                      className="h-8 border-slate-300 bg-white text-slate-700"
                    >
                      <Link href={`/admin/siswa/${row.id}/edit`}>Ubah</Link>
                    </Button>
                    <DeleteButton
                      action={`/api/admin/siswa/${row.id}`}
                      label={row.nama}
                    />
                  </div>
                ),
              },
            ]}
            rows={rows}
            emptyState={
              query
                ? "Belum ada siswa yang cocok dengan pencarian Anda."
                : "Belum ada data siswa."
            }
          />
        </CardContent>
      </Card>
    </AdminShell>
  );
}

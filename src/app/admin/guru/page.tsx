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

type GuruDbRow = {
  id: number;
  teacher_id: string;
  name: string;
  subject: string;
  username: string;
};

type GuruRow = {
  id: number;
  id_guru: string;
  nama: string;
  mata_pelajaran: string;
  username: string;
};

const MAX_ROWS = 200;

type GuruPageProps = {
  searchParams?: Promise<{
    q?: string | string[];
    message?: string | string[];
  }>;
};

export default async function GuruPage({ searchParams }: GuruPageProps) {
  const session = await requireAdmin();
  const params = (await searchParams) ?? {};
  const queryRaw = Array.isArray(params.q) ? params.q[0] : params.q;
  const query = queryRaw?.trim() ?? "";
  const messageCode = Array.isArray(params.message) ? params.message[0] : params.message;
  const message = resolveAdminMessage(messageCode, "guru");

  let rows: GuruRow[] = [];
  let loadError: string | null = null;
  let hitCap = false;

  try {
    const result = await db.query<GuruDbRow>(
      `SELECT t.id, t.teacher_id, t.name, t.subject, u.username
         FROM teachers t
         JOIN users u ON u.id = t.user_id
         WHERE ($1::text IS NULL OR t.name ILIKE '%' || $1 || '%' OR t.teacher_id ILIKE '%' || $1 || '%')
         ORDER BY t.name ASC
         LIMIT ${MAX_ROWS + 1}`,
      [query ? query : null],
    );
    const fetched = result.rows.map((row) => ({
      id: Number(row.id),
      id_guru: row.teacher_id ?? "",
      nama: row.name ?? "",
      mata_pelajaran: row.subject ?? "",
      username: row.username ?? "",
    }));
    if (fetched.length > MAX_ROWS) {
      hitCap = true;
      rows = fetched.slice(0, MAX_ROWS);
    } else {
      rows = fetched;
    }
  } catch {
    loadError = "Gagal memuat daftar guru. Coba lagi.";
  }

  return (
    <AdminShell
      session={session}
      title="Manajemen Guru"
      description="Kelola data guru dan akun login yang terkait untuk SiNilai."
      active="guru"
    >
      <Card className="mb-6 border-slate-200 bg-white shadow-sm">
        <CardHeader className="space-y-2">
          <CardTitle className="text-lg font-semibold text-slate-950">Pencarian Guru</CardTitle>
          <CardDescription>
            Ketik nama atau ID guru untuk memfilter daftar guru di bawah ini.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <SearchForm
            action="/admin/guru"
            defaultValue={query}
            placeholder="Cari nama atau ID guru"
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
            <CardTitle className="text-lg font-semibold text-slate-950">Daftar Guru</CardTitle>
            <CardDescription>
              Total {rows.length} guru ditampilkan. Maksimum 200 baris per halaman.
            </CardDescription>
          </div>
          <Button
            asChild
            className="h-11 bg-[#7298C7] text-white hover:bg-[#6287b6] sm:h-9"
          >
            <Link href="/admin/guru/baru">Tambah Guru</Link>
          </Button>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={[
              {
                key: "id_guru",
                header: "ID Guru",
                render: (row) => (
                  <span className="font-medium text-slate-900">{row.id_guru}</span>
                ),
              },
              {
                key: "nama",
                header: "Nama",
                render: (row) => <span className="text-slate-900">{row.nama}</span>,
              },
              {
                key: "mata_pelajaran",
                header: "Mata Pelajaran",
                render: (row) => row.mata_pelajaran,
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
                      <Link href={`/admin/guru/${row.id}/edit`}>Ubah</Link>
                    </Button>
                    <DeleteButton
                      action={`/api/admin/guru/${row.id}`}
                      label={row.nama}
                    />
                  </div>
                ),
              },
            ]}
            rows={rows}
            emptyState={
              query
                ? "Belum ada guru yang cocok dengan pencarian Anda."
                : "Belum ada data guru."
            }
          />
        </CardContent>
      </Card>
    </AdminShell>
  );
}

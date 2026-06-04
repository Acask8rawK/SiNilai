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

type AccountRow = {
  id: number;
  username: string;
  role: string;
};

const ROLE_LABEL: Record<string, string> = {
  admin: "Admin",
  guru: "Guru",
  siswa: "Siswa",
};

type AkunPageProps = {
  searchParams?: Promise<{
    q?: string | string[];
    message?: string | string[];
  }>;
};

export default async function AkunPage({ searchParams }: AkunPageProps) {
  const session = await requireAdmin();
  const params = (await searchParams) ?? {};
  const queryRaw = Array.isArray(params.q) ? params.q[0] : params.q;
  const query = queryRaw?.trim() ?? "";
  const messageCode = Array.isArray(params.message) ? params.message[0] : params.message;
  const message = resolveAdminMessage(messageCode, "akun");

  let rows: AccountRow[] = [];
  let loadError: string | null = null;

  try {
    const result = await db.query<AccountRow>(
      "SELECT id, username, role FROM users ORDER BY id ASC LIMIT 200",
    );
    rows = result.rows.map((row) => ({
      id: Number(row.id),
      username: row.username,
      role: row.role,
    }));
  } catch {
    loadError = "Gagal memuat daftar akun. Coba lagi.";
  }

  if (query) {
    const needle = query.toLowerCase();
    rows = rows.filter((row) => row.username.toLowerCase().includes(needle));
  }

  return (
    <AdminShell
      session={session}
      title="Manajemen Akun"
      description="Kelola akun admin, guru, dan siswa yang dapat masuk ke SiNilai."
      active="akun"
    >
      <Card className="mb-6 border-slate-200 bg-white shadow-sm">
        <CardHeader className="space-y-2">
          <CardTitle className="text-lg font-semibold text-slate-950">Pencarian Akun</CardTitle>
          <CardDescription>
            Ketik username untuk memfilter daftar akun di bawah ini.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <SearchForm action="/admin/akun" defaultValue={query} placeholder="Cari username" />
        </CardContent>
      </Card>

      {message ? (
        <div
          role="status"
          aria-live="polite"
          className="mb-4 rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700"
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

      <Card className="border-slate-200 bg-white shadow-sm">
        <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <CardTitle className="text-lg font-semibold text-slate-950">Daftar Akun</CardTitle>
            <CardDescription>
              Total {rows.length} akun terdaftar. Maksimum 200 baris ditampilkan.
            </CardDescription>
          </div>
          <Button
            asChild
            className="h-11 bg-[#7298C7] text-white hover:bg-[#6287b6] sm:h-9"
          >
            <Link href="/admin/akun/baru">Tambah Akun</Link>
          </Button>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={[
              {
                key: "username",
                header: "Username",
                render: (row) => (
                  <span className="font-medium text-slate-900">{row.username}</span>
                ),
              },
              {
                key: "role",
                header: "Role",
                render: (row) => ROLE_LABEL[row.role] ?? row.role,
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
                      <Link href={`/admin/akun/${row.id}/edit`}>Ubah</Link>
                    </Button>
                    <DeleteButton
                      action={`/api/admin/akun/${row.id}`}
                      label={row.username}
                    />
                  </div>
                ),
              },
            ]}
            rows={rows}
            emptyState="Belum ada akun yang cocok dengan pencarian Anda."
          />
        </CardContent>
      </Card>
    </AdminShell>
  );
}

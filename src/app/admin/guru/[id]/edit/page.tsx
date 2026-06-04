import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { notFound } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AdminShell } from "@/components/admin-shell";
import { SubmitButton } from "@/lib/submit-button";
import { requireAdmin } from "@/lib/auth";
import { resolveAdminMessage } from "@/lib/resolve-message";
import { db } from "@/lib/db";

type GuruRecord = {
  id: number;
  user_id: number;
  teacher_id: string;
  name: string;
  subject: string;
  username: string;
};

type GuruFormValues = {
  id: number;
  user_id: number;
  id_guru: string;
  nama: string;
  mata_pelajaran: string;
  username: string;
};

type EditGuruPageProps = {
  params: Promise<{ id: string }>;
  searchParams?: Promise<{
    message?: string | string[];
  }>;
};

export default async function EditGuruPage({ params, searchParams }: EditGuruPageProps) {
  const session = await requireAdmin();
  const { id: idParam } = await params;
  const id = Number(idParam);
  const queryParams = (await searchParams) ?? {};
  const messageCode = Array.isArray(queryParams.message) ? queryParams.message[0] : queryParams.message;
  const message = resolveAdminMessage(messageCode, "guru");

  if (!Number.isInteger(id) || id <= 0) {
    notFound();
  }

  let guru: GuruFormValues | null = null;
  let loadError: string | null = null;

  try {
    const result = await db.query<GuruRecord>(
      `SELECT t.id, t.user_id, t.teacher_id, t.name, t.subject, u.username
         FROM teachers t
         JOIN users u ON u.id = t.user_id
         WHERE t.id = $1
         LIMIT 1`,
      [id],
    );
    const row = result.rows[0];
    if (row) {
      guru = {
        id: Number(row.id),
        user_id: Number(row.user_id),
        id_guru: row.teacher_id ?? "",
        nama: row.name ?? "",
        mata_pelajaran: row.subject ?? "",
        username: row.username ?? "",
      };
    }
  } catch {
    loadError = "Gagal memuat data guru. Coba lagi.";
  }

  if (!guru && !loadError) {
    notFound();
  }

  return (
    <AdminShell
      session={session}
      title="Ubah Guru"
      description="Perbarui data guru dan akun login yang terkait untuk SiNilai."
      active="guru"
    >
      <div className="mb-4">
        <Button
          asChild
          variant="outline"
          size="sm"
          className="h-9 gap-2 border-slate-300 bg-white text-slate-700"
        >
          <Link href="/admin/guru">
            <ArrowLeft aria-hidden className="size-4" />
            <span>Kembali ke daftar guru</span>
          </Link>
        </Button>
      </div>

      {loadError ? (
        <div
          role="alert"
          className="mb-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
        >
          {loadError}
        </div>
      ) : null}

      <Card className="border-slate-200 bg-white shadow-sm">
        <CardHeader className="space-y-2">
          <CardTitle className="text-lg font-semibold text-slate-950">Form Ubah Guru</CardTitle>
          <CardDescription>
            Kosongkan password jika tidak ingin mengubahnya. ID guru dan username harus tetap unik.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {message ? (
            <div
              role="status"
              aria-live="polite"
              className="mb-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
            >
              {message}
            </div>
          ) : null}

          {guru ? (
            <form
              action={`/api/admin/guru/${guru.id}`}
              method="post"
              className="space-y-4"
            >
              <input type="hidden" name="action" value="update" />

              <fieldset className="space-y-4">
                <legend className="text-sm font-semibold text-slate-900">Data Akun</legend>

                <div className="space-y-2">
                  <label htmlFor="username" className="text-sm font-semibold text-slate-900">
                    Username
                  </label>
                  <Input
                    id="username"
                    name="username"
                    type="text"
                    autoComplete="off"
                    required
                    defaultValue={guru.username}
                    className="h-11 bg-white text-base sm:h-10"
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="password" className="text-sm font-semibold text-slate-900">
                    Password Baru
                  </label>
                  <Input
                    id="password"
                    name="password"
                    type="password"
                    autoComplete="new-password"
                    className="h-11 bg-white text-base sm:h-10"
                    placeholder="Kosongkan jika tidak diubah"
                  />
                </div>
              </fieldset>

              <fieldset className="space-y-4">
                <legend className="text-sm font-semibold text-slate-900">Data Guru</legend>

                <div className="space-y-2">
                  <label htmlFor="id_guru" className="text-sm font-semibold text-slate-900">
                    ID Guru
                  </label>
                  <Input
                    id="id_guru"
                    name="id_guru"
                    type="text"
                    autoComplete="off"
                    required
                    defaultValue={guru.id_guru}
                    className="h-11 bg-white text-base sm:h-10"
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="nama" className="text-sm font-semibold text-slate-900">
                    Nama
                  </label>
                  <Input
                    id="nama"
                    name="nama"
                    type="text"
                    autoComplete="off"
                    required
                    defaultValue={guru.nama}
                    className="h-11 bg-white text-base sm:h-10"
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="mata_pelajaran" className="text-sm font-semibold text-slate-900">
                    Mata Pelajaran
                  </label>
                  <Input
                    id="mata_pelajaran"
                    name="mata_pelajaran"
                    type="text"
                    autoComplete="off"
                    required
                    defaultValue={guru.mata_pelajaran}
                    className="h-11 bg-white text-base sm:h-10"
                  />
                </div>
              </fieldset>

              <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
                <Button
                  asChild
                  type="button"
                  variant="outline"
                  className="h-11 border-slate-300 bg-white sm:h-10"
                >
                  <Link href="/admin/guru">Batal</Link>
                </Button>
                <SubmitButton label="Simpan Perubahan" pendingLabel="Menyimpan..." />
              </div>
            </form>
          ) : null}
        </CardContent>
      </Card>
    </AdminShell>
  );
}

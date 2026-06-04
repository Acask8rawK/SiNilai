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

type SiswaRecord = {
  id: number;
  user_id: number;
  nis: string;
  name: string;
  class_name: string;
  username: string;
};

type SiswaFormData = {
  id: number;
  user_id: number;
  nis: string;
  nama: string;
  kelas: string;
  username: string;
};

type EditSiswaPageProps = {
  params: Promise<{ id: string }>;
  searchParams?: Promise<{
    message?: string | string[];
  }>;
};

export default async function EditSiswaPage({ params, searchParams }: EditSiswaPageProps) {
  const session = await requireAdmin();
  const { id: idParam } = await params;
  const id = Number(idParam);
  const queryParams = (await searchParams) ?? {};
  const messageCode = Array.isArray(queryParams.message) ? queryParams.message[0] : queryParams.message;
  const message = resolveAdminMessage(messageCode, "siswa");

  if (!Number.isInteger(id) || id <= 0) {
    notFound();
  }

  let siswa: SiswaFormData | null = null;
  let loadError: string | null = null;

  try {
    const result = await db.query<SiswaRecord>(
      `SELECT s.id, s.user_id, s.nis, s.name, s.class_name, u.username
         FROM students s
         JOIN users u ON u.id = s.user_id
         WHERE s.id = $1
         LIMIT 1`,
      [id],
    );
    const row = result.rows[0];
    if (row) {
      siswa = {
        id: Number(row.id),
        user_id: Number(row.user_id),
        nis: row.nis ?? "",
        nama: row.name ?? "",
        kelas: row.class_name ?? "",
        username: row.username ?? "",
      };
    }
  } catch {
    loadError = "Gagal memuat data siswa. Coba lagi.";
  }

  if (!siswa && !loadError) {
    notFound();
  }

  return (
    <AdminShell
      session={session}
      title="Ubah Siswa"
      description="Perbarui data siswa dan akun login yang terkait untuk SiNilai."
      active="siswa"
    >
      <div className="mb-4">
        <Button
          asChild
          variant="outline"
          size="sm"
          className="h-9 gap-2 border-slate-300 bg-white text-slate-700"
        >
          <Link href="/admin/siswa">
            <ArrowLeft aria-hidden className="size-4" />
            <span>Kembali ke daftar siswa</span>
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
          <CardTitle className="text-lg font-semibold text-slate-950">Form Ubah Siswa</CardTitle>
          <CardDescription>
            Kosongkan password jika tidak ingin mengubahnya. NIS dan username harus tetap unik.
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

          {siswa ? (
            <form
              action={`/api/admin/siswa/${siswa.id}`}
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
                    defaultValue={siswa.username}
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
                <legend className="text-sm font-semibold text-slate-900">Data Siswa</legend>

                <div className="space-y-2">
                  <label htmlFor="nis" className="text-sm font-semibold text-slate-900">
                    NIS
                  </label>
                  <Input
                    id="nis"
                    name="nis"
                    type="text"
                    autoComplete="off"
                    required
                    defaultValue={siswa.nis}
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
                    defaultValue={siswa.nama}
                    className="h-11 bg-white text-base sm:h-10"
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="kelas" className="text-sm font-semibold text-slate-900">
                    Kelas
                  </label>
                  <Input
                    id="kelas"
                    name="kelas"
                    type="text"
                    autoComplete="off"
                    required
                    defaultValue={siswa.kelas}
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
                  <Link href="/admin/siswa">Batal</Link>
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

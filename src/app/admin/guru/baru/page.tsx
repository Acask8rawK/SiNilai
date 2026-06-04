import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AdminShell } from "@/components/admin-shell";
import { SubmitButton } from "@/lib/submit-button";
import { requireAdmin } from "@/lib/auth";
import { resolveAdminMessage } from "@/lib/resolve-message";

type BuatGuruPageProps = {
  searchParams?: Promise<{
    message?: string | string[];
  }>;
};

export default async function BuatGuruPage({ searchParams }: BuatGuruPageProps) {
  const session = await requireAdmin();
  const params = (await searchParams) ?? {};
  const messageCode = Array.isArray(params.message) ? params.message[0] : params.message;
  const message = resolveAdminMessage(messageCode, "guru");

  return (
    <AdminShell
      session={session}
      title="Tambah Guru"
      description="Buat guru baru beserta akun login yang terkait untuk SiNilai."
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

      <Card className="border-slate-200 bg-white shadow-sm">
        <CardHeader className="space-y-2">
          <CardTitle className="text-lg font-semibold text-slate-950">Form Guru Baru</CardTitle>
          <CardDescription>
            ID guru dan username harus unik. Akun akan dibuat dengan role guru.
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

          <form action="/api/admin/guru" method="post" className="space-y-4">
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
                  className="h-11 bg-white text-base sm:h-10"
                  placeholder="Contoh: guru.matematika"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="password" className="text-sm font-semibold text-slate-900">
                  Password
                </label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  required
                  className="h-11 bg-white text-base sm:h-10"
                  placeholder="Minimal 6 karakter"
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
                  className="h-11 bg-white text-base sm:h-10"
                  placeholder="Contoh: GR-001"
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
                  className="h-11 bg-white text-base sm:h-10"
                  placeholder="Contoh: Budi Santoso"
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
                  className="h-11 bg-white text-base sm:h-10"
                  placeholder="Contoh: Matematika"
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
              <SubmitButton label="Simpan Guru" />
            </div>
          </form>
        </CardContent>
      </Card>
    </AdminShell>
  );
}

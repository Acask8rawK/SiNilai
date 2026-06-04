import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AdminShell } from "@/components/admin-shell";
import { SubmitButton } from "@/lib/submit-button";
import { requireAdmin } from "@/lib/auth";
import { resolveAdminMessage } from "@/lib/resolve-message";

const ROLE_OPTIONS = [
  { value: "admin", label: "Admin" },
  { value: "guru", label: "Guru" },
  { value: "siswa", label: "Siswa" },
];

type BuatAkunPageProps = {
  searchParams?: Promise<{
    message?: string | string[];
  }>;
};

export default async function BuatAkunPage({ searchParams }: BuatAkunPageProps) {
  const session = await requireAdmin();
  const params = (await searchParams) ?? {};
  const messageCode = Array.isArray(params.message) ? params.message[0] : params.message;
  const message = resolveAdminMessage(messageCode, "akun");

  return (
    <AdminShell
      session={session}
      title="Tambah Akun"
      description="Buat akun baru untuk admin, guru, atau siswa SiNilai."
      active="akun"
    >
      <div className="mb-4">
        <Button
          asChild
          variant="outline"
          size="sm"
          className="h-9 gap-2 border-slate-300 bg-white text-slate-700"
        >
          <Link href="/admin/akun">
            <ArrowLeft aria-hidden className="size-4" />
            <span>Kembali ke daftar akun</span>
          </Link>
        </Button>
      </div>

      <Card className="border-slate-200 bg-white shadow-sm">
        <CardHeader className="space-y-2">
          <CardTitle className="text-lg font-semibold text-slate-950">Form Akun Baru</CardTitle>
          <CardDescription>
            Username harus unik. Password akan di-hash sebelum disimpan.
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

          <form action="/api/admin/akun" method="post" className="space-y-4">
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
                placeholder="Contoh: admin.sekolah"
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

            <div className="space-y-2">
              <label htmlFor="role" className="text-sm font-semibold text-slate-900">
                Role
              </label>
              <select
                id="role"
                name="role"
                defaultValue="guru"
                required
                className="h-11 w-full rounded-md border border-slate-200 bg-white px-3 text-base text-slate-900 focus-visible:border-[#7298C7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7298C7]/30 sm:h-10"
              >
                {ROLE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
              <Button
                asChild
                type="button"
                variant="outline"
                className="h-11 border-slate-300 bg-white sm:h-10"
              >
                <Link href="/admin/akun">Batal</Link>
              </Button>
              <SubmitButton label="Simpan Akun" />
            </div>
          </form>
        </CardContent>
      </Card>
    </AdminShell>
  );
}

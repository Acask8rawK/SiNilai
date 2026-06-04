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

const ROLE_OPTIONS = [
  { value: "admin", label: "Admin" },
  { value: "guru", label: "Guru" },
  { value: "siswa", label: "Siswa" },
];

type AccountRecord = {
  id: number;
  username: string;
  role: string;
};

type EditAkunPageProps = {
  params: Promise<{ id: string }>;
  searchParams?: Promise<{
    message?: string | string[];
  }>;
};

export default async function EditAkunPage({ params, searchParams }: EditAkunPageProps) {
  const session = await requireAdmin();
  const { id: idParam } = await params;
  const id = Number(idParam);
  const queryParams = (await searchParams) ?? {};
  const messageCode = Array.isArray(queryParams.message) ? queryParams.message[0] : queryParams.message;
  const message = resolveAdminMessage(messageCode, "akun");

  if (!Number.isInteger(id) || id <= 0) {
    notFound();
  }

  let account: AccountRecord | null = null;
  let loadError: string | null = null;

  try {
    const result = await db.query<AccountRecord>(
      "SELECT id, username, role FROM users WHERE id = $1 LIMIT 1",
      [id],
    );
    const row = result.rows[0];
    if (row) {
      account = {
        id: Number(row.id),
        username: row.username,
        role: row.role,
      };
    }
  } catch {
    loadError = "Gagal memuat data akun. Coba lagi.";
  }

  if (!account && !loadError) {
    notFound();
  }

  return (
    <AdminShell
      session={session}
      title="Ubah Akun"
      description="Perbarui username, role, atau password akun pengguna SiNilai."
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
          <CardTitle className="text-lg font-semibold text-slate-950">Form Ubah Akun</CardTitle>
          <CardDescription>
            Kosongkan password jika tidak ingin mengubahnya. Username harus tetap unik.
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

          {account ? (
            <form
              action={`/api/admin/akun/${account.id}`}
              method="post"
              className="space-y-4"
            >
              <input type="hidden" name="action" value="update" />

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
                  defaultValue={account.username}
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

              <div className="space-y-2">
                <label htmlFor="role" className="text-sm font-semibold text-slate-900">
                  Role
                </label>
                <select
                  id="role"
                  name="role"
                  defaultValue={account.role}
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
                <SubmitButton label="Simpan Perubahan" pendingLabel="Menyimpan..." />
              </div>
            </form>
          ) : null}
        </CardContent>
      </Card>
    </AdminShell>
  );
}

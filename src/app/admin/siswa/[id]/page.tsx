import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { notFound } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AdminShell } from "@/components/admin-shell";
import { DeleteButton } from "@/components/delete-button";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

type SiswaDetail = {
  id: number;
  nis: string;
  name: string;
  class_name: string;
  username: string;
  created_at: string | Date | null;
};

type SiswaView = {
  id: number;
  nis: string;
  nama: string;
  kelas: string;
  username: string;
  created_at: string | Date | null;
};

type DetailSiswaPageProps = {
  params: Promise<{ id: string }>;
};

const DATE_FORMATTER = new Intl.DateTimeFormat("id-ID", {
  day: "2-digit",
  month: "long",
  year: "numeric",
});

function formatTanggal(value: string | Date | null) {
  if (!value) return "-";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return DATE_FORMATTER.format(date);
}

export default async function DetailSiswaPage({ params }: DetailSiswaPageProps) {
  const session = await requireAdmin();
  const { id: idParam } = await params;
  const id = Number(idParam);

  if (!Number.isInteger(id) || id <= 0) {
    notFound();
  }

  let siswa: SiswaView | null = null;
  let loadError: string | null = null;

  try {
    const result = await db.query<SiswaDetail>(
      `SELECT s.id, s.nis, s.name, s.class_name, u.username, s.created_at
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
        nis: row.nis ?? "",
        nama: row.name ?? "",
        kelas: row.class_name ?? "",
        username: row.username ?? "",
        created_at: row.created_at ?? null,
      };
    }
  } catch {
    loadError = "Gagal memuat detail siswa. Coba lagi.";
  }

  if (!siswa && !loadError) {
    notFound();
  }

  return (
    <AdminShell
      session={session}
      title="Detail Siswa"
      description="Lihat profil siswa dan akun login yang terkait untuk SiNilai."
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

      {siswa ? (
        <div className="space-y-4">
          <Card className="border-slate-200 bg-white shadow-sm">
            <CardHeader className="space-y-2">
              <CardTitle className="text-lg font-semibold text-slate-950">
                {siswa.nama}
              </CardTitle>
              <CardDescription>
                NIS {siswa.nis} - Kelas {siswa.kelas}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1">
                  <dt className="text-sm font-semibold text-slate-500">NIS</dt>
                  <dd className="text-base text-slate-900">{siswa.nis}</dd>
                </div>
                <div className="space-y-1">
                  <dt className="text-sm font-semibold text-slate-500">Nama</dt>
                  <dd className="text-base text-slate-900">{siswa.nama}</dd>
                </div>
                <div className="space-y-1">
                  <dt className="text-sm font-semibold text-slate-500">Kelas</dt>
                  <dd className="text-base text-slate-900">{siswa.kelas}</dd>
                </div>
                <div className="space-y-1">
                  <dt className="text-sm font-semibold text-slate-500">Username</dt>
                  <dd className="text-base text-slate-900">{siswa.username}</dd>
                </div>
                <div className="space-y-1 sm:col-span-2">
                  <dt className="text-sm font-semibold text-slate-500">Tanggal Dibuat</dt>
                  <dd className="text-base text-slate-900">{formatTanggal(siswa.created_at)}</dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          <Card className="border-slate-200 bg-white shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-slate-950">Aksi</CardTitle>
              <CardDescription>Ubah data siswa atau hapus siswa beserta akunnya.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  asChild
                  variant="outline"
                  className="h-11 border-slate-300 bg-white sm:h-10"
                >
                  <Link href={`/admin/siswa/${siswa.id}/edit`}>Ubah</Link>
                </Button>
                <DeleteButton action={`/api/admin/siswa/${siswa.id}`} label={siswa.nama} />
              </div>
            </CardContent>
          </Card>
        </div>
      ) : null}
    </AdminShell>
  );
}

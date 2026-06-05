import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { GuruShell } from "@/components/guru-shell";
import { SubmitButton } from "@/lib/submit-button";
import { requireGuru } from "@/lib/auth";
import { getGradeByIdForTeacher } from "@/lib/grades";
import { resolveGradeMessage } from "@/lib/resolve-message";
import { getTeacherProfileForUser } from "@/lib/teacher-profile";

export const dynamic = "force-dynamic";

type EditNilaiPageProps = {
  params: Promise<{ id: string }>;
  searchParams?: Promise<{ message?: string | string[] }>;
};

export default async function EditNilaiPage({ params, searchParams }: EditNilaiPageProps) {
  const session = await requireGuru();
  const teacher = await getTeacherProfileForUser(session.userId);
  const { id: idParam } = await params;
  const id = Number(idParam);
  const search = (await searchParams) ?? {};
  const messageCode = Array.isArray(search.message) ? search.message[0] : search.message;
  const message = resolveGradeMessage(messageCode);

  if (!Number.isInteger(id) || id <= 0) {
    notFound();
  }

  const grade = teacher ? await getGradeByIdForTeacher(id, teacher.id) : null;
  if (!grade) {
    notFound();
  }

  const locked = Boolean(grade.validatedAt);

  return (
    <GuruShell
      session={session}
      title="Ubah Nilai"
      description="Perbarui nilai tugas, UTS, dan UAS selama nilai belum tervalidasi."
      active="daftar"
    >
      {message ? (
        <div role="alert" className="mb-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {message}
        </div>
      ) : null}

      <Card className="border-slate-200 bg-white shadow-sm">
        <CardHeader className="space-y-2">
          <CardTitle className="text-lg font-semibold text-slate-950">Form Ubah Nilai</CardTitle>
          <CardDescription>
            {grade.nis} - {grade.studentName} ({grade.className}) · Mata pelajaran: {grade.subject}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          {locked ? (
            <div className="rounded-md border border-[#F3D98F] bg-[#F3D98F]/25 px-4 py-3 text-sm leading-6 text-slate-700">
              Nilai ini sudah tervalidasi. Buka kembali nilai sebelum melakukan perubahan.
            </div>
          ) : (
            <div className="rounded-md border border-[#F3D98F] bg-[#F3D98F]/25 px-4 py-3 text-sm leading-6 text-slate-700">
              Nilai akhir dihitung otomatis: 30% Tugas + 30% UTS + 40% UAS.
            </div>
          )}

          <form action={`/api/guru/nilai/${grade.id}`} method="post" className="grid gap-5">
            <input type="hidden" name="action" value="update" />
            <div className="grid gap-4 md:grid-cols-3">
              <div className="grid gap-2">
                <label htmlFor="task_score" className="text-sm font-semibold text-slate-700">Nilai Tugas</label>
                <Input id="task_score" name="task_score" type="number" min="0" max="100" step="0.01" defaultValue={grade.taskScore} required disabled={locked} className="h-11 bg-white text-base sm:h-9" />
              </div>
              <div className="grid gap-2">
                <label htmlFor="uts_score" className="text-sm font-semibold text-slate-700">Nilai UTS</label>
                <Input id="uts_score" name="uts_score" type="number" min="0" max="100" step="0.01" defaultValue={grade.utsScore} required disabled={locked} className="h-11 bg-white text-base sm:h-9" />
              </div>
              <div className="grid gap-2">
                <label htmlFor="uas_score" className="text-sm font-semibold text-slate-700">Nilai UAS</label>
                <Input id="uas_score" name="uas_score" type="number" min="0" max="100" step="0.01" defaultValue={grade.uasScore} required disabled={locked} className="h-11 bg-white text-base sm:h-9" />
              </div>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              {locked ? (
                <Button type="submit" disabled className="h-11 bg-slate-300 text-white sm:h-9">
                  Simpan Perubahan
                </Button>
              ) : (
                <SubmitButton label="Simpan Perubahan" />
              )}
              <Button asChild type="button" variant="outline" className="h-11 border-slate-300 bg-white sm:h-9">
                <Link href="/guru/nilai">Batal</Link>
              </Button>
            </div>
          </form>

          {locked ? (
            <form action={`/api/guru/nilai/${grade.id}`} method="post">
              <input type="hidden" name="action" value="reopen" />
              <Button type="submit" variant="outline" className="h-11 border-slate-300 bg-white sm:h-9">
                Buka Kembali
              </Button>
            </form>
          ) : null}
        </CardContent>
      </Card>
    </GuruShell>
  );
}

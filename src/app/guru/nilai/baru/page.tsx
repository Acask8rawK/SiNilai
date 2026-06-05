import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { GuruShell } from "@/components/guru-shell";
import { SubmitButton } from "@/lib/submit-button";
import { requireGuru } from "@/lib/auth";
import { listStudentsForGradeForm } from "@/lib/grades";
import { resolveGradeMessage } from "@/lib/resolve-message";
import { getTeacherProfileForUser } from "@/lib/teacher-profile";

export const dynamic = "force-dynamic";

type BaruNilaiPageProps = {
  searchParams?: Promise<{ message?: string | string[] }>;
};

export default async function BaruNilaiPage({ searchParams }: BaruNilaiPageProps) {
  const session = await requireGuru();
  const teacher = await getTeacherProfileForUser(session.userId);
  const { rows: students, hitCap: studentsHitCap } = await listStudentsForGradeForm();
  const params = (await searchParams) ?? {};
  const messageCode = Array.isArray(params.message) ? params.message[0] : params.message;
  const message = resolveGradeMessage(messageCode);

  return (
    <GuruShell
      session={session}
      title="Input Nilai"
      description="Pilih siswa lalu isi nilai tugas, UTS, dan UAS. Nilai akhir dihitung otomatis oleh sistem."
      active="input"
    >
      {message ? (
        <div role="alert" className="mb-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {message}
        </div>
      ) : null}

      {!teacher ? (
        <div role="alert" className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          Profil guru belum terhubung dengan akun ini.
        </div>
      ) : (
        <Card className="border-slate-200 bg-white shadow-sm">
          <CardHeader className="space-y-2">
            <CardTitle className="text-lg font-semibold text-slate-950">Form Input Nilai</CardTitle>
            <CardDescription>
              Guru: {teacher.name} ({teacher.teacherId}) · Mata pelajaran: {teacher.subject}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form action="/api/guru/nilai" method="post" className="grid gap-5">
              <div className="grid gap-2">
                <label htmlFor="student_id" className="text-sm font-semibold text-slate-700">Nama Siswa</label>
                <Select name="student_id" required>
                  <SelectTrigger id="student_id" className="h-11 w-full bg-white text-base sm:h-9">
                    <SelectValue placeholder="Pilih siswa" />
                  </SelectTrigger>
                  <SelectContent>
                    {students.map((student) => (
                      <SelectItem key={student.id} value={String(student.id)}>
                        {student.nis} - {student.name} ({student.className})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {students.length === 0 ? <p className="text-sm text-red-600">Belum ada data siswa. Admin perlu menambahkan siswa terlebih dahulu.</p> : null}
                {studentsHitCap ? <p className="text-sm text-amber-700">Daftar siswa melebihi 500 baris. Silakan perbarui data atau hubungi admin jika siswa yang dicari tidak tampil.</p> : null}
              </div>

              <div className="rounded-md border border-[#F3D98F] bg-[#F3D98F]/25 px-4 py-3 text-sm leading-6 text-slate-700">
                Nilai akhir dihitung otomatis: 30% Tugas + 30% UTS + 40% UAS.
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                {[
                  ["task_score", "Nilai Tugas"],
                  ["uts_score", "Nilai UTS"],
                  ["uas_score", "Nilai UAS"],
                ].map(([name, label]) => (
                  <div key={name} className="grid gap-2">
                    <label htmlFor={name} className="text-sm font-semibold text-slate-700">{label}</label>
                    <Input id={name} name={name} type="number" min="0" max="100" step="0.01" required className="h-11 bg-white text-base sm:h-9" />
                  </div>
                ))}
              </div>

              <div className="flex flex-col gap-2 sm:flex-row">
                <SubmitButton label="Simpan Nilai" />
                <Button asChild type="button" variant="outline" className="h-11 border-slate-300 bg-white sm:h-9">
                  <Link href="/guru/nilai">Batal</Link>
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}
    </GuruShell>
  );
}

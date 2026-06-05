import Link from "next/link";
import { ArrowRight, BookOpenCheck } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DashboardShell } from "@/components/dashboard-shell";
import {
  ROLE_LABELS,
  dashboardPathForRole,
  readSessionToken,
} from "@/lib/auth";
import { getRoleDashboardCopy } from "@/lib/dashboard";
import { redirect } from "next/navigation";

export default async function SiswaDashboardPage() {
  const session = await readSessionToken();
  if (!session) {
    redirect("/?message=session-expired");
  }
  if (session.role !== "siswa") {
    redirect(`${dashboardPathForRole(session.role)}?message=unauthorized`);
  }

  const copy = getRoleDashboardCopy("siswa");

  return (
    <DashboardShell
      roleLabel={ROLE_LABELS.siswa}
      title={copy.title}
      description={copy.description}
      username={session.username}
    >
      <section
        aria-labelledby="siswa-primary-entry"
        className="mx-auto flex max-w-2xl flex-col items-center text-center"
      >
        <h2 id="siswa-primary-entry" className="sr-only">
          Pintu masuk utama siswa
        </h2>
        <Card className="w-full border-slate-200 bg-white text-left shadow-sm">
          <CardHeader className="space-y-3">
            <span
              aria-hidden
              className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#7298C7]/15 text-[#7298C7]"
            >
              <BookOpenCheck className="size-6" />
            </span>
            <CardTitle className="text-xl font-semibold text-slate-950">
              {copy.entryHeading}
            </CardTitle>
            <CardDescription className="text-base leading-7 text-slate-600">
              {copy.entryBody}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm leading-6 text-slate-500">
              Buka portal nilai pribadi untuk melihat rincian tugas, UTS, UAS, nilai akhir, dan status kelulusan Anda.
            </p>
            <Button
              asChild
              className="h-11 bg-[#7298C7] text-white hover:bg-[#5f86b7] sm:h-10"
            >
              <Link href="/siswa/nilai">
                Lihat Nilai Saya
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </section>
    </DashboardShell>
  );
}

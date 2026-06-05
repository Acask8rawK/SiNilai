import Link from "next/link";
import { ClipboardList } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { GuruShell } from "@/components/guru-shell";
import { Button } from "@/components/ui/button";
import {
  dashboardPathForRole,
  readSessionToken,
} from "@/lib/auth";
import { getRoleDashboardCopy } from "@/lib/dashboard";
import { redirect } from "next/navigation";

export default async function GuruDashboardPage() {
  const session = await readSessionToken();
  if (!session) {
    redirect("/?message=session-expired");
  }
  if (session.role !== "guru") {
    redirect(`${dashboardPathForRole(session.role)}?message=unauthorized`);
  }

  const copy = getRoleDashboardCopy("guru");

  return (
    <GuruShell
      session={session}
      title={copy.title}
      description={copy.description}
      active="dashboard"
    >
      <section
        aria-labelledby="guru-primary-entry"
        className="mx-auto flex max-w-2xl flex-col items-center text-center"
      >
        <h2 id="guru-primary-entry" className="sr-only">
          Pintu masuk utama guru
        </h2>
        <Card className="w-full border-slate-200 bg-white text-left shadow-sm">
          <CardHeader className="space-y-3">
            <span
              aria-hidden
              className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#7298C7]/15 text-[#7298C7]"
            >
              <ClipboardList className="size-6" />
            </span>
            <CardTitle className="text-xl font-semibold text-slate-950">
              {copy.entryHeading}
            </CardTitle>
            <CardDescription className="text-base leading-7 text-slate-600">
              {copy.entryBody}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button asChild className="h-11 bg-[#7298C7] text-white hover:bg-[#6287b6] sm:h-9">
              <Link href="/guru/nilai">Masuk</Link>
            </Button>
            <p className="text-sm leading-6 text-slate-500">
              Input, validasi, buka kembali, dan rekap nilai siswa dari satu alur.
            </p>
          </CardContent>
        </Card>
      </section>
    </GuruShell>
  );
}

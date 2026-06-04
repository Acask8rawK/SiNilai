import { redirect } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LoginForm } from "@/components/login-form";
import { dashboardPathForRole, readSessionToken, resolveAuthMessage } from "@/lib/auth";

type HomeProps = {
  searchParams?: Promise<{
    message?: string | string[];
  }>;
};

export default async function Home({ searchParams }: HomeProps) {
  const session = await readSessionToken();

  if (session) {
    redirect(dashboardPathForRole(session.role));
  }

  const params = await searchParams;
  const message = resolveAuthMessage(params?.message);

  return (
    <main className="min-h-screen bg-[#F8FAFC] px-4 py-8 text-slate-950 sm:px-6 lg:px-8">
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-5xl items-center justify-center">
        <div className="grid w-full gap-8 lg:grid-cols-[1fr_420px] lg:items-center lg:gap-12">
          <section className="space-y-4 text-center lg:text-left">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#7298C7]">
              SiNilai
            </p>
            <h1 className="text-[28px] font-semibold leading-tight text-slate-950 sm:text-[28px]">
              Masuk ke SiNilai
            </h1>
            <p className="mx-auto max-w-xl text-base leading-7 text-slate-600 lg:mx-0">
              Gunakan username dan password untuk mengakses dashboard sesuai peran Anda.
            </p>
          </section>

          <Card className="border-slate-200 bg-white shadow-sm">
            <CardHeader className="space-y-2">
              <CardTitle className="text-xl font-semibold text-slate-950">
                Masuk ke SiNilai
              </CardTitle>
              <CardDescription className="text-base leading-6">
                Gunakan akun yang telah dibuat oleh admin sekolah.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <LoginForm message={message} />
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  );
}

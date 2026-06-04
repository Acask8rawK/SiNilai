"use client";

import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

function LoginSubmitButton() {
  const { pending } = useFormStatus();

  return (
    <Button
      type="submit"
      className="h-11 w-full bg-[#7298C7] text-base font-semibold text-white hover:bg-[#6287b6]"
      disabled={pending}
    >
      {pending ? "Memproses masuk..." : "Masuk ke Dashboard"}
    </Button>
  );
}

export function LoginForm({ message }: { message: string | null }) {
  const hasError = Boolean(message);

  return (
    <form action="/api/auth/login" method="post" className="space-y-4">
      <div className="space-y-2">
        <label htmlFor="username" className="text-sm font-semibold text-slate-900">
          Username
        </label>
        <Input
          id="username"
          name="username"
          type="text"
          autoComplete="username"
          required
          aria-invalid={hasError}
          aria-describedby={hasError ? "login-error" : undefined}
          className="h-11 bg-white text-base"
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
          autoComplete="current-password"
          required
          aria-invalid={hasError}
          aria-describedby={hasError ? "login-error" : undefined}
          className="h-11 bg-white text-base"
        />
      </div>
      <div id="login-error" aria-live="polite" className="min-h-6 text-sm font-medium text-red-600">
        {message}
      </div>
      <LoginSubmitButton />
    </form>
  );
}

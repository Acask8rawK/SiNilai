"use client";

import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";

export function SubmitButton({
  label,
  pendingLabel = "Memproses...",
  className,
}: {
  label: string;
  pendingLabel?: string;
  className?: string;
}) {
  const { pending } = useFormStatus();

  return (
    <Button
      type="submit"
      className={className ?? "h-11 bg-[#7298C7] text-base font-semibold text-white hover:bg-[#6287b6]"}
      disabled={pending}
    >
      {pending ? pendingLabel : label}
    </Button>
  );
}

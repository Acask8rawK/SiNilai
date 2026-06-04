"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

export function DeleteButton({ action, label }: { action: string; label: string }) {
  const [confirming, setConfirming] = useState(false);

  if (!confirming) {
    return (
      <Button
        type="button"
        variant="destructive"
        size="sm"
        onClick={() => setConfirming(true)}
        aria-label={`Hapus ${label}`}
      >
        Hapus
      </Button>
    );
  }

  return (
    <form action={action} method="post" className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="action" value="delete" />
      <span className="text-sm text-slate-600">Yakin menghapus {label}?</span>
      <Button type="button" variant="outline" size="sm" onClick={() => setConfirming(false)}>
        Batal
      </Button>
      <Button type="submit" variant="destructive" size="sm">
        Hapus
      </Button>
    </form>
  );
}

"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function SearchForm({
  action,
  defaultValue = "",
  placeholder = "Cari data",
}: {
  action: string;
  defaultValue?: string;
  placeholder?: string;
}) {
  const [value, setValue] = useState(defaultValue);

  return (
    <form action={action} method="get" className="flex flex-col gap-3 sm:flex-row">
      <label htmlFor="q" className="sr-only">
        Kata kunci pencarian
      </label>
      <Input
        id="q"
        name="q"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder={placeholder}
        className="h-11 bg-white text-base sm:h-9"
      />
      <div className="flex gap-2">
        <Button type="submit" className="h-11 bg-[#7298C7] text-white hover:bg-[#6287b6] sm:h-9">
          Cari
        </Button>
        <Button asChild type="button" variant="outline" className="h-11 border-slate-300 bg-white sm:h-9">
          <Link href={action}>Reset</Link>
        </Button>
      </div>
    </form>
  );
}

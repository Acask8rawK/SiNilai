"use client";

import type { ReactNode } from "react";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export function RoleSidebarDrawer({
  label,
  description,
  children,
}: {
  label: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          className="border-slate-300 bg-white text-slate-700 hover:bg-slate-100 sm:h-9 sm:w-9"
          aria-label={label}
        >
          <Menu className="size-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="left-0 top-0 h-screen w-[280px] max-w-[85vw] translate-x-0 translate-y-0 rounded-none border-r border-slate-200 bg-white p-0 sm:max-w-[320px]">
        <DialogHeader className="border-b border-slate-200 px-4 py-4">
          <DialogTitle className="text-base font-semibold text-slate-950">{label}</DialogTitle>
          <DialogDescription className="text-sm text-slate-600">
            {description}
          </DialogDescription>
        </DialogHeader>
        <div className="overflow-y-auto px-4 py-4">{children}</div>
      </DialogContent>
    </Dialog>
  );
}

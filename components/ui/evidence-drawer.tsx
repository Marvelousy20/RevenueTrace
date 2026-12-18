"use client";

import type { ReactNode } from "react";
import { Dialog } from "@/components/ui/dialog";

export function EvidenceDrawer({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <Dialog open={open} title={title} onClose={onClose} align="end">
      {children}
    </Dialog>
  );
}

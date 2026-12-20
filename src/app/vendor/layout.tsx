import type { ReactNode } from "react";
import { RoleSidebar } from "@/components/layout/role-sidebar";
import { requireRole } from "@/lib/auth/session";

export default async function VendorLayout({ children }: { children: ReactNode }) {
  await requireRole("VENDOR");
  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <RoleSidebar role="VENDOR" />
      <div className="min-w-0 flex-1 p-4 sm:p-6">{children}</div>
    </div>
  );
}

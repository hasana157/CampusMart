import { requireRole } from "@/lib/auth/session";
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireRole("ADMIN");
  return (
    <div className="flex">
      <aside className="w-48 space-y-3 border-r p-4"><strong>Administration</strong><nav className="grid gap-2"><a href="/admin">Overview</a><a href="/admin/vendors">Vendors</a><a href="/admin/reports">Reports</a></nav></aside>
      <main className="min-w-0 flex-1 p-6">{children}</main>
    </div>
  );
}

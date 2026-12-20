import { requireRole } from "@/lib/auth/session";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireRole("ADMIN");
  return (
    <div className="flex">
      <aside>TODO: admin sidebar</aside>
      <main>{children}</main>
    </div>
  );
}

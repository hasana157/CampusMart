import { requireRole } from "@/lib/auth/session";

export default async function VendorLayout({ children }: { children: React.ReactNode }) {
  await requireRole("VENDOR");
  return (
    <div className="flex">
      <aside>TODO: vendor sidebar</aside>
      <main>{children}</main>
    </div>
  );
}

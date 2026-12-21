import { requireRole } from "@/lib/auth/session";
export default async function VendorLayout({ children }: { children: React.ReactNode }) {
  await requireRole("VENDOR");
  return (
    <div className="flex flex-col gap-5 md:flex-row">
      <aside className="space-y-2 border-b p-4 md:w-52 md:border-b-0 md:border-r"><strong>Vendor workspace</strong><nav className="grid gap-2"><a href="/vendor/dashboard">Dashboard</a><a href="/vendor/products">Products</a><a href="/vendor/orders">Orders</a></nav></aside>
      <main className="min-w-0 flex-1 p-5">{children}</main>
    </div>
  );
}

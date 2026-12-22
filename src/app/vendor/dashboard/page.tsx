import { requireRole } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
export default function VendorDashboardPage() {
  return <Dashboard />;
}
async function Dashboard() { const user = await requireRole("VENDOR"); const vendor = await prisma.vendor.findFirst({ where: { ownerId: user.id }, include: { _count: { select: { products: true } } } }); if (!vendor) return <p>Vendor profile not found.</p>; const [orders, stock] = await Promise.all([prisma.orderItem.count({ where: { product: { vendorId: vendor.id }, order: { status: "RESERVED" } } }), prisma.product.count({ where: { vendorId: vendor.id, stock: 0 } })]); return <section className="space-y-5"><h1 className="text-3xl font-bold">Welcome, {vendor.name}</h1><p>Account status: {vendor.status}</p><div className="grid gap-3 sm:grid-cols-3"><p className="rounded border p-4">{vendor._count.products} products</p><p className="rounded border p-4">{orders} reserved order lines</p><p className="rounded border p-4">{stock} out of stock</p></div></section>; }

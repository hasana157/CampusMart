import { requireRole } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { updateVendorOrder } from "@/lib/actions/vendor-orders";

export default function VendorOrdersPage() { return <Orders />; }
async function Orders() {
  const user = await requireRole("VENDOR");
  const vendor = await prisma.vendor.findFirst({ where: { ownerId: user.id }, select: { id: true } });
  if (!vendor) return <p>Vendor profile not found.</p>;
  const rows = await prisma.order.findMany({ where: { items: { some: { product: { vendorId: vendor.id } } } }, include: { items: { where: { product: { vendorId: vendor.id } }, include: { product: { select: { title: true } } } }, buyer: { select: { name: true } } }, orderBy: { createdAt: "desc" } });
  async function update(formData: FormData) { "use server"; await updateVendorOrder(formData); }
  return <section className="space-y-4"><h1 className="text-3xl font-bold">Orders</h1>{rows.length ? rows.map((order) => <article key={order.id} className="rounded border p-4"><h2 className="font-semibold">Order {order.id}</h2><p>{order.buyer.name} · {order.status} · {order.items.map((i) => `${i.product.title} × ${i.quantity}`).join(", ")}</p><form action={update} className="mt-3 flex gap-2"><input type="hidden" name="orderId" value={order.id}/><select className="rounded border p-2" name="status" defaultValue={order.status === "RESERVED" ? "CONFIRMED" : order.status}><option>CONFIRMED</option><option>COMPLETED</option><option>CANCELLED</option></select><button className="rounded bg-primary px-3 py-2 text-primary-foreground">Update</button></form></article>) : <p>No orders for your products.</p>}</section>;
}

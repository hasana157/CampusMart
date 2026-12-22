import Link from "next/link";
import { requireRole } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { formatPrice } from "@/lib/money";
import { deleteVendorProduct } from "@/lib/actions/vendor-products";
export default function VendorProductsPage() {
  return <Products />;
}
async function Products() { const user = await requireRole("VENDOR"); const vendor = await prisma.vendor.findFirst({ where: { ownerId: user.id }, select: { id: true } }); if (!vendor) return <p>Vendor profile not found.</p>; const rows = await prisma.product.findMany({ where: { vendorId: vendor.id }, orderBy: { updatedAt: "desc" } }); async function remove(formData: FormData) { "use server"; await deleteVendorProduct(formData); } return <section className="space-y-4"><header className="flex justify-between"><h1 className="text-3xl font-bold">Products</h1><Link className="rounded bg-primary px-4 py-2 text-primary-foreground" href="/vendor/products/new">Add product</Link></header>{rows.length ? rows.map((p) => <article key={p.id} className="flex flex-wrap items-center justify-between gap-3 rounded border p-4"><div><h2 className="font-semibold">{p.title}</h2><p>{formatPrice(p.priceCents)} · {p.stock} stock · {p.status}</p></div><div className="flex gap-2"><Link className="rounded border px-3 py-2" href={`/vendor/products/${p.id}/edit`}>Edit</Link><form action={remove}><input type="hidden" name="id" value={p.id}/><button className="rounded border border-destructive px-3 py-2" type="submit">Delete</button></form></div></article>) : <p>You have no products yet.</p>}</section>; }

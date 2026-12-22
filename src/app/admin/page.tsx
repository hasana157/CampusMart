import Link from "next/link";
import { prisma } from "@/lib/db";
export default function AdminPage() {
  return <AdminSummary />;
}
async function AdminSummary() { const [pendingVendors, drafts, reviews] = await Promise.all([prisma.vendor.count({ where: { status: "PENDING" } }), prisma.product.count({ where: { status: "DRAFT" } }), prisma.review.count()]); return <section className="space-y-5"><h1 className="text-3xl font-bold">Admin overview</h1><div className="grid gap-3 sm:grid-cols-3"><Link className="rounded-lg border p-4" href="/admin/vendors">{pendingVendors} vendors awaiting review</Link><p className="rounded-lg border p-4">{drafts} draft listings</p><Link className="rounded-lg border p-4" href="/admin/reports">{reviews} reviews to monitor</Link></div></section>; }

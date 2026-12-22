import Link from "next/link";
import { prisma } from "@/lib/db";
import { ProductForm } from "@/components/vendor/product-form";
export default function NewVendorProductPage() {
  return <NewProduct />;
}
async function NewProduct() { const categories = await prisma.category.findMany({ orderBy: { name: "asc" } }); return <section className="max-w-2xl space-y-4"><Link href="/vendor/products">← Products</Link><h1 className="text-3xl font-bold">Create product</h1><ProductForm categories={categories}/></section>; }

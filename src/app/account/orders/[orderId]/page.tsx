import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { formatDate } from "@/components/account/format-date";
import { formatPriceCents } from "@/components/account/format-money";
import { OrderStatusBadge } from "@/components/account/order-status-badge";
import { requireRole } from "@/lib/auth/session";
import { getBuyerOrderById } from "@/lib/queries/buyer";

export const metadata: Metadata = {
  title: "Order details",
  robots: { index: false, follow: false },
};

const orderIdSchema = z.string().min(1).max(191);

export default async function BuyerOrderPage({
  params,
}: PageProps<"/account/orders/[orderId]">) {
  const user = await requireRole("BUYER");
  const parsedParams = orderIdSchema.safeParse((await params).orderId);
  if (!parsedParams.success) notFound();

  const order = await getBuyerOrderById(user.id, parsedParams.data);
  if (!order) notFound();

  return (
    <section className="space-y-6">
      <Link href="/account/orders" className="text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
        Back to my orders
      </Link>
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">Order details</h1>
          <p className="break-all text-sm text-muted-foreground">Order {order.id}</p>
        </div>
        <OrderStatusBadge status={order.status} />
      </header>

      <dl className="grid gap-4 rounded-xl border bg-background p-4 sm:grid-cols-2">
        <div>
          <dt className="text-sm text-muted-foreground">Order date</dt>
          <dd className="mt-1 font-medium">
            <time dateTime={order.createdAt.toISOString()}>{formatDate(order.createdAt)}</time>
          </dd>
        </div>
        <div>
          <dt className="text-sm text-muted-foreground">Status</dt>
          <dd className="mt-1 font-medium"><OrderStatusBadge status={order.status} /></dd>
        </div>
      </dl>

      <div className="overflow-x-auto rounded-xl border bg-background">
        <table className="w-full min-w-[44rem] text-left text-sm">
          <caption className="sr-only">Items in order {order.id}</caption>
          <thead className="border-b bg-muted/50 text-muted-foreground">
            <tr>
              <th scope="col" className="px-4 py-3 font-medium">Product</th>
              <th scope="col" className="px-4 py-3 font-medium">Vendor</th>
              <th scope="col" className="px-4 py-3 text-right font-medium">Quantity</th>
              <th scope="col" className="px-4 py-3 text-right font-medium">Unit price</th>
              <th scope="col" className="px-4 py-3 text-right font-medium">Line total</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {order.items.map((item) => (
              <tr key={item.id}>
                <th scope="row" className="px-4 py-4 font-medium">{item.product.title}</th>
                <td className="px-4 py-4">{item.product.vendor.name}</td>
                <td className="px-4 py-4 text-right">{item.quantity}</td>
                <td className="px-4 py-4 text-right">{formatPriceCents(item.unitPriceCents)}</td>
                <td className="px-4 py-4 text-right font-medium">
                  {formatPriceCents(item.unitPriceCents * item.quantity)}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot className="border-t bg-muted/30">
            <tr>
              <th scope="row" colSpan={4} className="px-4 py-4 text-right font-semibold">Order total</th>
              <td className="px-4 py-4 text-right font-semibold">{formatPriceCents(order.totalCents)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { OrderStatus } from "@prisma/client";
import { z } from "zod";
import { formatDate } from "@/components/account/format-date";
import { formatPriceCents } from "@/components/account/format-money";
import { OrderStatusBadge } from "@/components/account/order-status-badge";
import { CancelReservationButton } from "@/components/buyer/cancel-reservation-button";
import { ProductImage } from "@/components/shop/product-image";
import { requireRole } from "@/lib/auth/session";
import {
  getBuyerOrders,
  parseOrderStatusFilter,
} from "@/lib/queries/buyer";

export const metadata: Metadata = {
  title: "My orders",
  robots: { index: false, follow: false },
};

const cursorSchema = z.string().min(1).max(191);
const pageSize = 10;

const statusOptions: { value: string; label: string }[] = [
  { value: "all", label: "All orders" },
  { value: OrderStatus.RESERVED, label: "Reserved" },
  { value: OrderStatus.CONFIRMED, label: "Confirmed" },
  { value: OrderStatus.COMPLETED, label: "Completed" },
  { value: OrderStatus.CANCELLED, label: "Cancelled" },
];

export default async function OrdersPage({
  searchParams,
}: PageProps<"/account/orders">) {
  const user = await requireRole("BUYER");
  const params = await searchParams;
  const status = parseOrderStatusFilter(params.status);
  const parsedCursor = cursorSchema.safeParse(params.cursor);
  const cursor = parsedCursor.success ? parsedCursor.data : undefined;
  const { orders, nextCursor } = await getBuyerOrders(user.id, {
    status,
    cursor,
    limit: pageSize,
  });

  const nextHref = nextCursor
    ? `/account/orders?${new URLSearchParams({
        status,
        cursor: nextCursor,
      }).toString()}`
    : null;

  return (
    <section className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">My orders</h1>
        <p className="text-muted-foreground">Review reservations and completed purchases.</p>
      </header>

      <form method="get" className="flex flex-wrap items-end gap-3">
        <div className="space-y-2">
          <label htmlFor="order-status" className="text-sm font-medium">Filter by status</label>
          <select
            id="order-status"
            name="status"
            defaultValue={status}
            className="h-10 rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {statusOptions.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          className="h-10 rounded-lg border px-4 text-sm font-medium outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
        >
          Apply filter
        </button>
      </form>

      {orders.length ? (
        <>
          <div className="overflow-x-auto rounded-[14px] bg-card">
            <table className="w-full min-w-[42rem] text-left text-sm">
              <caption className="sr-only">Your orders and their status, date, item count, and total</caption>
              <thead className="border-b bg-muted/50 text-muted-foreground">
                <tr>
                  <th scope="col" className="px-4 py-3 font-medium">Order</th>
                  <th scope="col" className="px-4 py-3 font-medium">Status</th>
                  <th scope="col" className="px-4 py-3 font-medium">Date</th>
                  <th scope="col" className="px-4 py-3 font-medium">Items</th>
                  <th scope="col" className="px-4 py-3 text-right font-medium">Total</th>
                  <th scope="col" className="px-4 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {orders.map((order) => (
                  <tr key={order.id}>
                    <th scope="row" className="px-4 py-4 font-medium">
                      <Link
                        href={`/account/orders/${encodeURIComponent(order.id)}`}
                        className="text-foreground underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                      >
                        {order.id}
                      </Link>
                    </th>
                    <td className="px-4 py-4"><div className="flex items-center gap-3"><div className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-[#f7f7fb]">{order.items[0] && <ProductImage imageUrl={order.items[0].product.images[0]?.url} categoryPath={order.items[0].product.category.path} alt={order.items[0].product.title} sizes="56px" />}</div><OrderStatusBadge status={order.status} /></div></td>
                    <td className="px-4 py-4">
                      <time dateTime={order.createdAt.toISOString()}>{formatDate(order.createdAt)}</time>
                    </td>
                    <td className="px-4 py-4">
                      {order._count.items} {order._count.items === 1 ? "item" : "items"}
                    </td>
                    <td className="px-4 py-4 text-right font-medium">{formatPriceCents(order.totalCents)}</td>
                    <td className="px-4 py-4">
                      {order.status === OrderStatus.RESERVED
                        ? <CancelReservationButton orderId={order.id} />
                        : <span aria-label="No available actions">—</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {nextHref && (
            <div className="flex justify-end">
              <Link
                href={nextHref}
                className="rounded-lg border bg-background px-4 py-2 text-sm font-medium outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
              >
                Next page
              </Link>
            </div>
          )}
        </>
      ) : (
        <div className="rounded-[14px] bg-card p-5">
          <p className="font-medium">No orders match this filter.</p>
          <p className="mt-1 text-sm text-muted-foreground">Try another status or explore available products.</p>
          <Link href="/products" className="mt-4 inline-block font-medium text-foreground underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
            Browse products
          </Link>
        </div>
      )}
    </section>
  );
}

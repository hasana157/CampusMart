import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { formatDate } from "@/components/account/format-date";
import { formatPriceCents } from "@/components/account/format-money";
import { OrderStatusBadge } from "@/components/account/order-status-badge";
import { CancelReservationButton } from "@/components/buyer/cancel-reservation-button";
import { ReviewForm } from "@/components/buyer/review-form";
import { ProductImage } from "@/components/shop/product-image";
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
  const distinctItems = order.items.filter(
    (item, index, items) =>
      items.findIndex((candidate) => candidate.productId === item.productId) === index,
  );

  return (
    <section className="space-y-6">
      <Link href="/account/orders" className="text-sm font-medium text-foreground underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
        Back to my orders
      </Link>
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">Order details</h1>
          <p className="break-all text-sm text-muted-foreground">Order {order.id}</p>
        </div>
        <OrderStatusBadge status={order.status} />
      </header>

      <dl className="grid gap-4 rounded-[14px] bg-card p-5 sm:grid-cols-2">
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

      {order.status === "RESERVED" && <CancelReservationButton orderId={order.id} />}

      <div className="rounded-[10px] border border-border bg-white p-4 sm:p-5">
        <ul aria-label={`Items in order ${order.id}`} className="divide-y divide-border">
          {order.items.map((item) => (
            <li key={item.id} className="flex min-w-0 gap-3 py-4 first:pt-0 last:pb-0 sm:gap-4">
              <Link href={`/products/${item.product.id}`} aria-label={`View ${item.product.title.replace(/\s*#\d+\s*$/, "")}`} className="relative size-20 shrink-0 overflow-hidden rounded-lg bg-[#f7f7fb] sm:size-24"><ProductImage imageUrl={item.product.images[0]?.url} categoryPath={item.product.category.path} alt={item.product.title} sizes="96px" /></Link>
              <div className="min-w-0 flex-1">
                <Link href={`/products/${item.product.id}`} className="break-words font-medium underline-offset-4 hover:underline">{item.product.title.replace(/\s*#\d+\s*$/, "")}</Link>
                <p className="mt-1 text-sm text-muted-foreground">{item.product.vendor.name}</p>
                <dl className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm"><div><dt className="inline text-muted-foreground">Quantity: </dt><dd className="inline">{item.quantity}</dd></div><div><dt className="inline text-muted-foreground">Price: </dt><dd className="inline">{formatPriceCents(item.unitPriceCents)}</dd></div></dl>
              </div>
              <p className="shrink-0 self-end text-sm font-semibold sm:self-center">{formatPriceCents(item.unitPriceCents * item.quantity)}</p>
            </li>
          ))}
        </ul>
        <div className="mt-5 flex items-center justify-between border-t border-border pt-4 font-semibold"><span>Order total</span><span>{formatPriceCents(order.totalCents)}</span></div>
      </div>

      {order.status === "COMPLETED" && (
        <section aria-labelledby="order-reviews-heading" className="space-y-4">
          <h2 id="order-reviews-heading" className="text-xl font-semibold">Product reviews</h2>
          <ul className="space-y-4">
            {distinctItems.map((item) => {
              const review = item.product.reviews[0];
              return (
                <li key={item.id} className="space-y-3 rounded-[14px] bg-card p-5">
                  <h3 className="font-medium">{item.product.title.replace(/\s*#\d+\s*$/, "")}</h3>
                  {review ? (
                    <div className="space-y-1">
                      <p className="text-sm font-medium">Your rating: {review.rating} out of 5</p>
                      {review.body ? (
                        <p className="whitespace-pre-wrap text-sm text-muted-foreground">{review.body}</p>
                      ) : (
                        <p className="text-sm text-muted-foreground">No written comment.</p>
                      )}
                      <time dateTime={review.createdAt.toISOString()} className="text-xs text-muted-foreground">
                        Submitted {formatDate(review.createdAt)}
                      </time>
                    </div>
                  ) : (
                    <ReviewForm productId={item.productId} />
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </section>
  );
}

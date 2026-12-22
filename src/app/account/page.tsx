import type { Metadata } from "next";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate } from "@/components/account/format-date";
import { formatPriceCents } from "@/components/account/format-money";
import { OrderStatusBadge } from "@/components/account/order-status-badge";
import { requireRole } from "@/lib/auth/session";
import { getBuyerOverview } from "@/lib/queries/buyer";

export const metadata: Metadata = {
  title: "Account overview",
  robots: { index: false, follow: false },
};

export default async function AccountPage() {
  const user = await requireRole("BUYER");
  const overview = await getBuyerOverview(user.id);

  return (
    <section className="space-y-8">
      <header className="space-y-2">
        <p className="text-sm font-medium text-muted-foreground">Buyer account</p>
        <h1 className="text-3xl font-bold tracking-tight">Welcome, {user.name}</h1>
        <p className="text-muted-foreground">A quick look at your CampusMart activity.</p>
      </header>

      <div className="grid gap-4 sm:grid-cols-3">
        <SummaryCard
          title="Active reservations"
          value={overview.activeReservations}
          href="/account/orders"
        />
        <SummaryCard
          title="Completed orders"
          value={overview.completedOrders}
          href="/account/orders?status=COMPLETED"
        />
        <SummaryCard title="Wishlist items" value={overview.wishlistItems} href="/account/wishlist" />
      </div>

      <section aria-labelledby="recent-orders-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="recent-orders-heading" className="text-xl font-semibold">Recent orders</h2>
          <Link href="/account/orders" className="text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
            View all orders
          </Link>
        </div>
        {overview.recentOrders.length ? (
          <ul className="divide-y rounded-xl border bg-background">
            {overview.recentOrders.map((order) => (
              <li key={order.id} className="flex flex-wrap items-center justify-between gap-4 p-4">
                <div className="space-y-1">
                  <Link href={`/account/orders/${encodeURIComponent(order.id)}`} className="font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
                    Order {order.id}
                  </Link>
                  <p className="text-sm text-muted-foreground">
                    {formatDate(order.createdAt)} · {order._count.items} {order._count.items === 1 ? "item" : "items"}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <OrderStatusBadge status={order.status} />
                  <span className="font-medium">{formatPriceCents(order.totalCents)}</span>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="rounded-xl border border-dashed bg-background p-6">
            <p className="font-medium">You haven’t placed an order yet.</p>
            <p className="mt-1 text-sm text-muted-foreground">Browse CampusMart to find something for your campus.</p>
            <Link href="/products" className="mt-4 inline-block font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
              Browse products
            </Link>
          </div>
        )}
      </section>
    </section>
  );
}

function SummaryCard({
  title,
  value,
  href,
}: {
  title: string;
  value: number;
  href: string;
}) {
  return (
    <Link href={href} className="rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring">
      <Card className="h-full transition-colors hover:bg-muted/40">
        <CardHeader>
          <CardTitle className="text-sm text-muted-foreground">{title}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold tabular-nums">{value}</p>
        </CardContent>
      </Card>
    </Link>
  );
}

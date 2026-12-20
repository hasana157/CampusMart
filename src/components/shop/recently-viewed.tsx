"use client";

import Link from "next/link";
import { useEffect, useSyncExternalStore } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { formatPrice } from "./format-price";

type RecentlyViewedItem = {
  id: string;
  title: string;
  priceCents: number;
};

const emptyItems: RecentlyViewedItem[] = [];
let snapshot: RecentlyViewedItem[] = emptyItems;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  return snapshot;
}

function getServerSnapshot() {
  return emptyItems;
}

function publish(items: RecentlyViewedItem[]) {
  snapshot = items;
  listeners.forEach((listener) => listener());
}

function isRecentlyViewedItem(value: unknown): value is RecentlyViewedItem {
  if (typeof value !== "object" || value === null) return false;
  return (
    "id" in value &&
    typeof value.id === "string" &&
    "title" in value &&
    typeof value.title === "string" &&
    "priceCents" in value &&
    typeof value.priceCents === "number"
  );
}

export function RecentlyViewed({ current }: { current: RecentlyViewedItem }) {
  const storedItems = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  useEffect(() => {
    let stored: RecentlyViewedItem[] = [];
    try {
      const value = window.localStorage.getItem("campusmart-recently-viewed");
      if (value) {
        const parsed: unknown = JSON.parse(value);
        if (Array.isArray(parsed)) stored = parsed.filter(isRecentlyViewedItem);
      }
    } catch (error) {
      if (!(error instanceof SyntaxError)) {
        console.error("Could not read recently viewed products", error);
      }
    }

    const updated = [
      current,
      ...stored.filter((item) => item.id !== current.id),
    ].slice(0, 5);
    try {
      window.localStorage.setItem("campusmart-recently-viewed", JSON.stringify(updated));
    } catch (error) {
      console.error("Could not save recently viewed products", error);
    }
    publish(updated);
  }, [current]);

  const items = storedItems.filter((item) => item.id !== current.id);
  if (items.length === 0) return null;

  return (
    <section aria-labelledby="recently-viewed-heading" className="space-y-3">
      <h2 id="recently-viewed-heading" className="text-xl font-semibold">Recently viewed</h2>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item) => (
          <li key={item.id}>
            <Card>
              <CardContent className="pt-4">
                <Link
                  href={`/products/${item.id}`}
                  className="font-medium hover:text-primary focus-visible:outline-2 focus-visible:outline-ring"
                >
                  {item.title}
                </Link>
                <p className="mt-1 text-sm text-muted-foreground">{formatPrice(item.priceCents)}</p>
              </CardContent>
            </Card>
          </li>
        ))}
      </ul>
    </section>
  );
}

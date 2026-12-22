"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { reserveProduct } from "@/lib/actions/reservations";

export function ReserveForm({
  productId,
  stock,
}: {
  productId: string;
  stock: number;
}) {
  const maxQuantity = Math.min(Math.max(stock, 0), 10);
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState<string | null>(null);
  const [orderId, setOrderId] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const inputQuantity = Math.min(Math.max(quantity, 1), Math.max(maxQuantity, 1));
  const disabled = maxQuantity === 0 || pending;

  function submitReservation() {
    if (disabled) return;
    setMessage(null);
    setOrderId(null);
    startTransition(async () => {
      try {
        const result = await reserveProduct(productId, inputQuantity);
        if (result.ok) setOrderId(result.orderId);
        else setMessage(result.error);
      } catch {
        setMessage("Unable to reserve this product. Please try again.");
      }
    });
  }

  return (
    <div className="space-y-3">
      <div className="flex items-end gap-3">
        <div className="space-y-1">
          <label htmlFor={`reserve-qty-${productId}`} className="text-sm font-medium">
            Quantity
          </label>
          <input
            id={`reserve-qty-${productId}`}
            type="number"
            min={1}
            max={maxQuantity}
            step={1}
            value={inputQuantity}
            disabled={disabled}
            onChange={(event) => {
              const nextQuantity = Number(event.currentTarget.value);
              if (Number.isInteger(nextQuantity)) {
                setQuantity(Math.min(Math.max(nextQuantity, 1), Math.max(maxQuantity, 1)));
              }
            }}
            className="h-10 w-24 rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60"
          />
        </div>
        <button
          type="button"
          onClick={submitReservation}
          disabled={disabled}
          className="rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground outline-none hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? "Reserving…" : maxQuantity === 0 ? "Out of stock" : "Reserve"}
        </button>
      </div>
      <div aria-live="polite" aria-atomic="true" className="min-h-5 text-sm">
        {orderId ? (
          <p role="status" className="text-green-800 dark:text-green-200">
            Reservation placed.{" "}
            <Link
              href={`/account/orders/${encodeURIComponent(orderId)}`}
              className="font-medium underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              View your order
            </Link>
          </p>
        ) : message ? (
          <p role="alert" className="text-destructive">{message}</p>
        ) : null}
      </div>
    </div>
  );
}

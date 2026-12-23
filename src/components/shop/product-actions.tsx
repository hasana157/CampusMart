"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import { useEffect, useState } from "react";
import { reserveProduct } from "@/lib/actions/reservations";
import { toggleWishlist } from "@/lib/actions/wishlist";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Props = {
  productId: string;
  title: string;
  stock: number;
};

function isSignedIn(payload: unknown): boolean {
  if (typeof payload !== "object" || payload === null || !("user" in payload)) return false;
  const user = payload.user;
  return typeof user === "object" && user !== null && "id" in user && typeof user.id === "string";
}

function actionMessage(error: string, operation: "reserve" | "save"): string {
  if (error.toLowerCase().includes("not implemented")) {
    return operation === "reserve"
      ? "Reservations are not available just yet. Please try again later."
      : "Saving items is not available just yet. Please try again later.";
  }
  return error || (operation === "reserve" ? "We couldn't reserve this item." : "We couldn't save this item.");
}

export function ProductActions({ productId, title, stock }: Props) {
  const [signedIn, setSignedIn] = useState(false);
  const [sessionLoaded, setSessionLoaded] = useState(false);
  const [saved, setSaved] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    async function checkSession() {
      try {
        const response = await fetch("/api/session", {
          credentials: "same-origin",
          signal: controller.signal,
        });
        if (response.ok) setSignedIn(isSignedIn(await response.json()));
      } catch {
        if (!controller.signal.aborted) setSignedIn(false);
      } finally {
        if (!controller.signal.aborted) setSessionLoaded(true);
      }
    }

    void checkSession();
    return () => controller.abort();
  }, []);

  async function saveItem() {
    const previous = saved;
    setSaved(!previous);
    setMessage("");
    try {
      const result = await toggleWishlist(productId);
      if (!result.ok) {
        setSaved(previous);
        setMessage(actionMessage(result.error, "save"));
      }
    } catch (error) {
      setSaved(previous);
      console.error("Wishlist action failed", error);
      setMessage("We couldn't save this item. Please try again.");
    }
  }

  async function reserveItem() {
    setBusy(true);
    setMessage("");
    try {
      const result = await reserveProduct(productId, quantity);
      setMessage(
        result.ok
          ? "Your item is reserved."
          : actionMessage(result.error, "reserve"),
      );
    } catch (error) {
      console.error("Reservation action failed", error);
      setMessage("We couldn't reserve this item. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-end gap-3">
        {stock > 0 && (
          <div className="w-24">
            <label htmlFor="product-quantity" className="mb-1.5 block text-sm font-medium">
              Quantity
            </label>
            <Input
              id="product-quantity"
              type="number"
              min={1}
              max={stock}
              value={quantity}
              onChange={(event) => {
                const next = Number(event.target.value);
                setQuantity(Number.isFinite(next) ? Math.min(stock, Math.max(1, next)) : 1);
              }}
            />
          </div>
        )}
        <Button type="button" disabled={stock === 0 || busy} onClick={() => void reserveItem()}>
          {busy ? "Reserving…" : stock > 0 ? "Reserve item" : "Out of stock"}
        </Button>
        {sessionLoaded && signedIn ? (
          <Button
            type="button"
            variant="outline"
            aria-label={saved ? `Remove ${title} from wishlist` : `Save ${title} to wishlist`}
            aria-pressed={saved}
            onClick={() => void saveItem()}
          >
            <Heart aria-hidden="true" className={saved ? "fill-current" : ""} />
            {saved ? "Saved" : "Save"}
          </Button>
        ) : sessionLoaded ? (
          <Button nativeButton={false} variant="outline" render={<Link href="/login" />}>
            <Heart aria-hidden="true" />
            Sign in to save
          </Button>
        ) : (
          <Button type="button" variant="outline" disabled>
            <Heart aria-hidden="true" />
            Checking sign-in…
          </Button>
        )}
      </div>
      {message && <p role="status" className="text-sm text-muted-foreground">{message}</p>}
    </div>
  );
}

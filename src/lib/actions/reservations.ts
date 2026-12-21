"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { getSession } from "../auth/session";
import { product, products } from "../cache-tags";
import { cancelReservationForBuyer } from "../transactions/cancel-reservation";
import { reserveStock } from "../transactions/reserve";
import {
  cancelReservationSchema,
  reserveProductSchema,
  zodFieldErrors,
} from "../validation/buyer";

export type ReserveProductResult =
  | { ok: true; orderId: string }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

export type CancelReservationActionResult =
  | { ok: true }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

export async function reserveProduct(
  productId: string,
  qty: number,
): Promise<ReserveProductResult> {
  try {
    const user = await getSession();
    if (!user) return { ok: false, error: "Sign in to reserve" };
    if (user.role !== "BUYER") {
      return { ok: false, error: "Only buyers can reserve products." };
    }

    const parsed = reserveProductSchema.safeParse({ productId, qty });
    if (!parsed.success) {
      return {
        ok: false,
        error: "Check the reservation details.",
        fieldErrors: zodFieldErrors(parsed.error),
      };
    }

    const result = await reserveStock(user.id, parsed.data.productId, parsed.data.qty);
    if (!result.ok) return result;

    revalidatePath("/account/orders");
    revalidatePath("/account");
    revalidateTag(product(parsed.data.productId), { expire: 0 });
    revalidateTag(products, { expire: 0 });
    return result;
  } catch (error) {
    console.error("reserveProduct failed", error);
    return { ok: false, error: "Unable to reserve this product. Please try again." };
  }
}

export async function cancelReservation(
  orderId: string,
): Promise<CancelReservationActionResult> {
  try {
    const user = await getSession();
    if (!user) return { ok: false, error: "Sign in to cancel a reservation." };
    if (user.role !== "BUYER") {
      return { ok: false, error: "Only buyers can cancel reservations." };
    }

    const parsed = cancelReservationSchema.safeParse({ orderId });
    if (!parsed.success) {
      return {
        ok: false,
        error: "Choose a valid reservation.",
        fieldErrors: zodFieldErrors(parsed.error),
      };
    }

    const result = await cancelReservationForBuyer(user.id, parsed.data.orderId);
    if (!result.ok) return result;

    revalidatePath("/account/orders");
    revalidatePath(`/account/orders/${encodeURIComponent(parsed.data.orderId)}`);
    revalidatePath("/account");
    for (const productId of result.productIds) {
      revalidateTag(product(productId), { expire: 0 });
    }
    if (result.productIds.length > 0) revalidateTag(products, { expire: 0 });
    return { ok: true };
  } catch (error) {
    console.error("cancelReservation failed", error);
    return { ok: false, error: "Unable to cancel this reservation. Please try again." };
  }
}

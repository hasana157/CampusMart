import { z } from "zod";

export const MAX_QTY_PER_RESERVATION = 10;

export const reservationSchema = z.object({
  productId: z.string().min(1),
  qty: z.number().int("Quantity must be a whole number").min(1).max(MAX_QTY_PER_RESERVATION),
});

/** Vendor changes an order status. Buyers can only reserve, never set these. */
export const orderStatusUpdateSchema = z.object({
  orderId: z.string().min(1),
  status: z.enum(["CONFIRMED", "COMPLETED", "CANCELLED"]),
});

export type ReservationInput = z.infer<typeof reservationSchema>;
export type OrderStatusUpdateInput = z.infer<typeof orderStatusUpdateSchema>;

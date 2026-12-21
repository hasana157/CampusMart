import { z } from "zod";

/** Vendor changes an order status. Buyers can only reserve, never set these. */
export const orderStatusUpdateSchema = z.object({
  orderId: z.string().min(1),
  status: z.enum(["CONFIRMED", "COMPLETED", "CANCELLED"]),
});

export type OrderStatusUpdateInput = z.infer<typeof orderStatusUpdateSchema>;

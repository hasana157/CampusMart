import { OrderStatus } from "@prisma/client";
import { Badge } from "@/components/ui/badge";

const statusLabels: Record<OrderStatus, string> = {
  RESERVED: "Reserved",
  CONFIRMED: "Confirmed",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

const statusStyles: Record<OrderStatus, string> = {
  RESERVED: "border-amber-700 text-amber-900 dark:text-amber-200",
  CONFIRMED: "border-blue-700 text-blue-900 dark:text-blue-200",
  COMPLETED: "border-green-700 text-green-900 dark:text-green-200",
  CANCELLED: "border-destructive text-destructive",
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <Badge variant="outline" className={statusStyles[status]}>
      {statusLabels[status]}
    </Badge>
  );
}

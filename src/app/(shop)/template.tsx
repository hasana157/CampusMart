import type { ReactNode } from "react";

export default function ShopTemplate({ children }: { children: ReactNode }) {
  // Templates remount when shop routes change, unlike persistent layouts.
  return <>{children}</>;
}

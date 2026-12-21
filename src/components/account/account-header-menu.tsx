// Account routes already resolve the buyer on the server, so this menu uses that session without a client fetch.

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { logoutAction } from "@/lib/auth/actions";
import type { SessionUser } from "@/lib/auth/session";

function roleDestination(role: SessionUser["role"]): { href: string; label: string } {
  if (role === "ADMIN") return { href: "/admin", label: "Admin dashboard" };
  if (role === "VENDOR") return { href: "/vendor/dashboard", label: "Vendor dashboard" };
  return { href: "/account", label: "Buyer account" };
}

export function AccountHeaderMenu({ user }: { user: SessionUser }) {
  const destination = roleDestination(user.role);

  return (
    <nav aria-label="Account" className="flex flex-wrap items-center justify-end gap-3">
      <span className="text-sm font-medium">{user.name}</span>
      <Link href={destination.href} className="text-sm font-medium text-primary hover:underline">
        {destination.label}
      </Link>
      <form action={logoutAction}>
        <Button type="submit" variant="outline" size="sm">
          Sign out
        </Button>
      </form>
    </nav>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { logoutAction } from "@/lib/auth/actions";

const links = [
  { href: "/account", label: "Overview", matches: (path: string) => path === "/account" },
  {
    href: "/account/orders",
    label: "My orders",
    matches: (path: string) => path.startsWith("/account/orders"),
  },
  {
    href: "/account/wishlist",
    label: "Wishlist",
    matches: (path: string) => path === "/account/wishlist",
  },
];

export function AccountNavigation() {
  const pathname = usePathname();

  return (
    <aside className="w-full shrink-0 md:sticky md:top-6 md:w-56 md:self-start">
      <nav
        aria-label="Buyer account"
        className="flex gap-2 overflow-x-auto rounded-xl border bg-background p-2 md:flex-col md:overflow-visible"
      >
        {links.map(({ href, label, matches }) => {
          const active = matches(pathname);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className="shrink-0 rounded-lg px-3 py-2 text-sm font-medium outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground"
            >
              {label}
            </Link>
          );
        })}
        <form action={logoutAction} className="shrink-0 md:mt-2 md:border-t md:pt-2">
          <button
            type="submit"
            className="w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-destructive outline-none transition-colors hover:bg-destructive/10 focus-visible:ring-2 focus-visible:ring-ring"
          >
            Sign out
          </button>
        </form>
      </nav>
    </aside>
  );
}

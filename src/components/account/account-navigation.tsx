"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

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
        className="flex gap-2 overflow-x-auto rounded-[14px] bg-card p-2 md:flex-col md:overflow-visible"
      >
        {links.map(({ href, label, matches }) => {
          const active = matches(pathname);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className="shrink-0 rounded-lg px-3 py-2 text-sm font-medium outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring aria-[current=page]:bg-secondary aria-[current=page]:text-foreground"
            >
              {label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}

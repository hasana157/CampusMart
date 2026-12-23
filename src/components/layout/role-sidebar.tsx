"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type RoleSidebarProps = {
  role: "BUYER" | "VENDOR" | "ADMIN";
};

const linksByRole = {
  BUYER: [
    { href: "/account", label: "Overview" },
    { href: "/account/orders", label: "My orders" },
    { href: "/account/wishlist", label: "Wishlist" },
  ],
  VENDOR: [
    { href: "/vendor/dashboard", label: "Dashboard" },
    { href: "/vendor/products", label: "Products" },
    { href: "/vendor/orders", label: "Orders" },
  ],
  ADMIN: [
    { href: "/admin", label: "Overview" },
    { href: "/admin/vendors", label: "Vendors" },
    { href: "/admin/reports", label: "Reports" },
  ],
} satisfies Record<RoleSidebarProps["role"], { href: string; label: string }[]>;

export function RoleSidebar({ role }: RoleSidebarProps) {
  const pathname = usePathname();
  const links = linksByRole[role];
  const navLabel =
    role === "BUYER" ? "Buyer account" : `${role.toLowerCase()} navigation`;

  return (
    <aside className="w-full shrink-0 border-b bg-card p-4 md:w-56 md:border-b-0 md:border-r">
      <nav aria-label={navLabel}>
        <ul className="flex flex-wrap gap-2 md:flex-col">
          {links.map(({ href, label }) => {
            const active =
              href === "/account" || href === "/vendor/dashboard" || href === "/admin"
                ? pathname === href
                : pathname.startsWith(href);

            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className="inline-flex min-h-9 items-center rounded-md px-3 text-sm font-medium hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
                >
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}

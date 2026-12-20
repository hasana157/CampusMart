import Link from "next/link";

type RoleSidebarProps = {
  role: "BUYER" | "VENDOR" | "ADMIN";
};

const linksByRole = {
  BUYER: [
    { href: "/account", label: "Overview" },
    { href: "/account/orders", label: "Orders" },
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
  const links = linksByRole[role];
  return (
    <aside className="w-full shrink-0 border-b bg-card p-4 md:w-56 md:border-b-0 md:border-r">
      <nav aria-label={`${role.toLowerCase()} navigation`}>
        <ul className="flex flex-wrap gap-2 md:flex-col">
          {links.map(({ href, label }) => (
            <li key={href}>
              <Link
                href={href}
                className="inline-flex min-h-9 items-center rounded-md px-3 text-sm font-medium hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}

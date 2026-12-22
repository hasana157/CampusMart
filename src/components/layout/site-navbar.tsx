import Link from "next/link";
import { AccountMenu } from "@/components/auth/account-menu";
import { logoutAction } from "@/lib/auth/actions";
import { getCategories } from "@/lib/queries/categories";

export async function SiteNavbar() {
  const categories = await getCategories();
  const topLevelCategories = categories.filter((category) => category.parentId === null);

  return (
    <header className="w-full border-b border-border bg-card">
      <div className="page-shell flex min-h-16 flex-wrap items-center justify-between gap-x-6 gap-y-2 py-3">
        <Link href="/" className="shrink-0 text-lg font-semibold tracking-tight text-foreground">
          CampusMart
        </Link>
        <nav
          aria-label="Main"
          className="order-3 flex w-full items-center gap-5 text-sm font-medium md:order-2 md:w-auto"
        >
          <Link href="/products" className="hover:underline">
            Products
          </Link>
          <details className="relative">
            <summary className="cursor-pointer list-none hover:underline">
              Categories
            </summary>
            <div className="absolute left-0 top-full z-20 mt-2 grid min-w-48 gap-1 rounded-[14px] border border-border bg-card p-2">
              {topLevelCategories.map((category) => (
                <Link
                  key={category.id}
                  href={`/categories/${category.path}`}
                  className="rounded-lg px-3 py-2 hover:bg-muted"
                >
                  {category.name}
                </Link>
              ))}
            </div>
          </details>
        </nav>
        <div className="order-2 ml-auto md:order-3">
          <AccountMenu signOutAction={logoutAction} />
        </div>
      </div>
    </header>
  );
}

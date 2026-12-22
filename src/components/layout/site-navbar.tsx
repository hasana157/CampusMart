import Link from "next/link";
import { AccountMenu } from "@/components/auth/account-menu";
import { logoutAction } from "@/lib/auth/actions";
import { getCategories } from "@/lib/queries/categories";
import { CategoryNavigation } from "./category-navigation";

export async function SiteNavbar() {
  const categories = await getCategories();
  const topLevelCategories = categories.filter((category) => category.parentId === null);

  return (
    <header className="sticky top-0 z-30 border-b border-border/70 bg-white/95 backdrop-blur-md">
      <div className="page-shell flex min-h-16 flex-wrap items-center gap-3 py-3">
        <Link href="/" className="shrink-0 text-lg font-semibold tracking-tight text-foreground">
          CampusMart
        </Link>
        <form action="/products" className="order-3 flex min-w-0 basis-full md:order-2 md:mx-auto md:basis-auto md:flex-1 md:max-w-xl">
          <label className="sr-only" htmlFor="site-search">Search products</label>
          <input id="site-search" name="search" placeholder="Search products" className="h-10 min-w-0 flex-1 rounded-l-[10px] border border-r-0 border-border px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring" />
          <button className="h-10 rounded-r-[10px] bg-primary px-4 text-sm font-medium text-white hover:opacity-90">Search</button>
        </form>
        <div className="order-2 ml-auto flex items-center gap-3 md:order-3">
          <Link href="/account/wishlist" className="text-xs font-medium hover:underline sm:text-sm">Wishlist</Link>
          <AccountMenu signOutAction={logoutAction} />
        </div>
      </div>
      <CategoryNavigation categories={topLevelCategories} />
    </header>
  );
}

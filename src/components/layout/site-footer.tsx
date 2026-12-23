import Link from "next/link";

export function SiteFooter() {
  return <footer className="mt-auto border-t border-border bg-[#f7f7fb]"><nav aria-label="Footer" className="page-shell flex flex-wrap gap-x-8 gap-y-3 py-7 text-sm"><Link href="/products">Products</Link><Link href="/products">Categories</Link><Link href="/help">Help</Link></nav></footer>;
}

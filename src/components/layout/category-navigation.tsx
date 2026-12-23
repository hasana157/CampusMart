"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

type Category = { id: string; name: string; path: string };

export function CategoryNavigation({ categories }: { categories: Category[] }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) { if (event.key === "Escape") setOpen(false); }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);
  const links = categories.map((category) => {
    const href = `/categories/${category.path}`;
    const active = pathname === href || pathname.startsWith(`${href}/`);
    return <Link key={category.id} href={href} onClick={() => setOpen(false)} aria-current={active ? "page" : undefined} className="shrink-0 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-[#f7f7fb] hover:text-foreground aria-[current=page]:bg-secondary aria-[current=page]:text-foreground">{category.name}</Link>;
  });
  return <>
    <button type="button" aria-expanded={open} aria-controls="mobile-category-menu" onClick={() => setOpen(!open)} className="inline-flex size-10 items-center justify-center rounded-lg border border-border text-lg md:hidden">{open ? "×" : "☰"}<span className="sr-only">Menu</span></button>
    <nav aria-label="Categories" className="page-shell flex max-w-full overflow-x-auto border-t border-border py-2">{links}</nav>
    {open && <nav id="mobile-category-menu" aria-label="Mobile categories" className="absolute inset-x-0 top-full z-40 grid gap-1 border-b border-border bg-white p-4 shadow-sm md:hidden">{links}</nav>}
  </>;
}

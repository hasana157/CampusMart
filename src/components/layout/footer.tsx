import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-auto border-t bg-card">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>CampusMart helps students find useful things from their campus community.</p>
        <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-5 gap-y-2">
          <Link className="rounded-sm hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring" href="/products">
            Browse products
          </Link>
          <Link className="rounded-sm hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring" href="/vendors">
            Meet vendors
          </Link>
          <Link className="rounded-sm hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring" href="/help">
            Help centre
          </Link>
        </nav>
      </div>
    </footer>
  );
}

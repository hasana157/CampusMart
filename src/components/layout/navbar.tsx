"use client";

import Link from "next/link";
import { Menu, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

type SessionUser = { name: string };

function readUser(payload: unknown): SessionUser | null {
  if (typeof payload !== "object" || payload === null || !("user" in payload)) return null;
  const user = payload.user;
  if (typeof user !== "object" || user === null || !("name" in user)) return null;
  return typeof user.name === "string" && user.name.length > 0
    ? { name: user.name }
    : null;
}

export function Navbar() {
  const pathname = usePathname();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function loadSession() {
      try {
        const response = await fetch("/api/session", {
          credentials: "same-origin",
          signal: controller.signal,
        });
        if (!response.ok) {
          setUser(null);
          return;
        }
        setUser(readUser(await response.json()));
      } catch {
        if (!controller.signal.aborted) setUser(null);
      }
    }

    void loadSession();
    return () => controller.abort();
  }, []);

  const links = [
    { href: "/products", label: "Shop" },
    { href: "/vendors", label: "Vendors" },
    { href: "/help", label: "Help" },
  ];

  function isCurrent(href: string): boolean {
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
      <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="rounded-sm text-lg font-bold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
          CampusMart
        </Link>
        <nav aria-label="Main navigation" className="hidden items-center gap-6 md:flex">
          {links.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              aria-current={isCurrent(href) ? "page" : undefined}
              className="rounded-sm text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring aria-[current=page]:text-foreground"
            >
              {label}
            </Link>
          ))}
          {user ? (
            <Link href="/account" className="text-sm font-medium hover:underline">
              {user.name}
            </Link>
          ) : (
            <Link href="/login" className="text-sm font-medium hover:underline">
              Sign in
            </Link>
          )}
        </nav>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="md:hidden"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </Button>
      </div>
      {menuOpen && (
        <nav id="mobile-navigation" aria-label="Mobile navigation" className="border-t px-4 py-3 md:hidden">
          <ul className="mx-auto flex max-w-7xl flex-col gap-2">
            {links.map(({ href, label }) => (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={isCurrent(href) ? "page" : undefined}
                  onClick={() => setMenuOpen(false)}
                  className="block rounded-md px-3 py-2 text-sm font-medium hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring aria-[current=page]:bg-muted"
                >
                  {label}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href={user ? "/account" : "/login"}
                onClick={() => setMenuOpen(false)}
                className="block rounded-md px-3 py-2 text-sm font-medium hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
              >
                {user ? user.name : "Sign in"}
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}

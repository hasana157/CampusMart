"use client";

// Public routes fetch session state in the browser so this menu does not make static pages request-bound.

import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

type AccountRole = "BUYER" | "VENDOR" | "ADMIN";
type AccountUser = { name: string; role: AccountRole };
type SignOutAction = () => Promise<void>;

function isAccountUser(value: unknown): value is AccountUser {
  if (typeof value !== "object" || value === null || !("name" in value) || !("role" in value)) {
    return false;
  }
  return (
    typeof value.name === "string" &&
    (value.role === "BUYER" || value.role === "VENDOR" || value.role === "ADMIN")
  );
}

function parseUser(value: unknown): AccountUser | null {
  if (typeof value !== "object" || value === null || !("user" in value)) return null;
  return isAccountUser(value.user) ? value.user : null;
}

function roleDestination(role: AccountRole): { href: string; label: string } {
  if (role === "ADMIN") return { href: "/admin", label: "Admin dashboard" };
  if (role === "VENDOR") return { href: "/vendor/dashboard", label: "Vendor dashboard" };
  return { href: "/account", label: "Buyer account" };
}

export function AccountMenu({ signOutAction }: { signOutAction: SignOutAction }) {
  const [user, setUser] = useState<AccountUser | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function loadSession() {
      try {
        const response = await fetch("/api/session", {
          cache: "no-store",
          credentials: "same-origin",
          signal: controller.signal,
        });
        if (!response.ok) {
          setUser(null);
          return;
        }
        setUser(parseUser(await response.json()));
      } catch {
        if (!controller.signal.aborted) setUser(null);
      } finally {
        if (!controller.signal.aborted) setLoaded(true);
      }
    }

    void loadSession();
    return () => controller.abort();
  }, []);

  if (!loaded) {
    return <span aria-live="polite" className="text-sm text-muted-foreground">Loading account…</span>;
  }

  if (!user) {
    return (
      <nav aria-label="Account" className="flex items-center gap-3">
        <Link href="/login" className="text-sm font-medium hover:underline">
          Sign in
        </Link>
        <Button type="button" size="sm" render={<Link href="/register" />}>
          Join CampusMart
        </Button>
      </nav>
    );
  }

  const destination = roleDestination(user.role);
  return (
    <nav aria-label="Account" className="flex flex-wrap items-center justify-end gap-3">
      <span className="text-sm font-medium">{user.name}</span>
      <Link href={destination.href} className="text-sm font-medium text-primary hover:underline">
        {destination.label}
      </Link>
      <form action={signOutAction}>
        <Button type="submit" variant="outline" size="sm">
          Sign out
        </Button>
      </form>
    </nav>
  );
}

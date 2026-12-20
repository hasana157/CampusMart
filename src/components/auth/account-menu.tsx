"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { logoutAction } from "@/lib/auth/actions";
import { Button } from "@/components/ui/button";

type AccountUser = {
  id: string;
  name: string;
  role: "BUYER" | "VENDOR" | "ADMIN";
};

function isAccountUser(value: unknown): value is AccountUser {
  if (typeof value !== "object" || value === null) return false;
  if (!("id" in value) || !("name" in value) || !("role" in value)) return false;
  return (
    typeof value.id === "string" &&
    typeof value.name === "string" &&
    (value.role === "BUYER" || value.role === "VENDOR" || value.role === "ADMIN")
  );
}

function parseUser(value: unknown): AccountUser | null {
  if (typeof value !== "object" || value === null || !("user" in value)) return null;
  return isAccountUser(value.user) ? value.user : null;
}

function roleDestination(role: AccountUser["role"]): { href: string; label: string } {
  if (role === "ADMIN") return { href: "/admin", label: "Admin" };
  if (role === "VENDOR") return { href: "/vendor/dashboard", label: "Vendor dashboard" };
  return { href: "/account", label: "Account" };
}

export function AccountMenu() {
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
        if (response.ok) setUser(parseUser(await response.json()));
        else setUser(null);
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
    <nav aria-label="Account" className="flex flex-wrap items-center gap-3">
      <span className="text-sm font-medium">{user.name}</span>
      <Link href={destination.href} className="text-sm font-medium text-primary hover:underline">
        {destination.label}
      </Link>
      <form action={logoutAction}>
        <Button type="submit" variant="outline" size="sm">Sign out</Button>
      </form>
    </nav>
  );
}

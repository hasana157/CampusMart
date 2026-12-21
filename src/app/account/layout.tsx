import type { Metadata } from "next";
import Link from "next/link";
import { AccountHeaderMenu } from "@/components/account/account-header-menu";
import { AccountNavigation } from "@/components/account/account-navigation";
import { requireRole } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Your account",
  robots: { index: false, follow: false },
};

export default async function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireRole("BUYER");

  return (
    <div className="min-h-screen bg-muted/30">
      <header className="flex min-h-16 items-center justify-between border-b bg-background px-4 py-3 sm:px-6">
        <Link href="/account" className="font-semibold tracking-tight text-primary">
          CampusMart
        </Link>
        <AccountHeaderMenu user={user} />
      </header>
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 md:flex-row md:gap-8 md:py-8">
        <AccountNavigation />
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
